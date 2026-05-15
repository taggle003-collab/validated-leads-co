// Creates a Dodo Payments checkout for a creator subscription plan (Pro or Lifetime).
// Verifies the caller's Firebase ID token so we know which user to upgrade after the webhook fires.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { jwtVerify, createRemoteJWKSet } from "https://esm.sh/jose@5.9.6";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-firebase-token",
};

const FIREBASE_PROJECT_ID = "validator-757ba";
const FIREBASE_JWKS = createRemoteJWKSet(
  new URL(
    "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com",
  ),
);

const TEST_BASE_URL = "https://test.dodopayments.com";
const LIVE_BASE_URL = "https://live.dodopayments.com";
const PAYMENT_METHODS = ["apple_pay", "google_pay", "upi_collect", "upi_intent", "credit", "debit"];

const resolveBaseUrl = () => {
  const env = (Deno.env.get("DODO_PAYMENTS_ENVIRONMENT") || Deno.env.get("DODO_PAYMENTS_MODE") || "test_mode").toLowerCase();
  return env === "live" || env === "live_mode" ? LIVE_BASE_URL : TEST_BASE_URL;
};

async function verifyFirebaseToken(token: string): Promise<{ uid: string; email?: string } | null> {
  try {
    const { payload } = await jwtVerify(token, FIREBASE_JWKS, {
      issuer: `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`,
      audience: FIREBASE_PROJECT_ID,
    });
    if (typeof payload.sub !== "string") return null;
    return { uid: payload.sub, email: typeof payload.email === "string" ? payload.email : undefined };
  } catch (e) {
    console.error("Firebase token verification failed:", e instanceof Error ? e.message : e);
    return null;
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const apiKey = Deno.env.get("DODO_PAYMENTS_API_KEY");
    if (!apiKey) throw new Error("DODO_PAYMENTS_API_KEY is not configured");

    const idToken = req.headers.get("x-firebase-token") || "";
    const claims = idToken ? await verifyFirebaseToken(idToken) : null;
    if (!claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { plan } = await req.json();
    if (plan !== "pro" && plan !== "lifetime") {
      return new Response(JSON.stringify({ error: "Invalid plan" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const productId =
      plan === "pro"
        ? Deno.env.get("DODO_PRO_PRODUCT_ID")?.trim()
        : Deno.env.get("DODO_LIFETIME_PRODUCT_ID")?.trim();

    if (!productId) {
      return new Response(
        JSON.stringify({ error: `Plan product not configured (${plan}). Set DODO_${plan.toUpperCase()}_PRODUCT_ID.` }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const origin = req.headers.get("origin") || "https://validated-leads-co.lovable.app";
    const returnUrl = new URL(`/dashboard`, origin);
    returnUrl.searchParams.set("upgrade", "success");
    returnUrl.searchParams.set("plan", plan);

    const email = claims.email || `user-${claims.uid}@noreply.useroath.com`;

    const checkoutPayload = JSON.stringify({
      customer: { email, name: email.split("@")[0] },
      product_cart: [{ product_id: productId, quantity: 1 }],
      allowed_payment_method_types: PAYMENT_METHODS,
      return_url: returnUrl.toString(),
      metadata: {
        type: "creator_plan",
        plan,
        user_id: claims.uid,
        email,
      },
    });

    const baseUrl = resolveBaseUrl();
    const response = await fetch(`${baseUrl}/checkouts`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: checkoutPayload,
    });
    const responseText = await response.text();
    if (!response.ok) {
      console.error("Dodo API error:", response.status, responseText);
      return new Response(JSON.stringify({ error: `Dodo error [${response.status}]: ${responseText}` }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const data = JSON.parse(responseText);

    return new Response(
      JSON.stringify({ payment_link: data.checkout_url, payment_id: data.checkout_id }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error: unknown) {
    console.error("create-plan-checkout error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});