import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Mail, CheckCircle2 } from "lucide-react";
import Navbar from "@/components/Navbar";

const Unsubscribe = () => {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const [email, setEmail] = useState<string>("");
  const [status, setStatus] = useState<"loading" | "ready" | "done" | "missing" | "invalid">(token ? "loading" : "missing");
  const [working, setWorking] = useState(false);
  const [manualEmail, setManualEmail] = useState("");

  useEffect(() => {
    if (!token) return;
    (async () => {
      try {
        const { data, error } = await supabase.functions.invoke("newsletter-subscribe", {
          body: { action: "lookup", token },
        });
        if (error || !data?.email) { setStatus("invalid"); return; }
        setEmail(data.email);
        setStatus(data.status === "unsubscribed" ? "done" : "ready");
      } catch { setStatus("invalid"); }
    })();
  }, [token]);

  const confirm = async () => {
    setWorking(true);
    try {
      const { data, error } = await supabase.functions.invoke("newsletter-subscribe", {
        body: { action: "unsubscribe", token },
      });
      if (error || !data?.ok) throw new Error("Failed to unsubscribe");
      setStatus("done");
      toast.success("You've been unsubscribed");
    } catch (e: any) {
      toast.error(e?.message || "Failed");
    } finally { setWorking(false); }
  };

  const requestLink = async () => {
    if (!manualEmail || !manualEmail.includes("@")) {
      toast.error("Enter a valid email");
      return;
    }
    setWorking(true);
    try {
      const { error } = await supabase.functions.invoke("request-unsubscribe-link", {
        body: { email: manualEmail.trim().toLowerCase(), origin: window.location.origin },
      });
      if (error) throw error;
      toast.success("If that email is on our list, we've sent unsubscribe instructions.");
      setManualEmail("");
    } catch (e: any) {
      toast.error(e?.message || "Failed to send instructions");
    } finally {
      setWorking(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 pt-32 pb-20 flex items-center justify-center">
        <Card className="glass rounded-2xl p-8 max-w-md w-full border-border text-center">
          {status === "loading" && <p className="text-muted-foreground">Loading…</p>}

          {status === "missing" && (
            <>
              <Mail className="h-10 w-10 mx-auto text-primary mb-3" />
              <h1 className="text-xl font-bold mb-2">Manage email preferences</h1>
              <p className="text-sm text-muted-foreground mb-6">
                Open the unsubscribe link from any of our emails to instantly opt out, or enter your email below
                and we'll re-send instructions.
              </p>
              <div className="space-y-3">
                <Input value={manualEmail} onChange={(e) => setManualEmail(e.target.value)} placeholder="you@example.com" className="bg-secondary border-border" />
                <Button className="w-full" onClick={requestLink} disabled={working}>
                  {working ? "Sending…" : "Continue"}
                </Button>
              </div>
            </>
          )}

          {status === "invalid" && (
            <>
              <h1 className="text-xl font-bold mb-2">Link expired or invalid</h1>
              <p className="text-sm text-muted-foreground">Please use the most recent unsubscribe link from our emails.</p>
            </>
          )}

          {status === "ready" && (
            <>
              <Mail className="h-10 w-10 mx-auto text-primary mb-3" />
              <h1 className="text-xl font-bold mb-2">Unsubscribe from the newsletter?</h1>
              <p className="text-sm text-muted-foreground mb-6">
                You'll stop receiving our blog updates at <strong className="text-foreground">{email}</strong>.
                Account & transactional emails are unaffected.
              </p>
              <Button className="w-full" onClick={confirm} disabled={working}>
                {working ? "Unsubscribing…" : "Confirm unsubscribe"}
              </Button>
            </>
          )}

          {status === "done" && (
            <>
              <CheckCircle2 className="h-10 w-10 mx-auto text-primary mb-3" />
              <h1 className="text-xl font-bold mb-2">You're unsubscribed</h1>
              <p className="text-sm text-muted-foreground">
                {email && <>We've removed <strong className="text-foreground">{email}</strong> from our newsletter. </>}
                You can resubscribe anytime from the signup page.
              </p>
            </>
          )}
        </Card>
      </main>
    </div>
  );
};

export default Unsubscribe;