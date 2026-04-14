// localStorage-based data layer (replaces Firebase Firestore)
// Will be migrated to Supabase/Firebase later

const getStore = <T>(key: string): T[] => {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]");
  } catch { return []; }
};

const setStore = <T>(key: string, data: T[]) => {
  localStorage.setItem(key, JSON.stringify(data));
};

const genId = () => crypto.randomUUID?.() || Math.random().toString(36).slice(2);

// === PROJECTS ===
export interface Project {
  id: string;
  name: string;
  description: string;
  slug: string;
  earlyAccessDate: string;
  launchDate: string;
  tagline: string;
  features: string[];
  websiteUrl: string;
  category: string;
  status: "active" | "launched" | "draft";
  userId: string;
  createdAt: string;
}

export const createProject = async (userId: string, data: Omit<Project, "id" | "userId" | "createdAt" | "status">) => {
  const projects = getStore<Project>("wl_projects");
  const project: Project = {
    ...data,
    id: genId(),
    userId,
    status: "active",
    createdAt: new Date().toISOString(),
  };
  projects.unshift(project);
  setStore("wl_projects", projects);
  return project.id;
};

export const getUserProjects = async (userId: string) => {
  return getStore<Project>("wl_projects").filter((p) => p.userId === userId);
};

export const getProject = async (projectId: string) => {
  return getStore<Project>("wl_projects").find((p) => p.id === projectId) || null;
};

export const getProjectBySlug = async (slug: string) => {
  return getStore<Project>("wl_projects").find((p) => p.slug === slug) || null;
};

export const updateProject = async (projectId: string, data: Partial<Project>) => {
  const projects = getStore<Project>("wl_projects");
  const idx = projects.findIndex((p) => p.id === projectId);
  if (idx >= 0) {
    projects[idx] = { ...projects[idx], ...data };
    setStore("wl_projects", projects);
  }
};

export const deleteProject = async (projectId: string) => {
  setStore("wl_projects", getStore<Project>("wl_projects").filter((p) => p.id !== projectId));
};

// === WAITLIST SIGNUPS ===
export interface WaitlistSignup {
  id: string;
  projectId: string;
  email: string;
  plan: "paid" | "free";
  createdAt: string;
}

export const addWaitlistSignup = async (projectId: string, email: string, plan: "paid" | "free") => {
  const signups = getStore<WaitlistSignup>("wl_signups");
  const signup: WaitlistSignup = { id: genId(), projectId, email, plan, createdAt: new Date().toISOString() };
  signups.unshift(signup);
  setStore("wl_signups", signups);
  return signup.id;
};

export const getProjectSignups = async (projectId: string) => {
  return getStore<WaitlistSignup>("wl_signups").filter((s) => s.projectId === projectId);
};

export const getUserAllSignups = async (userId: string) => {
  const projects = await getUserProjects(userId);
  const ids = new Set(projects.map((p) => p.id));
  return getStore<WaitlistSignup>("wl_signups").filter((s) => ids.has(s.projectId));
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
  createdAt: string;
}

export const addPayment = async (data: Omit<Payment, "id" | "createdAt">) => {
  const payments = getStore<Payment>("wl_payments");
  const payment: Payment = { ...data, id: genId(), createdAt: new Date().toISOString() };
  payments.unshift(payment);
  setStore("wl_payments", payments);
  return payment.id;
};

export const getUserPayments = async (userId: string) => {
  const projects = await getUserProjects(userId);
  const ids = new Set(projects.map((p) => p.id));
  return getStore<Payment>("wl_payments").filter((p) => ids.has(p.projectId));
};

export const getProjectPayments = async (projectId: string) => {
  return getStore<Payment>("wl_payments").filter((p) => p.projectId === projectId);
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
