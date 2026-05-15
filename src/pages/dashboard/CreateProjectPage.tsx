import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { createProject, getUserProjects } from "@/lib/firestore";
import { useUserPlan } from "@/hooks/useUserPlan";
import { usePlanFeatures } from "@/hooks/usePlanFeatures";
import { LogoUpload } from "@/components/dashboard/LogoUpload";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Sparkles, Calendar, Link as LinkIcon, FileText, Type, Plus, X, Tag, Globe, Zap, Lock } from "lucide-react";

const CATEGORIES = ["SaaS", "Mobile App", "AI/ML", "E-commerce", "Developer Tool", "Marketplace", "Community", "Other"];

const CreateProjectPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const { data: userPlan } = useUserPlan();
  const planFeatures = usePlanFeatures();
  const { data: existingProjects } = useQuery({
    queryKey: ["projects", user?.uid],
    enabled: !!user?.uid,
    queryFn: () => getUserProjects(user!.uid),
  });
  const projectCount = existingProjects?.length ?? 0;
  const limit = userPlan?.waitlistLimit ?? 1;
  const planId = userPlan?.plan ?? "free";
  const limitReached = projectCount >= limit;
  const [form, setForm] = useState({
    name: "", description: "", slug: "", earlyAccessDate: "", launchDate: "",
    tagline: "", websiteUrl: "", category: "", logoUrl: "" as string | null | "",
  });
  const [features, setFeatures] = useState<string[]>([""]);
  const [step, setStep] = useState(1);

  const addFeature = () => { if (features.length < 6) setFeatures([...features, ""]); };
  const removeFeature = (i: number) => setFeatures(features.filter((_, idx) => idx !== i));
  const updateFeature = (i: number, val: string) => {
    const updated = [...features];
    updated[i] = val;
    setFeatures(updated);
  };

  const handleCreate = async () => {
    if (limitReached) {
      toast.error(
        planId === "free"
          ? "Free plan is limited to 1 waitlist. Upgrade to create more."
          : `You've reached your plan limit of ${limit} waitlists.`,
      );
      return;
    }
    if (!form.name.trim()) { toast.error("Project name is required"); return; }
    if (!form.tagline.trim()) { toast.error("Add a short tagline"); return; }
    if (!form.description.trim()) { toast.error("Add a description"); return; }
    if (!user) return;
    setLoading(true);
    try {
      const slug = form.slug || form.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      const cleanFeatures = features.filter(f => f.trim());
      await createProject(user.uid, { ...form, slug, features: cleanFeatures, logoUrl: form.logoUrl || null });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast.success("Project created!");
      navigate("/dashboard/projects");
    } catch (err: any) {
      toast.error(err.message || "Failed to create project");
    } finally {
      setLoading(false);
    }
  };

  const canGoStep2 = form.name.trim() && form.tagline.trim() && form.description.trim();

  return (
    <div className="max-w-2xl mx-auto space-y-6 min-w-0">
      <div className="flex items-start gap-3 min-w-0">
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => navigate("/dashboard/projects")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="min-w-0">
          <h1 className="text-2xl font-bold leading-tight">Create Waitlist Project</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Set up a new paid waitlist to validate your idea</p>
        </div>
      </div>

      {limitReached && (
        <Card className="rounded-2xl p-5 border-yellow-400/40 bg-yellow-400/5">
          <div className="flex items-start gap-3">
            <Lock className="h-5 w-5 text-yellow-400 mt-0.5 shrink-0" />
            <div className="space-y-2 flex-1">
              <p className="text-sm font-medium text-foreground">
                {planId === "free"
                  ? "You've used your 1 free waitlist"
                  : `You've reached your plan limit of ${limit} waitlists`}
              </p>
              <p className="text-xs text-muted-foreground">
                Upgrade to Pro for 100 waitlists ($19 once) or Lifetime for unlimited ($49 once).
              </p>
              <Button size="sm" asChild>
                <Link to="/#pricing">View plans</Link>
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Steps indicator */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <div className={`flex items-center justify-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium text-center ${step === 1 ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary"}`}>
          1. Product Info
        </div>
        <div className="h-px w-6 bg-border" />
        <div className={`flex items-center justify-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium text-center ${step === 2 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
          2. Details & Launch
        </div>
      </div>

      {step === 1 && (
        <>
          <Card className="rounded-2xl p-5 border-primary/20 bg-primary/5">
            <div className="flex items-start gap-3">
              <Sparkles className="h-5 w-5 text-primary mt-0.5 shrink-0" />
              <div className="space-y-1.5">
                <p className="text-sm font-medium text-foreground">This info builds your waitlist page</p>
                <p className="text-xs text-muted-foreground">
                  Everything you enter here will be shown on your public waitlist page. Make it compelling - this is what convinces people to sign up and pay $1 for early access.
                </p>
              </div>
            </div>
          </Card>

          <Card className="rounded-2xl p-4 sm:p-6 border-border space-y-5">
            <div>
              <label className="text-sm font-medium mb-1.5 flex items-center gap-1.5">
                <Type className="h-3.5 w-3.5 text-muted-foreground" /> Project Name <span className="text-destructive">*</span>
              </label>
              <Input
                placeholder="e.g. My Awesome SaaS"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="bg-secondary border-border"
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 flex items-center gap-1.5">
                <Zap className="h-3.5 w-3.5 text-muted-foreground" /> Tagline <span className="text-destructive">*</span>
              </label>
              <Input
                placeholder="e.g. The fastest way to validate your startup idea"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className="bg-secondary border-border"
                maxLength={100}
              />
              <p className="text-xs text-muted-foreground mt-1">Short, punchy - shown as the subtitle on your waitlist page</p>
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5 text-muted-foreground" /> Description <span className="text-destructive">*</span>
              </label>
              <Textarea
                placeholder="Explain what you're building and why someone should join. Be specific about the problem you solve and the value you provide."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="bg-secondary border-border"
                rows={4}
              />
              <p className="text-xs text-muted-foreground mt-1">This is the main pitch on your waitlist page</p>
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 flex items-center gap-1.5">
                <Tag className="h-3.5 w-3.5 text-muted-foreground" /> Category
              </label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <Button
                    key={cat}
                    type="button"
                    variant={form.category === cat ? "default" : "outline"}
                    size="sm"
                    className="text-xs"
                    onClick={() => setForm({ ...form, category: form.category === cat ? "" : cat })}
                  >
                    {cat}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-muted-foreground" /> Brand Logo
              </label>
              <p className="text-xs text-muted-foreground mb-2">Shown at the top of your waitlist page so signups recognise your brand</p>
              <LogoUpload
                value={form.logoUrl || null}
                onChange={(url) => setForm({ ...form, logoUrl: url || "" })}
                locked={!planFeatures.canUploadLogo}
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-muted-foreground" /> Key Features / Benefits
              </label>
              <p className="text-xs text-muted-foreground mb-2">List what users will get - shown as bullet points on your waitlist page</p>
              <div className="space-y-2">
                {features.map((f, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <Input
                      placeholder={`e.g. ${["AI-powered analytics", "Real-time collaboration", "One-click deployment", "Custom integrations"][i] || "Another great feature"}`}
                      value={f}
                      onChange={(e) => updateFeature(i, e.target.value)}
                      className="bg-secondary border-border"
                    />
                    {features.length > 1 && (
                      <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive" onClick={() => removeFeature(i)}>
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                ))}
                {features.length < 6 && (
                  <Button variant="ghost" size="sm" className="text-xs text-muted-foreground" onClick={addFeature}>
                    <Plus className="h-3.5 w-3.5" /> Add feature
                  </Button>
                )}
              </div>
            </div>
          </Card>

          <Button
            className="bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold w-full"
            disabled={limitReached}
            onClick={() => canGoStep2 ? setStep(2) : toast.error("Fill in name, tagline, and description")}
          >
            Continue to Details →
          </Button>
        </>
      )}

      {step === 2 && (
        <>
          <Card className="rounded-2xl p-4 sm:p-6 border-border space-y-5">
            <div>
              <label className="text-sm font-medium mb-1.5 flex items-center gap-1.5">
                <LinkIcon className="h-3.5 w-3.5 text-muted-foreground" /> Custom URL Slug
              </label>
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-sm text-muted-foreground whitespace-nowrap">/waitlist/</span>
                <Input
                  placeholder="my-product"
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") })}
                  className="bg-secondary border-border"
                />
              </div>
              <p className="text-xs text-muted-foreground mt-1">Leave empty to auto-generate from name</p>
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5 text-muted-foreground" /> Website URL
              </label>
              <Input
                placeholder="https://yourproduct.com"
                value={form.websiteUrl}
                onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
                className="bg-secondary border-border"
              />
              <p className="text-xs text-muted-foreground mt-1">Optional - link to your product's website or landing page</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1.5 flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-yellow-400" /> Early Access Date
                </label>
                <Input
                  type="date"
                  value={form.earlyAccessDate}
                  onChange={(e) => setForm({ ...form, earlyAccessDate: e.target.value })}
                  className="bg-secondary border-border"
                />
                <p className="text-xs text-muted-foreground mt-1">When $1 paid users get access</p>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-muted-foreground" /> Launch Date
                </label>
                <Input
                  type="date"
                  value={form.launchDate}
                  onChange={(e) => setForm({ ...form, launchDate: e.target.value })}
                  className="bg-secondary border-border"
                />
                <p className="text-xs text-muted-foreground mt-1">When free users get access</p>
              </div>
            </div>
          </Card>

          {/* Revenue preview */}
          <Card className="rounded-2xl p-5 border-border bg-secondary/50">
            <p className="text-xs text-muted-foreground mb-2">Revenue preview (example)</p>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-lg font-bold">100</p>
                <p className="text-[11px] text-muted-foreground">Paid signups</p>
              </div>
              <div>
                <p className="text-lg font-bold text-yellow-400">$90</p>
                <p className="text-[11px] text-muted-foreground">You earn (90%)</p>
              </div>
              <div>
                <p className="text-lg font-bold text-primary">$10</p>
                <p className="text-[11px] text-muted-foreground">Platform (10%)</p>
              </div>
            </div>
          </Card>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button variant="outline" className="w-full sm:w-auto" onClick={() => setStep(1)}>← Back</Button>
            <Button
              className="w-full bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold flex-1"
              onClick={handleCreate}
              disabled={loading || limitReached}
            >
              {loading ? "Creating..." : "Create Waitlist Project"}
            </Button>
          </div>
        </>
      )}
    </div>
  );
};

export default CreateProjectPage;
