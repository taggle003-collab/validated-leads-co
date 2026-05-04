import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
import { Wallet, ArrowDownToLine, Lock, TrendingUp } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import {
  MIN_WITHDRAWAL,
  WithdrawalRequest,
  cancelWithdrawal,
  getCreatorBalance,
  getMyWithdrawals,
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

const WithdrawalsPage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [balance, setBalance] = useState({ grossEarned: 0, netEarned: 0, locked: 0, available: 0 });
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [amount, setAmount] = useState("");
  const [payoutMethod, setPayoutMethod] = useState("paypal");
  const [destination, setDestination] = useState("");

  const load = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [b, w] = await Promise.all([
        getCreatorBalance(user.uid),
        getMyWithdrawals(user.uid),
      ]);
      setBalance(b);
      setWithdrawals(w);
    } catch (e: any) {
      toast.error(e.message || "Failed to load withdrawals");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid]);

  const handleSubmit = async () => {
    if (!user) return;
    const amt = Number(amount);
    if (!amt || isNaN(amt)) return toast.error("Enter a valid amount");
    if (amt < MIN_WITHDRAWAL) return toast.error(`Minimum withdrawal is $${MIN_WITHDRAWAL}`);
    if (amt > balance.available) return toast.error("Amount exceeds available balance");
    if (!destination.trim()) return toast.error("Enter payout destination");

    setSubmitting(true);
    try {
      await requestWithdrawal({
        requesterId: user.uid,
        requesterEmail: user.email,
        role: "creator",
        amount: amt,
        payoutMethod,
        payoutDestination: destination.trim(),
      });
      toast.success("Withdrawal requested. Admin will review shortly.");
      setOpen(false);
      setAmount("");
      setDestination("");
      load();
    } catch (e: any) {
      toast.error(e.message || "Failed to submit");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (id: string) => {
    try {
      await cancelWithdrawal(id);
      toast.success("Cancelled");
      load();
    } catch (e: any) {
      toast.error(e.message || "Failed to cancel");
    }
  };

  const stats = [
    { label: "Total earned (gross)", value: `$${balance.grossEarned.toFixed(2)}`, icon: TrendingUp },
    { label: "Your share (90%)", value: `$${balance.netEarned.toFixed(2)}`, icon: Wallet },
    { label: "Locked / pending", value: `$${balance.locked.toFixed(2)}`, icon: Lock },
    { label: "Available to withdraw", value: `$${balance.available.toFixed(2)}`, icon: ArrowDownToLine, highlight: true },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Wallet className="h-6 w-6 text-primary" /> Withdrawals
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Cash out your earnings. Min ${MIN_WITHDRAWAL}. Paid via Dodo Payments.
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button disabled={balance.available < MIN_WITHDRAWAL}>
              <ArrowDownToLine className="h-4 w-4 mr-2" /> Request withdrawal
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Request a withdrawal</DialogTitle>
              <DialogDescription>
                Available: ${balance.available.toFixed(2)} · Min ${MIN_WITHDRAWAL}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="amount">Amount (USD)</Label>
                <Input
                  id="amount"
                  type="number"
                  min={MIN_WITHDRAWAL}
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="50.00"
                />
              </div>
              <div>
                <Label htmlFor="method">Payout method</Label>
                <Select value={payoutMethod} onValueChange={setPayoutMethod}>
                  <SelectTrigger id="method">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="upi">UPI (Google Pay / Paytm / PhonePe)</SelectItem>
                    <SelectItem value="bank">Bank transfer</SelectItem>
                    <SelectItem value="paypal">PayPal</SelectItem>
                    <SelectItem value="wise">Wise</SelectItem>
                    <SelectItem value="crypto">Crypto (USDC)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="dest">Payout destination</Label>
                <Input
                  id="dest"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder={
                    payoutMethod === "upi"
                      ? "yourname@okicici / 9876543210@paytm"
                      : payoutMethod === "paypal"
                      ? "your@paypal.email"
                      : payoutMethod === "crypto"
                      ? "Wallet address (USDC, e.g. 0x… or Solana)"
                      : payoutMethod === "bank"
                      ? "Account holder, account number, IFSC / IBAN, bank name"
                      : "Account / IBAN details"
                  }
                />
                {payoutMethod === "upi" && (
                  <p className="text-[11px] text-muted-foreground mt-1.5">
                    Enter your UPI ID. Works with Google Pay, Paytm, PhonePe, BHIM, etc.
                  </p>
                )}
                {payoutMethod === "bank" && (
                  <p className="text-[11px] text-muted-foreground mt-1.5">
                    Indian banks: include IFSC. International: include SWIFT/IBAN.
                  </p>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setOpen(false)} disabled={submitting}>
                Cancel
              </Button>
              <Button onClick={handleSubmit} disabled={submitting}>
                {submitting ? "Submitting..." : "Submit request"}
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
              s.highlight ? "border-primary/40 shadow-[0_0_30px_-10px_hsl(var(--primary)/0.5)]" : ""
            }`}
          >
            <div className="flex items-center gap-2.5 mb-2">
              <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <s.icon className="h-4 w-4 text-primary" />
              </div>
              <span className="text-xs text-muted-foreground">{s.label}</span>
            </div>
            {loading ? <Skeleton className="h-7 w-24" /> : <p className="text-2xl font-bold">{s.value}</p>}
          </Card>
        ))}
      </div>

      <Card className="glass rounded-2xl border-border overflow-x-auto">
        <div className="p-4 border-b border-border">
          <h2 className="text-sm font-semibold">History</h2>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Destination</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-sm text-muted-foreground">
                    Loading...
                  </TableCell>
                </TableRow>
              ) : withdrawals.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-sm text-muted-foreground">
                    No withdrawals yet.
                  </TableCell>
                </TableRow>
              ) : (
                withdrawals.map((w) => (
                  <TableRow key={w.id}>
                    <TableCell className="text-xs text-muted-foreground">
                      {new Date(w.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="font-medium">${w.amount.toFixed(2)}</TableCell>
                    <TableCell className="capitalize text-sm">{w.payoutMethod}</TableCell>
                    <TableCell className="font-mono text-xs truncate max-w-[180px]">
                      {w.payoutDestination}
                    </TableCell>
                    <TableCell>
                      <Badge className={`text-[11px] capitalize ${statusVariant(w.status)}`}>
                        {w.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {w.status === "pending" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 text-xs text-destructive hover:text-destructive"
                          onClick={() => handleCancel(w.id)}
                        >
                          Cancel
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
};

export default WithdrawalsPage;
