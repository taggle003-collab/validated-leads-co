import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Cookie, Check, X, Eye, Users } from "lucide-react";
import { secureWrite } from "@/lib/secureWrite";

interface ConsentRow { decision: string; visitor_id: string | null; path: string | null; referrer: string | null; user_agent: string | null; created_at: string; }
interface ViewRow { visitor_id: string; path: string; referrer: string | null; user_agent: string | null; created_at: string; }
interface PathRow { path: string; count: number; }
interface Overview {
  summary: { accepted: number; rejected: number; totalConsent: number; uniqueVisitors: number; totalPageviews: number; days: number };
  consent: ConsentRow[];
  pageviews: ViewRow[];
  topPaths: PathRow[];
}

const fmtDate = (s: string) => {
  try { return new Date(s).toLocaleString(); } catch { return s; }
};

const AdminCookiesTab = () => {
  const [data, setData] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await secureWrite<Overview>({ type: "cookies.overview", days: 30 });
        setData(res);
      } catch (e) {
        console.error("cookies overview", e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return <div className="space-y-3"><Skeleton className="h-24" /><Skeleton className="h-64" /></div>;
  }
  if (!data) {
    return <Card className="glass rounded-2xl p-6 border-border text-sm text-muted-foreground">No cookie data available.</Card>;
  }

  const stats = [
    { label: "Accepted", value: data.summary.accepted, icon: Check },
    { label: "Rejected", value: data.summary.rejected, icon: X },
    { label: "Unique Visitors", value: data.summary.uniqueVisitors, icon: Users },
    { label: "Pageviews", value: data.summary.totalPageviews, icon: Eye },
  ];
  const acceptRate = data.summary.totalConsent > 0
    ? ((data.summary.accepted / data.summary.totalConsent) * 100).toFixed(1)
    : "—";

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <p className="text-xs text-muted-foreground">Last {data.summary.days} days · Acceptance rate {acceptRate}%</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card key={s.label} className="glass rounded-2xl p-5 border-border">
            <div className="flex items-center gap-2.5 mb-2">
              <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <s.icon className="h-4 w-4 text-primary" />
              </div>
              <span className="text-xs text-muted-foreground">{s.label}</span>
            </div>
            <p className="text-2xl font-bold">{s.value.toLocaleString()}</p>
          </Card>
        ))}
      </div>

      <Card className="glass rounded-2xl border-border overflow-hidden">
        <div className="p-4 border-b border-border flex items-center gap-2">
          <Eye className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold">Top pages</h3>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Path</TableHead>
              <TableHead className="text-right">Views</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.topPaths.length === 0 ? (
              <TableRow><TableCell colSpan={2} className="text-center text-sm text-muted-foreground py-6">No pageviews yet.</TableCell></TableRow>
            ) : data.topPaths.map((p) => (
              <TableRow key={p.path}>
                <TableCell className="font-mono text-xs truncate max-w-[420px]">{p.path}</TableCell>
                <TableCell className="text-right font-medium">{p.count}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <Card className="glass rounded-2xl border-border overflow-hidden">
        <div className="p-4 border-b border-border flex items-center gap-2">
          <Cookie className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold">Recent consent decisions</h3>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>When</TableHead>
                <TableHead>Decision</TableHead>
                <TableHead>Visitor</TableHead>
                <TableHead>Page</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.consent.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="text-center text-sm text-muted-foreground py-6">No consent events yet.</TableCell></TableRow>
              ) : data.consent.slice(0, 50).map((c, i) => (
                <TableRow key={i}>
                  <TableCell className="text-xs whitespace-nowrap">{fmtDate(c.created_at)}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={c.decision === "accepted" ? "bg-primary/15 text-primary" : "bg-destructive/15 text-destructive"}>
                      {c.decision}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono text-[11px] text-muted-foreground">{(c.visitor_id || "—").slice(0, 12)}…</TableCell>
                  <TableCell className="font-mono text-xs truncate max-w-[260px]">{c.path || "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
};

export default AdminCookiesTab;