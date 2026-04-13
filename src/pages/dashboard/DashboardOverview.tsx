import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  FolderKanban, Users, DollarSign, TrendingUp, Activity,
} from "lucide-react";

const stats = [
  { label: "Total Projects", value: "6", icon: FolderKanban, change: "+2 this month" },
  { label: "Waitlist Users", value: "1,847", icon: Users, change: "+312 this week" },
  { label: "Paid Users ($1)", value: "284", icon: DollarSign, change: "+48 this week" },
  { label: "Conversion Rate", value: "15.4%", icon: TrendingUp, change: "+2.1% vs last month" },
  { label: "Revenue", value: "$284", icon: Activity, change: "+$48 this week" },
];

const recentActivity = [
  { type: "signup", text: "New paid signup for AI Writing Tool", time: "2 min ago" },
  { type: "signup", text: "Free signup for DesignFlow", time: "8 min ago" },
  { type: "payment", text: "$1 payment received — AI Writing Tool", time: "12 min ago" },
  { type: "signup", text: "New paid signup for DesignFlow", time: "25 min ago" },
  { type: "signup", text: "Free signup for AI Writing Tool", time: "1 hr ago" },
];

const DashboardOverview = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Welcome back. Here's your overview.</p>
      </div>

      {/* Stats */}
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
            <p className="text-[11px] text-muted-foreground mt-1">{stat.change}</p>
          </Card>
        ))}
      </div>

      {/* Charts placeholder */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="glass rounded-2xl p-6 border-border">
          <h3 className="text-sm font-medium mb-4">Signups Over Time</h3>
          <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">
            <div className="text-center space-y-2">
              <div className="flex items-end gap-1 justify-center h-32">
                {[35, 52, 48, 65, 72, 58, 84, 76, 92, 88, 95, 110].map((v, i) => (
                  <div
                    key={i}
                    className="w-5 rounded-t bg-gradient-to-t from-primary/40 to-primary/80 transition-all hover:from-primary/60 hover:to-primary"
                    style={{ height: `${(v / 110) * 100}%` }}
                  />
                ))}
              </div>
              <p className="text-[11px] text-muted-foreground">Last 12 weeks</p>
            </div>
          </div>
        </Card>

        <Card className="glass rounded-2xl p-6 border-border">
          <h3 className="text-sm font-medium mb-4">Paid vs Free Users</h3>
          <div className="h-48 flex items-center justify-center">
            <div className="flex items-center gap-8">
              <div className="relative h-32 w-32">
                <svg viewBox="0 0 36 36" className="h-32 w-32 -rotate-90">
                  <circle cx="18" cy="18" r="15.5" fill="none" stroke="hsl(var(--muted))" strokeWidth="3" />
                  <circle cx="18" cy="18" r="15.5" fill="none" stroke="hsl(var(--primary))" strokeWidth="3" strokeDasharray="97.4" strokeDashoffset={97.4 * (1 - 0.154)} strokeLinecap="round" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xl font-bold">15.4%</span>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-primary" />
                  <span className="text-sm">Paid — 284</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-muted" />
                  <span className="text-sm">Free — 1,563</span>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card className="glass rounded-2xl p-6 border-border">
        <h3 className="text-sm font-medium mb-4">Recent Activity</h3>
        <div className="space-y-3">
          {recentActivity.map((item, i) => (
            <div key={i} className="flex items-center justify-between py-2 border-b border-border last:border-0">
              <div className="flex items-center gap-3">
                <div className={`h-2 w-2 rounded-full ${item.type === "payment" ? "bg-accent" : "bg-primary"}`} />
                <span className="text-sm">{item.text}</span>
              </div>
              <span className="text-xs text-muted-foreground whitespace-nowrap ml-4">{item.time}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default DashboardOverview;
