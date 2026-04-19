import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import {
  GoogleAuthProvider,
  User as FirebaseUser,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile as updateFirebaseProfile,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

export interface UserProfile {
  name: string;
  email: string;
  description: string;
  profileImage: string;
  link: string;
  role: string;
  createdAt: any;
}

interface AuthUser {
  uid: string;
  displayName: string;
  email: string;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  /** Always false now — kept for backwards compatibility with components that checked it. */
  isDemo: boolean;
  profile: UserProfile | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateUserProfile: (data: Partial<UserProfile>) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

const profileRef = (uid: string) => doc(db, "profiles", uid);

const fetchProfile = async (uid: string, fallback: Partial<UserProfile>): Promise<UserProfile> => {
  const snap = await getDoc(profileRef(uid));
  if (snap.exists()) {
    return { ...(fallback as UserProfile), ...(snap.data() as UserProfile) };
  }
  const created: UserProfile = {
    name: fallback.name || "",
    email: fallback.email || "",
    description: "",
    profileImage: fallback.profileImage || "",
    link: "",
    role: "creator",
    createdAt: serverTimestamp(),
  };
  await setDoc(profileRef(uid), created, { merge: true });
  return created;
};

const toAuthUser = (u: FirebaseUser): AuthUser => ({
  uid: u.uid,
  displayName: u.displayName || (u.email ? u.email.split("@")[0] : "User"),
  email: u.email || "",
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      try {
        if (fbUser) {
          const authUser = toAuthUser(fbUser);
          setUser(authUser);
          const p = await fetchProfile(fbUser.uid, {
            name: fbUser.displayName || "",
            email: fbUser.email || "",
            profileImage: fbUser.photoURL || "",
          });
          setProfile(p);
        } else {
          setUser(null);
          setProfile(null);
        }
      } finally {
        setLoading(false);
      }
    });
    return () => unsub();
  }, []);

  const login = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const signup = async (email: string, password: string, name: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (cred.user && name) {
      await updateFirebaseProfile(cred.user, { displayName: name });
    }
    if (cred.user) {
      await setDoc(
        profileRef(cred.user.uid),
        {
          name,
          email,
          description: "",
          profileImage: "",
          link: "",
          role: "creator",
          createdAt: serverTimestamp(),
        },
        { merge: true },
      );
    }
  };

  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const logout = async () => {
    await signOut(auth);
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  const updateUserProfile = async (data: Partial<UserProfile>) => {
    if (!user) throw new Error("Not signed in");
    const next: UserProfile = { ...(profile as UserProfile), ...data };
    await setDoc(profileRef(user.uid), next, { merge: true });
    setProfile(next);
  };

  const refreshProfile = async () => {
    if (!user) return;
    const snap = await getDoc(profileRef(user.uid));
    if (snap.exists()) setProfile(snap.data() as UserProfile);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isDemo: false,
        profile,
        login,
        signup,
        loginWithGoogle,
        logout,
        resetPassword,
        updateUserProfile,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
