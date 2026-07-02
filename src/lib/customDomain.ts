import { supabase } from "@/integrations/supabase/client";
import { secureWrite } from "@/lib/secureWrite";
import { auth } from "@/lib/firebase";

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

  const res = await secureWrite<{ domain: any }>({
    type: "domain.create",
    projectId,
    domain,
  });
  return rowToDomain(res.domain);
};

export const getDomainsForProject = async (projectId: string) => {
  const { rows } = await secureWrite<{ rows: any[] }>({
    type: "domain.listByProject",
    projectId,
  });
  return (rows || []).map(rowToDomain);
};

export const getProjectIdForHostname = async (hostname: string): Promise<string | null> => {
  const domain = normalizeDomain(hostname);
  const { data, error } = await supabase.rpc("get_project_id_for_hostname", {
    p_hostname: domain,
  });
  if (error) return null;
  return (data as string | null) || null;
};

export const deleteCustomDomain = async (id: string) => {
  await secureWrite({ type: "domain.delete", domainId: id });
};

export const verifyCustomDomain = async (id: string) => {
  const idToken = await auth.currentUser?.getIdToken();
  if (!idToken) throw new Error("You must be signed in.");
  const { data, error } = await supabase.functions.invoke("verify-custom-domain", {
    body: { domainId: id },
    headers: { "x-firebase-token": idToken },
  });
  if (error) throw error;
  return data as { verified: boolean; error?: string };
};

export { normalizeDomain };

/**
 * Build the public waitlist URL for a project.
 *
 * Strategy: use a subdomain on the current platform host whenever possible,
 * e.g. `myproduct.myappname.com`. On hosts that don't support arbitrary
 * subdomains (localhost, Lovable preview URLs with hashed prefixes), fall
 * back to the path form `/waitlist/<slug>`.
 *
 * Creators can also connect their own domain via the custom domain flow,
 * which is handled separately in `HostnameRouter`.
 */
/**
 * The public platform apex used for generating waitlist subdomain URLs.
 * Always points to useroath.com regardless of where the dashboard is being
 * viewed from (Lovable preview, localhost, etc.).
 */
const PLATFORM_APEX = "useroath.com";

export const getWaitlistUrl = (slug: string): string => {
  const cleanSlug = (slug || "").toLowerCase().replace(/[^a-z0-9-]/g, "") || slug;
  // Use path-based URLs on www.useroath.com so links shared from the
  // dashboard work for end users, regardless of where the dashboard itself
  // is being viewed (Lovable preview, custom domain, localhost, etc.).
  return `https://www.${PLATFORM_APEX}/${cleanSlug}`;
};

/**
 * Subdomains require a wildcard DNS + SSL setup, which we only have on a
 * proper public platform domain. Localhost and Lovable preview hosts use a
 * hashed prefix (e.g. `id-preview--<uuid>.lovable.app`) that we cannot
 * extend, so we fall back to path-based URLs there.
 */
export const canUseSubdomainForHost = (hostname: string): boolean => {
  if (!hostname) return false;
  if (hostname === "localhost" || hostname === "127.0.0.1") return false;
  if (hostname.endsWith(".lovable.app") || hostname.endsWith(".lovable.dev")) return false;
  // Only apex-style domains (one dot or apex.tld) get auto subdomains.
  return hostname.split(".").length >= 2;
};

/**
 * If the current hostname is `<slug>.<platform-apex>`, return the slug part.
 * Used by `HostnameRouter` to render a waitlist directly from a subdomain.
 */
export const getSlugFromSubdomain = (hostname: string, platformApex: string): string | null => {
  if (!hostname || !platformApex) return null;
  const h = hostname.toLowerCase();
  const apex = platformApex.toLowerCase();
  if (h === apex || h === `www.${apex}`) return null;
  if (!h.endsWith(`.${apex}`)) return null;
  const sub = h.slice(0, -1 - apex.length);
  // Only single-label subdomains (no further dots) are treated as project slugs.
  if (!sub || sub.includes(".")) return null;
  return sub;
};
