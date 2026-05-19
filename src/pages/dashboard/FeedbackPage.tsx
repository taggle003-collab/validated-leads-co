import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { MessageSquare, Send, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { secureWrite } from "@/lib/secureWrite";
import { formatDistanceToNow } from "date-fns";

interface FeedbackRow {
  id: string;
  category: string;
  message: string;
  status: string;
  admin_response: string | null;
  responded_at: string | null;
  created_at: string;
}

const STATUS_COLORS: Record<string, string> = {
  open: "bg-muted text-muted-foreground border-border",
  in_progress: "bg-primary/15 text-primary border-primary/30",
  resolved: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  closed: "bg-muted text-muted-foreground border-border",
};

const FeedbackPage = () => {
  const [rows, setRows] = useState<FeedbackRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [category, setCategory] = useState("general");
  const [message, setMessage] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const res = await secureWrite<{ rows: FeedbackRow[] }>({ type: "feedback.listMine" });
      setRows(res.rows || []);
    } catch (e: any) {
      toast.error(e.message || "Failed to load feedback");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const submit = async () => {
    const msg = message.trim();
    if (!msg) { toast.error("Please write a message"); return; }
    if (msg.length > 5000) { toast.error("Too long (max 5000 chars)"); return; }
    setSubmitting(true);
    try {
      await secureWrite({ type: "feedback.submit", category, message: msg });
      toast.success("Thanks! Feedback sent.");
      setMessage("");
      setCategory("general");
      load();
    } catch (e: any) {
      toast.error(e.message || "Failed to send");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <MessageSquare className="h-6 w-6 text-primary" /> Feedback
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Share bugs, ideas or anything you'd like us to fix. The team replies right here.
        </p>
      </div>

      <Card className="glass rounded-2xl p-5 border-border space-y-3">
        <div className="flex flex-wrap gap-3 items-center">
          <span className="text-xs text-muted-foreground">Category</span>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-48 bg-secondary border-border h-9 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="general">General</SelectItem>
              <SelectItem value="bug">Bug report</SelectItem>
              <SelectItem value="feature">Feature request</SelectItem>
              <SelectItem value="billing">Billing</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Textarea
          placeholder="What's on your mind? Be as specific as you can."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={5}
          className="bg-secondary border-border resize-none"
          maxLength={5000}
        />
        <div className="flex items-center justify-between">
          <span className="text-[11px] text-muted-foreground">{message.length}/5000</span>
          <Button onClick={submit} disabled={submitting || !message.trim()} size="sm">
            {submitting ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <Send className="h-4 w-4 mr-1.5" />}
            Send feedback
          </Button>
        </div>
      </Card>

      <div className="space-y-2">
        <h2 className="text-sm font-medium text-muted-foreground">Your previous feedback</h2>
        {loading ? (
          <Card className="glass rounded-2xl p-6 border-border text-center text-sm text-muted-foreground">Loading…</Card>
        ) : rows.length === 0 ? (
          <Card className="glass rounded-2xl p-6 border-border text-center text-sm text-muted-foreground">
            No feedback yet. Be the first to send one above.
          </Card>
        ) : rows.map((r) => (
          <Card key={r.id} className="glass rounded-2xl p-4 border-border space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="outline" className="text-[10px] capitalize">{r.category}</Badge>
              <Badge variant="outline" className={`text-[10px] capitalize ${STATUS_COLORS[r.status] || ""}`}>
                {r.status.replace("_", " ")}
              </Badge>
              <span className="text-[11px] text-muted-foreground ml-auto">
                {formatDistanceToNow(new Date(r.created_at), { addSuffix: true })}
              </span>
            </div>
            <p className="text-sm whitespace-pre-wrap">{r.message}</p>
            {r.admin_response && (
              <div className="mt-2 p-3 rounded-lg bg-primary/5 border border-primary/20">
                <div className="flex items-center gap-2 mb-1">
                  <Badge className="bg-primary/15 text-primary border-primary/30 text-[10px]">Team reply</Badge>
                  {r.responded_at && (
                    <span className="text-[11px] text-muted-foreground">
                      {formatDistanceToNow(new Date(r.responded_at), { addSuffix: true })}
                    </span>
                  )}
                </div>
                <p className="text-sm whitespace-pre-wrap">{r.admin_response}</p>
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
};

export default FeedbackPage;