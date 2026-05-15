import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { getOrCreateVisitorId } from "@/lib/visitor";

const CONSENT_KEY = "useroath_cookie_consent_v1";

// Logs a pageview on every route change. Only runs if the visitor has not
// rejected cookies. Silent on errors so it never disturbs the UI.
export function usePageviewTracker() {
  const location = useLocation();
  useEffect(() => {
    try {
      const consent = localStorage.getItem(CONSENT_KEY);
      if (consent === "rejected") return;
      // Skip dashboard / admin routes — focus on public site analytics.
      if (location.pathname.startsWith("/dashboard")) return;
      supabase.from("visitor_pageviews").insert({
        visitor_id: getOrCreateVisitorId(),
        path: location.pathname + (location.search || ""),
        referrer: document.referrer || null,
        user_agent: navigator.userAgent.slice(0, 500),
      }).then(() => {}, () => {});
    } catch {}
  }, [location.pathname, location.search]);
}