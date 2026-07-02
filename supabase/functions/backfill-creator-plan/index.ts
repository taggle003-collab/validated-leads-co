import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (s: number, b: unknown) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    // Ops-only endpoint: require the internal function secret.
    const INTERNAL_SECRET = Deno.env.get("INTERNAL_FUNCTION_SECRET");
    if (!INTERNAL_SECRET || req.headers.get("x-internal-secret") !== INTERNAL_SECRET) {
      return json(401, { error: "unauthorized" });
    }
    const apiKey = Deno.env.get("DODO_PAYMENTS_API_KEY")!;
    const { paymentId, mode } = await req.json();
    if (!paymentId) return json(400, { error: "paymentId required" });
    // Validate paymentId shape to prevent path injection into the Dodo API URL.
    if (typeof paymentId !== "string" || !/^[A-Za-z0-9_-]{1,128}$/.test(paymentId)) {
      return json(400, { error: "invalid paymentId" });
    }
    const base = mode === "live" ? "https://live.dodopayments.com" : "https://test.dodopayments.com";
    // Try preferred, fall back
    const tryGet = async (b: string) => {
      const r = await fetch(`${b}/payments/${paymentId}`, { headers: { Authorization: `Bearer ${apiKey}` } });
      return { r, t: await r.text() };
    };
    let attempt = await tryGet(base);
    if (!attempt.r.ok) {
      const other = base.includes("live") ? "https://test.dodopayments.com" : "https://live.dodopayments.com";
      attempt = await tryGet(other);
    }
    if (!attempt.r.ok) return json(502, { error: `Dodo lookup failed: ${attempt.r.status} ${attempt.t}` });
    const payment = JSON.parse(attempt.t);
    const md = payment?.metadata || {};
    const userId = String(md.user_id || "");
    const plan = String(md.plan || "");
    if (!userId || (plan !== "pro" && plan !== "lifetime")) {
      return json(400, { error: "Payment missing creator_plan metadata", metadata: md });
    }
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const waitlistLimit = plan === "pro" ? 100 : 1_000_000;
    const { error } = await supabase.from("creator_subscriptions").upsert(
      {
        user_id: userId,
        plan,
        waitlist_limit: waitlistLimit,
        status: "active",
        dodo_payment_id: payment.payment_id || paymentId,
      },
      { onConflict: "user_id" },
    );
    if (error) return json(500, { error: error.message });
    return json(200, { success: true, user_id: userId, plan });
  } catch (e) {
    return json(500, { error: e instanceof Error ? e.message : String(e) });
  }
});