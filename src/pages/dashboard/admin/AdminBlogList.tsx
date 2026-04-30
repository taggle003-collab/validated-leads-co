import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Pencil, Trash2, ExternalLink, FileText } from "lucide-react";
import { listAllPosts, deletePost, type BlogPost } from "@/lib/blog";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

const AdminBlogList = () => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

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

  useEffect(() => { load(); }, []);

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

      <Card className="glass rounded-2xl border-border overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={4}><Skeleton className="h-6 w-full" /></TableCell></TableRow>
              ) : posts.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="text-center text-sm text-muted-foreground py-10">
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
