import { useParams } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { Send, Trash2, Copy, Globe } from "lucide-react";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getProject, getProjectSignups, updateProject, deleteProject, getProjectStats } from "@/lib/firestore";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { getWaitlistUrl } from "@/lib/customDomain";
import { auth } from "@/lib/firebase";

const ProjectDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<"all" | "paid" | "free">("all");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [emailTarget, setEmailTarget] = useState<"all" | "paid" | "free">("all");
  const [sending, setSending] = useState(false);

  const { data: project, isLoading } = useQuery({
    queryKey: ["project", id],
    queryFn: () => getProject(id!),
    enabled: !!id,
  });

  const { data: signups = [] } = useQuery({
    queryKey: ["signups", id],
    queryFn: () => getProjectSignups(id!),
    enabled: !!id,
  });

  const { data: stats } = useQuery({
    queryKey: ["projectStats", id],
    queryFn: () => getProjectStats(id!),
    enabled: !!id,
  });

  // Sort paid users first (priority position), then by date
  const sorted = [...signups].sort((a, b) => {
    if (a.plan === "paid" && b.plan !== "paid") return -1;
    if (a.plan !== "paid" && b.plan === "paid") return 1;
    return 0;
  });
  const filtered = filter === "all" ? sorted : sorted.filter((u) => u.plan === filter);

  const handleSendEmail = async () => {
    if (!emailSubject || !emailBody) { toast.error("Subject and body required"); return; }
    setSending(true);
    try {
      const idToken = await auth.currentUser?.getIdToken();
      if (!idToken) throw new Error("Sign in required");
      const { error } = await supabase.functions.invoke("send-email", {
        headers: { "x-firebase-token": idToken },
        body: { projectId: id, subject: emailSubject, body: emailBody, target: emailTarget },
      });
      if (error) throw error;
      toast.success("Broadcast sent!");
      setEmailSubject("");
      setEmailBody("");
    } catch (err: any) {
      toast.error(err.message || "Failed to send");
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteProject(id!);
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast.success("Project deleted");
      navigate("/dashboard/projects");
    } catch { toast.error("Failed to delete"); }
  };

  const waitlistUrl = (() => {
    const slug = project?.slug || id || "";
    return getWaitlistUrl(slug);
  })();

  if (isLoading) {
    return <div className="flex justify-center py-12"><div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  }

  if (!project) {
    return (
      <Card className="glass rounded-2xl border-border p-8 text-center max-w-xl mx-auto space-y-4">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold">Project not found</h1>
          <p className="text-sm text-muted-foreground">
            This project no longer exists. Create a new waitlist to get started.
          </p>
        </div>

        <Button className="bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold" onClick={() => navigate("/dashboard/projects/new")}>
          Create New Project
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-6 min-w-0">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="min-w-0 max-w-full">
          <h1 className="text-2xl sm:text-3xl font-bold overflow-anywhere">{project.name}</h1>
          <p className="text-sm text-muted-foreground mt-1 overflow-anywhere line-clamp-3">{project.description}</p>
        </div>
        <Badge className="bg-primary/10 text-primary capitalize">{project.status}</Badge>
      </div>

      {/* Waitlist link */}
      <Card className="glass rounded-2xl p-4 border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 min-w-0">
        <div className="w-full min-w-0 space-y-1">
          <p className="text-xs text-muted-foreground mb-1">Waitlist signup link</p>
          <p className="text-sm font-mono overflow-anywhere">{waitlistUrl}</p>
          <p className="text-[11px] text-muted-foreground mt-1 overflow-anywhere">
            Auto-generated from your project slug. Want <span className="font-mono">waitlist.yourdomain.com</span>? Connect your own domain →
          </p>
        </div>
        <div className="flex w-full sm:w-auto gap-2">
          <Button variant="outline" size="sm" className="flex-1 sm:flex-none" onClick={() => { navigator.clipboard.writeText(waitlistUrl); toast.success("Copied!"); }}>
            <Copy className="h-4 w-4" /> Copy
          </Button>
          <Button variant="outline" size="sm" className="flex-1 sm:flex-none" onClick={() => navigate(`/dashboard/projects/${id}/domains`)}>
            <Globe className="h-4 w-4" /> Custom domain
          </Button>
        </div>
      </Card>

      <Tabs defaultValue="overview" className="space-y-4 min-w-0">
        <TabsList className="bg-secondary w-full h-auto grid grid-cols-2 sm:inline-flex sm:w-auto gap-1 p-1">
          <TabsTrigger value="overview" className="text-xs sm:text-sm px-2 sm:px-3">Overview</TabsTrigger>
          <TabsTrigger value="users" className="text-xs sm:text-sm px-2 sm:px-3">Users</TabsTrigger>
          <TabsTrigger value="emails" className="text-xs sm:text-sm px-2 sm:px-3">Emails</TabsTrigger>
          <TabsTrigger value="settings" className="text-xs sm:text-sm px-2 sm:px-3">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: "Total Users", value: String(stats?.total || 0) },
              { label: "Paid Users", value: String(stats?.paid || 0) },
              { label: "Conversion", value: `${stats?.conversion || 0}%` },
            ].map((s) => (
              <Card key={s.label} className="glass rounded-2xl p-5 border-border">
                <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
                <p className="text-2xl font-bold">{s.value}</p>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="users">
          <Card className="glass rounded-2xl border-border overflow-x-auto">
            <div className="p-4 flex gap-2 border-b border-border min-w-max sm:min-w-0">
              {(["all", "paid", "free"] as const).map((f) => (
                <Button key={f} variant={filter === f ? "default" : "ghost"} size="sm" onClick={() => setFilter(f)} className="capitalize text-xs">{f}</Button>
              ))}
            </div>
            {filtered.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground text-sm">No signups yet</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Email</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead>Date Joined</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((u) => (
                    <TableRow key={u.id}>
                      <TableCell className="font-mono text-sm max-w-[220px] truncate">{u.email}</TableCell>
                      <TableCell>
                      {u.plan === "paid" ? (
                          <Badge className="text-[11px] bg-gradient-to-r from-yellow-400/20 to-amber-500/20 border-yellow-400/30 text-yellow-400">
                            ⭐ Priority
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="text-[11px] bg-muted text-muted-foreground">
                            Free
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "-"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="emails">
          <Card className="glass rounded-2xl p-4 sm:p-6 border-border space-y-4">
            <h3 className="text-sm font-medium">Create Broadcast</h3>
            <Input placeholder="Subject line" value={emailSubject} onChange={(e) => setEmailSubject(e.target.value)} className="bg-secondary border-border" />
            <Textarea placeholder="Email body..." rows={5} value={emailBody} onChange={(e) => setEmailBody(e.target.value)} className="bg-secondary border-border" />
            <div className="grid grid-cols-3 gap-2 sm:flex">
              {(["all", "paid", "free"] as const).map((t) => (
                <Button key={t} variant={emailTarget === t ? "default" : "outline"} size="sm" className="text-xs capitalize px-2" onClick={() => setEmailTarget(t)}>
                  {t} Users
                </Button>
              ))}
            </div>
            <Button className="w-full sm:w-auto bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold" onClick={handleSendEmail} disabled={sending}>
              <Send className="h-4 w-4" /> {sending ? "Sending..." : "Send Broadcast"}
            </Button>
            <p className="text-[11px] text-muted-foreground">Emails are sent via backend. Individual addresses are never exposed.</p>
          </Card>
        </TabsContent>

        <TabsContent value="settings">
          <Card className="glass rounded-2xl p-4 sm:p-6 border-border space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Project Name</label>
              <Input defaultValue={project.name} id="projName" className="bg-secondary border-border" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Description</label>
              <Textarea defaultValue={project.description} id="projDesc" className="bg-secondary border-border" />
            </div>
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Button className="w-full sm:w-auto bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold" onClick={async () => {
                const name = (document.getElementById("projName") as HTMLInputElement)?.value;
                const description = (document.getElementById("projDesc") as HTMLTextAreaElement)?.value;
                await updateProject(id!, { name, description } as any);
                queryClient.invalidateQueries({ queryKey: ["project", id] });
                toast.success("Saved!");
              }}>Save Changes</Button>
              <Button variant="destructive" className="w-full sm:w-auto" onClick={handleDelete}>
                <Trash2 className="h-4 w-4" /> Delete Project
              </Button>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ProjectDetailPage;
