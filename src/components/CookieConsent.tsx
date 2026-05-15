import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Cookie } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { getOrCreateVisitorId } from "@/lib/visitor";

const STORAGE_KEY = "useroath_cookie_consent_v1";

const CookieConsent = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(STORAGE_KEY)) {
        const t = setTimeout(() => setVisible(true), 600);
        return () => clearTimeout(t);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  const decide = (value: "accepted" | "rejected") => {
    try { localStorage.setItem(STORAGE_KEY, value); } catch {}
    setVisible(false);
    // Fire-and-forget: log decision to admin analytics. Failures are silent.
    try {
      supabase.from("cookie_consent_log").insert({
        decision: value,
        visitor_id: getOrCreateVisitorId(),
        path: window.location.pathname,
        referrer: document.referrer || null,
        user_agent: navigator.userAgent.slice(0, 500),
      }).then(() => {}, () => {});
    } catch {}
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Cookie consent"
      className="fixed inset-x-0 bottom-0 z-[100] px-4 pb-4 sm:px-6 sm:pb-6 animate-fade-in"
    >
      <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-background/95 backdrop-blur-md shadow-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Cookie className="h-5 w-5" />
          </div>
          <div className="text-sm text-muted-foreground leading-relaxed min-w-0">
            We use cookies to keep you signed in, remember preferences, and understand how
            UserOath is used. See our{" "}
            <Link to="/privacy" className="text-primary hover:underline">Privacy Policy</Link>.
          </div>
        </div>
        <div className="flex gap-2 sm:shrink-0">
          <Button variant="outline" size="sm" onClick={() => decide("rejected")} className="flex-1 sm:flex-none">
            Reject
          </Button>
          <Button size="sm" onClick={() => decide("accepted")} className="flex-1 sm:flex-none">
            Accept
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CookieConsent;
