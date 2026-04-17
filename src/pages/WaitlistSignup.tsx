import { useState, useEffect } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { CreditCard, Zap, CheckCircle2, Users, Crown, Star, Globe, Calendar, ArrowRight, Shield, Sparkles } from "lucide-react";
import { getProject, getProjectBySlug, addWaitlistSignup, addPayment, getProjectStats } from "@/lib/firestore";
import type { Project } from "@/lib/firestore";
import { supabase } from "@/integrations/supabase/client";
import { checkRateLimit, formatRemainingTime } from "@/lib/rateLimit";
import { createDemoProject, decodeProjectPreview, encodeProjectPreview } from "@/lib/projectPreview";

const WaitlistSignup = () => {
  const { projectId } = useParams();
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

    (async () => {
      // Try by ID first, then by slug
      const storedProject = await getProject(projectId) || await getProjectBySlug(projectId);
      const previewProject = decodeProjectPreview(searchParams.get("preview"), projectId);
      const fallbackProject = projectId === "demo" ? createDemoProject(projectId) : null;
      const resolvedProject = storedProject || previewProject || fallbackProject;

      setProject(resolvedProject);

      if (resolvedProject) {
        const stats = await getProjectStats(projectId);

        if (stats.total > 0 || storedProject || previewProject) {
          setSignupCount(stats.total);
          setPaidCount(stats.paid);
        } else if (projectId === "demo") {
          setSignupCount(128);
          setPaidCount(31);
        }
      }

      setPageLoading(false);
    })();
  }, [projectId, searchParams]);

  useEffect(() => {
    const paymentStatus = searchParams.get("payment");
    const paymentEmail = searchParams.get("email");
    if (paymentStatus === "success" && paymentEmail && projectId) {
      (async () => {
        try {
          await addWaitlistSignup(projectId, paymentEmail, "paid");
          await addPayment({ projectId, email: paymentEmail, amount: 1, status: "completed", provider: "dodo" });
          setEmail(paymentEmail);
          setSelectedPlan("paid");
          setPaymentSuccess(true);
          setSubmitted(true);
        } catch (err) {
          console.error("Error recording payment:", err);
        }
      })();
    }
  }, [searchParams, projectId]);

  const handleSubmit = async () => {
    if (!email || !email.includes("@")) { toast.error("Please enter a valid email"); return; }
    if (!selectedPlan) { toast.error("Please select a plan"); return; }
    if (!projectId) return;
    const { allowed, remainingMs } = checkRateLimit("waitlist_signup", 3, 10 * 60 * 1000);
    if (!allowed) { toast.error(`Too many signups. Try again in ${formatRemainingTime(remainingMs)}`); return; }

    setLoading(true);
    try {
      if (selectedPlan === "paid") {
        const { data, error } = await supabase.functions.invoke("create-checkout", {
          body: { projectId, email, projectName: project?.name, projectPreview: encodeProjectPreview(project) },
        });
        if (error) throw error;
        if (data?.payment_link) { window.location.href = data.payment_link; return; }
        throw new Error("Failed to create payment link");
      } else {
        await addWaitlistSignup(projectId, email, "free");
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
          <h1 className="text-2xl font-bold">Waitlist preview expired</h1>
          <p className="text-muted-foreground mt-2">
            This link was opened without saved preview data. Open the sample waitlist to test the page, or create a new one from your dashboard.
          </p>

          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <Button className="bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold" onClick={() => window.location.assign("/waitlist/demo")}>
              Open sample waitlist
            </Button>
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
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-transparent to-transparent" />
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl pointer-events-none" />
        <div className="container mx-auto px-4 pt-12 sm:pt-16 pb-8 relative">
          <div className="max-w-3xl mx-auto text-center animate-fade-in">
            {project.category && (
              <Badge variant="outline" className="mb-4 text-xs border-primary/30 text-primary bg-primary/5">
                <Sparkles className="h-3 w-3 mr-1" /> {project.category}
              </Badge>
            )}
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight mb-4 leading-[1.1]">
              {project.name}
            </h1>
            {project.tagline && (
              <p className="text-base sm:text-lg md:text-xl text-muted-foreground mb-6 max-w-2xl mx-auto">{project.tagline}</p>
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

      <div className="container mx-auto px-4 pb-16">
        <div className="max-w-3xl mx-auto space-y-10">

          {/* About Section */}
          <section>
            <h2 className="text-xl font-semibold mb-3">About</h2>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{project.description}</p>
            {project.websiteUrl && (
              <a href={project.websiteUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline mt-3">
                <Globe className="h-3.5 w-3.5" /> Visit website
              </a>
            )}
          </section>

          {/* Features */}
          {project.features && project.features.length > 0 && (
            <section>
              <h2 className="text-xl font-semibold mb-4">What you'll get</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {project.features.map((feature, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-secondary/50 border border-border">
                    <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm">{feature}</span>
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
            <Card className="rounded-2xl p-5 sm:p-8 border-primary/20 bg-gradient-to-b from-primary/5 to-transparent shadow-2xl glow-sm">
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
                  className={`rounded-2xl p-5 cursor-pointer transition-all duration-200 relative overflow-hidden ${
                    selectedPlan === "paid"
                      ? "border-yellow-400/50 bg-yellow-400/5 shadow-lg shadow-yellow-400/10 ring-2 ring-yellow-400/30"
                      : "border-border hover:border-yellow-400/30"
                  }`}
                  onClick={() => setSelectedPlan("paid")}
                >
                  <div className="absolute top-0 right-0 bg-gradient-to-l from-yellow-400 to-amber-500 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-bl-lg">
                    RECOMMENDED
                  </div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-yellow-400 to-amber-500">
                      <Crown className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="font-semibold">Early Access</p>
                      <p className="text-yellow-400 text-lg font-bold">$1</p>
                    </div>
                  </div>
                  <ul className="space-y-2.5 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2"><Star className="h-3.5 w-3.5 text-yellow-400 shrink-0" /> Get access before everyone else</li>
                    <li className="flex items-center gap-2"><Star className="h-3.5 w-3.5 text-yellow-400 shrink-0" /> Priority support & updates</li>
                    <li className="flex items-center gap-2"><Star className="h-3.5 w-3.5 text-yellow-400 shrink-0" /> Founding member badge</li>
                    <li className="flex items-center gap-2"><Star className="h-3.5 w-3.5 text-yellow-400 shrink-0" /> Skip the line on launch day</li>
                  </ul>
                  {project.earlyAccessDate && (
                    <div className="mt-4 pt-3 border-t border-yellow-400/20">
                      <p className="text-xs text-yellow-400">
                        Access on {new Date(project.earlyAccessDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </p>
                    </div>
                  )}
                </Card>

                {/* Free Plan */}
                <Card
                  className={`rounded-2xl p-5 cursor-pointer transition-all duration-200 ${
                    selectedPlan === "free"
                      ? "border-primary bg-primary/5 ring-2 ring-primary/30"
                      : "border-border hover:border-border"
                  }`}
                  onClick={() => setSelectedPlan("free")}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary">
                      <Zap className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-semibold">Free Waitlist</p>
                      <p className="text-muted-foreground text-lg font-bold">$0</p>
                    </div>
                  </div>
                  <ul className="space-y-2.5 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-muted-foreground shrink-0" /> Access on public launch day</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-muted-foreground shrink-0" /> Email updates on progress</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-muted-foreground shrink-0" /> Standard support</li>
                  </ul>
                  {project.launchDate && (
                    <div className="mt-4 pt-3 border-t border-border">
                      <p className="text-xs text-muted-foreground">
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
                  <><CreditCard className="h-5 w-5" /> Pay $1 & Get Early Access</>
                ) : selectedPlan === "free" ? (
                  <>Join Free Waitlist <ArrowRight className="h-5 w-5" /></>
                ) : (
                  "Select a plan above"
                )}
              </Button>

              {selectedPlan === "paid" && (
                <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground mt-3">
                  <Shield className="h-3.5 w-3.5" />
                  <span>Secure payment via Dodo Payments · One-time $1 charge</span>
                </div>
              )}
            </Card>
          </section>

          {/* Footer */}
          <div className="text-center text-xs text-muted-foreground pt-4">
            <p>Powered by <span className="text-foreground font-medium">Validated Waitlist</span></p>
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
