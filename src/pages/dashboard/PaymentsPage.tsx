import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { getUserPayments, getUserProjects } from "@/lib/firestore";
import { useQuery } from "@tanstack/react-query";
import { DollarSign, TrendingUp, Receipt, PiggyBank } from "lucide-react";

const PaymentsPage = () => {
  const { user } = useAuth();

  const { data: payments = [], isLoading } = useQuery({
    queryKey: ["allPayments", user?.uid],
    queryFn: () => getUserPayments(user!.uid),
    enabled: !!user,
  });

  const { data: projects = [] } = useQuery({
    queryKey: ["projects", user?.uid],
    queryFn: () => getUserProjects(user!.uid),
    enabled: !!user,
  });

  const projectMap = Object.fromEntries(projects.map((p) => [p.id, p.name]));
  const completed = payments.filter((p) => p.status === "completed");
  const totalRevenue = completed.reduce((s, p) => s + p.amount, 0);
  const yourEarnings = totalRevenue * 0.9;
  const platformFee = totalRevenue * 0.1;

  if (isLoading) {
    return <div className="flex justify-center py-12"><div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  }

  const stats = [
    { label: "Your Earnings (90%)", value: `$${yourEarnings.toFixed(2)}`, icon: PiggyBank, highlight: true },
    { label: "Total Collected", value: `$${totalRevenue.toFixed(2)}`, icon: DollarSign },
    { label: "Platform Fee (10%)", value: `$${platformFee.toFixed(2)}`, icon: Receipt },
    { label: "Paid Transactions", value: String(completed.length), icon: TrendingUp },
  ];

  return (
    <div className="space-y-6 min-w-0">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold">Payments & Earnings</h1>
        <p className="text-sm text-muted-foreground mt-1">You earn 90% of every $1 early access payment. We only take 10%.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className={`glass rounded-2xl p-5 border-border ${stat.highlight ? "border-primary/30 bg-primary/5" : ""}`}>
            <div className="flex items-center gap-2.5 mb-3">
              <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${stat.highlight ? "bg-primary/20" : "bg-primary/10"}`}>
                <stat.icon className={`h-4 w-4 ${stat.highlight ? "text-primary" : "text-muted-foreground"}`} />
              </div>
              <span className="text-xs text-muted-foreground">{stat.label}</span>
            </div>
            <p className={`text-2xl font-bold ${stat.highlight ? "text-primary" : ""}`}>{stat.value}</p>
          </Card>
        ))}
      </div>

      {/* Revenue breakdown */}
        <Card className="glass rounded-2xl p-4 sm:p-6 border-border">
        <h3 className="text-sm font-medium mb-4">Revenue Split Breakdown</h3>
          <div className="space-y-3">
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="text-muted-foreground">Per $1 payment from a user</span>
            <span className="font-medium">$1.00</span>
          </div>
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="text-primary">→ You receive (90%)</span>
            <span className="font-bold text-primary">$0.90</span>
          </div>
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="text-muted-foreground">→ Platform fee (10%)</span>
            <span className="text-muted-foreground">$0.10</span>
          </div>
          <div className="border-t border-border pt-3 mt-3">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="font-medium">Your total earnings so far</span>
              <span className="font-bold text-primary text-lg">${yourEarnings.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </Card>

      {payments.length === 0 ? (
        <Card className="glass rounded-2xl p-8 border-border text-center">
          <p className="text-muted-foreground">No payments yet. Share your waitlist link to start earning!</p>
        </Card>
      ) : (
        <Card className="glass rounded-2xl border-border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Project</TableHead>
                <TableHead>Paid</TableHead>
                <TableHead>You Earned</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-mono text-sm max-w-[220px] truncate">{p.email}</TableCell>
                  <TableCell className="text-sm max-w-[180px] truncate">{projectMap[p.projectId] || p.projectId}</TableCell>
                  <TableCell className="text-sm">${p.amount.toFixed(2)}</TableCell>
                  <TableCell className="text-sm font-medium text-primary">${(p.amount * 0.9).toFixed(2)}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={`text-[11px] ${p.status === "completed" ? "bg-primary/10 text-primary" : "bg-accent/10 text-accent"}`}>
                      {p.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">{p.createdAt ? new Date(p.createdAt).toLocaleDateString() : "-"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
};

export default PaymentsPage;
