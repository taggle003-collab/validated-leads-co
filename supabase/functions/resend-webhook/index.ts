// Resend webhook: records per-email delivery events for broadcast analytics.
// Configure in Resend dashboard to POST to this function URL.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, svix-id, svix-timestamp, svix-signature",
};

const TYPE_MAP: Record<string, string> = {
  "email.sent": "sent",
  "email.delivered": "delivered",
  "email.opened": "opened",
  "email.clicked": "clicked",
  "email.bounced": "bounced",
  "email.complained": "complained",
  "email.delivery_delayed": "delayed",
  "email.failed": "failed",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const db = createClient(SUPABASE_URL, SERVICE_KEY);

    const payload = await req.json();
    const eventType = TYPE_MAP[payload?.type] || payload?.type;
    const data = payload?.data || {};
    const resendId: string | undefined = data?.email_id || data?.id;
    const recipient: string | undefined = Array.isArray(data?.to) ? data.to[0] : data?.to;
    const tags: any[] = data?.tags || [];
    const broadcastTag = tags.find?.((t) => t?.name === "broadcast_id");
    const broadcastId = broadcastTag?.value || null;

    // If we have a previously recorded sent event with this resend_email_id we
    // can use it to correlate broadcasts when the webhook lacks the tag.
    let resolvedBroadcast = broadcastId;
    if (!resolvedBroadcast && resendId) {
      const { data: prior } = await db
        .from("broadcast_events")
        .select("broadcast_id")
        .eq("resend_email_id", resendId)
        .limit(1)
        .maybeSingle();
      resolvedBroadcast = prior?.broadcast_id || null;
    }

    if (recipient && eventType) {
      await db.from("broadcast_events").insert({
        broadcast_id: resolvedBroadcast,
        recipient_email: String(recipient).toLowerCase(),
        event_type: eventType,
        resend_email_id: resendId || null,
        metadata: { raw: payload?.type },
      });

      // Auto-suppress on bounce/complaint
      if (eventType === "bounced" || eventType === "complained") {
        await db
          .from("newsletter_subscribers")
          .upsert(
            { email: String(recipient).toLowerCase(), status: "unsubscribed", source: "bounce", unsubscribed_at: new Date().toISOString() },
            { onConflict: "email" },
          );
      }
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e: any) {
    console.error("resend-webhook error:", e);
    return new Response(JSON.stringify({ error: e?.message }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});