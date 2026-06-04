import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ArrowLeft, Save, Eye, Sparkles, Loader2, Upload, X } from "lucide-react";
import RichTextEditor from "@/components/dashboard/RichTextEditor";
import {
  createPost, getPostById, slugify, updatePost,
  type BlogPost,
} from "@/lib/blog";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { auth } from "@/lib/firebase";
import { secureWrite } from "@/lib/secureWrite";

const AdminBlogEditor = () => {
  const { id } = useParams<{ id: string }>();
  const isNew = !id || id === "new";
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [searchParams] = useSearchParams();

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
  const [aiTopic, setAiTopic] = useState("");
  const [generating, setGenerating] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  // Prefill AI topic from ?topic= query param (e.g. from SEO tab)
  useEffect(() => {
    if (!isNew) return;
    const t = searchParams.get("topic");
    if (t) setAiTopic(t);
  }, [isNew, searchParams]);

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

  const generateWithAI = async () => {
    const topic = aiTopic.trim();
    if (!topic) { toast.error("Enter a topic first"); return; }
    const fbUser = auth.currentUser;
    if (!fbUser) { toast.error("You must be signed in"); return; }
    setGenerating(true);
    const t = toast.loading("AI is writing your post… (this can take 20-40s)");
    try {
      const idToken = await fbUser.getIdToken();
      const { data, error } = await supabase.functions.invoke("generate-blog-post", {
        body: { topic },
        headers: { "x-firebase-token": idToken },
      });
      if (error) throw new Error((data as any)?.error || error.message);
      if ((data as any)?.error) throw new Error((data as any).error);
      const d = data as { title: string; slug: string; excerpt: string; body_html: string };
      setTitle(d.title);
      setSlug(d.slug);
      setExcerpt(d.excerpt);
      setBodyHtml(d.body_html);
      toast.success("Draft generated. Review and save when ready.", { id: t });
    } catch (e: any) {
      toast.error(e?.message || "Failed to generate post", { id: t });
    } finally {
      setGenerating(false);
    }
  };

  const handleCoverUpload = async (file: File) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image too large (max 5MB)");
      return;
    }
    if (!file.type.startsWith("image/")) {
      toast.error("Please pick an image file");
      return;
    }
    setUploadingCover(true);
    try {
      const buf = await file.arrayBuffer();
      let binary = "";
      const bytes = new Uint8Array(buf);
      for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
      const base64 = btoa(binary);
      const ext = (file.name.split(".").pop() || "png").toLowerCase();
      const res = await secureWrite<{ url: string }>({
        type: "blog.uploadCover",
        fileBase64: base64,
        contentType: file.type,
        ext,
      });
      setCoverImageUrl(res.url);
      toast.success("Cover uploaded");
    } catch (e: any) {
      toast.error(e?.message || "Upload failed");
    } finally {
      setUploadingCover(false);
    }
  };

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
          <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Sparkles className="h-4 w-4 text-primary" />
              Generate with AI
            </div>
            <p className="text-xs text-muted-foreground">
              Enter a topic. Each generation produces a fresh, original 1000-1500 word
              draft in friendly-but-professional tone. Review and edit before publishing.
            </p>
            <div className="flex gap-2">
              <Input
                value={aiTopic}
                onChange={(e) => setAiTopic(e.target.value)}
                placeholder="e.g. How $1 paid waitlists filter real customers"
                className="bg-secondary border-border"
                disabled={generating}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); generateWithAI(); } }}
              />
              <Button onClick={generateWithAI} disabled={generating || !aiTopic.trim()}>
                {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                <span className="ml-2">{generating ? "Writing…" : "Generate"}</span>
              </Button>
            </div>
          </div>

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
              <Label>Cover image</Label>
              <p className="text-[11px] text-muted-foreground mt-1 mb-2">
                Upload a JPG, PNG, WebP or GIF (max 5MB). Used for the article header and og:image — boosts SEO &amp; social previews on useroath.com.
              </p>
              {coverImageUrl ? (
                <div className="space-y-2">
                  <div className="relative rounded-lg overflow-hidden border border-border">
                    <img src={coverImageUrl} alt="Cover preview" className="w-full h-32 object-cover" />
                    <button
                      type="button"
                      onClick={() => setCoverImageUrl("")}
                      className="absolute top-1.5 right-1.5 h-7 w-7 rounded-full bg-background/80 backdrop-blur border border-border flex items-center justify-center hover:bg-background"
                      aria-label="Remove cover"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <label className="flex items-center justify-center gap-2 text-xs cursor-pointer rounded-lg border border-dashed border-border bg-secondary/40 py-2 hover:bg-secondary transition-colors">
                    {uploadingCover ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                    <span>{uploadingCover ? "Uploading…" : "Replace image"}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      className="hidden"
                      disabled={uploadingCover}
                      onChange={(e) => { const f = e.target.files?.[0]; if (f) handleCoverUpload(f); e.target.value = ""; }}
                    />
                  </label>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center gap-2 cursor-pointer rounded-xl border border-dashed border-border bg-secondary/40 py-8 hover:bg-secondary transition-colors">
                  {uploadingCover ? (
                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  ) : (
                    <Upload className="h-5 w-5 text-muted-foreground" />
                  )}
                  <span className="text-xs text-muted-foreground">
                    {uploadingCover ? "Uploading…" : "Click to upload cover image"}
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    className="hidden"
                    disabled={uploadingCover}
                    onChange={(e) => { const f = e.target.files?.[0]; if (f) handleCoverUpload(f); e.target.value = ""; }}
                  />
                </label>
              )}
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
