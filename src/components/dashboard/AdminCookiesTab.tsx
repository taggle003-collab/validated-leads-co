import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Cookie, Check, X, Eye, Users, TrendingDown, Clock, UserX, MousePointerClick } from "lucide-react";
import { secureWrite } from "@/lib/secureWrite";

interface ConsentRow { decision: string; visitor_id: string | null; path: string | null; referrer: string | null; user_agent: string | null; created_at: string; }
interface ViewRow { visitor_id: string; path: string; referrer: string | null; user_agent: string | null; created_at: string; }
interface PathRow { path: string; count: number; }
interface ReasonRow { reason: string; count: number; }
interface DropoffSession {
  visitor_id: string;
  startedAt: string;
  endedAt: string;
  durationSec: number;
  pageCount: number;
  entryPath: string;
  exitPath: string;
  referrer: string | null;
  signedUp: boolean;
  dropoffReason: string;
}
interface Dropoff {
  totalSessions: number;
  signedUpSessions: number;
  notSignedUpSessions: number;
  conversionRate: number;
  avgTimeOnSiteSec: number;
  avgPagesPerSession: number;
  reasons: ReasonRow[];
  topExitPaths: PathRow[];
  recent: DropoffSession[];
}
interface Overview {
  summary: { accepted: number; rejected: number; totalConsent: number; uniqueVisitors: number; totalPageviews: number; days: number };
  consent: ConsentRow[];
  pageviews: ViewRow[];
  topPaths: PathRow[];
  dropoff?: Dropoff;
}

const fmtDate = (s: string) => {
  try { return new Date(s).toLocaleString(); } catch { return s; }
};
const fmtDuration = (sec: number) => {
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m < 60) return `${m}m ${s}s`;
  const h = Math.floor(m / 60);
  return `${h}h ${m % 60}m`;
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

      {data.dropoff && (
        <>
          <div className="pt-2">
            <h3 className="text-base font-semibold flex items-center gap-2">
              <UserX className="h-4 w-4 text-primary" />
              Visitors who didn't sign up
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              Sessions are grouped by 30-min inactivity. Sign-ups are matched by visitor cookie.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Total sessions", value: data.dropoff.totalSessions.toLocaleString(), icon: Users },
              { label: "Didn't sign up", value: data.dropoff.notSignedUpSessions.toLocaleString(), icon: UserX },
              { label: "Conversion rate", value: `${data.dropoff.conversionRate}%`, icon: TrendingDown },
              { label: "Avg. time on site", value: fmtDuration(data.dropoff.avgTimeOnSiteSec), icon: Clock },
            ].map((s) => (
              <Card key={s.label} className="glass rounded-2xl p-5 border-border">
                <div className="flex items-center gap-2.5 mb-2">
                  <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <s.icon className="h-4 w-4 text-primary" />
                  </div>
                  <span className="text-xs text-muted-foreground">{s.label}</span>
                </div>
                <p className="text-2xl font-bold">{s.value}</p>
              </Card>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-4">
            <Card className="glass rounded-2xl border-border overflow-hidden">
              <div className="p-4 border-b border-border flex items-center gap-2">
                <TrendingDown className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-semibold">Why they didn't sign up</h3>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Inferred reason</TableHead>
                    <TableHead className="text-right">Sessions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.dropoff.reasons.length === 0 ? (
                    <TableRow><TableCell colSpan={2} className="text-center text-sm text-muted-foreground py-6">No drop-off data yet.</TableCell></TableRow>
                  ) : data.dropoff.reasons.map((r) => (
                    <TableRow key={r.reason}>
                      <TableCell className="text-sm">{r.reason}</TableCell>
                      <TableCell className="text-right font-medium">{r.count}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>

            <Card className="glass rounded-2xl border-border overflow-hidden">
              <div className="p-4 border-b border-border flex items-center gap-2">
                <MousePointerClick className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-semibold">Top exit pages (non-signups)</h3>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Path</TableHead>
                    <TableHead className="text-right">Exits</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.dropoff.topExitPaths.length === 0 ? (
                    <TableRow><TableCell colSpan={2} className="text-center text-sm text-muted-foreground py-6">No exit data yet.</TableCell></TableRow>
                  ) : data.dropoff.topExitPaths.map((p) => (
                    <TableRow key={p.path}>
                      <TableCell className="font-mono text-xs truncate max-w-[260px]">{p.path || "—"}</TableCell>
                      <TableCell className="text-right font-medium">{p.count}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </div>

          <Card className="glass rounded-2xl border-border overflow-hidden">
            <div className="p-4 border-b border-border flex items-center gap-2">
              <UserX className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold">Recent drop-off sessions</h3>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>When</TableHead>
                    <TableHead>Visitor</TableHead>
                    <TableHead>Time on site</TableHead>
                    <TableHead>Pages</TableHead>
                    <TableHead>Exit page</TableHead>
                    <TableHead>Likely reason</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.dropoff.recent.length === 0 ? (
                    <TableRow><TableCell colSpan={6} className="text-center text-sm text-muted-foreground py-6">No drop-off sessions yet.</TableCell></TableRow>
                  ) : data.dropoff.recent.map((s, i) => (
                    <TableRow key={i}>
                      <TableCell className="text-xs whitespace-nowrap">{fmtDate(s.endedAt)}</TableCell>
                      <TableCell className="font-mono text-[11px] text-muted-foreground">{s.visitor_id.slice(0, 12)}…</TableCell>
                      <TableCell className="text-xs">{fmtDuration(s.durationSec)}</TableCell>
                      <TableCell className="text-xs">{s.pageCount}</TableCell>
                      <TableCell className="font-mono text-xs truncate max-w-[220px]">{s.exitPath || "—"}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="bg-primary/10 text-primary text-[11px]">
                          {s.dropoffReason}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </>
      )}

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