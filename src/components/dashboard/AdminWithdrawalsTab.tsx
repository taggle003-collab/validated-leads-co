import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Wallet, ArrowDownToLine, Lock, TrendingUp, Check, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import {
  MIN_WITHDRAWAL,
  WithdrawalRequest,
  getAdminBalance,
  getAllWithdrawals,
  processWithdrawal,
  requestWithdrawal,
} from "@/lib/withdrawals";
import { toast } from "sonner";

const statusVariant = (status: string) => {
  switch (status) {
    case "paid":
      return "bg-primary/15 text-primary";
    case "approved":
      return "bg-blue-500/15 text-blue-400";
    case "pending":
      return "bg-yellow-500/15 text-yellow-400";
    case "rejected":
    case "failed":
      return "bg-destructive/15 text-destructive";
    default:
      return "bg-muted text-muted-foreground";
  }
};

const AdminWithdrawalsTab = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState<string | null>(null);
  const [balance, setBalance] = useState({ grossPlatform: 0, platformShare: 0, locked: 0, available: 0 });
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);

  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [payoutMethod, setPayoutMethod] = useState("paypal");
  const [destination, setDestination] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [b, w] = await Promise.all([getAdminBalance(), getAllWithdrawals()]);
      setBalance(b);
      setWithdrawals(w);
    } catch (e: any) {
      toast.error(e.message || "Failed to load");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const act = async (id: string, action: "approve" | "reject") => {
    setActingId(id);
    try {
      const res = await processWithdrawal(id, action);
      if (res?.error) {
        toast.error(`Marked as failed: ${res.error}`);
      } else {
        toast.success(action === "approve" ? "Withdrawal processed" : "Withdrawal rejected");
      }
      load();
    } catch (e: any) {
      toast.error(e.message || "Action failed");
    } finally {
      setActingId(null);
    }
  };

  const handleAdminWithdraw = async () => {
    if (!user) return;
    const amt = Number(amount);
    if (!amt || amt < MIN_WITHDRAWAL) return toast.error(`Minimum is $${MIN_WITHDRAWAL}`);
    if (amt > balance.available) return toast.error("Exceeds available platform balance");
    if (!destination.trim()) return toast.error("Enter destination");

    setSubmitting(true);
    try {
      await requestWithdrawal({
        requesterId: user.uid,
        requesterEmail: user.email,
        role: "admin",
        amount: amt,
        payoutMethod,
        payoutDestination: destination.trim(),
      });
      toast.success("Platform withdrawal requested");
      setOpen(false);
      setAmount("");
      setDestination("");
      load();
    } catch (e: any) {
      toast.error(e.message || "Failed");
    } finally {
      setSubmitting(false);
    }
  };

  const stats = [
    { label: "Platform gross", value: `$${balance.grossPlatform.toFixed(2)}`, icon: TrendingUp },
    { label: "Platform share (10%)", value: `$${balance.platformShare.toFixed(2)}`, icon: Wallet },
    { label: "Locked", value: `$${balance.locked.toFixed(2)}`, icon: Lock },
    { label: "Available", value: `$${balance.available.toFixed(2)}`, icon: ArrowDownToLine, highlight: true },
  ];

  const pending = withdrawals.filter((w) => w.status === "pending");
  const others = withdrawals.filter((w) => w.status !== "pending");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
          Platform balance
        </h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" disabled={balance.available < MIN_WITHDRAWAL}>
              <ArrowDownToLine className="h-3.5 w-3.5 mr-1.5" /> Withdraw platform funds
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Withdraw platform funds</DialogTitle>
              <DialogDescription>
                Available: ${balance.available.toFixed(2)}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="a-amount">Amount (USD)</Label>
                <Input
                  id="a-amount"
                  type="number"
                  min={MIN_WITHDRAWAL}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="a-method">Method</Label>
                <Select value={payoutMethod} onValueChange={setPayoutMethod}>
                  <SelectTrigger id="a-method"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="paypal">PayPal</SelectItem>
                    <SelectItem value="bank">Bank transfer</SelectItem>
                    <SelectItem value="wise">Wise</SelectItem>
                    <SelectItem value="crypto">Crypto (USDC)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="a-dest">Destination</Label>
                <Input id="a-dest" value={destination} onChange={(e) => setDestination(e.target.value)} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setOpen(false)} disabled={submitting}>Cancel</Button>
              <Button onClick={handleAdminWithdraw} disabled={submitting}>
                {submitting ? "Submitting..." : "Submit"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card
            key={s.label}
            className={`glass rounded-2xl p-5 border-border ${
              s.highlight ? "border-primary/40" : ""
            }`}
          >
            <div className="flex items-center gap-2.5 mb-2">
              <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <s.icon className="h-4 w-4 text-primary" />
              </div>
              <span className="text-xs text-muted-foreground">{s.label}</span>
            </div>
            {loading ? <Skeleton className="h-7 w-20" /> : <p className="text-2xl font-bold">{s.value}</p>}
          </Card>
        ))}
      </div>

      <Card className="glass rounded-2xl border-border overflow-hidden">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h3 className="text-sm font-semibold">Pending requests ({pending.length})</h3>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Requester</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Destination</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={7} className="text-center py-8 text-sm text-muted-foreground">Loading...</TableCell></TableRow>
              ) : pending.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="text-center py-8 text-sm text-muted-foreground">No pending requests.</TableCell></TableRow>
              ) : pending.map((w) => (
                <TableRow key={w.id}>
                  <TableCell className="text-xs">{w.requesterEmail}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="text-[11px] capitalize">{w.role}</Badge>
                  </TableCell>
                  <TableCell className="font-medium">${w.amount.toFixed(2)}</TableCell>
                  <TableCell className="capitalize text-sm">{w.payoutMethod}</TableCell>
                  <TableCell className="font-mono text-xs truncate max-w-[180px]">{w.payoutDestination}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{new Date(w.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 text-xs text-destructive hover:text-destructive"
                        disabled={actingId === w.id}
                        onClick={() => act(w.id, "reject")}
                      >
                        <X className="h-3 w-3 mr-1" /> Reject
                      </Button>
                      <Button
                        size="sm"
                        className="h-7 text-xs"
                        disabled={actingId === w.id}
                        onClick={() => act(w.id, "approve")}
                      >
                        <Check className="h-3 w-3 mr-1" /> {actingId === w.id ? "..." : "Approve & pay"}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      <Card className="glass rounded-2xl border-border overflow-hidden">
        <div className="p-4 border-b border-border">
          <h3 className="text-sm font-semibold">History</h3>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Requester</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Reviewed</TableHead>
                <TableHead>Dodo ID</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {others.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center py-8 text-sm text-muted-foreground">No history.</TableCell></TableRow>
              ) : others.map((w) => (
                <TableRow key={w.id}>
                  <TableCell className="text-xs">{w.requesterEmail}</TableCell>
                  <TableCell><Badge variant="secondary" className="text-[11px] capitalize">{w.role}</Badge></TableCell>
                  <TableCell className="font-medium">${w.amount.toFixed(2)}</TableCell>
                  <TableCell><Badge className={`text-[11px] capitalize ${statusVariant(w.status)}`}>{w.status}</Badge></TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {w.reviewedAt ? new Date(w.reviewedAt).toLocaleDateString() : "—"}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground truncate max-w-[140px]">
                    {w.dodoPayoutId || "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
};

export default AdminWithdrawalsTab;
