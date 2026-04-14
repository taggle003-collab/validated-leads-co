import type { Project } from "@/lib/firestore";

const DEMO_EARLY_ACCESS_DATE = "2026-05-01";
const DEMO_LAUNCH_DATE = "2026-05-15";

const toBase64Url = (value: string) => {
  const bytes = new TextEncoder().encode(value);
  let binary = "";

  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });

  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
};

const fromBase64Url = (value: string) => {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));

  return new TextDecoder().decode(bytes);
};

export const createDemoProject = (projectId = "demo"): Project => ({
  id: projectId,
  name: "Validated Waitlist",
  description:
    "A clean pre-launch waitlist page that explains the product clearly, captures free emails, and offers a $1 early-access tier for buyers with real intent.",
  slug: "validated-waitlist",
  earlyAccessDate: DEMO_EARLY_ACCESS_DATE,
  launchDate: DEMO_LAUNCH_DATE,
  tagline: "Collect serious buyers before you build.",
  features: [
    "$1 paid early access for your highest-intent users",
    "Free email signup for launch-day access",
    "Simple product explanation with clear benefits",
    "Shareable waitlist page you can send anywhere",
  ],
  websiteUrl: "",
  category: "SaaS",
  status: "active",
  userId: "demo-preview",
  createdAt: new Date().toISOString(),
});

const normalizeProject = (projectId: string, value: Partial<Project>): Project => {
  const fallback = createDemoProject(projectId);

  return {
    ...fallback,
    id: projectId,
    name: value.name?.trim() || fallback.name,
    description: value.description?.trim() || fallback.description,
    slug: value.slug?.trim() || fallback.slug,
    earlyAccessDate: value.earlyAccessDate || fallback.earlyAccessDate,
    launchDate: value.launchDate || fallback.launchDate,
    tagline: value.tagline?.trim() || fallback.tagline,
    features: Array.isArray(value.features) && value.features.length > 0
      ? value.features.filter((feature): feature is string => typeof feature === "string" && feature.trim().length > 0)
      : fallback.features,
    websiteUrl: value.websiteUrl?.trim() || "",
    category: value.category?.trim() || fallback.category,
    status: value.status === "draft" || value.status === "launched" ? value.status : "active",
    userId: value.userId?.trim() || fallback.userId,
    createdAt: value.createdAt || fallback.createdAt,
  };
};

export const encodeProjectPreview = (project: Project | null) => {
  if (!project) return "";

  return toBase64Url(
    JSON.stringify({
      name: project.name,
      description: project.description,
      slug: project.slug,
      earlyAccessDate: project.earlyAccessDate,
      launchDate: project.launchDate,
      tagline: project.tagline,
      features: project.features,
      websiteUrl: project.websiteUrl,
      category: project.category,
      status: project.status,
      userId: project.userId,
      createdAt: project.createdAt,
    }),
  );
};

export const decodeProjectPreview = (preview: string | null, projectId: string) => {
  if (!preview) return null;

  try {
    const parsed = JSON.parse(fromBase64Url(preview)) as Partial<Project>;
    return normalizeProject(projectId, parsed);
  } catch {
    return null;
  }
};