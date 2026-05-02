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
      status: "active",
    },
  });
  return res.id;
};

export const getUserProjects = async (userId: string) => {
  const { data, error } = await supabase.from("projects").select("*").eq("user_id", userId).order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []).map(rowToProject);
};

export const getProject = async (projectId: string) => {
  // UUID check
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(projectId)) return null;
  const { data, error } = await supabase.from("projects").select("*").eq("id", projectId).maybeSingle();
  if (error) throw error;
  return data ? rowToProject(data) : null;
};

export const getProjectBySlug = async (slug: string) => {
  const { data, error } = await supabase.from("projects").select("*").eq("slug", slug).maybeSingle();
  if (error) throw error;
  return data ? rowToProject(data) : null;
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
  const { data, error } = await supabase.from("waitlist_signups").insert({
    project_id: projectId,
    email,
    plan,
  }).select("id").single();
  if (error) throw error;
  return data.id;
};

export const getProjectSignups = async (projectId: string) => {
  const { data, error } = await supabase.from("waitlist_signups").select("*").eq("project_id", projectId).order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []).map(rowToSignup);
};

export const getUserAllSignups = async (userId: string) => {
  const projects = await getUserProjects(userId);
  if (projects.length === 0) return [];
  const ids = projects.map((p) => p.id);
  const { data, error } = await supabase.from("waitlist_signups").select("*").in("project_id", ids).order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []).map(rowToSignup);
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

export const addPayment = async (data: Omit<Payment, "id" | "createdAt">) => {
  const { data: row, error } = await supabase.from("payments").insert({
    project_id: data.projectId,
    email: data.email,
    amount: data.amount,
    status: data.status,
    provider: data.provider,
    provider_id: data.providerId || null,
  }).select("id").single();
  if (error) throw error;
  return row.id;
};

export const getUserPayments = async (userId: string) => {
  const projects = await getUserProjects(userId);
  if (projects.length === 0) return [];
  const ids = projects.map((p) => p.id);
  const { data, error } = await supabase.from("payments").select("*").in("project_id", ids).order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []).map(rowToPayment);
};

export const getProjectPayments = async (projectId: string) => {
  const { data, error } = await supabase.from("payments").select("*").eq("project_id", projectId).order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []).map(rowToPayment);
};

// === STATS HELPERS ===
export const getProjectStats = async (projectId: string) => {
  // Use lightweight count queries instead of pulling every signup row.
  // This keeps the public waitlist page fast even with thousands of signups.
  const [{ count: totalCount }, { count: paidCount }] = await Promise.all([
    supabase
      .from("waitlist_signups")
      .select("id", { count: "exact", head: true })
      .eq("project_id", projectId),
    supabase
      .from("waitlist_signups")
      .select("id", { count: "exact", head: true })
      .eq("project_id", projectId)
      .eq("plan", "paid"),
  ]);
  const total = totalCount || 0;
  const paid = paidCount || 0;
  const free = total - paid;
  const conversion = total > 0 ? ((paid / total) * 100).toFixed(1) : "0";
  return { total, paid, free, conversion };
};

// === EMAIL HELPERS ===
export const getProjectEmails = async (projectId: string, target: "all" | "paid" | "free" = "all") => {
  let query = supabase.from("waitlist_signups").select("email").eq("project_id", projectId);
  if (target !== "all") query = query.eq("plan", target);
  const { data, error } = await query;
  if (error) throw error;
  return (data || []).map((r: any) => r.email as string);
};
