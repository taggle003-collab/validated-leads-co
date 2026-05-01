import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-dodo-signature, dodo-signature, webhook-signature",
};

/** Constant-time hex comparison. */
function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const secret = Deno.env.get("DODO_WEBHOOK_SECRET");
    const rawBody = await req.text();

    // Verify HMAC signature when a signing secret is configured.
    if (secret) {
      const provided =
        req.headers.get("x-dodo-signature") ||
        req.headers.get("dodo-signature") ||
        req.headers.get("webhook-signature") ||
        "";
      // Strip a possible "sha256=" prefix.
      const providedHex = provided.replace(/^sha256=/i, "").trim().toLowerCase();
      const expected = await hmacSha256Hex(secret, rawBody);
      if (!providedHex || !timingSafeEqualHex(providedHex, expected)) {
        console.warn("Dodo webhook: invalid signature");
        return new Response(JSON.stringify({ error: "Invalid signature" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    } else {
      console.warn("DODO_WEBHOOK_SECRET not set — webhook signature not verified");
    }

    const body = JSON.parse(rawBody);
    console.log("Dodo webhook received:", JSON.stringify(body));

    const event = body;
    if (event.type === "payment.completed" || event.status === "succeeded") {
      const metadata = event.metadata || {};
      const projectId = metadata.project_id;
      const email = metadata.email || event.customer?.email;
      if (projectId && email) {
        console.log(`Payment completed: project=${projectId}, email=${email}`);
      }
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
