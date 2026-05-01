import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Plus, Eye, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { getUserProjects, deleteProject, getProjectStats } from "@/lib/firestore";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

const ProjectsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: projects = [], isLoading } = useQuery({
    queryKey: ["projects", user?.uid],
    queryFn: () => getUserProjects(user!.uid),
    enabled: !!user,
  });

  const [stats, setStats] = useState<Record<string, { total: number; paid: number; conversion: string }>>({});

  useEffect(() => {
    projects.forEach(async (p) => {
      const s = await getProjectStats(p.id);
      setStats((prev) => ({ ...prev, [p.id]: s }));
    });
  }, [projects]);

  const handleDelete = async (id: string) => {
    try {
      await deleteProject(id);
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast.success("Project deleted");
    } catch {
      toast.error("Failed to delete");
    }
  };

  if (isLoading) {
    return <div className="flex justify-center py-12"><div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-6 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold">Projects</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage your waitlist projects</p>
        </div>
        <Button className="w-full sm:w-auto bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold" onClick={() => navigate("/dashboard/projects/new")}>
          <Plus className="h-4 w-4" /> New Project
        </Button>
      </div>

      {projects.length === 0 ? (
        <Card className="glass rounded-2xl p-8 border-border text-center">
          <p className="text-muted-foreground">No projects yet. Create your first one!</p>
        </Card>
      ) : (
        <div className="grid gap-4">
          {projects.map((project) => {
            const s = stats[project.id];
            return (
              <Card key={project.id} className="glass rounded-2xl p-4 sm:p-5 border-border hover:border-primary/20 transition-all group min-w-0">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 min-w-0">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1 min-w-0">
                      <h3 className="text-base font-semibold overflow-anywhere min-w-0">{project.name}</h3>
                      <Badge variant="secondary" className="text-[11px] bg-primary/10 text-primary capitalize">{project.status}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground overflow-anywhere line-clamp-2">{project.description}</p>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:gap-6 min-w-0">
                    {s && (
                      <div className="grid grid-cols-3 gap-3 sm:gap-6 text-center flex-1 sm:flex-none">
                        <div><p className="text-lg font-bold">{s.total}</p><p className="text-[11px] text-muted-foreground">Users</p></div>
                        <div><p className="text-lg font-bold">{s.paid}</p><p className="text-[11px] text-muted-foreground">Paid</p></div>
                        <div><p className="text-lg font-bold">{s.conversion}%</p><p className="text-[11px] text-muted-foreground">Conv.</p></div>
                      </div>
                    )}
                    <div className="flex items-center gap-1 shrink-0">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => navigate(`/dashboard/projects/${project.id}`)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(project.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ProjectsPage;
