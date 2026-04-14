import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { createProject } from "@/lib/firestore";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Sparkles, Calendar, Link as LinkIcon, FileText, Type } from "lucide-react";

const CreateProjectPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "", description: "", slug: "", earlyAccessDate: "", launchDate: "",
  });

  const handleCreate = async () => {
    if (!form.name.trim()) { toast.error("Project name is required"); return; }
    if (!form.description.trim()) { toast.error("Add a description so users understand your product"); return; }
    if (!user) return;
    setLoading(true);
    try {
      const slug = form.slug || form.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      await createProject(user.uid, { ...form, slug });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast.success("Project created!");
      navigate("/dashboard/projects");
    } catch (err: any) {
      toast.error(err.message || "Failed to create project");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => navigate("/dashboard/projects")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Create Waitlist Project</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Set up a new paid waitlist to validate your idea</p>
        </div>
      </div>

      {/* How it works */}
      <Card className="rounded-2xl p-5 border-primary/20 bg-primary/5">
        <div className="flex items-start gap-3">
          <Sparkles className="h-5 w-5 text-primary mt-0.5 shrink-0" />
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-foreground">How paid waitlists work</p>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>• Users join your waitlist for <strong className="text-foreground">free</strong> or pay <strong className="text-yellow-400">$1 for early access</strong></li>
              <li>• Paid users get priority access before launch day</li>
              <li>• You earn <strong className="text-foreground">$0.90</strong> per paid signup (we take 10%)</li>
              <li>• Validate real demand before building — if people pay, they want it!</li>
            </ul>
          </div>
        </div>
      </Card>

      <Card className="rounded-2xl p-6 border-border space-y-5">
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
          <p className="text-xs text-muted-foreground mt-1">The name users will see on your waitlist page</p>
        </div>

        <div>
          <label className="text-sm font-medium mb-1.5 flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5 text-muted-foreground" /> Description <span className="text-destructive">*</span>
          </label>
          <Textarea
            placeholder="Explain what you're building and why someone should join. Be specific about the value proposition — this convinces people to pay $1 for early access."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="bg-secondary border-border"
            rows={4}
          />
          <p className="text-xs text-muted-foreground mt-1">A clear description = more signups. Explain the problem you solve.</p>
        </div>

        <div>
          <label className="text-sm font-medium mb-1.5 flex items-center gap-1.5">
            <LinkIcon className="h-3.5 w-3.5 text-muted-foreground" /> Custom URL Slug
          </label>
          <div className="flex items-center gap-2">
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

      <div className="flex gap-3">
        <Button
          className="bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold flex-1"
          onClick={handleCreate}
          disabled={loading}
        >
          {loading ? "Creating..." : "Create Waitlist Project"}
        </Button>
        <Button variant="ghost" onClick={() => navigate("/dashboard/projects")}>Cancel</Button>
      </div>
    </div>
  );
};

export default CreateProjectPage;
