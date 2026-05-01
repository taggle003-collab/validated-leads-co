import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { getUserAllSignups, getUserProjects } from "@/lib/firestore";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

const WaitlistUsersPage = () => {
  const { user } = useAuth();
  const [filter, setFilter] = useState<"all" | "paid" | "free">("all");

  const { data: signups = [], isLoading } = useQuery({
    queryKey: ["allSignups", user?.uid],
    queryFn: () => getUserAllSignups(user!.uid),
    enabled: !!user,
  });

  const { data: projects = [] } = useQuery({
    queryKey: ["projects", user?.uid],
    queryFn: () => getUserProjects(user!.uid),
    enabled: !!user,
  });

  const projectMap = Object.fromEntries(projects.map((p) => [p.id, p.name]));
  const sorted = [...signups].sort((a, b) => {
    if (a.plan === "paid" && b.plan !== "paid") return -1;
    if (a.plan !== "paid" && b.plan === "paid") return 1;
    return 0;
  });
  const filtered = filter === "all" ? sorted : sorted.filter((s) => s.plan === filter);

  if (isLoading) {
    return <div className="flex justify-center py-12"><div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-6 min-w-0">
      <div>
        <h1 className="text-2xl font-bold">Waitlist Users</h1>
        <p className="text-sm text-muted-foreground mt-1">All signups across your projects</p>
      </div>

      <div className="flex gap-2">
        {(["all", "paid", "free"] as const).map((f) => (
          <Button key={f} variant={filter === f ? "default" : "ghost"} size="sm" onClick={() => setFilter(f)} className="capitalize text-xs">{f}</Button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card className="glass rounded-2xl p-8 border-border text-center">
          <p className="text-muted-foreground">No signups yet</p>
        </Card>
      ) : (
        <Card className="glass rounded-2xl border-border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Project</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="font-mono text-sm max-w-[220px] truncate">{s.email}</TableCell>
                  <TableCell className="text-sm max-w-[180px] truncate">{projectMap[s.projectId] || s.projectId}</TableCell>
                  <TableCell>
                    {s.plan === "paid" ? (
                      <Badge className="text-[11px] bg-gradient-to-r from-yellow-400/20 to-amber-500/20 border-yellow-400/30 text-yellow-400">
                        ⭐ Priority
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="text-[11px] bg-muted text-muted-foreground">
                        Free
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">{s.createdAt ? new Date(s.createdAt).toLocaleDateString() : "-"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
};

export default WaitlistUsersPage;
