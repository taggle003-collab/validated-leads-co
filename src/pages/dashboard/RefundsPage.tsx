import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/contexts/AuthContext";
import { getUserPayments, getUserProjects } from "@/lib/firestore";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { RotateCcw, AlertTriangle } from "lucide-react";
import { secureWrite } from "@/lib/secureWrite";
import { toast } from "sonner";

type PaymentRow = {
  id: string;
  email: string;
  projectId: string;
  amount: number;
  status: string;
  createdAt?: string;
};

const RefundsPage = () => {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [target, setTarget] = useState<PaymentRow | null>(null);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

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

  const refundable = payments.filter((p) => p.status === "completed");
  const refunded = payments.filter((p) => (p.status as string) === "refunded");

  const handleRefund = async () => {
    if (!target) return;
    setSubmitting(true);
    try {
      await secureWrite({ type: "payments.refund", paymentId: target.id, reason });
      toast.success(`Refund issued to ${target.email}`);
      setTarget(null);
      setReason("");
      qc.invalidateQueries({ queryKey: ["allPayments", user?.uid] });
    } catch (e: any) {
      toast.error(e?.message || "Refund failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 min-w-0">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold">Refunds</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Refund any paid waitlist signup. The full $1 (your $0.90 + our $0.10) is returned to the user,
          and they are moved off the priority list.
        </p>
      </div>

      <Card className="glass rounded-2xl p-4 border-border flex items-start gap-3">
        <AlertTriangle className="h-4 w-4 text-yellow-400 mt-0.5 shrink-0" />
        <p className="text-xs text-muted-foreground leading-relaxed">
          Refunds are processed instantly through the original payment method and cannot be undone.
          The platform fee is also returned, so this costs you exactly what you earned.
        </p>
      </Card>

      {refundable.length === 0 ? (
        <Card className="glass rounded-2xl p-8 border-border text-center">
          <p className="text-muted-foreground text-sm">No refundable payments. Completed paid signups will appear here.</p>
        </Card>
      ) : (
        <Card className="glass rounded-2xl border-border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Project</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {refundable.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-mono text-sm max-w-[220px] truncate">{p.email}</TableCell>
                  <TableCell className="text-sm max-w-[180px] truncate">{projectMap[p.projectId] || p.projectId}</TableCell>
                  <TableCell className="text-sm">${p.amount.toFixed(2)}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {p.createdAt ? new Date(p.createdAt).toLocaleDateString() : "-"}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setTarget(p as PaymentRow)}
                      className="text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/30"
                    >
                      <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
                      Refund
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {refunded.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-medium text-muted-foreground">Already refunded</h2>
          <Card className="glass rounded-2xl border-border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead>Project</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {refunded.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-mono text-sm max-w-[220px] truncate">{p.email}</TableCell>
                    <TableCell className="text-sm max-w-[180px] truncate">{projectMap[p.projectId] || p.projectId}</TableCell>
                    <TableCell className="text-sm">${p.amount.toFixed(2)}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-[11px] bg-muted text-muted-foreground">refunded</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>
      )}

      <AlertDialog open={!!target} onOpenChange={(o) => { if (!o) { setTarget(null); setReason(""); } }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Refund ${target?.amount.toFixed(2)} to {target?.email}?</AlertDialogTitle>
            <AlertDialogDescription>
              This returns the full payment and moves the user off the priority list.
              The action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-2">
            <label className="text-xs text-muted-foreground">Reason (optional, shared with provider)</label>
            <Input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. user requested refund"
              maxLength={200}
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={submitting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => { e.preventDefault(); handleRefund(); }}
              disabled={submitting}
              className="bg-destructive hover:bg-destructive/90"
            >
              {submitting ? "Refunding..." : "Confirm refund"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default RefundsPage;