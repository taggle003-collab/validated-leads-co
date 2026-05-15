import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Send, Mail } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { getUserProjects, getProjectEmails } from "@/lib/firestore";
import { supabase } from "@/integrations/supabase/client";
import { usePlanFeatures } from "@/hooks/usePlanFeatures";
import { Lock } from "lucide-react";
import { Link } from "react-router-dom";

const EmailsPage = () => {
  const { user, profile } = useAuth();
  const planFeatures = usePlanFeatures();
  const [selectedProject, setSelectedProject] = useState<string>("");
  const [emailTarget, setEmailTarget] = useState<"all" | "paid" | "free">("all");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [sending, setSending] = useState(false);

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

  const handleSend = async () => {
    if (!planFeatures.canBroadcastEmails) {
      toast.error("Broadcast emails are a Pro feature. Upgrade to send to your waitlist.");
      return;
    }
    if (!selectedProject) { toast.error("Select a project first"); return; }
    if (!emailSubject || !emailBody) { toast.error("Subject and body are required"); return; }
    if (recipientCount === 0) { toast.error("No recipients for this filter"); return; }

    setSending(true);
    try {
      const { data, error } = await supabase.functions.invoke("send-email", {
        body: {
          projectId: selectedProject,
          subject: emailSubject,
          body: emailBody,
          target: emailTarget,
          fromName: profile?.name || user?.displayName || "UserOath Creator",
          replyTo: user?.email || undefined,
        },
      });
      if (error) throw error;
      const sent = data?.results?.filter((r: any) => r.success).length || 0;
      toast.success(`Broadcast sent to ${sent} recipient${sent !== 1 ? "s" : ""}!`);
      setEmailSubject("");
      setEmailBody("");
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
              <Button asChild size="sm"><Link to="/#pricing">Upgrade plan</Link></Button>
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
          <label className="text-sm font-medium mb-1.5 block">Body (HTML supported)</label>
          <Textarea placeholder="Write your email content..." rows={6} value={emailBody} onChange={(e) => setEmailBody(e.target.value)} className="bg-secondary border-border" />
        </div>

        <Button
          className="w-full sm:w-auto bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold"
          onClick={handleSend}
          disabled={sending || !selectedProject}
        >
          <Send className="h-4 w-4" /> {sending ? "Sending..." : "Send Broadcast"}
        </Button>

        <p className="text-[11px] text-muted-foreground">Emails are sent via backend. Individual addresses are never exposed in the frontend.</p>
      </Card>
    </div>
  );
};

export default EmailsPage;
