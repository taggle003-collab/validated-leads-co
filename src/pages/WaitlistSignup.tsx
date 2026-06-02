import { useState, useEffect } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { CreditCard, Zap, CheckCircle2, Users, Crown, Star, Globe, Calendar, ArrowRight, Shield, Sparkles } from "lucide-react";
import { getProject, getProjectBySlug, addWaitlistSignup, getProjectStats } from "@/lib/firestore";
import type { Project } from "@/lib/firestore";
import { supabase } from "@/integrations/supabase/client";
import { checkRateLimit, formatRemainingTime } from "@/lib/rateLimit";

const WaitlistSignup = ({ overrideProjectId }: { overrideProjectId?: string } = {}) => {
  const params = useParams();
  const projectId = overrideProjectId || params.projectId;
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<"paid" | "free" | null>(null);
  const [loading, setLoading] = useState(false);
  const [project, setProject] = useState<Project | null>(null);
  const [signupCount, setSignupCount] = useState(0);
  const [paidCount, setPaidCount] = useState(0);
  const [pageLoading, setPageLoading] = useState(true);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  useEffect(() => {
    if (!projectId) {
      setPageLoading(false);
      return;
    }

    let cancelled = false;
    (async () => {
      // Resolve project by id and slug in parallel; whichever matches wins.
      const [byId, bySlug] = await Promise.all([
        getProject(projectId).catch(() => null),
        getProjectBySlug(projectId).catch(() => null),
      ]);
      let resolvedProject = byId || bySlug;

      // Demo waitlist override — always present as UserOath, regardless of
      // whatever document happens to live in the demo Firestore record.
      if (projectId === "demo" && resolvedProject) {
        resolvedProject = {
          ...resolvedProject,
          name: "UserOath",
          tagline: "Validate real demand before you build",
          description:
            "UserOath lets you charge $1 for early access so you can separate real customers from tire-kickers. This is a live demo waitlist so you can experience exactly how UserOath looks and feels for your real users.",
          category: resolvedProject.category || "SaaS",
          features: [
            "Charge $1 to filter tire-kickers from real buyers",
            "Two tiers: paid early access + free waitlist",
            "90% of every $1 goes straight to you",
            "Branded waitlist page with your logo and timeline",
            "Visitor and conversion analytics built in",
            "Send broadcasts to your audience from one place",
          ],
        } as Project;
      }
      if (cancelled) return;
      setProject(resolvedProject);
      setPageLoading(false);

      // Load stats in the background — don't block the page render.
      if (resolvedProject) {
        getProjectStats(resolvedProject.id)
          .then((stats) => {
            if (cancelled) return;
            setSignupCount(stats.total);
            setPaidCount(stats.paid);
          })
          .catch(() => {});
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [projectId, searchParams]);

  useEffect(() => {
    const paymentStatus = searchParams.get("payment");
    const paymentEmail = searchParams.get("email");
    const canonicalProjectId = project?.id;
    if (paymentStatus === "success" && paymentEmail && canonicalProjectId) {
      let cancelled = false;
      const syncPaidSignup = async (attempt = 0) => {
        try {
          const { data, error } = await supabase.functions.invoke("sync-dodo-payment", {
            body: { projectId: canonicalProjectId, email: paymentEmail },
          });

          if (error) throw error;

          if (!data?.success && attempt < 6) {
            window.setTimeout(() => syncPaidSignup(attempt + 1), 2000);
            return;
          }

          if (!data?.success) {
            throw new Error(data?.error || "Payment is still being confirmed. Please refresh in a moment.");
          }

          supabase.functions
            .invoke("notify-waitlist-signup", {
              body: { projectId: canonicalProjectId, signupEmail: paymentEmail, plan: "paid" },
            })
            .catch((e) => console.warn("notify-waitlist-signup failed", e));
          if (cancelled) return;
          setEmail(paymentEmail);
          setSelectedPlan("paid");
          setPaymentSuccess(true);
          setSubmitted(true);
          getProjectStats(canonicalProjectId)
            .then((stats) => {
              if (cancelled) return;
              setSignupCount(stats.total);
              setPaidCount(stats.paid);
            })
            .catch(() => {});
        } catch (err) {
          console.error("Error recording payment:", err);
          if (!cancelled) toast.error(err instanceof Error ? err.message : "Payment confirmation failed");
        }
      };

      syncPaidSignup();
      return () => {
        cancelled = true;
      };
    }
  }, [searchParams, project?.id]);

  const handleSubmit = async () => {
    if (!email || !email.includes("@")) { toast.error("Please enter a valid email"); return; }
    if (!selectedPlan) { toast.error("Please select a plan"); return; }
    const canonicalProjectId = project?.id;
    if (!canonicalProjectId) return;
    const { allowed, remainingMs } = checkRateLimit("waitlist_signup", 3, 10 * 60 * 1000);
    if (!allowed) { toast.error(`Too many signups. Try again in ${formatRemainingTime(remainingMs)}`); return; }

    setLoading(true);
    try {
      if (selectedPlan === "paid") {
        const { data, error } = await supabase.functions.invoke("create-checkout", {
          body: {
              projectId: canonicalProjectId,
            email,
            projectName: project?.name,
            projectDescription: project?.tagline || project?.description,
          },
        });
        if (error) throw error;
        if (data?.payment_link) { window.location.href = data.payment_link; return; }
        throw new Error("Failed to create payment link");
      } else {
        await addWaitlistSignup(canonicalProjectId, email, "free");
        supabase.functions
          .invoke("notify-waitlist-signup", {
            body: { projectId: canonicalProjectId, signupEmail: email, plan: "free" },
          })
          .catch((e) => console.warn("notify-waitlist-signup failed", e));
        setSubmitted(true);
        toast.success("You're on the waitlist!");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to sign up");
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <Card className="w-full max-w-lg rounded-2xl border-border p-8 text-center">
          <h1 className="text-2xl font-bold">Waitlist not found</h1>
          <p className="text-muted-foreground mt-2">
            This waitlist link doesn't match any project. Double-check the URL or create a new one from your dashboard.
          </p>

          <div className="mt-6 flex justify-center">
            <Button variant="outline" onClick={() => window.location.assign("/dashboard/projects/new")}>
              Create a new waitlist
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (submitted) {
    return <SuccessView project={project} email={email} selectedPlan={selectedPlan} />;
  }

  return (
    <div className="min-h-screen w-full max-w-full bg-background overflow-x-clip">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-transparent to-transparent" />
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[min(500px,90vw)] h-[min(500px,90vw)] bg-primary/5 rounded-full blur-3xl pointer-events-none" />
        <div className="w-full max-w-5xl mx-auto px-4 pt-10 sm:pt-16 pb-8 relative min-w-0">
          <div className="w-full max-w-3xl mx-auto text-center animate-fade-in min-w-0">
            {project.category && (
              <Badge variant="outline" className="mb-4 text-xs border-primary/30 text-primary bg-primary/5">
                <Sparkles className="h-3 w-3 mr-1" /> {project.category}
              </Badge>
            )}
            {project.logoUrl && (
              <div className="flex justify-center mb-5">
                <img src={project.logoUrl} alt={`${project.name} logo`} className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl object-contain bg-secondary/50 border border-border p-2" />
              </div>
            )}
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight mb-4 leading-[1.1] break-all max-w-full min-w-0">
              {project.name}
            </h1>
            {project.tagline && (
              <p className="text-base sm:text-lg md:text-xl text-muted-foreground mb-6 max-w-2xl mx-auto break-all min-w-0">{project.tagline}</p>
            )}
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <div className="flex -space-x-1.5">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="h-5 w-5 rounded-full bg-gradient-to-br from-primary to-accent border-2 border-background" />
                  ))}
                </div>
                <span><span className="text-foreground font-semibold">{signupCount.toLocaleString()}</span> on the waitlist</span>
              </div>
              {paidCount > 0 && (
                <div className="flex items-center gap-1.5 text-yellow-400">
                  <Crown className="h-4 w-4" />
                  <span><span className="font-semibold">{paidCount}</span> priority members</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="w-full max-w-5xl mx-auto px-4 pb-16 min-w-0">
        <div className="w-full max-w-3xl mx-auto space-y-10 min-w-0">

          {/* About Section */}
          <section>
            <h2 className="text-xl font-semibold mb-3">About</h2>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-line break-all max-w-full min-w-0">{project.description}</p>
            {project.websiteUrl && project.websiteUrl.trim() !== "" && (
              <a
                href={/^https?:\/\//i.test(project.websiteUrl.trim()) ? project.websiteUrl.trim() : `https://${project.websiteUrl.trim()}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex max-w-full items-center gap-1.5 text-sm text-primary hover:underline mt-3 break-all"
              >
                <Globe className="h-3.5 w-3.5 shrink-0" /> <span className="truncate">Visit website</span>
              </a>
            )}
          </section>

          {/* Features */}
          {project.features && project.features.length > 0 && (
            <section>
              <h2 className="text-xl font-semibold mb-4">What you'll get</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {project.features.map((feature, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-secondary/50 border border-border min-w-0 max-w-full">
                    <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm break-all min-w-0">{feature}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Timeline */}
          {(project.earlyAccessDate || project.launchDate) && (
            <section>
              <h2 className="text-xl font-semibold mb-4">Timeline</h2>
              <div className="flex flex-col sm:flex-row gap-4">
                {project.earlyAccessDate && (
                  <Card className="flex-1 rounded-xl p-4 border-yellow-400/20 bg-yellow-400/5">
                    <div className="flex items-center gap-2 mb-1">
                      <Calendar className="h-4 w-4 text-yellow-400" />
                      <span className="text-xs font-medium text-yellow-400">Early Access</span>
                    </div>
                    <p className="text-lg font-bold">{new Date(project.earlyAccessDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>
                    <p className="text-xs text-muted-foreground mt-1">Paid members get access first</p>
                  </Card>
                )}
                {project.launchDate && (
                  <Card className="flex-1 rounded-xl p-4 border-border">
                    <div className="flex items-center gap-2 mb-1">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-xs font-medium text-muted-foreground">Public Launch</span>
                    </div>
                    <p className="text-lg font-bold">{new Date(project.launchDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>
                    <p className="text-xs text-muted-foreground mt-1">Free waitlist members get access</p>
                  </Card>
                )}
              </div>
            </section>
          )}

          {/* Signup Section */}
          <section id="signup" className="animate-fade-in" style={{ animationDelay: "0.1s" }}>
            <Card className="w-full max-w-full rounded-2xl p-4 sm:p-8 border-primary/20 bg-gradient-to-b from-primary/5 to-transparent shadow-2xl glow-sm overflow-hidden">
              <h2 className="text-2xl sm:text-3xl font-bold text-center mb-2">Join the Waitlist</h2>
              <p className="text-center text-sm sm:text-base text-muted-foreground mb-6">Enter your email and choose your plan</p>

              {/* Email Input */}
              <div className="max-w-md mx-auto mb-6">
                <Input
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-secondary border-border h-12 text-base rounded-xl text-center"
                />
              </div>

              {/* Plan Selection */}
              <div className="grid sm:grid-cols-2 gap-4 mb-6">
                {/* Paid Plan */}
                <Card
                  className={`min-w-0 rounded-2xl p-4 sm:p-5 cursor-pointer transition-all duration-200 relative overflow-hidden ${
                    selectedPlan === "paid"
                      ? "border-yellow-400/50 bg-yellow-400/5 shadow-lg shadow-yellow-400/10 ring-2 ring-yellow-400/30"
                      : "border-border hover:border-yellow-400/30"
                  }`}
                  onClick={() => setSelectedPlan("paid")}
                >
                  <div className="absolute top-0 right-0 bg-gradient-to-l from-yellow-400 to-amber-500 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-bl-lg">
                    RECOMMENDED
                  </div>
                  <div className="flex items-center gap-3 mb-4 min-w-0 pr-20 sm:pr-24">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-yellow-400 to-amber-500">
                      <Crown className="h-5 w-5 text-white" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold overflow-anywhere">Early Access</p>
                      <p className="text-yellow-400 text-lg font-bold">$1</p>
                    </div>
                  </div>
                  <ul className="space-y-2.5 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2 min-w-0"><Star className="h-3.5 w-3.5 text-yellow-400 shrink-0 mt-0.5" /> <span className="overflow-anywhere">Get access before everyone else</span></li>
                    <li className="flex items-start gap-2 min-w-0"><Star className="h-3.5 w-3.5 text-yellow-400 shrink-0 mt-0.5" /> <span className="overflow-anywhere">Priority support & updates</span></li>
                    <li className="flex items-start gap-2 min-w-0"><Star className="h-3.5 w-3.5 text-yellow-400 shrink-0 mt-0.5" /> <span className="overflow-anywhere">Founding member badge</span></li>
                    <li className="flex items-start gap-2 min-w-0"><Star className="h-3.5 w-3.5 text-yellow-400 shrink-0 mt-0.5" /> <span className="overflow-anywhere">Skip the line on launch day</span></li>
                  </ul>
                  {project.earlyAccessDate && (
                    <div className="mt-4 pt-3 border-t border-yellow-400/20">
                      <p className="text-xs text-yellow-400 overflow-anywhere">
                        Access on {new Date(project.earlyAccessDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </p>
                    </div>
                  )}
                </Card>

                {/* Free Plan */}
                <Card
                  className={`min-w-0 rounded-2xl p-4 sm:p-5 cursor-pointer transition-all duration-200 ${
                    selectedPlan === "free"
                      ? "border-primary bg-primary/5 ring-2 ring-primary/30"
                      : "border-border hover:border-border"
                  }`}
                  onClick={() => setSelectedPlan("free")}
                >
                  <div className="flex items-center gap-3 mb-4 min-w-0">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary">
                      <Zap className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold overflow-anywhere">Free Waitlist</p>
                      <p className="text-muted-foreground text-lg font-bold">$0</p>
                    </div>
                  </div>
                  <ul className="space-y-2.5 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2 min-w-0"><CheckCircle2 className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" /> <span className="overflow-anywhere">Access on public launch day</span></li>
                    <li className="flex items-start gap-2 min-w-0"><CheckCircle2 className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" /> <span className="overflow-anywhere">Email updates on progress</span></li>
                    <li className="flex items-start gap-2 min-w-0"><CheckCircle2 className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" /> <span className="overflow-anywhere">Standard support</span></li>
                  </ul>
                  {project.launchDate && (
                    <div className="mt-4 pt-3 border-t border-border">
                      <p className="text-xs text-muted-foreground overflow-anywhere">
                        Access on {new Date(project.launchDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </p>
                    </div>
                  )}
                </Card>
              </div>

              {/* Submit Button */}
              <Button
                className={`w-full h-12 text-base font-semibold rounded-xl ${
                  selectedPlan === "paid"
                    ? "bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-500 hover:to-amber-600 text-black"
                    : "bg-gradient-to-r from-primary to-accent text-primary-foreground"
                }`}
                onClick={handleSubmit}
                disabled={loading}
              >
                {loading ? (
                  "Processing..."
                ) : selectedPlan === "paid" ? (
                  <><CreditCard className="h-5 w-5 shrink-0" /> <span className="truncate">Pay $1 & Get Early Access</span></>
                ) : selectedPlan === "free" ? (
                  <><span className="truncate">Join Free Waitlist</span> <ArrowRight className="h-5 w-5 shrink-0" /></>
                ) : (
                  "Select a plan above"
                )}
              </Button>

              {selectedPlan === "paid" && (
                <div className="flex items-start justify-center gap-2 text-xs text-muted-foreground mt-3 text-center">
                  <Shield className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                  <span className="overflow-anywhere">Secure payment via Dodo Payments · One-time $1 charge</span>
                </div>
              )}
            </Card>
          </section>

          {/* Footer */}
          <div className="text-center text-xs text-muted-foreground pt-4">
            <p>Powered by <span className="text-foreground font-medium">UserOath</span></p>
          </div>
        </div>
      </div>
    </div>
  );
};

const SuccessView = ({ project, email, selectedPlan }: { project: Project; email: string; selectedPlan: "paid" | "free" | null }) => (
  <div className="min-h-screen bg-background flex items-center justify-center px-4">
    <Card className="rounded-2xl p-10 max-w-md text-center border-primary/20">
      <div className="flex justify-center mb-6">
        <div className={`flex h-16 w-16 items-center justify-center rounded-full ${
          selectedPlan === "paid"
            ? "bg-gradient-to-br from-yellow-400 to-amber-500"
            : "bg-gradient-to-br from-primary to-accent"
        }`}>
          {selectedPlan === "paid" ? <Star className="h-8 w-8 text-white" /> : <CheckCircle2 className="h-8 w-8 text-primary-foreground" />}
        </div>
      </div>
      {selectedPlan === "paid" && (
        <Badge className="mb-4 bg-gradient-to-r from-yellow-400/20 to-amber-500/20 border-yellow-400/30 text-yellow-400">
          <Crown className="h-3 w-3 mr-1" /> Priority Member
        </Badge>
      )}
      <h2 className="text-2xl font-bold mb-2">
        {selectedPlan === "paid" ? "You're in! 🎉" : "You're on the list!"}
      </h2>
      <p className="text-muted-foreground mb-4">
        {selectedPlan === "paid"
          ? `Welcome to early access for ${project.name}. You'll get priority access${project.earlyAccessDate ? ` on ${new Date(project.earlyAccessDate).toLocaleDateString("en-US", { month: "long", day: "numeric" })}` : ""} before everyone else!`
          : `You'll get access to ${project.name} when it launches.${project.launchDate ? ` Expected: ${new Date(project.launchDate).toLocaleDateString("en-US", { month: "long", day: "numeric" })}` : ""}`}
      </p>
      {selectedPlan === "paid" && (
        <div className="bg-primary/5 border border-primary/20 rounded-xl p-3 mb-4">
          <p className="text-xs text-primary font-medium">✨ Priority perks unlocked</p>
          <p className="text-xs text-muted-foreground mt-1">Early access · Priority support · Founding member badge</p>
        </div>
      )}
      <p className="text-sm text-muted-foreground">
        We'll send updates to <span className="text-foreground font-medium">{email}</span>
      </p>
    </Card>
  </div>
);

export default WaitlistSignup;
