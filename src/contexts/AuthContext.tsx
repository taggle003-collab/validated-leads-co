import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
  updateProfile,
} from "firebase/auth";
import { doc, setDoc, getDoc, updateDoc, serverTimestamp } from "firebase/firestore";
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

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isDemo: boolean;
  profile: UserProfile | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateUserProfile: (data: Partial<UserProfile>) => Promise<void>;
  refreshProfile: () => Promise<void>;
  enableDemoMode: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

const DEMO_PROFILE: UserProfile = {
  name: "Demo User",
  email: "demo@example.com",
  description: "This is a demo account for preview purposes.",
  profileImage: "",
  link: "",
  role: "creator",
  createdAt: null,
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        await loadProfile(u.uid);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  const loadProfile = async (uid: string) => {
    try {
      const ref = doc(db, "users", uid);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        setProfile(snap.data() as UserProfile);
      }
    } catch (err) {
      console.error("Failed to load profile:", err);
    }
  };

  const refreshProfile = async () => {
    if (isDemo) return;
    if (user) await loadProfile(user.uid);
  };

  const ensureProfile = async (u: User, name?: string) => {
    const ref = doc(db, "users", u.uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const newProfile: UserProfile = {
        email: u.email || "",
        name: name || u.displayName || "",
        description: "",
        profileImage: "",
        link: "",
        createdAt: serverTimestamp(),
        role: "creator",
      };
      await setDoc(ref, newProfile);
      setProfile(newProfile);
    } else {
      setProfile(snap.data() as UserProfile);
    }
  };

  const login = async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    await ensureProfile(cred.user);
  };

  const signup = async (email: string, password: string, name: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name });
    await ensureProfile(cred.user, name);
  };

  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    const cred = await signInWithPopup(auth, provider);
    await ensureProfile(cred.user);
  };

  const logout = async () => {
    if (isDemo) {
      setIsDemo(false);
      setProfile(null);
      return;
    }
    await signOut(auth);
  };

  const resetPassword = (email: string) =>
    sendPasswordResetEmail(auth, email, {
      url: window.location.origin + "/login",
    });

  const updateUserProfile = async (data: Partial<UserProfile>) => {
    if (isDemo) {
      setProfile((prev) => (prev ? { ...prev, ...data } : null));
      return;
    }
    if (!user) throw new Error("Not authenticated");
    const ref = doc(db, "users", user.uid);
    await updateDoc(ref, data);
    setProfile((prev) => (prev ? { ...prev, ...data } : null));
    if (data.name) {
      await updateProfile(user, { displayName: data.name });
    }
  };

  const enableDemoMode = () => {
    setIsDemo(true);
    setProfile(DEMO_PROFILE);
    setLoading(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user: isDemo ? ({ uid: "demo", displayName: "Demo User", email: "demo@example.com" } as any) : user,
        loading,
        isDemo,
        profile,
        login,
        signup,
        loginWithGoogle,
        logout,
        resetPassword,
        updateUserProfile,
        refreshProfile,
        enableDemoMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
