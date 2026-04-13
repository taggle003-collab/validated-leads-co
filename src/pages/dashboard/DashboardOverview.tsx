import { Card } from "@/components/ui/card";
import { FolderKanban, Users, DollarSign, TrendingUp, Activity } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { getUserProjects, getUserAllSignups, getUserPayments } from "@/lib/firestore";
import { useQuery } from "@tanstack/react-query";

const DashboardOverview = () => {
  const { user } = useAuth();

  const { data: projects = [] } = useQuery({
    queryKey: ["projects", user?.uid],
    queryFn: () => getUserProjects(user!.uid),
    enabled: !!user,
  });

  const { data: signups = [] } = useQuery({
    queryKey: ["allSignups", user?.uid],
    queryFn: () => getUserAllSignups(user!.uid),
    enabled: !!user,
  });

  const { data: payments = [] } = useQuery({
    queryKey: ["allPayments", user?.uid],
    queryFn: () => getUserPayments(user!.uid),
    enabled: !!user,
  });

  const totalUsers = signups.length;
  const paidUsers = signups.filter((s) => s.plan === "paid").length;
  const revenue = payments.filter((p) => p.status === "completed").reduce((sum, p) => sum + p.amount, 0);
  const creatorRevenue = revenue * 0.9; // Creator gets 90%, platform takes 10%
  const conversion = totalUsers > 0 ? ((paidUsers / totalUsers) * 100).toFixed(1) : "0";

  const stats = [
    { label: "Total Projects", value: String(projects.length), icon: FolderKanban },
    { label: "Waitlist Users", value: totalUsers.toLocaleString(), icon: Users },
    { label: "Paid (Priority)", value: String(paidUsers), icon: DollarSign },
    { label: "Conversion Rate", value: `${conversion}%`, icon: TrendingUp },
    { label: "Your Earnings", value: `$${creatorRevenue.toFixed(2)}`, icon: Activity },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Welcome back, {user?.displayName || "Creator"}.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="glass rounded-2xl p-5 border-border hover:border-primary/20 transition-colors">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <stat.icon className="h-4 w-4 text-primary" />
              </div>
              <span className="text-xs text-muted-foreground">{stat.label}</span>
            </div>
            <p className="text-2xl font-bold">{stat.value}</p>
          </Card>
        ))}
      </div>

      {projects.length === 0 && (
        <Card className="glass rounded-2xl p-8 border-border text-center">
          <p className="text-muted-foreground">No projects yet. Create your first waitlist project to get started!</p>
        </Card>
      )}
    </div>
  );
};

export default DashboardOverview;
