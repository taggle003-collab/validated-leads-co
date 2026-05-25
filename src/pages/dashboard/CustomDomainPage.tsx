import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Globe, Copy, RefreshCw, Trash2, Plus, CheckCircle2, AlertCircle, Loader2, ArrowLeft } from "lucide-react";
import {
  CustomDomain,
  addCustomDomain,
  deleteCustomDomain,
  getDomainsForProject,
  verifyCustomDomain,
} from "@/lib/customDomain";
import { getProject } from "@/lib/firestore";
import type { Project } from "@/lib/firestore";
import { usePlanFeatures } from "@/hooks/usePlanFeatures";
import { Link } from "react-router-dom";
import { Lock } from "lucide-react";

const CustomDomainPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const planFeatures = usePlanFeatures();
  const [project, setProject] = useState<Project | null>(null);
  const [domains, setDomains] = useState<CustomDomain[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [newDomain, setNewDomain] = useState("");
  const [verifying, setVerifying] = useState<string | null>(null);

  const refresh = async () => {
    if (!id) return;
    const list = await getDomainsForProject(id);
    setDomains(list);
  };

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const [p] = await Promise.all([getProject(id), refresh()]);
        setProject(p);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const handleAdd = async () => {
    if (!id || !newDomain.trim()) return;
    setAdding(true);
    try {
      await addCustomDomain(id, newDomain);
      toast.success("Domain added - now add the DNS records below");
      setNewDomain("");
      await refresh();
    } catch (e: any) {
      toast.error(e.message || "Failed to add domain");
    } finally {
      setAdding(false);
    }
  };

  const handleVerify = async (domainId: string) => {
    setVerifying(domainId);
    try {
      const result = await verifyCustomDomain(domainId);
      if (result.verified) toast.success("Domain verified! Your waitlist is now live on this domain.");
      else toast.error(result.error || "Not yet verified - DNS may still be propagating");
      await refresh();
    } catch (e: any) {
      toast.error(e.message || "Verification failed");
    } finally {
      setVerifying(null);
    }
  };

  const handleDelete = async (domainId: string) => {
    if (!confirm("Remove this domain?")) return;
    try {
      await deleteCustomDomain(domainId);
      toast.success("Domain removed");
      await refresh();
    } catch (e: any) {
      toast.error(e.message || "Failed to remove");
    }
  };

  const copy = (value: string, label: string) => {
    navigator.clipboard.writeText(value);
    toast.success(`${label} copied`);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!project) {
    return (
      <Card className="glass rounded-2xl border-border p-8 text-center max-w-xl mx-auto">
        <h1 className="text-2xl font-bold">Project not found</h1>
        <Button className="mt-4" onClick={() => navigate("/dashboard/projects")}>Back to projects</Button>
      </Card>
    );
  }

  

  const isApexDomain = (domain: string) => {
    // Treat any domain with exactly two labels (e.g. "buildfrompain.xyz") as apex.
    // Anything with 3+ labels (e.g. "waitlist.buildfrompain.xyz") is treated as a subdomain.
    // Common multi-part TLDs (co.uk, com.au, etc.) are best handled as subdomains
    // by users — apex CNAME flattening / ALIAS handles edge cases at the DNS provider.
    return domain.split(".").length === 2;
  };

  return (
    <div className="space-y-6 max-w-3xl min-w-0">
      <div className="min-w-0">
        <Button variant="ghost" size="sm" className="mb-2 -ml-2" onClick={() => navigate(`/dashboard/projects/${id}`)}>
          <ArrowLeft className="h-4 w-4" /> Back to project
        </Button>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Globe className="h-6 w-6 text-primary" /> Custom Domains
        </h1>
        <p className="text-sm text-muted-foreground mt-1 overflow-anywhere">
          Connect your own domain — either a root domain like{" "}
          <span className="font-mono">buildfrompain.xyz</span> or a subdomain like{" "}
          <span className="font-mono">waitlist.buildfrompain.xyz</span>.
        </p>
      </div>

      {!planFeatures.canCustomDomain && (
        <Card className="rounded-2xl p-5 border-yellow-400/40 bg-yellow-400/5">
          <div className="flex items-start gap-3">
            <Lock className="h-5 w-5 text-yellow-400 mt-0.5 shrink-0" />
            <div className="space-y-2 flex-1">
              <p className="text-sm font-medium">Custom domains are a Pro feature</p>
              <p className="text-xs text-muted-foreground">
                You can preview how this works on the Free plan. Upgrade to Pro ($19) or Lifetime ($49) to connect your own domain to your waitlist.
              </p>
              <Button asChild size="sm"><Link to="/pricing">View plans</Link></Button>
            </div>
          </div>
        </Card>
      )}

      {/* Add domain */}
      <Card className="glass rounded-2xl border-border p-4 sm:p-5 space-y-3 min-w-0">
        <h2 className="text-sm font-medium">Add a new domain</h2>
        <div className="flex flex-col sm:flex-row gap-2">
          <Input
            placeholder="buildfrompain.xyz or waitlist.buildfrompain.xyz"
            value={newDomain}
            onChange={(e) => setNewDomain(e.target.value)}
            className="bg-secondary border-border font-mono text-sm"
            onKeyDown={(e) => { if (e.key === "Enter") handleAdd(); }}
            disabled={!planFeatures.canCustomDomain}
          />
          <Button className="w-full sm:w-auto" onClick={handleAdd} disabled={adding || !newDomain.trim() || !planFeatures.canCustomDomain}>
            {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Plus className="h-4 w-4" /> Add</>}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground overflow-anywhere">
          Both root domains (<span className="font-mono">buildfrompain.xyz</span>) and subdomains
          (<span className="font-mono">waitlist.buildfrompain.xyz</span>) are supported. The DNS records you'll need are shown after adding.
        </p>
      </Card>

      {/* Domains list */}
      {domains.length === 0 ? (
        <Card className="glass rounded-2xl border-dashed border-border p-10 text-center">
          <Globe className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">No custom domains yet. Add one above to get started.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {domains.map((d) => (
            <Card key={d.id} className="glass rounded-2xl border-border p-4 sm:p-5 space-y-4 min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 min-w-0">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-mono font-medium overflow-anywhere">{d.domain}</p>
                    {d.verified ? (
                      <Badge className="bg-primary/15 text-primary border-primary/30 text-[10px]">
                        <CheckCircle2 className="h-3 w-3 mr-1" /> Active
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="text-[10px] bg-yellow-400/10 text-yellow-400 border-yellow-400/30">
                        <AlertCircle className="h-3 w-3 mr-1" /> Pending verification
                      </Badge>
                    )}
                  </div>
                  {d.lastError && !d.verified && (
                    <p className="text-xs text-destructive mt-1">{d.lastError}</p>
                  )}
                  {d.verifiedAt && (
                    <p className="text-xs text-muted-foreground mt-1">Verified {new Date(d.verifiedAt).toLocaleString()}</p>
                  )}
                </div>
                <div className="flex gap-1 w-full sm:w-auto">
                  <Button variant="outline" size="sm" className="flex-1 sm:flex-none" onClick={() => handleVerify(d.id)} disabled={verifying === d.id}>
                    {verifying === d.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <><RefreshCw className="h-4 w-4" /> Verify</>}
                  </Button>
                  <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive" onClick={() => handleDelete(d.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {!d.verified && (
                <div className="rounded-xl border border-border bg-secondary/40 p-3 sm:p-4 space-y-3 min-w-0">
                  <div className="rounded-lg bg-primary/10 border border-primary/20 p-2.5">
                    <p className="text-xs font-semibold text-foreground">
                      Point your domain to Vercel
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      Add these DNS records at your domain provider (Cloudflare, Namecheap, GoDaddy, etc.):
                    </p>
                  </div>

                  {/* Pointing record — A for apex, CNAME for subdomain */}
                  {isApexDomain(d.domain) ? (
                    <div className="space-y-1.5">
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        1. A record — points your root domain to Vercel
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center text-xs">
                        <Field label="Type" value="A" span={2} onCopy={copy} />
                        <Field label="Name" value="@" span={5} onCopy={copy} mono />
                        <Field label="Value" value="76.76.21.21" span={5} onCopy={copy} mono />
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        Tip: also add an <span className="font-mono">A</span> record with name{" "}
                        <span className="font-mono">www</span> → <span className="font-mono">76.76.21.21</span>{" "}
                        if you want <span className="font-mono">www.{d.domain}</span> to work too.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        1. CNAME — points your subdomain to Vercel
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center text-xs">
                        <Field label="Type" value="CNAME" span={2} onCopy={copy} />
                        <Field label="Name" value={d.domain} span={5} onCopy={copy} mono />
                        <Field label="Value" value="cname.vercel-dns.com" span={5} onCopy={copy} mono />
                      </div>
                    </div>
                  )}

                  {/* TXT */}
                  <div className="space-y-1.5">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">2. TXT — proves you own the domain</p>
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center text-xs">
                      <Field label="Type" value="TXT" span={2} onCopy={copy} />
                      <Field label="Name" value={`_validated.${d.domain}`} span={5} onCopy={copy} mono />
                      <Field label="Value" value={`validated-verify=${d.verificationToken}`} span={5} onCopy={copy} mono />
                    </div>
                  </div>

                  <p className="text-[11px] text-muted-foreground">
                    DNS changes typically take 5–30 minutes to propagate. Click <span className="font-medium text-foreground">Verify</span> once you've added them.
                  </p>
                </div>
              )}

              {d.verified && (
                <div className="rounded-xl border border-primary/20 bg-primary/5 p-3 text-xs text-foreground">
                  Your waitlist is live at{" "}
                  <a href={`https://${d.domain}`} target="_blank" rel="noopener noreferrer" className="text-primary font-medium hover:underline">
                    https://{d.domain}
                  </a>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

const spanClass: Record<number, string> = {
  2: "sm:col-span-2",
  5: "sm:col-span-5",
};

const Field = ({
  label,
  value,
  span,
  mono,
  onCopy,
}: {
  label: string;
  value: string;
  span: number;
  mono?: boolean;
  onCopy: (v: string, l: string) => void;
}) => (
  <div className={`${spanClass[span] || "sm:col-span-1"} flex items-center gap-1 min-w-0`}>
    <div className="flex-1 min-w-0 rounded-md bg-background border border-border px-2 py-1.5 flex items-center gap-1.5">
      <span className="text-[9px] uppercase text-muted-foreground shrink-0">{label}</span>
      <span className={`truncate min-w-0 ${mono ? "font-mono" : ""}`}>{value}</span>
    </div>
    <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={() => onCopy(value, label)}>
      <Copy className="h-3 w-3" />
    </Button>
  </div>
);

export default CustomDomainPage;
