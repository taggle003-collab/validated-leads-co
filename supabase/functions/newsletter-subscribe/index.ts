// Public endpoint: subscribe an email to the newsletter, or unsubscribe via token.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const db = createClient(SUPABASE_URL, SERVICE_KEY);

    const body = await req.json();
    const action = String(body?.action || "subscribe");

    if (action === "unsubscribe") {
      const token = String(body?.token || "").trim();
      if (!token) return json(400, { error: "Missing token" });
      const { data: row, error: fErr } = await db
        .from("newsletter_subscribers")
        .select("id, email, status")
        .eq("unsubscribe_token", token)
        .maybeSingle();
      if (fErr || !row) return json(404, { error: "Invalid token" });
      await db
        .from("newsletter_subscribers")
        .update({ status: "unsubscribed", unsubscribed_at: new Date().toISOString() })
        .eq("id", row.id);
      return json(200, { ok: true, email: row.email });
    }

    if (action === "lookup") {
      const token = String(body?.token || "").trim();
      const { data: row } = await db
        .from("newsletter_subscribers")
        .select("email, status")
        .eq("unsubscribe_token", token)
        .maybeSingle();
      if (!row) return json(404, { error: "Invalid token" });
      return json(200, row);
    }

    // subscribe
    const email = String(body?.email || "").trim().toLowerCase();
    const source = String(body?.source || "signup").slice(0, 32);
    const userId = body?.userId ? String(body.userId).slice(0, 64) : null;
    if (!isEmail(email) || email.length > 255) return json(400, { error: "Invalid email" });

    const { data: existing } = await db
      .from("newsletter_subscribers")
      .select("id, status")
      .eq("email", email)
      .maybeSingle();

    if (existing) {
      if (existing.status === "unsubscribed") {
        await db
          .from("newsletter_subscribers")
          .update({ status: "active", unsubscribed_at: null })
          .eq("id", existing.id);
      }
      return json(200, { ok: true, status: "active", existed: true });
    }

    const { error } = await db
      .from("newsletter_subscribers")
      .insert({ email, source, user_id: userId });
    if (error) return json(400, { error: error.message });
    return json(200, { ok: true, status: "active", existed: false });
  } catch (e: any) {
    return json(500, { error: e?.message || "error" });
  }
});

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status, headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}