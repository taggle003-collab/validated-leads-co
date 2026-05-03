import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Send, Mail, AlertTriangle } from "lucide-react";
import RichTextEditor from "@/components/dashboard/RichTextEditor";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { auth } from "@/lib/firebase";

type Audience = "all_users" | "waitlist_creators" | "all_subscribers";

interface BroadcastRow {
  id: string;
  subject: string;
  audience: string;
  recipient_count: number;
  status: string;
  error_message: string | null;
  created_at: string;
  sent_at: string | null;
}

const audienceLabel: Record<Audience, string> = {
  all_users: "All users (creators + subscribers)",
  waitlist_creators: "Waitlist creators only",
  all_subscribers: "All waitlist subscribers",
};

const AdminBroadcast = () => {
  const { user } = useAuth();
  const [subject, setSubject] = useState("");
  const [bodyHtml, setBodyHtml] = useState("");
  const [audience, setAudience] = useState<Audience>("waitlist_creators");
  const [recipientPreview, setRecipientPreview] = useState<number | null>(null);
  const [sending, setSending] = useState(false);
  const [history, setHistory] = useState<BroadcastRow[]>([]);

  const loadCounts = async () => {
    try {
      const [{ data: payments }, { data: signups }] = await Promise.all([
        supabase.from("payments").select("email").eq("status", "completed"),
        supabase.from("waitlist_signups").select("email"),
      ]);
      const creatorEmails = new Set((payments || []).map((p: any) => p.email).filter(Boolean));
      const subscriberEmails = new Set((signups || []).map((s: any) => s.email).filter(Boolean));
      const all = new Set([...creatorEmails, ...subscriberEmails]);

      if (audience === "waitlist_creators") setRecipientPreview(creatorEmails.size);
      else if (audience === "all_subscribers") setRecipientPreview(subscriberEmails.size);
      else setRecipientPreview(all.size);
    } catch {
      setRecipientPreview(null);
    }
  };

  const loadHistory = async () => {
    const { data } = await supabase
      .from("broadcast_emails")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(20);
    setHistory((data as BroadcastRow[]) || []);
  };

  useEffect(() => { loadCounts(); /* eslint-disable-next-line */ }, [audience]);
  useEffect(() => { loadHistory(); }, []);

  const send = async () => {
    if (!subject.trim()) { toast.error("Subject is required"); return; }
    if (!bodyHtml.trim() || bodyHtml === "<p></p>") { toast.error("Body cannot be empty"); return; }
    if (!confirm(`Send "${subject}" to ${recipientPreview ?? "?"} recipients (${audienceLabel[audience]})?`)) return;

    setSending(true);
    try {
      const idToken = await auth.currentUser?.getIdToken();
      if (!idToken) throw new Error("Not signed in");
      const { data, error } = await supabase.functions.invoke("send-broadcast", {
        body: { subject, bodyHtml, audience, senderId: user?.uid || null },
        headers: { "x-firebase-token": idToken },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      toast.success(`Broadcast sent to ${data?.recipientCount ?? 0} recipients`);
      setSubject(""); setBodyHtml("");
      loadHistory();
    } catch (e: any) {
      toast.error(e?.message || "Failed to send broadcast");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Mail className="h-6 w-6 text-primary" /> Broadcast email
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Send a one-off announcement to your users via Resend.
        </p>
      </div>

      <Card className="glass rounded-2xl border-border p-5 flex items-start gap-3">
        <AlertTriangle className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
        <p className="text-xs text-muted-foreground leading-relaxed">
          Bulk email goes through Resend. Make sure your sender domain is verified in Resend
          and that you're only sending content recipients have opted in to receive. Excessive
          marketing can hurt deliverability for password reset and payment emails.
        </p>
      </Card>

      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <Card className="glass rounded-2xl border-border p-5 space-y-4">
          <div>
            <Label>Subject</Label>
            <Input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="An announcement from UserOath"
              className="mt-1.5 bg-secondary border-border"
            />
          </div>
          <div>
            <Label>Body</Label>
            <div className="mt-1.5">
              <RichTextEditor value={bodyHtml} onChange={setBodyHtml} placeholder="Write your message…" />
            </div>
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="glass rounded-2xl border-border p-5 space-y-4">
            <div>
              <Label>Audience</Label>
              <Select value={audience} onValueChange={(v) => setAudience(v as Audience)}>
                <SelectTrigger className="bg-secondary border-border mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="waitlist_creators">Waitlist creators</SelectItem>
                  <SelectItem value="all_subscribers">All waitlist subscribers</SelectItem>
                  <SelectItem value="all_users">Everyone</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="text-sm">
              <span className="text-muted-foreground">Estimated recipients: </span>
              <span className="font-semibold text-foreground">
                {recipientPreview ?? "—"}
              </span>
            </div>
            <Button onClick={send} disabled={sending || !recipientPreview} className="w-full">
              <Send className="h-4 w-4 mr-2" /> {sending ? "Sending…" : "Send broadcast"}
            </Button>
          </Card>
        </div>
      </div>

      <Card className="glass rounded-2xl border-border overflow-hidden">
        <div className="p-4 border-b border-border">
          <h3 className="text-sm font-semibold">Recent broadcasts</h3>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Subject</TableHead>
                <TableHead>Audience</TableHead>
                <TableHead className="text-right">Recipients</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Sent</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {history.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center text-sm text-muted-foreground py-8">
                  No broadcasts yet.
                </TableCell></TableRow>
              ) : history.map((b) => (
                <TableRow key={b.id}>
                  <TableCell className="font-medium text-sm max-w-xs truncate">{b.subject}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{audienceLabel[b.audience as Audience] || b.audience}</TableCell>
                  <TableCell className="text-right">{b.recipient_count}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={
                      b.status === "sent" ? "bg-primary/10 text-primary text-[11px]"
                      : b.status === "failed" ? "bg-destructive/10 text-destructive text-[11px]"
                      : "bg-muted text-muted-foreground text-[11px]"
                    }>{b.status}</Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {b.sent_at ? new Date(b.sent_at).toLocaleString() : "—"}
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

export default AdminBroadcast;
