import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { ShieldCheck, Users, FolderKanban, DollarSign, Ban, Trash2, Plus, Minus } from "lucide-react";

const platformStats = [
  { label: "Total Users", value: "1,284", icon: Users },
  { label: "Total Revenue", value: "$284", icon: DollarSign },
  { label: "Total Projects", value: "12", icon: FolderKanban },
  { label: "Admin Users", value: "1", icon: ShieldCheck },
];

const allUsers = [
  { id: "1", email: "abhaygandotra.786@gmail.com", role: "admin", credits: "∞", projects: 6 },
  { id: "2", email: "creator1@gmail.com", role: "creator", credits: "10", projects: 3 },
  { id: "3", email: "creator2@yahoo.com", role: "creator", credits: "5", projects: 2 },
  { id: "4", email: "newuser@outlook.com", role: "creator", credits: "0", projects: 0 },
];

const allProjects = [
  { name: "AI Writing Tool", owner: "abhaygandotra.786@gmail.com", users: 847, paid: 124, status: "Active" },
  { name: "DesignFlow", owner: "creator1@gmail.com", users: 312, paid: 58, status: "Active" },
  { name: "CodeBuddy", owner: "creator2@yahoo.com", users: 205, paid: 32, status: "Active" },
];

const AdminPanel = () => (
  <div className="space-y-6">
    <div>
      <h1 className="text-2xl font-bold flex items-center gap-2">
        <ShieldCheck className="h-6 w-6 text-primary" /> Admin Panel
      </h1>
      <p className="text-sm text-muted-foreground mt-1">Full platform control</p>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {platformStats.map((s) => (
        <Card key={s.label} className="glass rounded-2xl p-5 border-border">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <s.icon className="h-4 w-4 text-primary" />
            </div>
            <span className="text-xs text-muted-foreground">{s.label}</span>
          </div>
          <p className="text-2xl font-bold">{s.value}</p>
        </Card>
      ))}
    </div>

    <Tabs defaultValue="users" className="space-y-4">
      <TabsList className="bg-secondary">
        <TabsTrigger value="users">User Management</TabsTrigger>
        <TabsTrigger value="credits">Credits Control</TabsTrigger>
        <TabsTrigger value="projects">All Projects</TabsTrigger>
      </TabsList>

      <TabsContent value="users">
        <Card className="glass rounded-2xl border-border overflow-hidden">
          <div className="p-4 border-b border-border">
            <Input placeholder="Search users..." className="bg-secondary border-border max-w-sm" />
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Credits</TableHead>
                <TableHead>Projects</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allUsers.map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="text-sm">{u.email}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={`text-[11px] ${u.role === "admin" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                      {u.role}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">{u.credits}</TableCell>
                  <TableCell>{u.projects}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => toast.success("User banned")} disabled={u.role === "admin"}>
                        <Ban className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => toast.success("User deleted")} disabled={u.role === "admin"}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </TabsContent>

      <TabsContent value="credits">
        <Card className="glass rounded-2xl border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Current Credits</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allUsers.map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="text-sm">{u.email}</TableCell>
                  <TableCell className="font-medium">{u.credits}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => toast.success("+5 credits added")} disabled={u.role === "admin"}>
                        <Plus className="h-3 w-3" /> Add 5
                      </Button>
                      <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => toast.success("-5 credits removed")} disabled={u.role === "admin"}>
                        <Minus className="h-3 w-3" /> Remove 5
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </TabsContent>

      <TabsContent value="projects">
        <Card className="glass rounded-2xl border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Project</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Users</TableHead>
                <TableHead>Paid</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allProjects.map((p, i) => (
                <TableRow key={i}>
                  <TableCell className="font-medium text-sm">{p.name}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{p.owner}</TableCell>
                  <TableCell>{p.users}</TableCell>
                  <TableCell>{p.paid}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="text-[11px] bg-primary/10 text-primary">{p.status}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => toast.success("Project deleted")}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </TabsContent>
    </Tabs>
  </div>
);

export default AdminPanel;
