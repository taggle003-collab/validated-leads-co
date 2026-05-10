import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { secureWrite } from "@/lib/secureWrite";
import { useAuth } from "@/contexts/AuthContext";
import { Calendar, ExternalLink, Rocket, Sparkles } from "lucide-react";

interface JoinedRow {
  id: string;
  plan: "paid" | "free";
  joinedAt: string;
  project: {
    id: string;
    name: string;
    slug: string;
    tagline: string;
    early_access_date: string | null;
    launch_date: string | null;
    website_url: string;
    category: string;
    status: string;
  } | null;
}

const formatDate = (value: string | null | undefined) => {
  if (!value) return "TBA";
  const d = new Date(value);
  if (isNaN(d.getTime())) return value;
  return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
};

const daysUntil = (value: string | null | undefined) => {
  if (!value) return null;
  const d = new Date(value);
  if (isNaN(d.getTime())) return null;
  const diff = Math.ceil((d.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  return diff;
};

const normalizeUrl = (url: string | null | undefined) => {
  if (!url) return "";
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

const JoinedWaitlistsPage = () => {
  const { user } = useAuth();
  const [rows, setRows] = useState<JoinedRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.uid) return;
    (async () => {
      try {
        const res = await secureWrite<{ rows: JoinedRow[] }>({ type: "signups.listJoined" });
        setRows(res.rows || []);
      } catch (e: any) {
        setError(e?.message || "Failed to load");
      } finally {
        setLoading(false);
      }
    })();
  }, [user?.uid]);

  return (
    <div className="space-y-6 min-w-0">
      <div>
        <h1 className="text-2xl font-bold">My Waitlists</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Products you joined the waitlist for, and when they launch
        </p>
      </div>

      {loading && <p className="text-sm text-muted-foreground">Loading...</p>}
      {error && <p className="text-sm text-destructive">{error}</p>}

      {!loading && rows.length === 0 && (
        <Card className="glass rounded-2xl p-8 border-border text-center">
          <Sparkles className="h-8 w-8 text-primary mx-auto mb-3" />
          <p className="text-sm font-medium">You haven't joined any waitlists yet</p>
          <p className="text-xs text-muted-foreground mt-1">
            Waitlists you join with <span className="font-medium">{user?.email}</span> will appear here.
          </p>
        </Card>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {rows.map((row) => {
          const p = row.project;
          const earlyDays = daysUntil(p?.early_access_date);
          const launchDays = daysUntil(p?.launch_date);
          return (
            <Card key={row.id} className="glass rounded-2xl p-5 border-border space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-base font-bold overflow-anywhere">{p?.name || "Unknown project"}</p>
                  {p?.tagline && (
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{p.tagline}</p>
                  )}
                </div>
                <Badge
                  variant={row.plan === "paid" ? "default" : "secondary"}
                  className={row.plan === "paid" ? "bg-primary/20 text-primary border-primary/30" : ""}
                >
                  {row.plan === "paid" ? "$1 Priority" : "Free"}
                </Badge>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Sparkles className="h-3.5 w-3.5 text-primary" />
                  <span className="text-foreground">Early access:</span>
                  <span>{formatDate(p?.early_access_date)}</span>
                  {earlyDays !== null && earlyDays >= 0 && (
                    <span className="text-primary">· in {earlyDays}d</span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Rocket className="h-3.5 w-3.5 text-accent" />
                  <span className="text-foreground">Launch:</span>
                  <span>{formatDate(p?.launch_date)}</span>
                  {launchDays !== null && launchDays >= 0 && (
                    <span className="text-accent">· in {launchDays}d</span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>Joined {formatDate(row.joinedAt)}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {p?.id && (
                  <a
                    href={`/waitlist/${p.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline"
                  >
                    View waitlist <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {p?.website_url && (
                  <a
                    href={normalizeUrl(p.website_url)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground hover:underline"
                  >
                    Visit site <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default JoinedWaitlistsPage;