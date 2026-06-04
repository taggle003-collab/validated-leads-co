import { Fragment, useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ShieldCheck, Users, FolderKanban, DollarSign, Cookie, Bell, Crown, Infinity as InfinityIcon, Mail, Copy, Download, Send, MessageSquare, Loader2, Search } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import AdminWithdrawalsTab from "@/components/dashboard/AdminWithdrawalsTab";
import AdminCookiesTab from "@/components/dashboard/AdminCookiesTab";
import AdminSeoTab from "@/components/dashboard/AdminSeoTab";
import { secureWrite } from "@/lib/secureWrite";
import { formatDistanceToNow } from "date-fns";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

interface UserRow {
  user_id: string;
  email?: string | null;
  role?: string;
  plan?: "free" | "pro" | "lifetime";
  projects: number;
  signups: number;
  revenue: number;
}

interface ProjectRow {
  id: string;
  name: string;
  user_id: string;
  status: string;
  users: number;
  paid: number;
}

interface NotificationRow {
  id: string;
  type: string;
  title: string;
  body: string;
  metadata: any;
  read_at: string | null;
  created_at: string;
}

interface AudienceRow {
  email: string;
  sources: string[];
  newsletter: boolean;
  newsletter_status?: string;
  waitlist_projects: { id: string; name: string; plan: string }[];
  is_creator: boolean;
  role?: string;
  first_seen: string;
}

interface FeedbackAdminRow {
  id: string;
  user_id: string | null;
  user_email: string | null;
  category: string;
  message: string;
  status: string;
  admin_response: string | null;
  responded_at: string | null;
  created_at: string;
}

interface BroadcastAuditRow {
  id: string;
  project_id: string | null;
  project_name: string | null;
  sender_user_id: string | null;
  sender_name: string | null;
  sender_email: string | null;
  reply_to_email: string | null;
  subject: string;
  body_html: string | null;
  target: string | null;
  recipient_count: number;
  success_count: number;
  created_at: string;
}

interface BroadcastConsentRow {
  id: string;
  project_id: string | null;
  project_name: string | null;
  sender_user_id: string | null;
  sender_name: string | null;
  sender_email: string | null;
  from_address: string | null;
  reply_to_email: string | null;
  subject: string | null;
  target: string | null;
  recipient_count: number | null;
  decision: "accepted" | "rejected";
  reason: string | null;
  created_at: string;
}

const AdminPanel = () => {
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [stats, setStats] = useState({ users: 0, revenue: 0, projects: 0, signups: 0 });
  const [users, setUsers] = useState<UserRow[]>([]);
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);
  const [notifLoading, setNotifLoading] = useState(true);
  const [audience, setAudience] = useState<AudienceRow[]>([]);
  const [audienceLoading, setAudienceLoading] = useState(true);
  const [audienceSearch, setAudienceSearch] = useState("");
  const [audienceFilter, setAudienceFilter] = useState<"all" | "newsletter" | "waitlist" | "creator">("all");
  const [feedback, setFeedback] = useState<FeedbackAdminRow[]>([]);
  const [feedbackLoading, setFeedbackLoading] = useState(true);
  const [feedbackFilter, setFeedbackFilter] = useState<"all" | "open" | "in_progress" | "resolved" | "closed">("all");
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [broadcasts, setBroadcasts] = useState<BroadcastAuditRow[]>([]);
  const [broadcastsLoading, setBroadcastsLoading] = useState(true);
  const [broadcastSearch, setBroadcastSearch] = useState("");
  const [expandedBroadcast, setExpandedBroadcast] = useState<string | null>(null);
  const [consents, setConsents] = useState<BroadcastConsentRow[]>([]);
  const [consentsLoading, setConsentsLoading] = useState(true);
  const [welcomeEmail, setWelcomeEmail] = useState("");
  const [welcomeProjectName, setWelcomeProjectName] = useState("UserOath community");
  const [welcomeSending, setWelcomeSending] = useState<"test" | "send" | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [overview, usersWithPlans] = await Promise.all([
          secureWrite<{ projects: any[]; signups: any[]; payments: any[] }>({ type: "admin.overview" }),
          secureWrite<{ rows: any[] }>({ type: "users.listAllWithPlans" }),
        ]);
        const allProjects = overview.projects || [];
        const allSignups = overview.signups || [];
        const allPayments = overview.payments || [];
        const allUsers = usersWithPlans.rows || [];

        // Per-project aggregations
        const projectRows: ProjectRow[] = allProjects.map((p: any) => {
          const sigs = allSignups.filter((s: any) => s.project_id === p.id);
          return {
            id: p.id,
            name: p.name,
            user_id: p.user_id,
            status: p.status,
            users: sigs.length,
            paid: sigs.filter((s: any) => s.plan === "paid").length,
          };
        });

        // Per-user aggregations
        const userMap = new Map<string, UserRow>();
        // Seed from user_roles so every creator (even those without projects) is listed.
        allUsers.forEach((u: any) => {
          userMap.set(u.user_id, {
            user_id: u.user_id,
            email: u.email,
            role: u.role,
            plan: u.plan,
            projects: u.projects || 0,
            signups: 0,
            revenue: 0,
          });
        });
        // Backfill counts in case a project owner is missing from user_roles.
        allProjects.forEach((p: any) => {
          if (!userMap.has(p.user_id)) {
            userMap.set(p.user_id, { user_id: p.user_id, plan: "free", projects: 0, signups: 0, revenue: 0 });
          }
        });
        allSignups.forEach((s: any) => {
          const proj = allProjects.find((p: any) => p.id === s.project_id);
          if (proj && userMap.has(proj.user_id)) {
            userMap.get(proj.user_id)!.signups += 1;
          }
        });
        allPayments.forEach((pay: any) => {
          if (pay.status !== "completed") return;
          const proj = allProjects.find((p: any) => p.id === pay.project_id);
          if (proj && userMap.has(proj.user_id)) {
            userMap.get(proj.user_id)!.revenue += Number(pay.amount) || 0;
          }
        });

        const totalRevenue = allPayments
          .filter((p: any) => p.status === "completed")
          .reduce((sum: number, p: any) => sum + (Number(p.amount) || 0), 0);

        setStats({
          users: userMap.size,
          revenue: totalRevenue,
          projects: allProjects.length,
          signups: allSignups.length,
        });
        setUsers(Array.from(userMap.values()));
        setProjects(projectRows);
      } catch (e) {
        console.error("Admin panel load error", e);
      } finally {
        setLoading(false);
      }
    })();
    loadNotifications();
    loadAudience();
    loadFeedback();
    loadBroadcasts();
    loadConsents();
  }, []);

  const loadNotifications = async () => {
    setNotifLoading(true);
    try {
      const res = await secureWrite<{ rows: NotificationRow[] }>({ type: "notifications.listAdmin", limit: 100 });
      setNotifications(res.rows || []);
    } catch (e) {
      console.error("notifications load error", e);
    } finally {
      setNotifLoading(false);
    }
  };

  const markRead = async (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read_at: new Date().toISOString() } : n)));
    try { await secureWrite({ type: "notifications.markRead", id }); } catch {}
  };

  const loadAudience = async () => {
    setAudienceLoading(true);
    try {
      const res = await secureWrite<{ rows: AudienceRow[] }>({ type: "audience.listEmails" });
      setAudience(res.rows || []);
    } catch (e) {
      console.error("audience load error", e);
    } finally {
      setAudienceLoading(false);
    }
  };

  const filteredAudience = audience.filter((a) => {
    if (audienceFilter === "newsletter" && !a.newsletter) return false;
    if (audienceFilter === "waitlist" && a.waitlist_projects.length === 0) return false;
    if (audienceFilter === "creator" && !a.is_creator) return false;
    const q = audienceSearch.toLowerCase().trim();
    if (!q) return true;
    return a.email.toLowerCase().includes(q) ||
      a.waitlist_projects.some((p) => p.name.toLowerCase().includes(q));
  });

  const copyEmails = async () => {
    const text = filteredAudience.map((a) => a.email).join(", ");
    try { await navigator.clipboard.writeText(text); toast.success(`Copied ${filteredAudience.length} emails`); }
    catch { toast.error("Copy failed"); }
  };

  const exportCsv = () => {
    const header = "email,sources,newsletter,waitlist_projects,is_creator,first_seen\n";
    const body = filteredAudience.map((a) => [
      a.email,
      a.sources.join("|"),
      a.newsletter ? "yes" : "no",
      a.waitlist_projects.map((p) => `${p.name}(${p.plan})`).join("|"),
      a.is_creator ? "yes" : "no",
      a.first_seen,
    ].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([header + body], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `audience-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const loadFeedback = async () => {
    setFeedbackLoading(true);
    try {
      const res = await secureWrite<{ rows: FeedbackAdminRow[] }>({ type: "feedback.listAll" });
      setFeedback(res.rows || []);
    } catch (e) {
      console.error("feedback load error", e);
    } finally {
      setFeedbackLoading(false);
    }
  };

  const loadBroadcasts = async () => {
    setBroadcastsLoading(true);
    try {
      const res = await secureWrite<{ rows: BroadcastAuditRow[] }>({ type: "waitlistBroadcasts.listAll", limit: 200 });
      setBroadcasts(res.rows || []);
    } catch (e) {
      console.error("broadcasts load error", e);
    } finally {
      setBroadcastsLoading(false);
    }
  };

  const loadConsents = async () => {
    setConsentsLoading(true);
    try {
      const res = await secureWrite<{ rows: BroadcastConsentRow[] }>({ type: "broadcastConsents.listAll", limit: 300 });
      setConsents(res.rows || []);
    } catch (e) {
      console.error("consents load error", e);
    } finally {
      setConsentsLoading(false);
    }
  };

  const filteredBroadcasts = broadcasts.filter((b) => {
    const q = broadcastSearch.toLowerCase().trim();
    if (!q) return true;
    return (
      (b.project_name || "").toLowerCase().includes(q) ||
      (b.sender_email || "").toLowerCase().includes(q) ||
      (b.sender_name || "").toLowerCase().includes(q) ||
      (b.subject || "").toLowerCase().includes(q)
    );
  });

  const filteredFeedback = feedback.filter((f) =>
    feedbackFilter === "all" ? true : f.status === feedbackFilter
  );
  const openFeedbackCount = feedback.filter((f) => f.status === "open").length;

  const respondFeedback = async (id: string, opts: { reply?: string; status?: string }) => {
    setSavingId(id);
    try {
      await secureWrite({
        type: "feedback.respond",
        id,
        admin_response: opts.reply,
        status: opts.status,
      });
      toast.success("Saved");
      setReplyDrafts((prev) => ({ ...prev, [id]: "" }));
      await loadFeedback();
    } catch (e: any) {
      toast.error(e.message || "Failed");
    } finally {
      setSavingId(null);
    }
  };

  const sendWelcomeEmail = async (mode: "test" | "send") => {
    const recipientEmail = welcomeEmail.trim().toLowerCase();
    if (!recipientEmail || !recipientEmail.includes("@")) {
      toast.error("Enter a valid email");
      return;
    }
    setWelcomeSending(mode);
    try {
      await secureWrite({
        type: "emails.sendWelcome",
        recipientEmail,
        projectName: welcomeProjectName.trim() || "UserOath community",
        test: mode === "test",
      });
      toast.success(mode === "test" ? "Test email queued" : "Welcome email queued");
    } catch (e: any) {
      toast.error(e.message || "Email failed");
    } finally {
      setWelcomeSending(null);
    }
  };

  const unreadCount = notifications.filter((n) => !n.read_at).length;

  const platformStats = [
    { label: "Total Creators", value: stats.users.toLocaleString(), icon: Users },
    { label: "Total Revenue", value: `$${stats.revenue.toFixed(2)}`, icon: DollarSign },
    { label: "Total Projects", value: stats.projects.toLocaleString(), icon: FolderKanban },
    { label: "Total Signups", value: stats.signups.toLocaleString(), icon: ShieldCheck },
  ];

  const filteredUsers = users.filter((u) => {
    const q = search.toLowerCase();
    return (
      u.user_id.toLowerCase().includes(q) ||
      (u.email || "").toLowerCase().includes(q) ||
      (u.plan || "").toLowerCase().includes(q)
    );
  });

  const planBadge = (plan?: string) => {
    const p = plan || "free";
    if (p === "lifetime") return (
      <Badge className="bg-yellow-400/15 text-yellow-300 border-yellow-400/30 text-[11px] gap-1">
        <InfinityIcon className="h-3 w-3" /> Lifetime
      </Badge>
    );
    if (p === "pro") return (
      <Badge className="bg-primary/15 text-primary border-primary/30 text-[11px] gap-1">
        <Crown className="h-3 w-3" /> Pro
      </Badge>
    );
    return <Badge variant="secondary" className="text-[11px]">Free</Badge>;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <ShieldCheck className="h-6 w-6 text-primary" /> Admin Panel
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Live platform metrics</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {platformStats.map((s) => (
          <Card key={s.label} className="glass rounded-2xl p-5 border-border">
            <div className="flex items-center gap-2.5 mb-2">
              <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <s.icon className="h-4 w-4 text-primary" />
              </div>
              <span className="text-xs text-muted-foreground">{s.label}</span>
            </div>
            {loading ? <Skeleton className="h-7 w-20" /> : <p className="text-2xl font-bold">{s.value}</p>}
          </Card>
        ))}
      </div>

      <Tabs defaultValue="users" className="space-y-4">
        <TabsList className="bg-secondary w-full overflow-x-auto flex justify-start no-scrollbar">
          <TabsTrigger value="users">Creators</TabsTrigger>
          <TabsTrigger value="projects">All Projects</TabsTrigger>
          <TabsTrigger value="audience" className="gap-1.5">
            <Mail className="h-3.5 w-3.5" />Audience
          </TabsTrigger>
          <TabsTrigger value="welcome" className="gap-1.5">
            <Mail className="h-3.5 w-3.5" />Welcome Email
          </TabsTrigger>
          <TabsTrigger value="feedback" className="gap-1.5">
            <MessageSquare className="h-3.5 w-3.5" />Feedback
            {openFeedbackCount > 0 && (
              <span className="ml-1 inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full bg-primary text-primary-foreground text-[10px] font-semibold px-1">{openFeedbackCount}</span>
            )}
          </TabsTrigger>
          <TabsTrigger value="broadcasts" className="gap-1.5">
            <Send className="h-3.5 w-3.5" />Broadcasts
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-1.5">
            <Bell className="h-3.5 w-3.5" />Notifications
            {unreadCount > 0 && (
              <span className="ml-1 inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full bg-primary text-primary-foreground text-[10px] font-semibold px-1">{unreadCount}</span>
            )}
          </TabsTrigger>
          <TabsTrigger value="withdrawals">Withdrawals</TabsTrigger>
          <TabsTrigger value="cookies"><Cookie className="h-3.5 w-3.5 mr-1.5" />Cookies</TabsTrigger>
          <TabsTrigger value="seo" className="gap-1.5">
            <Search className="h-3.5 w-3.5" />SEO
          </TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <Card className="glass rounded-2xl border-border overflow-x-auto">
            <div className="p-4 border-b border-border">
              <Input
                placeholder="Search by email, user ID, or plan..."
                className="bg-secondary border-border max-w-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead className="text-right">Projects</TableHead>
                    <TableHead className="text-right">Signups</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow><TableCell colSpan={5} className="text-center text-sm text-muted-foreground py-8">Loading...</TableCell></TableRow>
                  ) : filteredUsers.length === 0 ? (
                    <TableRow><TableCell colSpan={5} className="text-center text-sm text-muted-foreground py-8">No creators yet.</TableCell></TableRow>
                  ) : filteredUsers.map((u) => (
                    <TableRow key={u.user_id}>
                      <TableCell>
                        <div className="text-sm">{u.email || <span className="text-muted-foreground italic">no email</span>}</div>
                        <div className="font-mono text-[10px] text-muted-foreground">{u.user_id.slice(0, 16)}...</div>
                      </TableCell>
                      <TableCell>{planBadge(u.plan)}</TableCell>
                      <TableCell className="text-right">{u.projects}</TableCell>
                      <TableCell className="text-right">{u.signups}</TableCell>
                      <TableCell className="text-right font-medium">${u.revenue.toFixed(2)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="projects">
          <Card className="glass rounded-2xl border-border overflow-x-auto">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Project</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead className="text-right">Users</TableHead>
                    <TableHead className="text-right">Paid</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow><TableCell colSpan={5} className="text-center text-sm text-muted-foreground py-8">Loading...</TableCell></TableRow>
                  ) : projects.length === 0 ? (
                    <TableRow><TableCell colSpan={5} className="text-center text-sm text-muted-foreground py-8">No projects yet.</TableCell></TableRow>
                  ) : projects.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium text-sm">{p.name}</TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">{p.user_id.slice(0, 12)}...</TableCell>
                      <TableCell className="text-right">{p.users}</TableCell>
                      <TableCell className="text-right">{p.paid}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="text-[11px] bg-primary/10 text-primary capitalize">{p.status}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="audience">
          <Card className="glass rounded-2xl border-border overflow-hidden">
            <div className="p-4 border-b border-border flex flex-wrap gap-3 items-center justify-between">
              <div className="flex flex-wrap gap-2 items-center">
                <Input
                  placeholder="Search email or project..."
                  className="bg-secondary border-border w-64"
                  value={audienceSearch}
                  onChange={(e) => setAudienceSearch(e.target.value)}
                />
                <div className="flex gap-1">
                  {(["all", "newsletter", "waitlist", "creator"] as const).map((f) => (
                    <Button
                      key={f}
                      size="sm"
                      variant={audienceFilter === f ? "default" : "outline"}
                      onClick={() => setAudienceFilter(f)}
                      className="capitalize"
                    >
                      {f}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2 items-center">
                <span className="text-xs text-muted-foreground">{filteredAudience.length} / {audience.length}</span>
                <Button size="sm" variant="outline" onClick={copyEmails} disabled={!filteredAudience.length}>
                  <Copy className="h-3.5 w-3.5 mr-1.5" />Copy
                </Button>
                <Button size="sm" variant="outline" onClick={exportCsv} disabled={!filteredAudience.length}>
                  <Download className="h-3.5 w-3.5 mr-1.5" />CSV
                </Button>
                <Button size="sm" asChild>
                  <Link to="/dashboard/admin/broadcast">
                    <Send className="h-3.5 w-3.5 mr-1.5" />Broadcast
                  </Link>
                </Button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Email</TableHead>
                    <TableHead>Sources</TableHead>
                    <TableHead>Waitlists</TableHead>
                    <TableHead>First seen</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {audienceLoading ? (
                    <TableRow><TableCell colSpan={4} className="text-center text-sm text-muted-foreground py-8">Loading...</TableCell></TableRow>
                  ) : filteredAudience.length === 0 ? (
                    <TableRow><TableCell colSpan={4} className="text-center text-sm text-muted-foreground py-8">No matches.</TableCell></TableRow>
                  ) : filteredAudience.slice(0, 500).map((a) => (
                    <TableRow key={a.email}>
                      <TableCell className="text-sm font-medium">{a.email}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {a.newsletter && <Badge className="bg-primary/15 text-primary border-primary/30 text-[10px]">Newsletter</Badge>}
                          {a.waitlist_projects.length > 0 && <Badge variant="secondary" className="text-[10px]">Waitlist</Badge>}
                          {a.is_creator && <Badge className="bg-yellow-400/15 text-yellow-300 border-yellow-400/30 text-[10px]">Creator</Badge>}
                        </div>
                      </TableCell>
                      <TableCell>
                        {a.waitlist_projects.length === 0 ? (
                          <span className="text-xs text-muted-foreground">—</span>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {a.waitlist_projects.map((p, i) => (
                              <span key={i} className="text-[10px] px-1.5 py-0.5 rounded bg-secondary border border-border">
                                {p.name} <span className={p.plan === "paid" ? "text-primary" : "text-muted-foreground"}>({p.plan})</span>
                              </span>
                            ))}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {a.first_seen ? formatDistanceToNow(new Date(a.first_seen), { addSuffix: true }) : "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {filteredAudience.length > 500 && (
                <div className="p-3 text-center text-xs text-muted-foreground border-t border-border">
                  Showing first 500 of {filteredAudience.length}. Use search to narrow down or export CSV.
                </div>
              )}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="welcome">
          <Card className="glass rounded-2xl border-border p-5 max-w-2xl">
            <div className="flex items-start gap-3 mb-5">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <Mail className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="text-base font-semibold">Send welcome email</h3>
                <p className="text-xs text-muted-foreground mt-1">Send one welcome email to a specific address. Use test first, then send when it looks right.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid gap-2">
                <label className="text-xs font-medium text-muted-foreground">Recipient email</label>
                <Input
                  type="email"
                  placeholder="name@example.com"
                  className="bg-secondary border-border"
                  value={welcomeEmail}
                  onChange={(e) => setWelcomeEmail(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <label className="text-xs font-medium text-muted-foreground">Project name shown in email</label>
                <Input
                  placeholder="Indie Chains"
                  className="bg-secondary border-border"
                  value={welcomeProjectName}
                  onChange={(e) => setWelcomeProjectName(e.target.value)}
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-2 pt-2">
                <Button
                  variant="outline"
                  onClick={() => sendWelcomeEmail("test")}
                  disabled={!!welcomeSending}
                  className="sm:w-auto"
                >
                  {welcomeSending === "test" ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <Mail className="h-4 w-4 mr-1.5" />}
                  Send test
                </Button>
                <Button
                  onClick={() => sendWelcomeEmail("send")}
                  disabled={!!welcomeSending}
                  className="sm:w-auto"
                >
                  {welcomeSending === "send" ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <Send className="h-4 w-4 mr-1.5" />}
                  Send welcome email
                </Button>
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card className="glass rounded-2xl border-border">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                {notifLoading ? "Loading…" : `${notifications.length} notification${notifications.length === 1 ? "" : "s"} · ${unreadCount} unread`}
              </div>
              <Button size="sm" variant="outline" onClick={loadNotifications} disabled={notifLoading}>
                Refresh
              </Button>
            </div>
            <div className="divide-y divide-border">
              {notifLoading ? (
                <div className="p-8 text-center text-sm text-muted-foreground">Loading…</div>
              ) : notifications.length === 0 ? (
                <div className="p-8 text-center text-sm text-muted-foreground">No notifications yet. New plan purchases will show up here.</div>
              ) : notifications.map((n) => (
                <div key={n.id} className={`p-4 flex items-start gap-3 ${!n.read_at ? "bg-primary/5" : ""}`}>
                  <div className="mt-0.5">
                    <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${!n.read_at ? "bg-primary/15 text-primary" : "bg-secondary text-muted-foreground"}`}>
                      <Bell className="h-4 w-4" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium truncate">{n.title}</p>
                      {!n.read_at && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{n.body}</p>
                    <p className="text-[11px] text-muted-foreground mt-1">
                      {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                    </p>
                  </div>
                  {!n.read_at && (
                    <Button size="sm" variant="ghost" onClick={() => markRead(n.id)}>Mark read</Button>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>
        <TabsContent value="withdrawals">
          <AdminWithdrawalsTab />
        </TabsContent>
        <TabsContent value="feedback">
          <Card className="glass rounded-2xl border-border">
            <div className="p-4 border-b border-border flex flex-wrap gap-3 items-center justify-between">
              <div className="flex gap-1 flex-wrap">
                {(["all", "open", "in_progress", "resolved", "closed"] as const).map((f) => (
                  <Button
                    key={f}
                    size="sm"
                    variant={feedbackFilter === f ? "default" : "outline"}
                    onClick={() => setFeedbackFilter(f)}
                    className="capitalize"
                  >
                    {f.replace("_", " ")}
                  </Button>
                ))}
              </div>
              <Button size="sm" variant="outline" onClick={loadFeedback} disabled={feedbackLoading}>
                Refresh
              </Button>
            </div>
            <div className="divide-y divide-border">
              {feedbackLoading ? (
                <div className="p-8 text-center text-sm text-muted-foreground">Loading…</div>
              ) : filteredFeedback.length === 0 ? (
                <div className="p-8 text-center text-sm text-muted-foreground">No feedback in this view.</div>
              ) : filteredFeedback.map((f) => (
                <div key={f.id} className="p-4 space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="outline" className="text-[10px] capitalize">{f.category}</Badge>
                    <Badge variant="outline" className="text-[10px] capitalize">{f.status.replace("_", " ")}</Badge>
                    <span className="text-xs text-muted-foreground">{f.user_email || f.user_id?.slice(0, 12) || "anon"}</span>
                    <span className="text-[11px] text-muted-foreground ml-auto">
                      {formatDistanceToNow(new Date(f.created_at), { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-sm whitespace-pre-wrap">{f.message}</p>
                  {f.admin_response && (
                    <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                      <div className="text-[11px] text-primary mb-1">Team reply</div>
                      <p className="text-sm whitespace-pre-wrap">{f.admin_response}</p>
                    </div>
                  )}
                  <div className="flex flex-col sm:flex-row gap-2 pt-2">
                    <Textarea
                      placeholder={f.admin_response ? "Update reply…" : "Write a reply to the user…"}
                      value={replyDrafts[f.id] ?? ""}
                      onChange={(e) => setReplyDrafts((p) => ({ ...p, [f.id]: e.target.value }))}
                      rows={2}
                      className="bg-secondary border-border resize-none flex-1"
                    />
                    <div className="flex flex-col gap-2">
                      <Select
                        value={f.status}
                        onValueChange={(v) => respondFeedback(f.id, { status: v })}
                      >
                        <SelectTrigger className="w-40 bg-secondary border-border h-9 text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="open">Open</SelectItem>
                          <SelectItem value="in_progress">In progress</SelectItem>
                          <SelectItem value="resolved">Resolved</SelectItem>
                          <SelectItem value="closed">Closed</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button
                        size="sm"
                        disabled={savingId === f.id || !(replyDrafts[f.id] || "").trim()}
                        onClick={() => respondFeedback(f.id, { reply: replyDrafts[f.id], status: f.status === "open" ? "in_progress" : f.status })}
                      >
                        {savingId === f.id ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <Send className="h-4 w-4 mr-1.5" />}
                        Reply
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>
        <TabsContent value="cookies">
          <AdminCookiesTab />
        </TabsContent>
        <TabsContent value="seo">
          <AdminSeoTab />
        </TabsContent>
        <TabsContent value="broadcasts">
          <Card className="glass rounded-2xl border-border overflow-hidden mb-4">
            <div className="p-4 border-b border-border flex flex-wrap gap-3 items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold">Owner consent log</h3>
                <p className="text-xs text-muted-foreground">Every owner's accept/cancel decision before sending a broadcast, with the From and Reply-To they chose.</p>
              </div>
              <Button size="sm" variant="outline" onClick={loadConsents} disabled={consentsLoading}>Refresh</Button>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>When</TableHead>
                    <TableHead>Decision</TableHead>
                    <TableHead>Waitlist</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead>From</TableHead>
                    <TableHead>Reply-to</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead className="text-right">Recipients</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {consentsLoading ? (
                    <TableRow><TableCell colSpan={8} className="text-center text-sm text-muted-foreground py-8">Loading…</TableCell></TableRow>
                  ) : consents.length === 0 ? (
                    <TableRow><TableCell colSpan={8} className="text-center text-sm text-muted-foreground py-8">No consent decisions logged yet.</TableCell></TableRow>
                  ) : consents.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}
                      </TableCell>
                      <TableCell>
                        <Badge variant={c.decision === "accepted" ? "default" : "destructive"} className="text-[10px] capitalize">
                          {c.decision}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm font-medium">{c.project_name || <span className="text-muted-foreground italic">—</span>}</TableCell>
                      <TableCell className="text-xs">
                        <div>{c.sender_name || <span className="text-muted-foreground italic">unknown</span>}</div>
                        <div className="text-muted-foreground">{c.sender_email || "—"}</div>
                      </TableCell>
                      <TableCell className="text-xs break-all">{c.from_address || "—"}</TableCell>
                      <TableCell className="text-xs break-all">{c.reply_to_email || "—"}</TableCell>
                      <TableCell className="text-sm max-w-[220px] truncate">{c.subject || "—"}</TableCell>
                      <TableCell className="text-right text-xs">{c.recipient_count ?? "—"} <span className="text-muted-foreground">({c.target || "all"})</span></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>

          <Card className="glass rounded-2xl border-border overflow-hidden">
            <div className="p-4 border-b border-border flex flex-wrap gap-3 items-center justify-between">
              <div className="flex flex-wrap gap-2 items-center">
                <Input
                  placeholder="Search owner, waitlist, subject…"
                  className="bg-secondary border-border w-72"
                  value={broadcastSearch}
                  onChange={(e) => setBroadcastSearch(e.target.value)}
                />
                <span className="text-xs text-muted-foreground">
                  {filteredBroadcasts.length} / {broadcasts.length}
                </span>
              </div>
              <Button size="sm" variant="outline" onClick={loadBroadcasts} disabled={broadcastsLoading}>
                Refresh
              </Button>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Sent</TableHead>
                    <TableHead>Waitlist</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Audience</TableHead>
                    <TableHead className="text-right">Sent / Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {broadcastsLoading ? (
                    <TableRow><TableCell colSpan={6} className="text-center text-sm text-muted-foreground py-8">Loading…</TableCell></TableRow>
                  ) : filteredBroadcasts.length === 0 ? (
                    <TableRow><TableCell colSpan={6} className="text-center text-sm text-muted-foreground py-8">No broadcasts logged yet.</TableCell></TableRow>
                  ) : filteredBroadcasts.map((b) => (
                    <Fragment key={b.id}>
                      <TableRow
                        className="cursor-pointer"
                        onClick={() => setExpandedBroadcast(expandedBroadcast === b.id ? null : b.id)}
                      >
                        <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                          {formatDistanceToNow(new Date(b.created_at), { addSuffix: true })}
                        </TableCell>
                        <TableCell className="text-sm font-medium">{b.project_name || <span className="text-muted-foreground italic">—</span>}</TableCell>
                        <TableCell className="text-xs">
                          <div>{b.sender_name || <span className="text-muted-foreground italic">unknown</span>}</div>
                          <div className="text-muted-foreground">{b.sender_email || b.reply_to_email || "—"}</div>
                        </TableCell>
                        <TableCell className="text-sm max-w-[260px] truncate">{b.subject}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="text-[10px] capitalize">{b.target || "all"}</Badge>
                        </TableCell>
                        <TableCell className="text-right text-xs">
                          <span className="text-primary font-semibold">{b.success_count}</span>
                          <span className="text-muted-foreground"> / {b.recipient_count}</span>
                        </TableCell>
                      </TableRow>
                      {expandedBroadcast === b.id && (
                        <TableRow>
                          <TableCell colSpan={6} className="bg-secondary/30">
                            <div className="space-y-2 p-2">
                              <div className="text-xs text-muted-foreground">
                                Reply-to: <span className="text-foreground">{b.reply_to_email || "—"}</span>
                                {" · "}Owner UID: <span className="font-mono">{b.sender_user_id?.slice(0, 16) || "—"}</span>
                                {" · "}Project ID: <span className="font-mono">{b.project_id?.slice(0, 16) || "—"}</span>
                              </div>
                              {b.body_html && (
                                <div className="rounded-md border border-border bg-white overflow-hidden">
                                  <iframe
                                    title="Broadcast preview"
                                    srcDoc={b.body_html}
                                    sandbox=""
                                    className="w-full"
                                    style={{ height: 360, border: 0, background: "#fff" }}
                                  />
                                </div>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </Fragment>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminPanel;
