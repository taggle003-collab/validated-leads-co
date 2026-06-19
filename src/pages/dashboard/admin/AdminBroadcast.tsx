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
import { Send, Mail, AlertTriangle, Plus, Trash2, FileText, FlaskConical } from "lucide-react";
import RichTextEditor from "@/components/dashboard/RichTextEditor";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { auth } from "@/lib/firebase";
import { listAllPosts, type BlogPost } from "@/lib/blog";

interface AnalyticsRow { event_type: string; audience_segment: string | null; count: number; }

type Audience = "all_users" | "waitlist_creators" | "all_subscribers" | "newsletter";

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
  newsletter: "Newsletter subscribers",
};

const AdminBroadcast = () => {
  const { user } = useAuth();
  const [subject, setSubject] = useState("");
  const [bodyHtml, setBodyHtml] = useState("");
  const [audience, setAudience] = useState<Audience>("waitlist_creators");
  const [recipientPreview, setRecipientPreview] = useState<number | null>(null);
  const [sending, setSending] = useState(false);
  const [history, setHistory] = useState<BroadcastRow[]>([]);
  const [analytics, setAnalytics] = useState<Record<string, Record<string, number>>>({});
  // Queue of multiple drafts to send in one click
  const [queue, setQueue] = useState<{ subject: string; bodyHtml: string; audience: Audience }[]>([]);
  // Mass blog: send a published blog post as an email
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [blogPostId, setBlogPostId] = useState<string>("");
  const [blogAudience, setBlogAudience] = useState<Audience>("newsletter");
  const [sendingBlog, setSendingBlog] = useState(false);
  const [testEmail, setTestEmail] = useState("");
  const [sendingTest, setSendingTest] = useState(false);

  const loadCounts = async () => {
    try {
      const { secureWrite } = await import("@/lib/secureWrite");
      const counts = await secureWrite<{ creators: number; subscribers: number; newsletter: number; all: number }>({
        type: "broadcast.recipientCounts",
      });
      if (audience === "waitlist_creators") setRecipientPreview(counts.creators);
      else if (audience === "all_subscribers") setRecipientPreview(counts.subscribers);
      else if (audience === "newsletter") setRecipientPreview(counts.newsletter ?? 0);
      else setRecipientPreview(counts.all);
    } catch {
      setRecipientPreview(null);
    }
  };

  const loadHistory = async () => {
    try {
      const { secureWrite } = await import("@/lib/secureWrite");
      const { rows } = await secureWrite<{ rows: BroadcastRow[] }>({
        type: "broadcast.history",
        limit: 20,
      });
      setHistory(rows || []);
      const ids = (rows || []).map((b) => b.id);
      if (ids.length) {
        const { rows: ev } = await secureWrite<{ rows: any[] }>({
          type: "broadcast.events",
          broadcastIds: ids,
        });
        const agg: Record<string, Record<string, number>> = {};
        for (const e of ev || []) {
          const bid = e.broadcast_id;
          agg[bid] = agg[bid] || {};
          agg[bid][e.event_type] = (agg[bid][e.event_type] || 0) + 1;
        }
        setAnalytics(agg);
      }
    } catch {
      // ignore — non-admin or transient
    }
  };

  useEffect(() => { loadCounts(); /* eslint-disable-next-line */ }, [audience]);
  useEffect(() => { loadHistory(); }, []);
  useEffect(() => {
    listAllPosts().then((p) => setPosts(p.filter((x) => x.status === "published"))).catch(() => {});
  }, []);

  // Default the test email to the signed-in admin's email when available.
  useEffect(() => {
    if (!testEmail && user?.email) setTestEmail(user.email);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.email]);

  const invokeBroadcast = async (payload: { subject: string; bodyHtml: string; audience: Audience }) => {
    const idToken = await auth.currentUser?.getIdToken();
    if (!idToken) throw new Error("Not signed in");
    const { data, error } = await supabase.functions.invoke("send-broadcast", {
      body: { ...payload, senderId: user?.uid || null },
      headers: { "x-firebase-token": idToken },
    });
    if (error) throw error;
    if (data?.error) throw new Error(data.error);
    return data;
  };

  const send = async () => {
    if (!subject.trim()) { toast.error("Subject is required"); return; }
    if (!bodyHtml.trim() || bodyHtml === "<p></p>") { toast.error("Body cannot be empty"); return; }
    if (!confirm(`Send "${subject}" to ${recipientPreview ?? "?"} recipients (${audienceLabel[audience]})?`)) return;

    setSending(true);
    try {
      const data = await invokeBroadcast({ subject, bodyHtml, audience });
      toast.success(`Broadcast sent to ${data?.recipientCount ?? 0} recipients`);
      setSubject(""); setBodyHtml("");
      loadHistory();
    } catch (e: any) {
      toast.error(e?.message || "Failed to send broadcast");
    } finally {
      setSending(false);
    }
  };

  const sendTest = async () => {
    const t = (testEmail || "").trim();
    if (!t) { toast.error("Enter a test email address"); return; }
    if (!subject.trim()) { toast.error("Subject is required"); return; }
    if (!bodyHtml.trim() || bodyHtml === "<p></p>") { toast.error("Body cannot be empty"); return; }
    setSendingTest(true);
    try {
      const idToken = await auth.currentUser?.getIdToken();
      if (!idToken) throw new Error("Not signed in");
      const { data, error } = await supabase.functions.invoke("send-broadcast", {
        body: { subject, bodyHtml, audience, senderId: user?.uid || null, testRecipient: t },
        headers: { "x-firebase-token": idToken },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      toast.success(`Test sent to ${t}`);
    } catch (e: any) {
      toast.error(e?.message || "Test send failed");
    } finally {
      setSendingTest(false);
    }
  };

  const addToQueue = () => {
    if (!subject.trim() || !bodyHtml.trim() || bodyHtml === "<p></p>") {
      toast.error("Subject and body required to queue"); return;
    }
    setQueue((q) => [...q, { subject, bodyHtml, audience }]);
    setSubject(""); setBodyHtml("");
    toast.success("Added to queue");
  };

  const sendQueue = async () => {
    if (queue.length === 0) return;
    if (!confirm(`Send all ${queue.length} queued emails now?`)) return;
    setSending(true);
    let ok = 0, fail = 0;
    for (const item of queue) {
      try { await invokeBroadcast(item); ok++; } catch { fail++; }
    }
    toast.success(`Sent ${ok} broadcasts${fail ? `, ${fail} failed` : ""}`);
    setQueue([]);
    loadHistory();
    setSending(false);
  };

  const sendBlogAsEmail = async () => {
    const post = posts.find((p) => p.id === blogPostId);
    if (!post) { toast.error("Pick a published blog post"); return; }
    if (!confirm(`Send "${post.title}" as an email broadcast?`)) return;
    setSendingBlog(true);
    try {
      const blogUrl = `https://useroath.com/blog/${post.slug}`;
      const html = `
        ${post.coverImageUrl ? `<img src="${post.coverImageUrl}" alt="" style="width:100%;border-radius:8px;margin-bottom:20px;" />` : ""}
        ${post.excerpt ? `<p style="font-size:15px;color:#555;font-style:italic;margin:0 0 20px;">${post.excerpt}</p>` : ""}
        ${post.bodyHtml}
        <p style="margin-top:28px;"><a href="${blogUrl}" style="color:#10b981;font-weight:600;">Read on useroath.com →</a></p>
      `;
      const data = await invokeBroadcast({ subject: post.title, bodyHtml: html, audience: blogAudience });
      toast.success(`Blog sent to ${data?.recipientCount ?? 0} recipients`);
      loadHistory();
    } catch (e: any) {
      toast.error(e?.message || "Failed to send blog");
    } finally {
      setSendingBlog(false);
    }
  };

  const buildBlogHtml = (post: any) => {
    const blogUrl = `https://useroath.com/blog/${post.slug}`;
    return `
      ${post.coverImageUrl ? `<img src="${post.coverImageUrl}" alt="" style="width:100%;border-radius:8px;margin-bottom:20px;" />` : ""}
      ${post.excerpt ? `<p style="font-size:15px;color:#555;font-style:italic;margin:0 0 20px;">${post.excerpt}</p>` : ""}
      ${post.bodyHtml}
      <p style="margin-top:28px;"><a href="${blogUrl}" style="color:#10b981;font-weight:600;">Read on useroath.com →</a></p>
    `;
  };

  const sendBlogTest = async () => {
    const post = posts.find((p) => p.id === blogPostId);
    if (!post) { toast.error("Pick a published blog post"); return; }
    const t = (testEmail || user?.email || "").trim();
    if (!t) { toast.error("Enter a test email address above"); return; }
    setSendingBlog(true);
    try {
      const idToken = await auth.currentUser?.getIdToken();
      if (!idToken) throw new Error("Not signed in");
      const { data, error } = await supabase.functions.invoke("send-broadcast", {
        body: {
          subject: post.title,
          bodyHtml: buildBlogHtml(post),
          audience: blogAudience,
          senderId: user?.uid || null,
          testRecipient: t,
        },
        headers: { "x-firebase-token": idToken },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      toast.success(`Test blog email sent to ${t}`);
    } catch (e: any) {
      toast.error(e?.message || "Test send failed");
    } finally {
      setSendingBlog(false);
    }
  };

  const loadBlogIntoComposer = () => {
    const post = posts.find((p) => p.id === blogPostId);
    if (!post) { toast.error("Pick a published blog post"); return; }
    setSubject(post.title);
    setBodyHtml(buildBlogHtml(post));
    setAudience(blogAudience);
    toast.success("Blog loaded into composer above");
    window.scrollTo({ top: 0, behavior: "smooth" });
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
          <div className="flex gap-2">
            <Button variant="outline" onClick={addToQueue} className="flex-1">
              <Plus className="h-4 w-4 mr-2" /> Add to queue
            </Button>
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
                  <SelectItem value="newsletter">Newsletter subscribers</SelectItem>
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

            <div className="pt-3 border-t border-border space-y-2">
              <Label className="flex items-center gap-1.5 text-xs">
                <FlaskConical className="h-3.5 w-3.5 text-primary" /> Send test to yourself
              </Label>
              <Input
                type="email"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                placeholder="your@email.com"
                className="bg-secondary border-border text-sm"
              />
              <Button
                onClick={sendTest}
                disabled={sendingTest}
                variant="outline"
                size="sm"
                className="w-full"
              >
                <Send className="h-3.5 w-3.5 mr-2" />
                {sendingTest ? "Sending test…" : "Send test email"}
              </Button>
              <p className="text-[10px] text-muted-foreground leading-relaxed">
                Delivers only to this address with a [TEST] subject prefix — bypasses audience.
              </p>
            </div>
          </Card>

          {queue.length > 0 && (
            <Card className="glass rounded-2xl border-border p-5 space-y-3">
              <div className="flex items-center justify-between">
                <Label>Queued ({queue.length})</Label>
                <Button size="sm" variant="ghost" onClick={() => setQueue([])}>Clear</Button>
              </div>
              <ul className="space-y-2 max-h-48 overflow-y-auto">
                {queue.map((q, i) => (
                  <li key={i} className="flex items-center justify-between gap-2 text-xs bg-secondary/40 border border-border rounded-lg p-2">
                    <div className="min-w-0">
                      <p className="font-medium truncate">{q.subject}</p>
                      <p className="text-muted-foreground truncate">{audienceLabel[q.audience]}</p>
                    </div>
                    <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive shrink-0"
                      onClick={() => setQueue((x) => x.filter((_, j) => j !== i))}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </li>
                ))}
              </ul>
              <Button onClick={sendQueue} disabled={sending} className="w-full">
                <Send className="h-4 w-4 mr-2" /> {sending ? "Sending all…" : `Send all ${queue.length} now`}
              </Button>
            </Card>
          )}
        </div>
      </div>

      <Card className="glass rounded-2xl border-border p-5 space-y-5">
        <div>
          <div className="flex items-center gap-2 text-primary">
            <FileText className="h-5 w-5" />
            <h3 className="font-semibold">Send a blog post as email</h3>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Pick a published post → send a test to yourself first → then send to your audience.
          </p>
        </div>
        <div className="grid sm:grid-cols-[1fr_220px_auto] gap-3">
          <Select value={blogPostId} onValueChange={setBlogPostId}>
            <SelectTrigger className="bg-secondary border-border"><SelectValue placeholder="Select a published post" /></SelectTrigger>
            <SelectContent>
              {posts.length === 0 ? (
                <div className="text-xs text-muted-foreground p-2">No published posts yet.</div>
              ) : posts.map((p) => (
                <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={blogAudience} onValueChange={(v) => setBlogAudience(v as Audience)}>
            <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all_users">Everyone</SelectItem>
              <SelectItem value="waitlist_creators">Waitlist creators</SelectItem>
              <SelectItem value="all_subscribers">All subscribers</SelectItem>
              <SelectItem value="newsletter">Newsletter subscribers</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex gap-2">
            <Button variant="outline" onClick={loadBlogIntoComposer} disabled={!blogPostId}>
              Load into composer
            </Button>
            <Button onClick={sendBlogAsEmail} disabled={sendingBlog || !blogPostId}>
              <Send className="h-4 w-4 mr-2" /> {sendingBlog ? "Sending…" : "Send blog"}
            </Button>
          </div>
        </div>
        <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-3">
          <Label className="flex items-center gap-1.5 text-xs font-semibold text-primary">
            <FlaskConical className="h-4 w-4" /> Test this blog email first
          </Label>
          <p className="text-[11px] text-muted-foreground -mt-1">
            Sends only to the address below with a [TEST] subject. Use it as many times as you need to get it perfect before sending to your real list.
          </p>
          <div className="flex flex-wrap gap-2">
            <Input
              type="email"
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
              placeholder="your@email.com"
              className="bg-background border-border text-sm h-9 flex-1 min-w-[200px]"
            />
            <Button onClick={sendBlogTest} disabled={sendingBlog || !blogPostId} size="sm">
              <FlaskConical className="h-3.5 w-3.5 mr-2" />
              {sendingBlog ? "Sending…" : "Send test to me"}
            </Button>
          </div>
        </div>
      </Card>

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
                <TableHead className="text-right">Opens</TableHead>
                <TableHead className="text-right">Clicks</TableHead>
                <TableHead>Sent</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {history.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="text-center text-sm text-muted-foreground py-8">
                  No broadcasts yet.
                </TableCell></TableRow>
              ) : history.map((b) => {
                const ev = analytics[b.id] || {};
                const sent = ev.sent || b.recipient_count || 0;
                const opens = ev.opened || 0;
                const clicks = ev.clicked || 0;
                const openRate = sent > 0 ? Math.round((opens / sent) * 100) : 0;
                const clickRate = sent > 0 ? Math.round((clicks / sent) * 100) : 0;
                return (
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
                  <TableCell className="text-right tabular-nums text-sm">
                    <div className="font-semibold">{opens}</div>
                    <div className="text-[10px] text-muted-foreground">{openRate}%</div>
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-sm">
                    <div className="font-semibold">{clicks}</div>
                    <div className="text-[10px] text-muted-foreground">{clickRate}%</div>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {b.sent_at ? new Date(b.sent_at).toLocaleString() : "—"}
                  </TableCell>
                </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
};

export default AdminBroadcast;
