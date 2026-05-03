import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ArrowLeft, Save, Eye } from "lucide-react";
import RichTextEditor from "@/components/dashboard/RichTextEditor";
import {
  createPost, getPostById, slugify, updatePost,
  type BlogPost,
} from "@/lib/blog";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

const AdminBlogEditor = () => {
  const { id } = useParams<{ id: string }>();
  const isNew = !id || id === "new";
  const navigate = useNavigate();
  const { user, profile } = useAuth();

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [bodyHtml, setBodyHtml] = useState("");
  const [published, setPublished] = useState(false);
  const [scheduledFor, setScheduledFor] = useState<string>(""); // datetime-local string
  const [original, setOriginal] = useState<BlogPost | null>(null);

  useEffect(() => {
    if (isNew) return;
    (async () => {
      try {
        const p = await getPostById(id!);
        if (!p) { toast.error("Post not found"); navigate("/dashboard/admin/blog"); return; }
        setOriginal(p);
        setTitle(p.title);
        setSlug(p.slug);
        setExcerpt(p.excerpt);
        setCoverImageUrl(p.coverImageUrl || "");
        setBodyHtml(p.bodyHtml);
        setPublished(p.status === "published");
        if (p.scheduledFor) {
          const d = new Date(p.scheduledFor);
          const pad = (n: number) => String(n).padStart(2, "0");
          setScheduledFor(`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`);
        }
      } catch (e: any) {
        toast.error(e?.message || "Failed to load");
      } finally {
        setLoading(false);
      }
    })();
  }, [id, isNew, navigate]);

  // Auto-fill slug from title for new posts
  useEffect(() => {
    if (isNew && title && !slug) setSlug(slugify(title));
  }, [title, isNew, slug]);

  const save = async (publishOverride?: boolean) => {
    if (!title.trim()) { toast.error("Title is required"); return; }
    if (!slug.trim()) { toast.error("Slug is required"); return; }
    if (!bodyHtml.trim() || bodyHtml === "<p></p>") { toast.error("Body cannot be empty"); return; }

    setSaving(true);
    const wantPublish = (publishOverride ?? published);
    const scheduleIso = scheduledFor ? new Date(scheduledFor).toISOString() : null;
    const status = wantPublish ? "published" : "draft";
    try {
      if (isNew) {
        const newId = await createPost({
          title, slug: slugify(slug), excerpt, bodyHtml,
          coverImageUrl: coverImageUrl || null,
          authorName: profile?.name || user?.displayName || "UserOath Team",
          authorId: user?.uid || null,
          status,
          scheduledFor: !wantPublish ? scheduleIso : null,
        });
        toast.success(status === "published" ? "Post published" : "Draft saved");
        navigate(`/dashboard/admin/blog/${newId}`);
      } else {
        await updatePost(id!, {
          title, slug: slugify(slug), excerpt, bodyHtml,
          coverImageUrl: coverImageUrl || null,
          status,
          scheduledFor: !wantPublish ? scheduleIso : null,
        });
        toast.success(status === "published" ? "Post published" : "Saved");
        if (publishOverride !== undefined) setPublished(publishOverride);
      }
    } catch (e: any) {
      const msg = e?.message || "Failed to save";
      if (msg.includes("duplicate") || msg.includes("unique")) {
        toast.error("That slug is already in use. Pick a different one.");
      } else {
        toast.error(msg);
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-sm text-muted-foreground">Loading post…</div>;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard/admin/blog")}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to posts
        </Button>
        <div className="flex items-center gap-3">
          {!isNew && original?.status === "published" && (
            <Button asChild variant="outline" size="sm">
              <a href={`/blog/${slug}`} target="_blank" rel="noreferrer"><Eye className="h-4 w-4 mr-2" /> View live</a>
            </Button>
          )}
          <div className="flex items-center gap-2">
            <Switch id="publish-toggle" checked={published} onCheckedChange={setPublished} />
            <Label htmlFor="publish-toggle" className="text-sm cursor-pointer">
              {published ? "Published" : "Draft"}
            </Label>
          </div>
          <Button onClick={() => save()} disabled={saving}>
            <Save className="h-4 w-4 mr-2" /> {saving ? "Saving…" : "Save"}
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <Card className="glass rounded-2xl border-border p-5 space-y-4">
          <div>
            <Label>Title</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="A killer headline"
              className="text-lg mt-1.5 bg-secondary border-border"
            />
          </div>
          <div>
            <Label>Body</Label>
            <div className="mt-1.5">
              <RichTextEditor value={bodyHtml} onChange={setBodyHtml} placeholder="Write your post…" />
            </div>
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="glass rounded-2xl border-border p-5 space-y-4">
            <div>
              <Label>URL slug</Label>
              <div className="text-xs text-muted-foreground mb-1.5">
                useroath.com/blog/<span className="text-foreground">{slug || "your-slug"}</span>
              </div>
              <Input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="my-post-slug"
                className="bg-secondary border-border font-mono text-sm"
              />
            </div>
            <div>
              <Label>Excerpt</Label>
              <Textarea
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Short summary shown on the blog index and used as meta description."
                className="bg-secondary border-border mt-1.5"
                rows={4}
              />
            </div>
            <div>
              <Label>Cover image URL</Label>
              <Input
                value={coverImageUrl}
                onChange={(e) => setCoverImageUrl(e.target.value)}
                placeholder="https://…"
                className="bg-secondary border-border mt-1.5"
              />
            </div>
            <div>
              <Label>Schedule publish (optional)</Label>
              <Input
                type="datetime-local"
                value={scheduledFor}
                onChange={(e) => setScheduledFor(e.target.value)}
                className="bg-secondary border-border mt-1.5"
                disabled={published}
              />
              <p className="text-[11px] text-muted-foreground mt-1">
                {published
                  ? "Already published."
                  : scheduledFor
                    ? "Will auto-publish at the chosen time."
                    : "Leave empty to keep as draft."}
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminBlogEditor;
