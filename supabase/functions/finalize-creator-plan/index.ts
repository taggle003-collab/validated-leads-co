import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { jwtVerify, createRemoteJWKSet } from "https://esm.sh/jose@5.9.6";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-firebase-token",
};

const FIREBASE_PROJECT_ID = "validator-757ba";
const FIREBASE_JWKS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"),
);

const TEST_BASE_URL = "https://test.dodopayments.com";
const LIVE_BASE_URL = "https://live.dodopayments.com";

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const resolvePreferredBaseUrl = () => {
  const env = (Deno.env.get("DODO_PAYMENTS_ENVIRONMENT") || Deno.env.get("DODO_PAYMENTS_MODE") || "test_mode").toLowerCase();
  return env === "live" || env === "live_mode" ? LIVE_BASE_URL : TEST_BASE_URL;
};

async function verifyFirebaseToken(token: string): Promise<{ uid: string } | null> {
  try {
    const { payload } = await jwtVerify(token, FIREBASE_JWKS, {
      issuer: `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`,
      audience: FIREBASE_PROJECT_ID,
    });
    return typeof payload.sub === "string" ? { uid: payload.sub } : null;
  } catch (error) {
    console.error("Firebase token verification failed:", error instanceof Error ? error.message : error);
    return null;
  }
}

const callDodoApi = async (apiKey: string, path: string) => {
  const preferredBaseUrl = resolvePreferredBaseUrl();
  const fallbackBaseUrl = preferredBaseUrl === LIVE_BASE_URL ? TEST_BASE_URL : LIVE_BASE_URL;
  const send = async (baseUrl: string) => {
    const response = await fetch(`${baseUrl}${path}`, {
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    });
    return { baseUrl, response, responseText: await response.text() };
  };

  let attempt = await send(preferredBaseUrl);
  if (attempt.response.status === 401) attempt = await send(fallbackBaseUrl);
  if (!attempt.response.ok) throw new Error(`Dodo Payments API error [${attempt.response.status}]: ${attempt.responseText}`);
  return { baseUrl: attempt.baseUrl, data: JSON.parse(attempt.responseText) };
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const apiKey = Deno.env.get("DODO_PAYMENTS_API_KEY");
    if (!apiKey) throw new Error("DODO_PAYMENTS_API_KEY is not configured");

    const idToken = req.headers.get("x-firebase-token") || "";
    const claims = idToken ? await verifyFirebaseToken(idToken) : null;
    if (!claims) return json(401, { error: "Unauthorized" });

    const { plan } = await req.json();
    if (plan !== "pro" && plan !== "lifetime") return json(400, { error: "Invalid plan" });

    const productId = plan === "pro" ? Deno.env.get("DODO_PRO_PRODUCT_ID")?.trim() : Deno.env.get("DODO_LIFETIME_PRODUCT_ID")?.trim();
    if (!productId) return json(500, { error: `Plan product not configured (${plan})` });

    const createdAfter = new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString();
    const params = new URLSearchParams({ product_id: productId, page_size: "100", created_at_gte: createdAfter });
    const { baseUrl, data } = await callDodoApi(apiKey, `/payments?${params.toString()}`);
    const payments = Array.isArray(data?.items) ? data.items : [];
    const matchedPayment = payments.find((payment: any) => {
      const metadata = payment?.metadata || {};
      return metadata.type === "creator_plan" && metadata.user_id === claims.uid && metadata.plan === plan;
    });

    if (!matchedPayment) return json(200, { success: false, pending: true, reason: "not_found" });

    const isTestMode = baseUrl === TEST_BASE_URL;
    const status = String(matchedPayment.status || "");
    if (status !== "succeeded" && !(isTestMode && status === "processing")) {
      return json(200, { success: false, pending: true, status });
    }

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const providerId = matchedPayment.payment_id || matchedPayment.checkout_session_id || null;
    const waitlistLimit = plan === "pro" ? 100 : 1_000_000;
    const { error } = await supabase.from("creator_subscriptions").upsert(
      { user_id: claims.uid, plan, waitlist_limit: waitlistLimit, status: "active", dodo_payment_id: providerId },
      { onConflict: "user_id" },
    );
    if (error) throw error;

    return json(200, { success: true, plan, payment_id: providerId, test_processing_override: isTestMode && status === "processing" });
  } catch (error: unknown) {
    console.error("finalize-creator-plan error:", error);
    return json(500, { error: error instanceof Error ? error.message : "Plan activation failed" });
  }
});