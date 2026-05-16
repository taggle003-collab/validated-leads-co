import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-dodo-signature, dodo-signature, webhook-signature",
};

const SHARED_EARLY_ACCESS_PRODUCT_ID = "pdt_0NeEWWJRHdWQLOS89wXDA";

const ADMIN_NOTIFY_EMAIL = "ayayumi986@gmail.com";

const sendAdminPlanNotification = async (params: {
  plan: string;
  buyerEmail: string;
  amount: string;
  projectName?: string | null;
  providerId?: string | null;
}) => {
  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const key = `plan-notif-${params.providerId || `${params.plan}-${params.buyerEmail}-${Date.now()}`}`;
    // 1) Log to admin_notifications so it shows up in the admin panel.
    await supabase.from("admin_notifications").insert({
      type: "plan_purchase",
      title: `New ${params.plan} purchase`,
      body: `${params.buyerEmail} paid ${params.amount} for ${params.plan}${params.projectName ? ` (${params.projectName})` : ""}.`,
      metadata: params,
    });
    // 2) Send email to the admin.
    await supabase.functions.invoke("send-transactional-email", {
      body: {
        templateName: "plan-purchased-admin",
        recipientEmail: ADMIN_NOTIFY_EMAIL,
        idempotencyKey: key,
        from: `UserOath <notifications@useroath.com>`,
        replyTo: "abhay@useroath.com",
        templateData: {
          plan: params.plan,
          buyerEmail: params.buyerEmail,
          amount: params.amount,
          projectName: params.projectName || undefined,
          providerId: params.providerId || undefined,
          dashboardUrl: "https://useroath.com/dashboard/admin",
        },
      },
    });
  } catch (e) {
    console.error("sendAdminPlanNotification failed:", e);
  }
};

const isTestMode = () => {
  const env = (Deno.env.get("DODO_PAYMENTS_ENVIRONMENT") || Deno.env.get("DODO_PAYMENTS_MODE") || "test_mode").toLowerCase();
  return env !== "live" && env !== "live_mode";
};

const resolveCheckoutProductId = () => {
  const configuredProductId = Deno.env.get("DODO_PAYMENTS_PRODUCT_ID")?.trim();
  return configuredProductId || SHARED_EARLY_ACCESS_PRODUCT_ID;
};

const normalizeEmail = (value: unknown) =>
  typeof value === "string" ? value.trim().toLowerCase() : "";

const extractPayment = (event: any) => event?.data || event?.payload || event;

const isSuccessfulEarlyAccessPayment = (event: any, payment: any) => {
  const productId = resolveCheckoutProductId();
  const productCart = Array.isArray(payment?.product_cart) ? payment.product_cart : [];
  const hasProduct = productCart.length === 0 || productCart.some((item: any) => item?.product_id === productId);
  return (
    (event?.type === "payment.succeeded" || event?.type === "payment.completed" || payment?.status === "succeeded") &&
    payment?.metadata?.type === "early_access" &&
    payment?.metadata?.project_id &&
    hasProduct
  );
};

const isSuccessfulCreatorPlanPayment = (event: any, payment: any) => {
  const succeeded =
    event?.type === "payment.succeeded" ||
    event?.type === "payment.completed" ||
    payment?.status === "succeeded" ||
    (isTestMode() && (event?.type === "payment.processing" || payment?.status === "processing"));
  return (
    succeeded &&
    payment?.metadata?.type === "creator_plan" &&
    payment?.metadata?.user_id &&
    (payment?.metadata?.plan === "pro" || payment?.metadata?.plan === "lifetime")
  );
};

const recordCreatorPlanPayment = async (payment: any) => {
  const userId = String(payment.metadata.user_id || "");
  const plan = String(payment.metadata.plan || "") as "pro" | "lifetime";
  if (!userId || (plan !== "pro" && plan !== "lifetime")) return;

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const waitlistLimit = plan === "pro" ? 100 : 1_000_000;
  const providerId = payment.payment_id || payment.checkout_session_id || null;

  const { error } = await supabase
    .from("creator_subscriptions")
    .upsert(
      {
        user_id: userId,
        plan,
        waitlist_limit: waitlistLimit,
        status: "active",
        dodo_payment_id: providerId,
      },
      { onConflict: "user_id" },
    );
  if (error) throw error;
  console.log(`Creator plan upgraded: user=${userId}, plan=${plan}`);

  const buyerEmail = normalizeEmail(payment.customer?.email || payment.metadata?.email) || "(unknown)";
  const amountValue = plan === "lifetime" ? "$99" : "$15";
  await sendAdminPlanNotification({
    plan,
    buyerEmail,
    amount: amountValue,
    providerId,
  });
};

const recordPayment = async (payment: any) => {
  const metadataProjectId = String(payment.metadata.project_id || "");
  const email = normalizeEmail(payment.metadata.email || payment.customer?.email);
  if (!email) throw new Error("Missing payment email");

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  let projectQuery = supabase.from("projects").select("id").limit(1);
  projectQuery = uuidRegex.test(metadataProjectId)
    ? projectQuery.eq("id", metadataProjectId)
    : projectQuery.eq("slug", metadataProjectId);
  const { data: projects, error: projectError } = await projectQuery;
  if (projectError) throw projectError;
  const projectId = projects?.[0]?.id;
  if (!projectId) throw new Error("Project not found for payment");

  const amount = 1;
  const providerId = payment.payment_id || payment.checkout_session_id || null;

  const { error: signupError } = await supabase
    .from("waitlist_signups")
    .upsert({ project_id: projectId, email, plan: "paid" }, { onConflict: "project_id,email" });
  if (signupError) throw signupError;

  if (!providerId) return;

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
        email,
        amount,
        status: "completed",
        provider: "dodo",
        provider_id: providerId,
      });

  const { error: paymentError } = await paymentMutation;
  if (paymentError) throw paymentError;

  // Notify admin of early-access purchase
  const { data: projectRow } = await supabase
    .from("projects").select("name").eq("id", projectId).maybeSingle();
  await sendAdminPlanNotification({
    plan: "early_access",
    buyerEmail: email,
    amount: `$${amount}`,
    projectName: projectRow?.name || null,
    providerId,
  });
};

/** Constant-time string comparison. */
function timingSafeEqualStr(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}

async function hmacSha256Base64(secretBytes: Uint8Array, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    secretBytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  let bin = "";
  const bytes = new Uint8Array(sig);
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function decodeWebhookSecret(secret: string): Uint8Array {
  // Standard Webhooks secrets are typically prefixed "whsec_" and base64-encoded.
  const raw = secret.startsWith("whsec_") ? secret.slice("whsec_".length) : secret;
  try {
    const bin = atob(raw);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  } catch {
    // Fall back to treating the secret as a raw UTF-8 string.
    return new TextEncoder().encode(secret);
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const secret = Deno.env.get("DODO_WEBHOOK_SECRET");
    if (!secret) {
      console.error("DODO_WEBHOOK_SECRET is not configured — refusing webhook");
      return new Response(JSON.stringify({ error: "Webhook secret not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const rawBody = await req.text();

    // Verify Standard Webhooks signature (Dodo Payments format).
    // Header format: "v1,<base64sig> v1,<base64sig2> ..."
    {
      const provided =
        req.headers.get("webhook-signature") ||
        req.headers.get("x-dodo-signature") ||
        req.headers.get("dodo-signature") ||
        "";
      const webhookId = req.headers.get("webhook-id") || "";
      const webhookTimestamp = req.headers.get("webhook-timestamp") || "";
      if (!provided || !webhookId || !webhookTimestamp) {
        console.warn("Dodo webhook: missing signature headers");
        return new Response(JSON.stringify({ error: "Missing signature headers" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const signedPayload = `${webhookId}.${webhookTimestamp}.${rawBody}`;
      const secretBytes = decodeWebhookSecret(secret);
      const expected = await hmacSha256Base64(secretBytes, signedPayload);
      const candidates = provided
        .split(" ")
        .map((part) => part.trim())
        .filter(Boolean)
        .map((part) => (part.includes(",") ? part.split(",")[1] : part));
      const ok = candidates.some((sig) => timingSafeEqualStr(sig, expected));
      if (!ok) {
        console.warn("Dodo webhook: invalid signature");
        return new Response(JSON.stringify({ error: "Invalid signature" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    const body = JSON.parse(rawBody);
    console.log("Dodo webhook received:", JSON.stringify(body));

    const event = body;
    const payment = extractPayment(event);
    if (isSuccessfulEarlyAccessPayment(event, payment)) {
      await recordPayment(payment);
      console.log(`Payment recorded: project=${payment.metadata.project_id}, email=${payment.metadata.email || payment.customer?.email}`);
    } else if (isSuccessfulCreatorPlanPayment(event, payment)) {
      await recordCreatorPlanPayment(payment);
    }

    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("Webhook error:", error);
    return new Response(JSON.stringify({ error: "Webhook processing failed" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
