// Supabase-backed blog data layer.
import { supabase } from "@/integrations/supabase/client";
import { secureWrite } from "@/lib/secureWrite";

export type BlogStatus = "draft" | "published";

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  bodyHtml: string;
  coverImageUrl: string | null;
  authorName: string;
  authorId: string | null;
  status: BlogStatus;
  readingTime: string;
  publishedAt: string | null;
  scheduledFor: string | null;
  createdAt: string;
  updatedAt: string;
}

const rowToPost = (row: any): BlogPost => ({
  id: row.id,
  title: row.title,
  slug: row.slug,
  excerpt: row.excerpt || "",
  bodyHtml: row.body_html || "",
  coverImageUrl: row.cover_image_url || null,
  authorName: row.author_name || "UserOath Team",
  authorId: row.author_id || null,
  status: (row.status as BlogStatus) || "draft",
  readingTime: row.reading_time || "3 min read",
  publishedAt: row.published_at,
  scheduledFor: row.scheduled_for || null,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);

export const estimateReadingTime = (html: string): string => {
  const text = html.replace(/<[^>]+>/g, " ").trim();
  const words = text.split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.round(words / 200));
  return `${mins} min read`;
};

export const listPublishedPosts = async (): Promise<BlogPost[]> => {
  const { data, error } = await supabase
    .from("blog_posts")
    .select("*")
    .eq("status", "published")
    .order("published_at", { ascending: false });
  if (error) throw error;
  return (data || []).map(rowToPost);
};

export const listAllPosts = async (): Promise<BlogPost[]> => {
  const { data, error } = await supabase
    .from("blog_posts")
    .select("*")
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return (data || []).map(rowToPost);
};

export const getPostBySlug = async (slug: string): Promise<BlogPost | null> => {
  const { data, error } = await supabase
    .from("blog_posts")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  return data ? rowToPost(data) : null;
};

export const getPostById = async (id: string): Promise<BlogPost | null> => {
  const { data, error } = await supabase
    .from("blog_posts")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data ? rowToPost(data) : null;
};

export interface BlogPostInput {
  title: string;
  slug: string;
  excerpt: string;
  bodyHtml: string;
  coverImageUrl?: string | null;
  authorName?: string;
  authorId?: string | null;
  status: BlogStatus;
  scheduledFor?: string | null;
}

export const createPost = async (input: BlogPostInput): Promise<string> => {
  const reading = estimateReadingTime(input.bodyHtml);
  const res = await secureWrite<{ id: string }>({
    type: "blog.create",
    payload: {
      title: input.title,
      slug: input.slug,
      excerpt: input.excerpt,
      body_html: input.bodyHtml,
      cover_image_url: input.coverImageUrl || null,
      author_name: input.authorName || "UserOath Team",
      author_id: input.authorId || null,
      status: input.status,
      reading_time: reading,
      published_at: input.status === "published" ? new Date().toISOString() : null,
      scheduled_for: input.scheduledFor || null,
    },
  });
  return res.id;
};

export const updatePost = async (id: string, input: Partial<BlogPostInput>) => {
  const update: any = {};
  if (input.title !== undefined) update.title = input.title;
  if (input.slug !== undefined) update.slug = input.slug;
  if (input.excerpt !== undefined) update.excerpt = input.excerpt;
  if (input.bodyHtml !== undefined) {
    update.body_html = input.bodyHtml;
    update.reading_time = estimateReadingTime(input.bodyHtml);
  }
  if (input.coverImageUrl !== undefined) update.cover_image_url = input.coverImageUrl;
  if (input.authorName !== undefined) update.author_name = input.authorName;
  if (input.status !== undefined) {
    update.status = input.status;
    // Set published_at the first time we publish.
    if (input.status === "published") {
      const existing = await getPostById(id);
      if (existing && !existing.publishedAt) {
        update.published_at = new Date().toISOString();
      }
      update.scheduled_for = null;
    }
  }
  if (input.scheduledFor !== undefined) update.scheduled_for = input.scheduledFor;
  await secureWrite({ type: "blog.update", postId: id, payload: update });
};

export const deletePost = async (id: string) => {
  await secureWrite({ type: "blog.delete", postId: id });
};
