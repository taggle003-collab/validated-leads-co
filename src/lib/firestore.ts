// Supabase-backed data layer (replaces localStorage)
import { supabase } from "@/integrations/supabase/client";
import { secureWrite } from "@/lib/secureWrite";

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
  logoUrl?: string | null;
  status: "active" | "launched" | "draft";
  userId: string;
  createdAt: string;
}

const rowToProject = (row: any): Project => ({
  id: row.id,
  name: row.name,
  description: row.description,
  slug: row.slug,
  earlyAccessDate: row.early_access_date || "",
  launchDate: row.launch_date || "",
  tagline: row.tagline,
  features: row.features || [],
  websiteUrl: row.website_url,
  category: row.category,
  logoUrl: row.logo_url || null,
  status: row.status,
  userId: row.user_id,
  createdAt: row.created_at,
});

export const createProject = async (userId: string, data: Omit<Project, "id" | "userId" | "createdAt" | "status">) => {
  // user_id is forced server-side from the verified Firebase token; the param is kept for API compatibility.
  void userId;
  const res = await secureWrite<{ id: string }>({
    type: "project.create",
    payload: {
      name: data.name,
      description: data.description,
      slug: data.slug,
      early_access_date: data.earlyAccessDate || null,
      launch_date: data.launchDate || null,
      tagline: data.tagline,
      features: data.features,
      website_url: data.websiteUrl,
      category: data.category,
      logo_url: data.logoUrl || null,
      status: "active",
    },
  });
  return res.id;
};

export const getUserProjects = async (userId: string) => {
  void userId; // server derives owner from verified Firebase token
  const res = await secureWrite<{ projects: any[] }>({ type: "project.listMine" });
  return (res.projects || []).map(rowToProject);
};

export const getProject = async (projectId: string) => {
  // UUID check
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(projectId)) return null;
  const { data, error } = await supabase.rpc("get_public_project_by_id", { p_id: projectId });
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  return row ? rowToProject({ ...row, user_id: "" }) : null;
};

export const getProjectBySlug = async (slug: string) => {
  const { data, error } = await supabase.rpc("get_public_project_by_slug", { p_slug: slug });
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  return row ? rowToProject({ ...row, user_id: "" }) : null;
};

export const updateProject = async (projectId: string, data: Partial<Project>) => {
  const update: any = {};
  if (data.name !== undefined) update.name = data.name;
  if (data.description !== undefined) update.description = data.description;
  if (data.slug !== undefined) update.slug = data.slug;
  if (data.earlyAccessDate !== undefined) update.early_access_date = data.earlyAccessDate;
  if (data.launchDate !== undefined) update.launch_date = data.launchDate;
  if (data.tagline !== undefined) update.tagline = data.tagline;
  if (data.features !== undefined) update.features = data.features;
  if (data.websiteUrl !== undefined) update.website_url = data.websiteUrl;
  if (data.category !== undefined) update.category = data.category;
  if (data.logoUrl !== undefined) update.logo_url = data.logoUrl;
  if (data.status !== undefined) update.status = data.status;
  await secureWrite({ type: "project.update", projectId, payload: update });
};

export const deleteProject = async (projectId: string) => {
  await secureWrite({ type: "project.delete", projectId });
};

// === WAITLIST SIGNUPS ===
export interface WaitlistSignup {
  id: string;
  projectId: string;
  email: string;
  plan: "paid" | "free";
  createdAt: string;
}

const rowToSignup = (row: any): WaitlistSignup => ({
  id: row.id,
  projectId: row.project_id,
  email: row.email,
  plan: row.plan,
  createdAt: row.created_at,
});

export const addWaitlistSignup = async (projectId: string, email: string, plan: "paid" | "free") => {
  let visitor_id: string | null = null;
  try {
    const { getOrCreateVisitorId } = await import("@/lib/visitor");
    visitor_id = getOrCreateVisitorId();
  } catch {}
  // Direct client inserts are restricted by RLS to plan = 'free'. "paid"
  // signups are created exclusively server-side (Dodo webhook /
  // sync-dodo-payment) after a real payment is confirmed. We hard-force
  // 'free' here so a tampered call can never even attempt a paid insert.
  const { data, error } = await supabase.from("waitlist_signups").insert({
    project_id: projectId,
    email,
    plan: "free",
    visitor_id,
  }).select("id").single();
  if (error) throw error;
  return data.id;
};

export const getProjectSignups = async (projectId: string) => {
  const { rows } = await secureWrite<{ rows: any[] }>({ type: "signups.listByProject", projectId });
  return (rows || []).map(rowToSignup);
};

export const getUserAllSignups = async (userId: string) => {
  const { rows } = await secureWrite<{ rows: any[] }>({ type: "signups.listMine" });
  return (rows || []).map(rowToSignup);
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

const rowToPayment = (row: any): Payment => ({
  id: row.id,
  projectId: row.project_id,
  email: row.email,
  amount: Number(row.amount),
  status: row.status,
  provider: row.provider,
  providerId: row.provider_id,
  createdAt: row.created_at,
});

// Payment writes are handled server-side via edge functions
// (create-checkout, dodo-webhook, sync-dodo-payment) using the service role.
// Direct client inserts are blocked by RLS.

export const getUserPayments = async (userId: string) => {
  const { rows } = await secureWrite<{ rows: any[] }>({ type: "payments.listMine" });
  return (rows || []).map(rowToPayment);
};

export const getProjectPayments = async (projectId: string) => {
  const { rows } = await secureWrite<{ rows: any[] }>({ type: "payments.listByProject", projectId });
  return (rows || []).map(rowToPayment);
};

// === STATS HELPERS ===
export const getProjectStats = async (projectId: string) => {
  // Public stats (counts only) come from a public edge endpoint that does
  // not require auth — safe because no PII is returned.
  const { data, error } = await supabase.functions.invoke("public-project-stats", {
    body: { projectId },
  });
  if (error) throw error;
  return data as { total: number; paid: number; free: number; conversion: string };
};

// === EMAIL HELPERS ===
export const getProjectEmails = async (projectId: string, target: "all" | "paid" | "free" = "all") => {
  const { emails } = await secureWrite<{ emails: string[] }>({
    type: "signups.emailsByProject",
    projectId,
    target,
  });
  return emails || [];
};
