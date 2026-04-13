import { useState } from "react";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Plus, Users, DollarSign, TrendingUp, Send, Calendar } from "lucide-react";

interface Project {
  id: string;
  name: string;
  description: string;
  earlyAccessDate: string;
  launchDate: string;
  totalSignups: number;
  paidUsers: number;
}

const mockProjects: Project[] = [
  {
    id: "1",
    name: "AI Writing Tool",
    description: "An AI-powered writing assistant for creators",
    earlyAccessDate: "2026-05-01",
    launchDate: "2026-06-15",
    totalSignups: 847,
    paidUsers: 124,
  },
  {
    id: "2",
    name: "DesignFlow",
    description: "Collaborative design tool for remote teams",
    earlyAccessDate: "2026-05-15",
    launchDate: "2026-07-01",
    totalSignups: 312,
    paidUsers: 58,
  },
];

const Dashboard = () => {
  const [projects, setProjects] = useState<Project[]>(mockProjects);
  const [showCreate, setShowCreate] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    earlyAccessDate: "",
    launchDate: "",
  });

  const handleCreate = () => {
    if (!formData.name) {
      toast.error("Please enter a project name");
      return;
    }
    const newProject: Project = {
      id: Date.now().toString(),
      ...formData,
      totalSignups: 0,
      paidUsers: 0,
    };
    setProjects([newProject, ...projects]);
    setFormData({ name: "", description: "", earlyAccessDate: "", launchDate: "" });
    setShowCreate(false);
    toast.success("Waitlist created!");
  };

  const totalSignups = projects.reduce((a, p) => a + p.totalSignups, 0);
  const totalPaid = projects.reduce((a, p) => a + p.paidUsers, 0);
  const avgConversion = totalSignups > 0 ? ((totalPaid / totalSignups) * 100).toFixed(1) : "0";

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 pt-24 pb-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground mt-1">Manage your waitlists and track signups</p>
          </div>
          <Button variant="hero" onClick={() => setShowCreate(true)}>
            <Plus className="h-4 w-4" />
            New Waitlist
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {[
            { label: "Total Signups", value: totalSignups.toLocaleString(), icon: Users, color: "text-accent" },
            { label: "Paid Users ($1)", value: totalPaid.toLocaleString(), icon: DollarSign, color: "text-primary" },
            { label: "Conversion Rate", value: `${avgConversion}%`, icon: TrendingUp, color: "text-neon-cyan" },
          ].map((stat) => (
            <Card key={stat.label} className="glass rounded-2xl p-6 border-border">
              <div className="flex items-center gap-3 mb-2">
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
                <span className="text-sm text-muted-foreground">{stat.label}</span>
              </div>
              <p className="text-3xl font-bold">{stat.value}</p>
            </Card>
          ))}
        </div>

        {/* Create form */}
        {showCreate && (
          <Card className="glass rounded-2xl p-6 mb-8 border-primary/20">
            <h2 className="text-xl font-semibold mb-4">Create New Waitlist</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-sm text-muted-foreground mb-1.5 block">Project Name</label>
                <Input
                  placeholder="My Awesome Product"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="bg-secondary border-border"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-sm text-muted-foreground mb-1.5 block">Description</label>
                <Textarea
                  placeholder="What are you building?"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="bg-secondary border-border"
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground mb-1.5 block">Early Access Date (Paid)</label>
                <Input
                  type="date"
                  value={formData.earlyAccessDate}
                  onChange={(e) => setFormData({ ...formData, earlyAccessDate: e.target.value })}
                  className="bg-secondary border-border"
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground mb-1.5 block">Launch Date (Free)</label>
                <Input
                  type="date"
                  value={formData.launchDate}
                  onChange={(e) => setFormData({ ...formData, launchDate: e.target.value })}
                  className="bg-secondary border-border"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <Button variant="hero" onClick={handleCreate}>Create Waitlist</Button>
              <Button variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
            </div>
          </Card>
        )}

        {/* Projects */}
        <div className="space-y-4">
          {projects.map((project) => (
            <Card key={project.id} className="glass rounded-2xl p-6 border-border hover:border-primary/20 transition-all">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="text-lg font-semibold">{project.name}</h3>
                    <Badge variant="secondary" className="text-xs">{project.paidUsers} paid</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">{project.description}</p>
                  <div className="flex gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      Early: {project.earlyAccessDate || "Not set"}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      Launch: {project.launchDate || "Not set"}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right mr-4">
                    <p className="text-2xl font-bold">{project.totalSignups}</p>
                    <p className="text-xs text-muted-foreground">total signups</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => toast.success("Email broadcast sent!")}>
                    <Send className="h-3.5 w-3.5" />
                    Broadcast
                  </Button>
                  <Button variant="default" size="sm" onClick={() => {
                    navigator.clipboard.writeText(`${window.location.origin}/waitlist/${project.id}`);
                    toast.success("Link copied!");
                  }}>
                    Share Link
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
