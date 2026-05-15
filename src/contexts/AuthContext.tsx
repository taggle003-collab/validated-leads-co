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
import { auth, authReady, setAuthRememberPreference } from "@/lib/firebase";
import { supabase } from "@/integrations/supabase/client";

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
  /** Always false now - kept for backwards compatibility with components that checked it. */
  isDemo: boolean;
  profile: UserProfile | null;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  loginWithGoogle: (rememberMe?: boolean) => Promise<void>;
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

/** Load the caller's role from Supabase via the secure-write edge function. */
const fetchRole = async (idToken: string): Promise<string> => {
  try {
    const { data, error } = await supabase.functions.invoke("secure-write", {
      body: { type: "roles.me" },
      headers: { "x-firebase-token": idToken },
    });
    if (error) return "creator";
    return (data as any)?.role || "creator";
  } catch {
    return "creator";
  }
};

/** Persist editable profile fields locally in localStorage (Firestore is disabled). */
const PROFILE_KEY = "userProfile_v1";
const loadLocalProfile = (uid: string): Partial<UserProfile> => {
  try {
    const raw = localStorage.getItem(`${PROFILE_KEY}:${uid}`);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};
const saveLocalProfile = (uid: string, data: Partial<UserProfile>) => {
  try {
    localStorage.setItem(`${PROFILE_KEY}:${uid}`, JSON.stringify(data));
  } catch {}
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

  // Inactivity auto-logout: sign out only if the user has not interacted
  // with the app for this many days. Otherwise sessions persist forever
  // (Firebase uses local/IndexedDB persistence — see src/lib/firebase.ts).
  const INACTIVITY_DAYS = 30;
  const INACTIVITY_MS = INACTIVITY_DAYS * 24 * 60 * 60 * 1000;
  const ACTIVITY_KEY = "lastActivityAt_v1";

  useEffect(() => {
    const markActive = () => {
      try { localStorage.setItem(ACTIVITY_KEY, String(Date.now())); } catch {}
    };
    // Seed on mount so a fresh visit counts as activity.
    markActive();
    const events: string[] = [
      "click", "keydown", "mousemove", "scroll", "touchstart", "visibilitychange", "focus",
    ];
    events.forEach((e) => window.addEventListener(e, markActive, { passive: true } as any));

    // Check inactivity on load and every 5 minutes while the tab is open.
    const checkInactivity = async () => {
      try {
        const raw = localStorage.getItem(ACTIVITY_KEY);
        const last = raw ? parseInt(raw, 10) : Date.now();
        if (auth.currentUser && Date.now() - last > INACTIVITY_MS) {
          await signOut(auth);
        }
      } catch {}
    };
    checkInactivity();
    const interval = window.setInterval(checkInactivity, 5 * 60 * 1000);

    return () => {
      events.forEach((e) => window.removeEventListener(e, markActive as any));
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    let unsub: (() => void) | undefined;
    let cancelled = false;

    const onUser = async (fbUser: FirebaseUser | null) => {
      try {
        console.log("[Auth] onAuthStateChanged fired:", fbUser ? `user=${fbUser.uid} email=${fbUser.email}` : "null");
        if (fbUser) {
          const authUser = toAuthUser(fbUser);
          setUser(authUser);
          const local = loadLocalProfile(fbUser.uid);
          const idToken = await fbUser.getIdToken();
          const role = await fetchRole(idToken);
          const p: UserProfile = {
            name: local.name || fbUser.displayName || "",
            email: fbUser.email || "",
            description: local.description || "",
            profileImage: local.profileImage || fbUser.photoURL || "",
            link: local.link || "",
            role,
            createdAt: local.createdAt || new Date().toISOString(),
          };
          setProfile(p);
        } else {
          setUser(null);
          setProfile(null);
        }
      } finally {
        setLoading(false);
      }
    };

    // Wait for IndexedDB/localStorage persistence to be applied before
    // subscribing — otherwise the first callback can fire with `null` on
    // cold loads and force users to re-login on every refresh.
    authReady.then(() => {
      if (cancelled) return;
      console.log("[Auth] authReady resolved, currentUser =", auth.currentUser?.uid || "null");
      unsub = onAuthStateChanged(auth, onUser);
    }).catch((e) => console.error("[Auth] authReady FAILED:", e));

    return () => {
      cancelled = true;
      if (unsub) unsub();
    };
  }, []);

  const login = async (email: string, password: string, rememberMe = true) => {
    await setAuthRememberPreference(rememberMe);
    await signInWithEmailAndPassword(auth, email, password);
  };

  const signup = async (email: string, password: string, name: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (cred.user && name) {
      await updateFirebaseProfile(cred.user, { displayName: name });
    }
    if (cred.user) {
      saveLocalProfile(cred.user.uid, {
        name, email, description: "", profileImage: "", link: "",
        createdAt: new Date().toISOString(),
      });
    }
  };

  const loginWithGoogle = async (rememberMe = true) => {
    await setAuthRememberPreference(rememberMe);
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
    saveLocalProfile(user.uid, next);
    setProfile(next);
  };

  const refreshProfile = async () => {
    if (!user || !auth.currentUser) return;
    const idToken = await auth.currentUser.getIdToken();
    const role = await fetchRole(idToken);
    setProfile((prev) => (prev ? { ...prev, role } : prev));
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
