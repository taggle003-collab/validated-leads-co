import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const TEST_BASE_URL = "https://test.dodopayments.com";
const LIVE_BASE_URL = "https://live.dodopayments.com";
const SHARED_EARLY_ACCESS_PRODUCT_ID = "pdt_0NeEWWJRHdWQLOS89wXDA";

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const resolvePreferredBaseUrl = () => {
  const rawEnvironment = (
    Deno.env.get("DODO_PAYMENTS_ENVIRONMENT") ||
    Deno.env.get("DODO_PAYMENTS_MODE") ||
    "test_mode"
  ).toLowerCase();

  return rawEnvironment === "live" || rawEnvironment === "live_mode"
    ? LIVE_BASE_URL
    : TEST_BASE_URL;
};

const resolveCheckoutProductId = () => {
  const configuredProductId = Deno.env.get("DODO_PAYMENTS_PRODUCT_ID")?.trim();
  return configuredProductId || SHARED_EARLY_ACCESS_PRODUCT_ID;
};

const callDodoApi = async (apiKey: string, path: string) => {
  const preferredBaseUrl = resolvePreferredBaseUrl();
  const fallbackBaseUrl = preferredBaseUrl === LIVE_BASE_URL ? TEST_BASE_URL : LIVE_BASE_URL;

  const send = async (baseUrl: string) => {
    const response = await fetch(`${baseUrl}${path}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
    });
    return { baseUrl, response, responseText: await response.text() };
  };

  let attempt = await send(preferredBaseUrl);
  if (attempt.response.status === 401) {
    console.warn(`Dodo returned 401 on ${preferredBaseUrl}; retrying ${fallbackBaseUrl}`);
    attempt = await send(fallbackBaseUrl);
  }

  if (!attempt.response.ok) {
    console.error("Dodo sync API error:", attempt.response.status, attempt.responseText);
    throw new Error(`Dodo Payments API error [${attempt.response.status}]`);
  }

  return JSON.parse(attempt.responseText);
};

const normalizeEmail = (value: unknown) =>
  typeof value === "string" ? value.trim().toLowerCase() : "";

const paymentMatches = (payment: any, projectIdentifiers: string[], email: string, productId: string) => {
  const metadata = payment?.metadata || {};
  const productCart = Array.isArray(payment?.product_cart) ? payment.product_cart : [];
  const hasProduct = productCart.length === 0 || productCart.some((item: any) => item?.product_id === productId);
  return (
    payment?.status === "succeeded" &&
    metadata?.type === "early_access" &&
    projectIdentifiers.includes(String(metadata?.project_id || "")) &&
    normalizeEmail(metadata?.email || payment?.customer?.email) === email &&
    hasProduct
  );
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const apiKey = Deno.env.get("DODO_PAYMENTS_API_KEY");
    if (!apiKey) throw new Error("DODO_PAYMENTS_API_KEY is not configured");

    const { projectId, email } = await req.json();
    const normalizedEmail = normalizeEmail(email);
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!projectId || !uuidRegex.test(projectId) || normalizedEmail.length > 254 || !emailRe.test(normalizedEmail)) {
      return json(400, { error: "Invalid input" });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: project, error: projectError } = await supabase
      .from("projects")
      .select("id, slug")
      .eq("id", projectId)
      .maybeSingle();
    if (projectError) throw projectError;
    if (!project) return json(404, { error: "Project not found" });

    const productId = resolveCheckoutProductId();
    const createdAfter = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
    const params = new URLSearchParams({
      status: "succeeded",
      product_id: productId,
      page_size: "100",
      created_at_gte: createdAfter,
    });

    const dodoData = await callDodoApi(apiKey, `/payments?${params.toString()}`);
    const payments = Array.isArray(dodoData?.items) ? dodoData.items : [];
    const projectIdentifiers = [project.id, project.slug].filter(Boolean);
    const matchedPayment = payments.find((payment: any) => paymentMatches(payment, projectIdentifiers, normalizedEmail, productId));

    if (!matchedPayment) {
      return json(200, { success: false, pending: true, error: "Payment is still being confirmed" });
    }

    const amount = 1;
    const providerId = matchedPayment.payment_id || matchedPayment.checkout_session_id || null;

    const { error: signupError } = await supabase
      .from("waitlist_signups")
      .upsert(
        { project_id: projectId, email: normalizedEmail, plan: "paid" },
        { onConflict: "project_id,email" },
      );
    if (signupError) throw signupError;

    if (providerId) {
      const { data: existingPayment } = await supabase
        .from("payments")
        .select("id")
        .eq("provider", "dodo")
        .eq("provider_id", providerId)
        .maybeSingle();

      const paymentMutation = existingPayment
        ? supabase.from("payments").update({ status: "completed", amount }).eq("id", existingPayment.id)
        : supabase.from("payments").insert({
            project_id: projectId,
            email: normalizedEmail,
            amount,
            status: "completed",
            provider: "dodo",
            provider_id: providerId,
          });
      const { error: paymentError } = await paymentMutation;
      if (paymentError) throw paymentError;
    }

    return json(200, {
      success: true,
      payment_id: providerId,
      amount,
      creator_earnings: amount * 0.9,
      platform_fee: amount * 0.1,
    });
  } catch (error: unknown) {
    console.error("sync-dodo-payment error:", error);
    const message = error instanceof Error ? error.message : "Payment sync failed";
    return json(500, { error: message });
  }
});
