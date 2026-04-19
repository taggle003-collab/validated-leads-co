import { supabase } from "@/integrations/supabase/client";

export interface CustomDomain {
  id: string;
  projectId: string;
  domain: string;
  verificationToken: string;
  verified: boolean;
  verifiedAt: string | null;
  lastCheckedAt: string | null;
  lastError: string | null;
  createdAt: string;
}

const rowToDomain = (row: any): CustomDomain => ({
  id: row.id,
  projectId: row.project_id,
  domain: row.domain,
  verificationToken: row.verification_token,
  verified: row.verified,
  verifiedAt: row.verified_at,
  lastCheckedAt: row.last_checked_at,
  lastError: row.last_error,
  createdAt: row.created_at,
});

const normalizeDomain = (raw: string) =>
  raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "")
    .replace(/^www\./, "");

export const isValidDomain = (raw: string) => {
  const d = normalizeDomain(raw);
  // Basic FQDN validation: at least one dot, valid characters
  return /^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i.test(d);
};

export const addCustomDomain = async (projectId: string, rawDomain: string) => {
  const domain = normalizeDomain(rawDomain);
  if (!isValidDomain(domain)) throw new Error("Enter a valid domain like waitlist.example.com");

  const { data, error } = await supabase
    .from("custom_domains")
    .insert({ project_id: projectId, domain })
    .select("*")
    .single();
  if (error) {
    if (error.code === "23505") throw new Error("This domain is already connected to a project");
    throw error;
  }
  return rowToDomain(data);
};

export const getDomainsForProject = async (projectId: string) => {
  const { data, error } = await supabase
    .from("custom_domains")
    .select("*")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []).map(rowToDomain);
};

export const getProjectIdForHostname = async (hostname: string): Promise<string | null> => {
  const domain = normalizeDomain(hostname);
  const { data } = await supabase
    .from("custom_domains")
    .select("project_id, verified")
    .eq("domain", domain)
    .eq("verified", true)
    .maybeSingle();
  return data?.project_id || null;
};

export const deleteCustomDomain = async (id: string) => {
  const { error } = await supabase.from("custom_domains").delete().eq("id", id);
  if (error) throw error;
};

export const verifyCustomDomain = async (id: string) => {
  const { data, error } = await supabase.functions.invoke("verify-custom-domain", {
    body: { domainId: id },
  });
  if (error) throw error;
  return data as { verified: boolean; error?: string };
};

export { normalizeDomain };
