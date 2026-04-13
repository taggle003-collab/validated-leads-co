import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Plus, Eye, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

const mockProjects = [
  { id: "1", name: "AI Writing Tool", description: "AI-powered writing assistant", users: 847, paid: 124, conversion: 14.6, status: "Active" },
  { id: "2", name: "DesignFlow", description: "Collaborative design tool", users: 312, paid: 58, conversion: 18.6, status: "Active" },
  { id: "3", name: "CodeBuddy", description: "AI pair programming assistant", users: 205, paid: 32, conversion: 15.6, status: "Active" },
  { id: "4", name: "DataViz Pro", description: "Advanced data visualization", users: 483, paid: 70, conversion: 14.5, status: "Launched" },
];

const ProjectsPage = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Projects</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage your waitlist projects</p>
        </div>
        <Button
          className="bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold"
          onClick={() => navigate("/dashboard/projects/new")}
        >
          <Plus className="h-4 w-4" />
          New Project
        </Button>
      </div>

      <div className="grid gap-4">
        {mockProjects.map((project) => (
          <Card key={project.id} className="glass rounded-2xl p-5 border-border hover:border-primary/20 transition-all group">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1">
                  <h3 className="text-base font-semibold">{project.name}</h3>
                  <Badge
                    variant="secondary"
                    className={`text-[11px] ${project.status === "Active" ? "bg-primary/10 text-primary" : "bg-accent/10 text-accent"}`}
                  >
                    {project.status}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{project.description}</p>
              </div>

              <div className="flex items-center gap-6">
                <div className="grid grid-cols-3 gap-6 text-center">
                  <div>
                    <p className="text-lg font-bold">{project.users}</p>
                    <p className="text-[11px] text-muted-foreground">Users</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold">{project.paid}</p>
                    <p className="text-[11px] text-muted-foreground">Paid</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold">{project.conversion}%</p>
                    <p className="text-[11px] text-muted-foreground">Conv.</p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => navigate(`/dashboard/projects/${project.id}`)}>
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => toast.success("Project deleted")}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default ProjectsPage;
