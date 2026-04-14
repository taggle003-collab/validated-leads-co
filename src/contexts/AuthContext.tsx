import React, { createContext, useContext, useState, ReactNode } from "react";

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
  user: { uid: string; displayName: string; email: string } | null;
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

const DEMO_USER = { uid: "demo", displayName: "Demo User", email: "demo@example.com" };

const loadProfile = (): UserProfile => {
  try {
    const saved = localStorage.getItem("wl_profile");
    if (saved) return JSON.parse(saved);
  } catch {}
  return {
    name: "Demo User",
    email: "demo@example.com",
    description: "This is a demo account for preview purposes.",
    profileImage: "",
    link: "",
    role: "creator",
    createdAt: null,
  };
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  // Always in demo mode for now — Firebase auth removed temporarily
  const [profile, setProfile] = useState<UserProfile>(loadProfile);

  const updateUserProfile = async (data: Partial<UserProfile>) => {
    const updated = { ...profile, ...data };
    setProfile(updated);
    localStorage.setItem("wl_profile", JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider
      value={{
        user: DEMO_USER as any,
        loading: false,
        isDemo: true,
        profile,
        login: async () => {},
        signup: async () => {},
        loginWithGoogle: async () => {},
        logout: async () => { /* will implement later */ },
        resetPassword: async () => {},
        updateUserProfile,
        refreshProfile: async () => {},
        enableDemoMode: () => {},
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
