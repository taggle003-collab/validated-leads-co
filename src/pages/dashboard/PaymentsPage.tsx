import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

const mockPayments = [
  { user: "j***@gmail.com", project: "AI Writing Tool", amount: "$1.00", status: "Completed", date: "2026-04-12" },
  { user: "s***@outlook.com", project: "AI Writing Tool", amount: "$1.00", status: "Completed", date: "2026-04-10" },
  { user: "r***@proton.me", project: "DesignFlow", amount: "$1.00", status: "Completed", date: "2026-04-08" },
  { user: "k***@gmail.com", project: "AI Writing Tool", amount: "$1.00", status: "Pending", date: "2026-04-07" },
  { user: "p***@yahoo.com", project: "CodeBuddy", amount: "$1.00", status: "Completed", date: "2026-04-06" },
];

const PaymentsPage = () => (
  <div className="space-y-6">
    <div>
      <h1 className="text-2xl font-bold">Payments</h1>
      <p className="text-sm text-muted-foreground mt-1">All $1 early access transactions</p>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {[
        { label: "Total Revenue", value: "$284" },
        { label: "Transactions", value: "284" },
        { label: "Avg. per Project", value: "$47" },
      ].map((s) => (
        <Card key={s.label} className="glass rounded-2xl p-5 border-border">
          <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
          <p className="text-2xl font-bold">{s.value}</p>
        </Card>
      ))}
    </div>
    <Card className="glass rounded-2xl border-border overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>User</TableHead>
            <TableHead>Project</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Date</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {mockPayments.map((p, i) => (
            <TableRow key={i}>
              <TableCell className="font-mono text-sm">{p.user}</TableCell>
              <TableCell className="text-sm">{p.project}</TableCell>
              <TableCell className="text-sm font-medium">{p.amount}</TableCell>
              <TableCell>
                <Badge variant="secondary" className={`text-[11px] ${p.status === "Completed" ? "bg-primary/10 text-primary" : "bg-accent/10 text-accent"}`}>
                  {p.status}
                </Badge>
              </TableCell>
              <TableCell className="text-muted-foreground text-sm">{p.date}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  </div>
);

export default PaymentsPage;
