import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import { Sparkles, Plus, Trash2, Loader2, ExternalLink, PenLine, Search } from "lucide-react";
import { toast } from "sonner";
import { secureWrite } from "@/lib/secureWrite";
import { useNavigate } from "react-router-dom";

interface SeoKeyword {
  id: string;
  keyword: string;
  target_url: string | null;
  priority: "low" | "medium" | "high";
  status: "tracking" | "ranking" | "needs_content" | "archived";
  current_position: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

interface SeoIdea {
  title: string;
  intent: string;
  difficulty: string;
  related_keywords: string[];
  angle: string;
}

const priorityClass: Record<string, string> = {
  high: "bg-red-500/15 text-red-400 border-red-500/30",
  medium: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
  low: "bg-muted text-muted-foreground border-border",
};

const statusLabel: Record<string, string> = {
  tracking: "Tracking",
  ranking: "Ranking",
  needs_content: "Needs content",
  archived: "Archived",
};

type EditState = {
  id: string;
  keyword: string;
  target_url: string;
  priority: "low" | "medium" | "high";
  status: "tracking" | "ranking" | "needs_content" | "archived";
  current_position: string | number;
  notes: string;
};
const blank: EditState = {
  id: "",
  keyword: "",
  target_url: "",
  priority: "medium",
  status: "tracking",
  current_position: "",
  notes: "",
};

const AdminSeoTab = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<SeoKeyword[]>([]);
  const [editing, setEditing] = useState<EditState | null>(null);
  const [saving, setSaving] = useState(false);

  const [ideaKeyword, setIdeaKeyword] = useState("");
  const [ideas, setIdeas] = useState<SeoIdea[]>([]);
  const [generating, setGenerating] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await secureWrite<{ rows: SeoKeyword[] }>({ type: "seo.list" });
      setRows(res.rows || []);
    } catch (e: any) {
      toast.error(e?.message || "Failed to load keywords");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const save = async () => {
    if (!editing) return;
    const keyword = editing.keyword.trim();
    if (!keyword) { toast.error("Keyword required"); return; }
    setSaving(true);
    try {
      await secureWrite({
        type: "seo.upsert",
        id: editing.id || undefined,
        keyword,
        target_url: editing.target_url || undefined,
        priority: editing.priority,
        status: editing.status,
        current_position: editing.current_position === "" ? null : Number(editing.current_position),
        notes: editing.notes || undefined,
      });
      toast.success(editing.id ? "Keyword updated" : "Keyword added");
      setEditing(null);
      void load();
    } catch (e: any) {
      toast.error(e?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this keyword?")) return;
    try {
      await secureWrite({ type: "seo.delete", id });
      setRows((r) => r.filter((x) => x.id !== id));
      toast.success("Deleted");
    } catch (e: any) {
      toast.error(e?.message || "Delete failed");
    }
  };

  const suggest = async (keyword: string) => {
    const k = keyword.trim();
    if (!k) { toast.error("Enter a keyword first"); return; }
    setIdeaKeyword(k);
    setGenerating(true);
    setIdeas([]);
    try {
      const res = await secureWrite<{ ideas: SeoIdea[] }>({ type: "seo.suggestTopics", keyword: k, count: 6 });
      setIdeas(res.ideas || []);
      if (!res.ideas?.length) toast.error("No ideas generated");
    } catch (e: any) {
      toast.error(e?.message || "AI generation failed");
    } finally {
      setGenerating(false);
    }
  };

  const draftBlog = (title: string, keyword: string) => {
    const topic = `${title} (target keyword: ${keyword})`;
    navigate(`/dashboard/admin/blog/new?topic=${encodeURIComponent(topic)}`);
  };

  return (
    <div className="space-y-4">
      {/* Header + add */}
      <Card className="glass rounded-2xl border-border p-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Search className="h-4 w-4 text-primary" /> SEO keyword tracker
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              Track keywords you want UserOath to rank for, then let AI suggest blog posts that target them.
            </p>
          </div>
          <Button onClick={() => setEditing({ ...blank })} className="gap-2">
            <Plus className="h-4 w-4" /> Add keyword
          </Button>
        </div>
      </Card>

      {/* Keyword table */}
      <Card className="glass rounded-2xl border-border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Keyword</TableHead>
              <TableHead>Target URL</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Position</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              [...Array(3)].map((_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={6}><Skeleton className="h-5 w-full" /></TableCell>
                </TableRow>
              ))
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-sm text-muted-foreground py-8">
                  No keywords yet. Add one to start tracking.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.keyword}</TableCell>
                  <TableCell className="max-w-[220px] truncate">
                    {r.target_url ? (
                      <a href={r.target_url} target="_blank" rel="noreferrer" className="text-primary inline-flex items-center gap-1 hover:underline">
                        {r.target_url} <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : <span className="text-muted-foreground text-xs">—</span>}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={priorityClass[r.priority] || ""}>{r.priority}</Badge>
                  </TableCell>
                  <TableCell className="text-sm">{statusLabel[r.status] || r.status}</TableCell>
                  <TableCell className="text-sm">{r.current_position ?? "—"}</TableCell>
                  <TableCell className="text-right space-x-1">
                    <Button size="sm" variant="ghost" onClick={() => suggest(r.keyword)} title="Generate blog ideas">
                      <Sparkles className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setEditing({
                      id: r.id, keyword: r.keyword, target_url: r.target_url || "",
                      priority: r.priority, status: r.status,
                      current_position: r.current_position ?? "", notes: r.notes || "",
                    })}>
                      <PenLine className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="ghost" className="text-destructive" onClick={() => remove(r.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      {/* AI ideas panel */}
      <Card className="glass rounded-2xl border-border p-4 space-y-3">
        <div className="flex flex-col md:flex-row md:items-end gap-3">
          <div className="flex-1">
            <label className="text-xs uppercase tracking-wider text-muted-foreground">Generate blog ideas for any keyword</label>
            <Input
              value={ideaKeyword}
              onChange={(e) => setIdeaKeyword(e.target.value)}
              placeholder="e.g. paid waitlist for SaaS"
              className="mt-1"
            />
          </div>
          <Button onClick={() => suggest(ideaKeyword)} disabled={generating} className="gap-2">
            {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Suggest 6 ideas
          </Button>
        </div>

        {ideas.length > 0 && (
          <div className="grid gap-3 md:grid-cols-2">
            {ideas.map((idea, i) => (
              <div key={i} className="rounded-xl border border-border bg-background/40 p-3 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-medium text-sm leading-snug">{idea.title}</h4>
                  <Badge variant="outline" className="text-[10px] shrink-0">{idea.difficulty}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">{idea.angle}</p>
                <div className="flex flex-wrap gap-1">
                  <Badge variant="secondary" className="text-[10px]">{idea.intent}</Badge>
                  {idea.related_keywords?.slice(0, 5).map((k, j) => (
                    <Badge key={j} variant="outline" className="text-[10px]">{k}</Badge>
                  ))}
                </div>
                <Button size="sm" variant="outline" className="w-full gap-2" onClick={() => draftBlog(idea.title, ideaKeyword)}>
                  <PenLine className="h-3.5 w-3.5" /> Draft this post with AI
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Add/Edit dialog */}
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editing?.id ? "Edit keyword" : "Add keyword"}</DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-muted-foreground">Keyword *</label>
                <Input value={editing.keyword} onChange={(e) => setEditing({ ...editing, keyword: e.target.value })} placeholder="paid waitlist" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Target URL (optional)</label>
                <Input value={editing.target_url} onChange={(e) => setEditing({ ...editing, target_url: e.target.value })} placeholder="https://useroath.com/blog/..." />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground">Priority</label>
                  <Select value={editing.priority} onValueChange={(v: any) => setEditing({ ...editing, priority: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">Status</label>
                  <Select value={editing.status} onValueChange={(v: any) => setEditing({ ...editing, status: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="tracking">Tracking</SelectItem>
                      <SelectItem value="ranking">Ranking</SelectItem>
                      <SelectItem value="needs_content">Needs content</SelectItem>
                      <SelectItem value="archived">Archived</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Current Google position (optional)</label>
                <Input type="number" min={1} max={200} value={editing.current_position}
                  onChange={(e) => setEditing({ ...editing, current_position: e.target.value })} placeholder="e.g. 12" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Notes</label>
                <Textarea value={editing.notes} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} rows={3} />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
            <Button onClick={save} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminSeoTab;