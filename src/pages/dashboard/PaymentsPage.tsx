import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { getUserPayments, getUserProjects } from "@/lib/firestore";
import { useQuery } from "@tanstack/react-query";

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

  if (isLoading) {
    return <div className="flex justify-center py-12"><div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Payments</h1>
        <p className="text-sm text-muted-foreground mt-1">All $1 early access transactions</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Total Revenue", value: `$${totalRevenue}` },
          { label: "Transactions", value: String(payments.length) },
          { label: "Completed", value: String(completed.length) },
        ].map((s) => (
          <Card key={s.label} className="glass rounded-2xl p-5 border-border">
            <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
            <p className="text-2xl font-bold">{s.value}</p>
          </Card>
        ))}
      </div>
      {payments.length === 0 ? (
        <Card className="glass rounded-2xl p-8 border-border text-center">
          <p className="text-muted-foreground">No payments yet</p>
        </Card>
      ) : (
        <Card className="glass rounded-2xl border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Project</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-mono text-sm">{p.email}</TableCell>
                  <TableCell className="text-sm">{projectMap[p.projectId] || p.projectId}</TableCell>
                  <TableCell className="text-sm font-medium">${p.amount}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={`text-[11px] ${p.status === "completed" ? "bg-primary/10 text-primary" : "bg-accent/10 text-accent"}`}>
                      {p.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">{p.createdAt ? new Date(p.createdAt).toLocaleDateString() : "—"}</TableCell>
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
