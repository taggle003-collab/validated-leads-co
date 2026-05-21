import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Pencil, Trash2, ExternalLink, FileText, Eye, TrendingUp, Users } from "lucide-react";
import { listAllPosts, deletePost, type BlogPost } from "@/lib/blog";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { secureWrite } from "@/lib/secureWrite";

interface BlogAnalyticsRow {
  id: string;
  slug: string;
  views: number;
  unique_visitors: number;
  views_7d: number;
  views_30d: number;
}

const AdminBlogList = () => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<Record<string, BlogAnalyticsRow>>({});

  const load = async () => {
    setLoading(true);
    try {
      setPosts(await listAllPosts());
    } catch (e: any) {
      toast.error(e?.message || "Failed to load posts");
    } finally {
      setLoading(false);
    }
  };

  const loadAnalytics = async () => {
    try {
      const res = await secureWrite<{ rows: BlogAnalyticsRow[] }>({ type: "blog.analytics" });
      const map: Record<string, BlogAnalyticsRow> = {};
      for (const r of res.rows || []) map[r.id] = r;
      setAnalytics(map);
    } catch {
      // Non-fatal — just no analytics shown.
    }
  };

  useEffect(() => { load(); loadAnalytics(); }, []);

  const handleDelete = async (post: BlogPost) => {
    if (!confirm(`Delete "${post.title}"? This cannot be undone.`)) return;
    try {
      await deletePost(post.id);
      toast.success("Post deleted");
      setPosts((p) => p.filter((x) => x.id !== post.id));
    } catch (e: any) {
      toast.error(e?.message || "Failed to delete");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <FileText className="h-6 w-6 text-primary" /> Blog posts
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Write and publish blog posts to useroath.com/blog</p>
        </div>
        <Button asChild>
          <Link to="/dashboard/admin/blog/new"><Plus className="h-4 w-4 mr-2" /> New post</Link>
        </Button>
      </div>

      {(() => {
        const totals = Object.values(analytics).reduce(
          (acc, r) => {
            acc.views += r.views;
            acc.uniques += r.unique_visitors;
            acc.last7 += r.views_7d;
            return acc;
          },
          { views: 0, uniques: 0, last7: 0 },
        );
        return (
          <div className="grid grid-cols-3 gap-3">
            <Card className="glass rounded-2xl border-border p-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Eye className="h-3.5 w-3.5" /> Total views
              </div>
              <p className="text-2xl font-bold mt-1">{totals.views.toLocaleString()}</p>
            </Card>
            <Card className="glass rounded-2xl border-border p-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Users className="h-3.5 w-3.5" /> Unique visitors
              </div>
              <p className="text-2xl font-bold mt-1">{totals.uniques.toLocaleString()}</p>
            </Card>
            <Card className="glass rounded-2xl border-border p-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <TrendingUp className="h-3.5 w-3.5" /> Last 7 days
              </div>
              <p className="text-2xl font-bold mt-1">{totals.last7.toLocaleString()}</p>
            </Card>
          </div>
        );
      })()}

      <Card className="glass rounded-2xl border-border overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Views</TableHead>
                <TableHead className="text-right">7d</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={6}><Skeleton className="h-6 w-full" /></TableCell></TableRow>
              ) : posts.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center text-sm text-muted-foreground py-10">
                  No posts yet. Click "New post" to write your first one.
                </TableCell></TableRow>
              ) : posts.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <div className="font-medium text-sm">{p.title}</div>
                    <div className="text-xs text-muted-foreground font-mono">/{p.slug}</div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className={p.status === "published"
                        ? "bg-primary/10 text-primary text-[11px]"
                        : "bg-muted text-muted-foreground text-[11px]"}
                    >
                      {p.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right text-sm tabular-nums">
                    <div>{(analytics[p.id]?.views || 0).toLocaleString()}</div>
                    <div className="text-[10px] text-muted-foreground">{(analytics[p.id]?.unique_visitors || 0).toLocaleString()} unique</div>
                  </TableCell>
                  <TableCell className="text-right text-sm tabular-nums text-muted-foreground">
                    {(analytics[p.id]?.views_7d || 0).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {new Date(p.updatedAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right space-x-1">
                    {p.status === "published" && (
                      <Button asChild variant="ghost" size="icon" className="h-8 w-8">
                        <a href={`/blog/${p.slug}`} target="_blank" rel="noreferrer" title="View live">
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </Button>
                    )}
                    <Button asChild variant="ghost" size="icon" className="h-8 w-8">
                      <Link to={`/dashboard/admin/blog/${p.id}`} title="Edit"><Pencil className="h-4 w-4" /></Link>
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => handleDelete(p)} title="Delete">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
};

export default AdminBlogList;
