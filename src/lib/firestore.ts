import {
  collection, doc, addDoc, updateDoc, deleteDoc, getDocs, getDoc,
  query, where, orderBy, serverTimestamp, Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

// === PROJECTS ===
export interface Project {
  id: string;
  name: string;
  description: string;
  slug: string;
  earlyAccessDate: string;
  launchDate: string;
  status: "active" | "launched" | "draft";
  userId: string;
  createdAt: Timestamp;
}

export const createProject = async (userId: string, data: Omit<Project, "id" | "userId" | "createdAt" | "status">) => {
  const ref = await addDoc(collection(db, "projects"), {
    ...data,
    userId,
    status: "active",
    createdAt: serverTimestamp(),
  });
  return ref.id;
};

export const getUserProjects = async (userId: string) => {
  const q = query(collection(db, "projects"), where("userId", "==", userId), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Project));
};

export const getProject = async (projectId: string) => {
  const snap = await getDoc(doc(db, "projects", projectId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Project;
};

export const updateProject = async (projectId: string, data: Partial<Project>) => {
  await updateDoc(doc(db, "projects", projectId), data);
};

export const deleteProject = async (projectId: string) => {
  await deleteDoc(doc(db, "projects", projectId));
};

// === WAITLIST SIGNUPS ===
export interface WaitlistSignup {
  id: string;
  projectId: string;
  email: string;
  plan: "paid" | "free";
  createdAt: Timestamp;
}

export const addWaitlistSignup = async (projectId: string, email: string, plan: "paid" | "free") => {
  const ref = await addDoc(collection(db, "waitlist_signups"), {
    projectId,
    email,
    plan,
    createdAt: serverTimestamp(),
  });
  return ref.id;
};

export const getProjectSignups = async (projectId: string) => {
  const q = query(collection(db, "waitlist_signups"), where("projectId", "==", projectId), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as WaitlistSignup));
};

export const getUserAllSignups = async (userId: string) => {
  const projects = await getUserProjects(userId);
  const projectIds = projects.map((p) => p.id);
  if (projectIds.length === 0) return [];
  // Firestore 'in' supports up to 30
  const chunks = [];
  for (let i = 0; i < projectIds.length; i += 30) chunks.push(projectIds.slice(i, i + 30));
  const all: WaitlistSignup[] = [];
  for (const chunk of chunks) {
    const q = query(collection(db, "waitlist_signups"), where("projectId", "in", chunk), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    all.push(...snap.docs.map((d) => ({ id: d.id, ...d.data() } as WaitlistSignup)));
  }
  return all;
};

// === PAYMENTS ===
export interface Payment {
  id: string;
  projectId: string;
  email: string;
  amount: number;
  status: "completed" | "pending" | "failed";
  provider: string;
  providerId?: string;
  createdAt: Timestamp;
}

export const addPayment = async (data: Omit<Payment, "id" | "createdAt">) => {
  const ref = await addDoc(collection(db, "payments"), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return ref.id;
};

export const getUserPayments = async (userId: string) => {
  const projects = await getUserProjects(userId);
  const projectIds = projects.map((p) => p.id);
  if (projectIds.length === 0) return [];
  const chunks = [];
  for (let i = 0; i < projectIds.length; i += 30) chunks.push(projectIds.slice(i, i + 30));
  const all: Payment[] = [];
  for (const chunk of chunks) {
    const q = query(collection(db, "payments"), where("projectId", "in", chunk), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    all.push(...snap.docs.map((d) => ({ id: d.id, ...d.data() } as Payment)));
  }
  return all;
};

export const getProjectPayments = async (projectId: string) => {
  const q = query(collection(db, "payments"), where("projectId", "==", projectId), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Payment));
};

// === STATS HELPERS ===
export const getProjectStats = async (projectId: string) => {
  const signups = await getProjectSignups(projectId);
  const total = signups.length;
  const paid = signups.filter((s) => s.plan === "paid").length;
  const free = total - paid;
  const conversion = total > 0 ? ((paid / total) * 100).toFixed(1) : "0";
  return { total, paid, free, conversion };
};
