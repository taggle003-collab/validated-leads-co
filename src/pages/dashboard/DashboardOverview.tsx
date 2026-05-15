import { Card } from "@/components/ui/card";
import { DollarSign, FolderKanban, Plus, ArrowRight, Copy, Sparkles, Crown, Zap } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { getUserProjects, getUserPayments } from "@/lib/firestore";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { getWaitlistUrl } from "@/lib/customDomain";
import { toast } from "sonner";
import { useUserPlan } from "@/hooks/useUserPlan";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

const DashboardOverview = () => {
  const { user, profile } = useAuth();
  const { data: userPlan } = useUserPlan();
  const planId = userPlan?.plan ?? "free";
  const limit = userPlan?.waitlistLimit ?? 1;

  const { data: projects = [] } = useQuery({
    queryKey: ["projects", user?.uid],
    queryFn: () => getUserProjects(user!.uid),
    enabled: !!user,
  });

  const { data: payments = [] } = useQuery({
    queryKey: ["allPayments", user?.uid],
    queryFn: () => getUserPayments(user!.uid),
    enabled: !!user,
  });

  const revenue = payments.filter((p) => p.status === "completed").reduce((sum, p) => sum + p.amount, 0);
  const creatorRevenue = revenue * 0.9; // Creator gets 90%, platform takes 10%

  const displayName = profile?.name || user?.displayName || "Creator";
  const used = projects.length;
  const unlimited = planId === "lifetime";
  const usagePct = unlimited ? 0 : Math.min(100, (used / Math.max(limit, 1)) * 100);
  const planMeta = {
    free: { label: "Free", icon: Sparkles, color: "text-muted-foreground", bg: "bg-muted/40 border-border" },
    pro: { label: "Pro", icon: Zap, color: "text-primary", bg: "bg-primary/10 border-primary/30" },
    lifetime: { label: "Lifetime", icon: Crown, color: "text-yellow-400", bg: "bg-yellow-400/10 border-yellow-400/30" },
  }[planId];
  const PlanIcon = planMeta.icon;

  const handleCopy = (e: React.MouseEvent, slug: string) => {
    e.preventDefault();
    e.stopPropagation();
    const url = getWaitlistUrl(slug);
    navigator.clipboard.writeText(url);
    toast.success("Waitlist link copied");
  };

  return (
    <div className="space-y-6 min-w-0">
      <div>
        <h1 className="text-2xl font-bold break-words">Welcome, {displayName}</h1>
      </div>

      {/* Plan card */}
      <Card className={`rounded-2xl p-4 border ${planMeta.bg}`}>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3 min-w-0">
            <div className={`h-9 w-9 rounded-lg bg-background/40 flex items-center justify-center ${planMeta.color}`}>
              <PlanIcon className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold">{planMeta.label} plan</p>
                <Badge variant="secondary" className="text-[10px] uppercase tracking-wider">{planId}</Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                {unlimited ? `${used} waitlists · unlimited` : `${used} of ${limit} waitlist${limit === 1 ? "" : "s"} used`}
              </p>
            </div>
          </div>
          {planId !== "lifetime" && (
            <Button asChild size="sm" variant={planId === "free" ? "default" : "outline"}>
              <Link to="/#pricing">{planId === "free" ? "Upgrade" : "Go Lifetime"}</Link>
            </Button>
          )}
        </div>
        {!unlimited && (
          <Progress value={usagePct} className="h-1.5 mt-3" />
        )}
      </Card>

      {/* Waitlists section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-medium text-muted-foreground">Your waitlists</h2>
          {projects.length > 0 && (
            <Button asChild size="sm" variant="ghost" className="text-xs">
              <Link to="/dashboard/projects/new">
                <Plus className="h-3.5 w-3.5 mr-1" /> New
              </Link>
            </Button>
          )}
        </div>

        {projects.length === 0 ? (
          <Card className="glass rounded-2xl p-8 border-border text-center">
            <p className="text-sm text-muted-foreground mb-4">You don't have a waitlist yet.</p>
            <Button asChild size="sm">
              <Link to="/dashboard/projects/new">
                <Plus className="h-4 w-4 mr-1" /> Create your waitlist
              </Link>
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {projects.map((p) => (
              <Link key={p.id} to={`/dashboard/projects/${p.id}`} className="block min-w-0">
                <Card className="glass rounded-2xl p-4 border-border hover:border-primary/30 transition-colors min-w-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <FolderKanban className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate">{p.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{p.tagline || p.slug}</p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 shrink-0"
                      onClick={(e) => handleCopy(e, p.slug)}
                      title="Copy waitlist link"
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                    <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Earnings */}
      <Card className="glass rounded-2xl p-5 border-border">
        <div className="flex items-center gap-2.5 mb-3">
          <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <DollarSign className="h-4 w-4 text-primary" />
          </div>
          <span className="text-xs text-muted-foreground">Your earnings so far</span>
        </div>
        <p className="text-3xl font-bold">${creatorRevenue.toFixed(2)}</p>
      </Card>
    </div>
  );
};

export default DashboardOverview;
