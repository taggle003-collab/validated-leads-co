import { Card } from "@/components/ui/card";

const projects = [
  { name: "AI Writing Tool", conversion: 14.6, revenue: 124, users: 847 },
  { name: "DesignFlow", conversion: 18.6, revenue: 58, users: 312 },
  { name: "CodeBuddy", conversion: 15.6, revenue: 32, users: 205 },
  { name: "DataViz Pro", conversion: 14.5, revenue: 70, users: 483 },
];

const AnalyticsPage = () => (
  <div className="space-y-6">
    <div>
      <h1 className="text-2xl font-bold">Analytics</h1>
      <p className="text-sm text-muted-foreground mt-1">Insights across your projects</p>
    </div>

    {/* Insights */}
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <Card className="glass rounded-2xl p-5 border-border border-primary/20">
        <p className="text-xs text-muted-foreground mb-1">Best Performing</p>
        <p className="text-lg font-bold">AI Writing Tool</p>
        <p className="text-sm text-muted-foreground">847 users, $124 revenue</p>
      </Card>
      <Card className="glass rounded-2xl p-5 border-border border-accent/20">
        <p className="text-xs text-muted-foreground mb-1">Highest Conversion</p>
        <p className="text-lg font-bold">DesignFlow</p>
        <p className="text-sm text-muted-foreground">18.6% conversion rate</p>
      </Card>
    </div>

    {/* Conversion per project */}
    <Card className="glass rounded-2xl p-6 border-border">
      <h3 className="text-sm font-medium mb-4">Conversion Rate by Project</h3>
      <div className="space-y-4">
        {projects.map((p) => (
          <div key={p.name} className="space-y-1.5">
            <div className="flex justify-between text-sm">
              <span>{p.name}</span>
              <span className="font-medium">{p.conversion}%</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all" style={{ width: `${(p.conversion / 20) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
    </Card>

    {/* Revenue per project */}
    <Card className="glass rounded-2xl p-6 border-border">
      <h3 className="text-sm font-medium mb-4">Revenue by Project</h3>
      <div className="flex items-end gap-4 h-40">
        {projects.map((p) => (
          <div key={p.name} className="flex-1 flex flex-col items-center gap-2">
            <div
              className="w-full bg-gradient-to-t from-primary/40 to-primary/80 rounded-t hover:from-primary/60 hover:to-primary transition-all"
              style={{ height: `${(p.revenue / 130) * 100}%` }}
            />
            <span className="text-[11px] text-muted-foreground text-center truncate w-full">{p.name}</span>
          </div>
        ))}
      </div>
    </Card>
  </div>
);

export default AnalyticsPage;
