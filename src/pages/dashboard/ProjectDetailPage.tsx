import { useParams } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { Send, Trash2 } from "lucide-react";
import { useState } from "react";

const mockUsers = [
  { email: "j***@gmail.com", status: "Paid", date: "2026-04-12" },
  { email: "m***@yahoo.com", status: "Free", date: "2026-04-11" },
  { email: "s***@outlook.com", status: "Paid", date: "2026-04-10" },
  { email: "a***@gmail.com", status: "Free", date: "2026-04-09" },
  { email: "r***@proton.me", status: "Paid", date: "2026-04-08" },
];

const ProjectDetailPage = () => {
  const { id } = useParams();
  const [filter, setFilter] = useState<"all" | "paid" | "free">("all");

  const filtered = filter === "all" ? mockUsers : mockUsers.filter((u) => u.status.toLowerCase() === filter);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">AI Writing Tool</h1>
          <p className="text-sm text-muted-foreground mt-1">Project details and management</p>
        </div>
        <Badge className="bg-primary/10 text-primary">Active</Badge>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="bg-secondary">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="users">Waitlist Users</TabsTrigger>
          <TabsTrigger value="emails">Emails</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: "Total Users", value: "847" },
              { label: "Paid Users", value: "124" },
              { label: "Conversion", value: "14.6%" },
            ].map((s) => (
              <Card key={s.label} className="glass rounded-2xl p-5 border-border">
                <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
                <p className="text-2xl font-bold">{s.value}</p>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="users">
          <Card className="glass rounded-2xl border-border overflow-hidden">
            <div className="p-4 flex gap-2 border-b border-border">
              {(["all", "paid", "free"] as const).map((f) => (
                <Button key={f} variant={filter === f ? "default" : "ghost"} size="sm" onClick={() => setFilter(f)} className="capitalize text-xs">
                  {f}
                </Button>
              ))}
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date Joined</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((u, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-mono text-sm">{u.email}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={`text-[11px] ${u.status === "Paid" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                        {u.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">{u.date}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="emails">
          <Card className="glass rounded-2xl p-6 border-border space-y-4">
            <h3 className="text-sm font-medium">Create Broadcast</h3>
            <Input placeholder="Subject line" className="bg-secondary border-border" />
            <Textarea placeholder="Email body..." rows={5} className="bg-secondary border-border" />
            <div className="flex gap-2">
              {["Paid Users", "Free Users", "All Users"].map((t) => (
                <Button key={t} variant="outline" size="sm" className="text-xs">{t}</Button>
              ))}
            </div>
            <Button className="bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold" onClick={() => toast.success("Broadcast sent!")}>
              <Send className="h-4 w-4" /> Send Broadcast
            </Button>
            <p className="text-[11px] text-muted-foreground">Emails are sent via backend. Individual addresses are never exposed.</p>
          </Card>
        </TabsContent>

        <TabsContent value="settings">
          <Card className="glass rounded-2xl p-6 border-border space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Project Name</label>
              <Input defaultValue="AI Writing Tool" className="bg-secondary border-border" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Description</label>
              <Textarea defaultValue="AI-powered writing assistant for creators" className="bg-secondary border-border" />
            </div>
            <div className="flex gap-3 pt-2">
              <Button className="bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold" onClick={() => toast.success("Saved!")}>Save Changes</Button>
              <Button variant="destructive" onClick={() => toast.success("Project deleted")}>
                <Trash2 className="h-4 w-4" /> Delete Project
              </Button>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ProjectDetailPage;
