import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const TEST_BASE_URL = "https://test.dodopayments.com";
const LIVE_BASE_URL = "https://live.dodopayments.com";
const SHARED_EARLY_ACCESS_PRODUCT_ID = "pdt_0NeEWWJRHdWQLOS89wXDA";

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders, "Content-Type": "application/json" },
});

const resolvePreferredBaseUrl = () => {
  const raw = (Deno.env.get("DODO_PAYMENTS_ENVIRONMENT") || Deno.env.get("DODO_PAYMENTS_MODE") || "test_mode").toLowerCase();
  return raw === "live" || raw === "live_mode" ? LIVE_BASE_URL : TEST_BASE_URL;
};

const callDodoApi = async (apiKey: string, path: string) => {
  const preferred = resolvePreferredBaseUrl();
  const fallback = preferred === LIVE_BASE_URL ? TEST_BASE_URL : LIVE_BASE_URL;
  const send = async (baseUrl: string) => {
    const response = await fetch(`${baseUrl}${path}`, { headers: { Authorization: `Bearer ${apiKey}` } });
    return { response, text: await response.text() };
  };
  let attempt = await send(preferred);
  if (attempt.response.status === 401) attempt = await send(fallback);
  if (!attempt.response.ok) throw new Error(`Dodo API error [${attempt.response.status}]: ${attempt.text}`);
  return JSON.parse(attempt.text);
};

const productId = () => Deno.env.get("DODO_PAYMENTS_PRODUCT_ID")?.trim() || SHARED_EARLY_ACCESS_PRODUCT_ID;
const normalizeEmail = (value: unknown) => typeof value === "string" ? value.trim().toLowerCase() : "";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    // Ops-only endpoint: require the internal function secret.
    const INTERNAL_SECRET = Deno.env.get("INTERNAL_FUNCTION_SECRET");
    if (!INTERNAL_SECRET || req.headers.get("x-internal-secret") !== INTERNAL_SECRET) {
      return json(401, { error: "unauthorized" });
    }
    const apiKey = Deno.env.get("DODO_PAYMENTS_API_KEY");
    if (!apiKey) throw new Error("DODO_PAYMENTS_API_KEY is not configured");
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const createdAfter = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const params = new URLSearchParams({ status: "succeeded", product_id: productId(), page_size: "100", created_at_gte: createdAfter });
    const data = await callDodoApi(apiKey, `/payments?${params.toString()}`);
    const payments = Array.isArray(data?.items) ? data.items : [];
    let recorded = 0;
    let skipped = 0;
    const errors: string[] = [];

    for (const payment of payments) {
      const metadata = payment?.metadata || {};
      const email = normalizeEmail(metadata.email || payment?.customer?.email);
      const metadataProjectId = String(metadata.project_id || "");
      if (payment?.status !== "succeeded" || metadata.type !== "early_access" || !metadataProjectId || !email) {
        skipped++;
        continue;
      }
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      let projectQuery = supabase.from("projects").select("id").limit(1);
      projectQuery = uuidRegex.test(metadataProjectId) ? projectQuery.eq("id", metadataProjectId) : projectQuery.eq("slug", metadataProjectId);
      const { data: projects, error: projectError } = await projectQuery;
      if (projectError) { errors.push(projectError.message); continue; }
      const projectId = projects?.[0]?.id;
      if (!projectId) { skipped++; continue; }
      const amount = 1;
      const providerId = payment.payment_id || payment.checkout_session_id || null;
      const { error: signupError } = await supabase.from("waitlist_signups").upsert(
        { project_id: projectId, email, plan: "paid" },
        { onConflict: "project_id,email" },
      );
      if (signupError) { errors.push(signupError.message); continue; }
      if (providerId) {
        const { data: existingPayment } = await supabase.from("payments").select("id").eq("provider", "dodo").eq("provider_id", providerId).maybeSingle();
        const mutation = existingPayment
          ? supabase.from("payments").update({ amount, status: "completed" }).eq("id", existingPayment.id)
          : supabase.from("payments").insert({ project_id: projectId, email, amount, status: "completed", provider: "dodo", provider_id: providerId });
        const { error: paymentError } = await mutation;
        if (paymentError) { errors.push(paymentError.message); continue; }
      }
      recorded++;
    }

    return json(200, { recorded, skipped, errors: errors.slice(0, 5) });
  } catch (error) {
    return json(500, { error: error instanceof Error ? error.message : "Backfill failed" });
  }
});
