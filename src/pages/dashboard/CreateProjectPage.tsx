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

const CreateProjectPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "", description: "", slug: "", earlyAccessDate: "", launchDate: "",
  });

  const handleCreate = async () => {
    if (!form.name) { toast.error("Project name is required"); return; }
    if (!user) return;
    setLoading(true);
    try {
      await createProject(user.uid, form);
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
      <div>
        <h1 className="text-2xl font-bold">Create Project</h1>
        <p className="text-sm text-muted-foreground mt-1">Set up a new waitlist project</p>
      </div>

      <Card className="glass rounded-2xl p-6 border-border">
        <div className="space-y-5">
          <div>
            <label className="text-sm font-medium mb-1.5 block">Project Name</label>
            <Input placeholder="My Awesome Product" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-secondary border-border" />
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">Description</label>
            <Textarea placeholder="What are you building?" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="bg-secondary border-border" />
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">Custom URL Slug</label>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">/waitlist/</span>
              <Input placeholder="my-product" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="bg-secondary border-border" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Early Access Date (Paid)</label>
              <Input type="date" value={form.earlyAccessDate} onChange={(e) => setForm({ ...form, earlyAccessDate: e.target.value })} className="bg-secondary border-border" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Launch Date (Free)</label>
              <Input type="date" value={form.launchDate} onChange={(e) => setForm({ ...form, launchDate: e.target.value })} className="bg-secondary border-border" />
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <Button className="bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold" onClick={handleCreate} disabled={loading}>
            {loading ? "Creating..." : "Save Project"}
          </Button>
          <Button variant="ghost" onClick={() => navigate("/dashboard/projects")}>Cancel</Button>
        </div>
      </Card>
    </div>
  );
};

export default CreateProjectPage;
