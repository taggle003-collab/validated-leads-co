import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { useState } from "react";

const mockUsers = [
  { project: "AI Writing Tool", email: "j***@gmail.com", paid: true, date: "2026-04-12" },
  { project: "DesignFlow", email: "m***@yahoo.com", paid: false, date: "2026-04-11" },
  { project: "AI Writing Tool", email: "s***@outlook.com", paid: true, date: "2026-04-10" },
  { project: "CodeBuddy", email: "a***@gmail.com", paid: false, date: "2026-04-09" },
  { project: "DesignFlow", email: "r***@proton.me", paid: true, date: "2026-04-08" },
  { project: "AI Writing Tool", email: "k***@gmail.com", paid: true, date: "2026-04-07" },
];

const WaitlistUsersPage = () => {
  const [filter, setFilter] = useState<"all" | "paid" | "free">("all");
  const filtered = filter === "all" ? mockUsers : mockUsers.filter((u) => (filter === "paid" ? u.paid : !u.paid));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Waitlist Users</h1>
        <p className="text-sm text-muted-foreground mt-1">All users across your projects</p>
      </div>
      <Card className="glass rounded-2xl border-border overflow-hidden">
        <div className="p-4 flex gap-2 border-b border-border">
          {(["all", "paid", "free"] as const).map((f) => (
            <Button key={f} variant={filter === f ? "default" : "ghost"} size="sm" onClick={() => setFilter(f)} className="capitalize text-xs">{f}</Button>
          ))}
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Project</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Signup Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((u, i) => (
              <TableRow key={i}>
                <TableCell className="font-medium text-sm">{u.project}</TableCell>
                <TableCell className="font-mono text-sm">{u.email}</TableCell>
                <TableCell>
                  <Badge variant="secondary" className={`text-[11px] ${u.paid ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                    {u.paid ? "Paid" : "Free"}
                  </Badge>
                </TableCell>
                <TableCell className="text-muted-foreground text-sm">{u.date}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
};

export default WaitlistUsersPage;
