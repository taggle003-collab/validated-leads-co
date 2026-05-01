import { Card } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { getUserProjects, getProjectSignups, getUserPayments } from "@/lib/firestore";
import { useEffect, useState } from "react";

interface ProjectAnalytics {
  name: string;
  conversion: number;
  revenue: number;
  users: number;
}

const AnalyticsPage = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState<ProjectAnalytics[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid) return;
    const load = async () => {
      try {
        const [userProjects, payments] = await Promise.all([
          getUserProjects(user.uid),
          getUserPayments(user.uid),
        ]);

        const analytics = await Promise.all(
          userProjects.map(async (p) => {
            const signups = await getProjectSignups(p.id);
            const total = signups.length;
            const paid = signups.filter((s) => s.plan === "paid").length;
            const rev = payments
              .filter((pay) => pay.projectId === p.id && pay.status === "completed")
              .reduce((sum, pay) => sum + pay.amount, 0);
            return {
              name: p.name,
              conversion: total > 0 ? Math.round((paid / total) * 1000) / 10 : 0,
              revenue: rev,
              users: total,
            };
          })
        );
        setProjects(analytics);
      } catch (e) {
        console.error("Analytics load error", e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user?.uid]);

  const best = [...projects].sort((a, b) => b.users - a.users)[0];
  const highestConv = [...projects].sort((a, b) => b.conversion - a.conversion)[0];
  const maxRevenue = Math.max(...projects.map((p) => p.revenue), 1);
  const maxConversion = Math.max(...projects.map((p) => p.conversion), 1);

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Analytics</h1>
          <p className="text-sm text-muted-foreground mt-1">Loading...</p>
        </div>
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Analytics</h1>
          <p className="text-sm text-muted-foreground mt-1">No projects yet. Create one to see analytics.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 min-w-0">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-sm text-muted-foreground mt-1">Insights across your projects</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {best && (
          <Card className="glass rounded-2xl p-5 border-border border-primary/20">
            <p className="text-xs text-muted-foreground mb-1">Best Performing</p>
            <p className="text-lg font-bold overflow-anywhere">{best.name}</p>
            <p className="text-sm text-muted-foreground">{best.users} users, ${best.revenue} revenue</p>
          </Card>
        )}
        {highestConv && (
          <Card className="glass rounded-2xl p-5 border-border border-accent/20">
            <p className="text-xs text-muted-foreground mb-1">Highest Conversion</p>
            <p className="text-lg font-bold overflow-anywhere">{highestConv.name}</p>
            <p className="text-sm text-muted-foreground">{highestConv.conversion}% conversion rate</p>
          </Card>
        )}
      </div>

      <Card className="glass rounded-2xl p-6 border-border">
        <h3 className="text-sm font-medium mb-4">Conversion Rate by Project</h3>
        <div className="space-y-4">
          {projects.map((p) => (
            <div key={p.name} className="space-y-1.5">
              <div className="flex justify-between gap-3 text-sm">
                <span className="min-w-0 overflow-anywhere">{p.name}</span>
                <span className="font-medium">{p.conversion}%</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all" style={{ width: `${(p.conversion / maxConversion) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="glass rounded-2xl p-6 border-border">
        <h3 className="text-sm font-medium mb-4">Revenue by Project</h3>
        <div className="flex items-end gap-4 h-40">
          {projects.map((p) => (
            <div key={p.name} className="flex-1 flex flex-col items-center gap-2">
              <div
                className="w-full bg-gradient-to-t from-primary/40 to-primary/80 rounded-t hover:from-primary/60 hover:to-primary transition-all"
                style={{ height: `${(p.revenue / maxRevenue) * 100}%`, minHeight: p.revenue > 0 ? "8px" : "2px" }}
              />
              <span className="text-[11px] text-muted-foreground text-center truncate w-full">{p.name}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default AnalyticsPage;
