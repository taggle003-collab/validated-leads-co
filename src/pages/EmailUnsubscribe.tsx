import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CheckCircle2, Mail, AlertCircle } from "lucide-react";
import Navbar from "@/components/Navbar";

type State = "loading" | "ready" | "already" | "invalid" | "missing" | "done";

const EmailUnsubscribe = () => {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const [state, setState] = useState<State>(token ? "loading" : "missing");
  const [working, setWorking] = useState(false);

  useEffect(() => {
    if (!token) return;
    (async () => {
      try {
        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
        const anonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
        const res = await fetch(
          `${supabaseUrl}/functions/v1/handle-email-unsubscribe?token=${encodeURIComponent(token)}`,
          { headers: { apikey: anonKey } }
        );
        const data = await res.json();
        if (!res.ok) { setState("invalid"); return; }
        if (data.valid === false && data.reason === "already_unsubscribed") {
          setState("already");
        } else if (data.valid === true) {
          setState("ready");
        } else {
          setState("invalid");
        }
      } catch {
        setState("invalid");
      }
    })();
  }, [token]);

  const confirm = async () => {
    setWorking(true);
    try {
      const { data, error } = await supabase.functions.invoke("handle-email-unsubscribe", {
        body: { token },
      });
      if (error) { setState("invalid"); return; }
      if (data?.success || data?.reason === "already_unsubscribed") {
        setState("done");
      } else {
        setState("invalid");
      }
    } finally {
      setWorking(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-xl mx-auto px-6 pt-32 pb-20">
        <Card className="p-8 text-center">
          {state === "loading" && (
            <>
              <Mail className="w-10 h-10 mx-auto mb-4 text-muted-foreground" />
              <h1 className="text-xl font-semibold mb-2">Checking your link…</h1>
            </>
          )}
          {state === "missing" && (
            <>
              <AlertCircle className="w-10 h-10 mx-auto mb-4 text-muted-foreground" />
              <h1 className="text-xl font-semibold mb-2">No unsubscribe token</h1>
              <p className="text-sm text-muted-foreground">
                This page needs to be opened from an unsubscribe link in one of our emails.
              </p>
            </>
          )}
          {state === "invalid" && (
            <>
              <AlertCircle className="w-10 h-10 mx-auto mb-4 text-destructive" />
              <h1 className="text-xl font-semibold mb-2">Link invalid or expired</h1>
              <p className="text-sm text-muted-foreground">
                Please use the most recent unsubscribe link from your email.
              </p>
            </>
          )}
          {state === "ready" && (
            <>
              <Mail className="w-10 h-10 mx-auto mb-4 text-primary" />
              <h1 className="text-2xl font-semibold mb-2">Unsubscribe from emails?</h1>
              <p className="text-sm text-muted-foreground mb-6">
                You'll stop receiving emails from UserOath. You can re-subscribe anytime by joining a waitlist again.
              </p>
              <Button onClick={confirm} disabled={working} size="lg">
                {working ? "Working…" : "Confirm unsubscribe"}
              </Button>
            </>
          )}
          {(state === "done" || state === "already") && (
            <>
              <CheckCircle2 className="w-10 h-10 mx-auto mb-4 text-primary" />
              <h1 className="text-xl font-semibold mb-2">
                {state === "already" ? "You're already unsubscribed" : "You're unsubscribed"}
              </h1>
              <p className="text-sm text-muted-foreground">
                We won't send you any more emails. Sorry to see you go.
              </p>
            </>
          )}
        </Card>
      </div>
    </div>
  );
};

export default EmailUnsubscribe;