import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Send, Mail, Sparkles, Rocket, Globe, Eye, Code, Pencil, Plus, X } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { getUserProjects, getProjectEmails } from "@/lib/firestore";
import { supabase } from "@/integrations/supabase/client";
import { usePlanFeatures } from "@/hooks/usePlanFeatures";
import { Lock } from "lucide-react";
import { Link } from "react-router-dom";
import { auth } from "@/lib/firebase";
import { getWaitlistUrl } from "@/lib/customDomain";
import { secureWrite } from "@/lib/secureWrite";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";

type EmailFields = {
  preheader: string;
  projectName: string;
  heading: string;
  intro: string;
  paragraphs: string[];
  cta_label: string;
  cta_url: string;
  signoff: string;
};

const esc = (s: string) =>
  String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Mirrors the server template in generate-broadcast-email so the Simple
// editor stays WYSIWYG with what the recipient receives.
function buildEmailHtml(f: EmailFields): string {
  const paragraphs = (f.paragraphs || []).filter((p) => p && p.trim().length > 0);
  return `
<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden">${esc(f.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#0a0a0a;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">
  <tr><td align="center">
    <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;background:#111111;border:1px solid #1f1f1f;border-radius:16px;overflow:hidden;">
      <tr><td style="padding:28px 32px 8px;border-bottom:1px solid #1f1f1f;">
        <div style="font-size:13px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:#10b981;">${esc(f.projectName)}</div>
      </td></tr>
      <tr><td style="padding:32px;">
        <h1 style="margin:0 0 16px;font-size:26px;line-height:1.25;color:#ffffff;font-weight:700;letter-spacing:-0.01em;">${esc(f.heading)}</h1>
        <p style="margin:0 0 20px;font-size:16px;line-height:1.6;color:#d4d4d4;">${esc(f.intro)}</p>
        ${paragraphs.map((p) => `<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#a3a3a3;">${esc(p)}</p>`).join("")}
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0 8px;"><tr><td style="border-radius:10px;background:#10b981;">
          <a href="${esc(f.cta_url)}" style="display:inline-block;padding:14px 28px;font-size:15px;font-weight:600;color:#0a0a0a;text-decoration:none;border-radius:10px;">${esc(f.cta_label)} →</a>
        </td></tr></table>
        <p style="margin:20px 0 0;font-size:13px;line-height:1.5;color:#737373;">Or open this link directly:<br><a href="${esc(f.cta_url)}" style="color:#10b981;text-decoration:none;word-break:break-all;">${esc(f.cta_url)}</a></p>
        <p style="margin:28px 0 0;font-size:14px;color:#a3a3a3;">${esc(f.signoff)}</p>
      </td></tr>
    </table>
  </td></tr>
</table>`.trim();
}

const EmailsPage = () => {
  const { user, profile } = useAuth();
  const planFeatures = usePlanFeatures();
  const [selectedProject, setSelectedProject] = useState<string>("");
  const [emailTarget, setEmailTarget] = useState<"all" | "paid" | "free">("all");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [sending, setSending] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [generating, setGenerating] = useState(false);
  const [bodyView, setBodyView] = useState<"simple" | "preview" | "html">("simple");
  const [fields, setFields] = useState<EmailFields | null>(null);
  const [replyToEmail, setReplyToEmail] = useState<string>("");
  const [fromEmail, setFromEmail] = useState<string>("");
  const [confirmOpen, setConfirmOpen] = useState(false);

  // Default the reply-to to the signed-in owner's email so subscribers can
  // actually reply to the person running the waitlist. The owner can edit
  // it to a different inbox before sending.
  useEffect(() => {
    if (!replyToEmail && user?.email) setReplyToEmail(user.email);
  }, [user?.email]);

  // Default the visible "from email" to the owner's email so they can confirm
  // or change which address is shown to subscribers. The actual envelope is
  // sent through the verified platform domain.
  useEffect(() => {
    if (!fromEmail && user?.email) setFromEmail(user.email);
  }, [user?.email]);

  // Keep the rendered HTML in sync whenever the Simple fields change.
  useEffect(() => {
    if (fields) setEmailBody(buildEmailHtml(fields));
  }, [fields]);

  const { data: projects = [] } = useQuery({
    queryKey: ["projects", user?.uid],
    queryFn: () => getUserProjects(user!.uid),
    enabled: !!user,
  });

  const { data: recipientCount = 0 } = useQuery({
    queryKey: ["recipientCount", selectedProject, emailTarget],
    queryFn: async () => {
      const emails = await getProjectEmails(selectedProject, emailTarget);
      return emails.length;
    },
    enabled: !!selectedProject,
  });

  const currentProject = projects.find((p) => p.id === selectedProject);
  const currentProjectName = currentProject?.name || "your project";
  const currentProjectUrl = currentProject ? getWaitlistUrl(currentProject.slug || currentProject.id) : "";

  const generateWithAI = async (preset: "early-launch" | "public-launch" | "custom") => {
    if (preset === "custom" && !aiPrompt.trim()) {
      toast.error("Describe what the email should say");
      return;
    }
    if (preset === "early-launch") setEmailTarget("paid");
    if (preset === "public-launch") setEmailTarget("free");

    setGenerating(true);
    try {
      const fbUser = auth.currentUser;
      if (!fbUser) throw new Error("Sign in required");
      const idToken = await fbUser.getIdToken();
      const { data, error } = await supabase.functions.invoke("generate-broadcast-email", {
        body: {
          prompt: aiPrompt,
          projectName: currentProjectName,
          projectUrl: currentProjectUrl,
          audience: preset === "early-launch" ? "paid" : preset === "public-launch" ? "free" : emailTarget,
          preset,
        },
        headers: { "x-firebase-token": idToken },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setEmailSubject(data.subject || "");
      if (data.fields) {
        setFields({
          preheader: data.fields.preheader || "",
          // Always use the actual waitlist name in the email header so
          // recipients see the waitlist (not "UserOath" or an AI guess).
          projectName: currentProjectName,
          heading: data.fields.heading || "",
          intro: data.fields.intro || "",
          paragraphs: Array.isArray(data.fields.paragraphs) ? data.fields.paragraphs : [],
          cta_label: data.fields.cta_label || "Open",
          cta_url: data.fields.cta_url || currentProjectUrl,
          signoff: data.fields.signoff || (profile?.name || user?.displayName ? `Best regards,\n${profile?.name || user?.displayName}` : `— The ${currentProjectName} team`),
        });
        setBodyView("simple");
      } else {
        setEmailBody(data.body_html || "");
      }
      toast.success("Draft generated — review before sending");
    } catch (err: any) {
      toast.error(err.message || "Failed to generate email");
    } finally {
      setGenerating(false);
    }
  };

  const VERIFIED_SENDER = "abhay@useroath.com";

  const openConfirm = () => {
    if (!planFeatures.canBroadcastEmails) {
      toast.error("Broadcast emails are a Pro feature. Upgrade to send to your waitlist.");
      return;
    }
    if (!selectedProject) { toast.error("Select a project first"); return; }
    if (!emailSubject || !emailBody) { toast.error("Subject and body are required"); return; }
    if (recipientCount === 0) { toast.error("No recipients for this filter"); return; }
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!re.test(replyToEmail.trim())) { toast.error("Enter a valid reply-to email"); return; }
    if (!re.test(fromEmail.trim())) { toast.error("Enter a valid from email"); return; }
    setConfirmOpen(true);
  };

  const recordConsent = async (decision: "accepted" | "rejected", reason?: string) => {
    try {
      await secureWrite({
        type: "broadcastConsents.record",
        payload: {
          project_id: selectedProject,
          project_name: currentProjectName,
          sender_name: profile?.name || user?.displayName || null,
          sender_email: user?.email || null,
          from_address: fromEmail.trim(),
          reply_to_email: replyToEmail.trim(),
          subject: emailSubject,
          target: emailTarget,
          recipient_count: recipientCount,
          decision,
          reason: reason || null,
        },
      });
    } catch (e) {
      // Don't block the user flow on consent-log failure, but surface it.
      console.warn("Failed to record broadcast consent", e);
    }
  };

  const handleCancelConfirm = async () => {
    setConfirmOpen(false);
    await recordConsent("rejected", "Owner cancelled before send");
    toast.message("Broadcast cancelled — decision saved to audit log.");
  };

  const handleSend = async () => {
    setConfirmOpen(false);

    setSending(true);
    try {
      const trimmedReplyTo = replyToEmail.trim();
      const trimmedFrom = fromEmail.trim();
      await recordConsent("accepted");
      const idToken = await auth.currentUser?.getIdToken();
      if (!idToken) throw new Error("Sign in required");
      const { data, error } = await supabase.functions.invoke("send-email", {
        headers: { "x-firebase-token": idToken },
        body: {
          projectId: selectedProject,
          subject: emailSubject,
          body: emailBody,
          target: emailTarget,
          // Emails are about a specific waitlist — show the waitlist name
          // in the From, and route replies to the waitlist owner.
          fromName: currentProjectName,
          fromEmail: trimmedFrom,
          replyTo: trimmedReplyTo,
          projectName: currentProjectName,
          ownerName: profile?.name || user?.displayName || undefined,
          ownerEmail: trimmedFrom,
          senderUserId: user?.uid,
        },
      });
      if (error) throw error;
      const sent = data?.results?.filter((r: any) => r.success).length || 0;
      toast.success(`Broadcast sent to ${sent} recipient${sent !== 1 ? "s" : ""}!`);
      setEmailSubject("");
      setEmailBody("");
      setFields(null);
    } catch (err: any) {
      toast.error(err.message || "Failed to send broadcast");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6 min-w-0">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold">Emails</h1>
        <p className="text-sm text-muted-foreground mt-1">Send broadcasts to your waitlist users</p>
      </div>

      {!planFeatures.canBroadcastEmails && (
        <Card className="rounded-2xl p-5 border-yellow-400/40 bg-yellow-400/5">
          <div className="flex items-start gap-3">
            <Lock className="h-5 w-5 text-yellow-400 mt-0.5 shrink-0" />
            <div className="space-y-2 flex-1">
              <p className="text-sm font-medium">Broadcast emails are a Pro feature</p>
              <p className="text-xs text-muted-foreground">
                On the Free plan you can preview the broadcast composer. Upgrade to Pro ($19) or Lifetime ($49) to actually send emails to your waitlist.
              </p>
              <Button asChild size="sm"><Link to="/pricing">Upgrade plan</Link></Button>
            </div>
          </div>
        </Card>
      )}

      <Card className="glass rounded-2xl p-4 sm:p-6 border-border space-y-5 min-w-0">
        <div className="flex items-center gap-2 text-primary">
          <Mail className="h-5 w-5" />
          <h3 className="font-medium">Create Broadcast</h3>
        </div>

        {/* Project selector */}
        <div>
          <label className="text-sm font-medium mb-1.5 block">Project</label>
          <Select value={selectedProject} onValueChange={setSelectedProject}>
            <SelectTrigger className="bg-secondary border-border">
              <SelectValue placeholder="Select a project" />
            </SelectTrigger>
            <SelectContent>
              {projects.map((p) => (
                <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Launch presets */}
        <div className="rounded-xl border border-border bg-secondary/30 p-3 sm:p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <p className="text-sm font-medium">Quick launches</p>
          </div>
          <p className="text-xs text-muted-foreground">
            Send early access to paid users first, then announce the public launch to free users.
          </p>
          <div className="grid sm:grid-cols-2 gap-2">
            <Button
              variant="outline"
              size="sm"
              className="justify-start gap-2 border-yellow-400/40 hover:bg-yellow-400/10"
              disabled={generating || !selectedProject}
              onClick={() => generateWithAI("early-launch")}
            >
              <Rocket className="h-4 w-4 text-yellow-400" />
              <span className="text-xs">Early launch → Paid users</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="justify-start gap-2 border-primary/40 hover:bg-primary/10"
              disabled={generating || !selectedProject}
              onClick={() => generateWithAI("public-launch")}
            >
              <Globe className="h-4 w-4 text-primary" />
              <span className="text-xs">Public launch → Free users</span>
            </Button>
          </div>

          <div className="pt-2 space-y-2">
            <label className="text-xs font-medium text-muted-foreground">Or describe a custom email</label>
            <Textarea
              placeholder="e.g. Tease a new feature dropping next week and ask for feedback"
              rows={2}
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              className="bg-background border-border text-sm"
            />
            <Button
              size="sm"
              variant="secondary"
              className="gap-2"
              disabled={generating || !selectedProject}
              onClick={() => generateWithAI("custom")}
            >
              <Sparkles className="h-4 w-4" />
              {generating ? "Writing..." : "Write with AI"}
            </Button>
          </div>
        </div>

        {/* Target audience */}
        <div>
          <label className="text-sm font-medium mb-1.5 block">Recipients</label>
          <div className="grid grid-cols-3 gap-2 sm:flex">
            {(["all", "paid", "free"] as const).map((t) => (
              <Button key={t} variant={emailTarget === t ? "default" : "outline"} size="sm" className="text-xs capitalize px-2" onClick={() => setEmailTarget(t)}>
                {t} Users
              </Button>
            ))}
          </div>
          {selectedProject && (
            <p className="text-xs text-muted-foreground mt-1.5">{recipientCount} recipient{recipientCount !== 1 ? "s" : ""} matched</p>
          )}
        </div>

        {/* Subject */}
        <div>
          <label className="text-sm font-medium mb-1.5 block">Subject</label>
          <Input placeholder="Your subject line" value={emailSubject} onChange={(e) => setEmailSubject(e.target.value)} className="bg-secondary border-border" />
        </div>

        {/* Body */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-sm font-medium">Body</label>
            <div className="inline-flex rounded-md border border-border overflow-hidden">
              <button
                type="button"
                onClick={() => setBodyView("simple")}
                className={`px-2.5 py-1 text-xs inline-flex items-center gap-1 ${bodyView === "simple" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}
              >
                <Pencil className="h-3 w-3" /> Simple
              </button>
              <button
                type="button"
                onClick={() => setBodyView("preview")}
                className={`px-2.5 py-1 text-xs inline-flex items-center gap-1 ${bodyView === "preview" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}
              >
                <Eye className="h-3 w-3" /> Preview
              </button>
              <button
                type="button"
                onClick={() => setBodyView("html")}
                className={`px-2.5 py-1 text-xs inline-flex items-center gap-1 ${bodyView === "html" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}
              >
                <Code className="h-3 w-3" /> HTML
              </button>
            </div>
          </div>
          {bodyView === "simple" ? (
            fields ? (
              <div className="rounded-md border border-border bg-secondary/30 p-3 sm:p-4 space-y-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Headline</label>
                  <Input value={fields.heading} onChange={(e) => setFields({ ...fields, heading: e.target.value })} className="bg-background border-border" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Opening line</label>
                  <Textarea rows={2} value={fields.intro} onChange={(e) => setFields({ ...fields, intro: e.target.value })} className="bg-background border-border text-sm" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-muted-foreground block">Paragraphs</label>
                  {fields.paragraphs.map((p, i) => (
                    <div key={i} className="flex gap-2">
                      <Textarea
                        rows={2}
                        value={p}
                        onChange={(e) => {
                          const next = [...fields.paragraphs];
                          next[i] = e.target.value;
                          setFields({ ...fields, paragraphs: next });
                        }}
                        className="bg-background border-border text-sm"
                      />
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="shrink-0 mt-0.5"
                        onClick={() => setFields({ ...fields, paragraphs: fields.paragraphs.filter((_, idx) => idx !== i) })}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="gap-1.5"
                    onClick={() => setFields({ ...fields, paragraphs: [...fields.paragraphs, ""] })}
                  >
                    <Plus className="h-3.5 w-3.5" /> Add paragraph
                  </Button>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">Button label</label>
                    <Input value={fields.cta_label} onChange={(e) => setFields({ ...fields, cta_label: e.target.value })} className="bg-background border-border" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">Button link</label>
                    <Input type="url" placeholder="https://..." value={fields.cta_url} onChange={(e) => setFields({ ...fields, cta_url: e.target.value })} className="bg-background border-border" />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Signoff</label>
                  <Input value={fields.signoff} onChange={(e) => setFields({ ...fields, signoff: e.target.value })} className="bg-background border-border" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Inbox preview text</label>
                  <Input value={fields.preheader} onChange={(e) => setFields({ ...fields, preheader: e.target.value })} className="bg-background border-border" />
                </div>
              </div>
            ) : (
              <div className="rounded-md border border-dashed border-border bg-secondary/30 p-6 text-center text-sm text-muted-foreground space-y-3">
                <p>No draft yet. Use the AI buttons above to generate one — then edit the text here without touching code.</p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setFields({
                    preheader: "",
                    projectName: currentProjectName,
                    heading: "",
                    intro: "",
                    paragraphs: [""],
                    cta_label: "Open the project",
                    cta_url: currentProjectUrl,
                    signoff: (profile?.name || user?.displayName) ? `Best regards,\n${profile?.name || user?.displayName}` : `— The ${currentProjectName} team`,
                  })}
                >
                  Start from scratch
                </Button>
              </div>
            )
          ) : bodyView === "preview" ? (
            emailBody ? (
              <div className="rounded-md border border-border bg-white overflow-hidden">
                <iframe
                  title="Email preview"
                  srcDoc={emailBody}
                  className="w-full"
                  style={{ height: 520, border: 0, background: "#fff" }}
                  sandbox=""
                />
              </div>
            ) : (
              <div className="rounded-md border border-dashed border-border bg-secondary/30 p-8 text-center text-sm text-muted-foreground">
                Generate a draft with AI or paste HTML to see the preview here.
              </div>
            )
          ) : (
            <Textarea
              placeholder="Write your email content (HTML supported)..."
              rows={10}
              value={emailBody}
              onChange={(e) => {
                setEmailBody(e.target.value);
                // User is hand-editing HTML — detach from Simple fields so
                // their HTML edits aren't overwritten on next render.
                setFields(null);
              }}
              className="bg-secondary border-border font-mono text-xs"
            />
          )}
          {bodyView === "simple" && (
            <p className="text-[11px] text-muted-foreground mt-1.5">Edit the text here — the design and styling stay polished automatically. Switch to Preview to see how recipients will see it.</p>
          )}
          {bodyView === "preview" && (
            <p className="text-[11px] text-muted-foreground mt-1.5">This is exactly how recipients will see your email.</p>
          )}
          {bodyView === "html" && (
            <p className="text-[11px] text-yellow-400/80 mt-1.5">Advanced: editing HTML disconnects the Simple editor for this draft.</p>
          )}
        </div>

        <div className="rounded-md border border-border bg-secondary/30 p-3 space-y-3">
          <div className="space-y-1.5">
            <label className="text-sm font-medium block">From email <span className="text-xs text-muted-foreground font-normal">(shown to subscribers)</span></label>
            <Input
              type="email"
              placeholder="you@example.com"
              value={fromEmail}
              onChange={(e) => setFromEmail(e.target.value)}
              className="bg-background border-border"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium block">Reply-to email</label>
            <Input
              type="email"
              placeholder="you@example.com"
              value={replyToEmail}
              onChange={(e) => setReplyToEmail(e.target.value)}
              className="bg-background border-border"
            />
          </div>
          <p className="text-[11px] text-muted-foreground">
            We'll ask you to confirm both addresses before sending. Your decision (accept or cancel) is recorded in the platform admin audit log as proof.
          </p>
        </div>

        <Button
          className="w-full sm:w-auto bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold"
          onClick={openConfirm}
          disabled={sending || !selectedProject}
        >
          <Send className="h-4 w-4" /> {sending ? "Sending..." : "Send Broadcast"}
        </Button>

        <p className="text-[11px] text-muted-foreground">Emails are sent via backend. Individual addresses are never exposed in the frontend.</p>
      </Card>

      <Dialog open={confirmOpen} onOpenChange={(o) => { if (!o && !sending) handleCancelConfirm(); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm broadcast</DialogTitle>
            <DialogDescription>
              Review the addresses subscribers will see. Your decision is logged in the admin audit trail.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between gap-3 border-b border-border pb-2">
              <span className="text-muted-foreground">Waitlist</span>
              <span className="font-medium text-right break-all">{currentProjectName}</span>
            </div>
            <div className="flex justify-between gap-3 border-b border-border pb-2">
              <span className="text-muted-foreground">Recipients</span>
              <span className="font-medium">{recipientCount} ({emailTarget})</span>
            </div>
            <div className="flex justify-between gap-3 border-b border-border pb-2">
              <span className="text-muted-foreground">From name</span>
              <span className="font-medium text-right break-all">{currentProjectName}</span>
            </div>
            <div className="flex justify-between gap-3 border-b border-border pb-2">
              <span className="text-muted-foreground">From email</span>
              <span className="font-medium text-right break-all">{fromEmail}</span>
            </div>
            <div className="flex justify-between gap-3 border-b border-border pb-2">
              <span className="text-muted-foreground">Reply-to</span>
              <span className="font-medium text-right break-all">{replyToEmail}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">Subject</span>
              <span className="font-medium text-right break-all">{emailSubject}</span>
            </div>
            <p className="text-[11px] text-muted-foreground pt-2">
              Sent through our verified domain ({VERIFIED_SENDER}). The address you chose above is shown in the header and as Reply-To so subscribers know it's from you.
            </p>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={handleCancelConfirm} disabled={sending}>Cancel</Button>
            <Button onClick={handleSend} disabled={sending} className="bg-gradient-to-r from-primary to-accent text-primary-foreground">
              {sending ? "Sending..." : "Confirm & Send"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default EmailsPage;
