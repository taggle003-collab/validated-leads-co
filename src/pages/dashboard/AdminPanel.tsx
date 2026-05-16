import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ShieldCheck, Users, FolderKanban, DollarSign, Cookie, Bell, Crown, Infinity as InfinityIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import AdminWithdrawalsTab from "@/components/dashboard/AdminWithdrawalsTab";
import AdminCookiesTab from "@/components/dashboard/AdminCookiesTab";
import { secureWrite } from "@/lib/secureWrite";
import { formatDistanceToNow } from "date-fns";
import { Button } from "@/components/ui/button";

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

const AdminPanel = () => {
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [stats, setStats] = useState({ users: 0, revenue: 0, projects: 0, signups: 0 });
  const [users, setUsers] = useState<UserRow[]>([]);
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);
  const [notifLoading, setNotifLoading] = useState(true);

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
        <TabsList className="bg-secondary">
          <TabsTrigger value="users">Creators</TabsTrigger>
          <TabsTrigger value="projects">All Projects</TabsTrigger>
          <TabsTrigger value="notifications" className="gap-1.5">
            <Bell className="h-3.5 w-3.5" />Notifications
            {unreadCount > 0 && (
              <span className="ml-1 inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full bg-primary text-primary-foreground text-[10px] font-semibold px-1">{unreadCount}</span>
            )}
          </TabsTrigger>
          <TabsTrigger value="withdrawals">Withdrawals</TabsTrigger>
          <TabsTrigger value="cookies"><Cookie className="h-3.5 w-3.5 mr-1.5" />Cookies</TabsTrigger>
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
        <TabsContent value="cookies">
          <AdminCookiesTab />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminPanel;
