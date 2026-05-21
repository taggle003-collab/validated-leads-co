// Send a broadcast email to a defined audience via Resend.
// This is a one-off announcement endpoint, NOT a marketing automation tool.
// Each call sends one HTML email with the provided subject/body to every
// recipient in the chosen audience.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import { jwtVerify, createRemoteJWKSet } from "https://esm.sh/jose@5.9.6";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-firebase-token, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const GATEWAY_URL = "https://connector-gateway.lovable.dev/resend";

const FIREBASE_PROJECT_ID = "validator-757ba";
const FIREBASE_JWKS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"),
);
async function verifyFirebaseToken(token: string): Promise<{ uid: string; email?: string } | null> {
  try {
    const { payload } = await jwtVerify(token, FIREBASE_JWKS, {
      issuer: `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`,
      audience: FIREBASE_PROJECT_ID,
    });
    if (typeof payload.sub !== "string") return null;
    return {
      uid: payload.sub,
      email: typeof payload.email === "string" ? payload.email : undefined,
    };
  } catch { return null; }
}
async function isAdmin(db: any, uid: string, email?: string): Promise<boolean> {
  const { data: byUid } = await db
    .from("user_roles").select("role").eq("user_id", uid).eq("role", "admin").maybeSingle();
  if (byUid) return true;
  if (email) {
    const { data: byEmail } = await db
      .from("user_roles").select("id, role")
      .eq("email", email.toLowerCase())
      .eq("user_id", "pending")
      .maybeSingle();
    if (byEmail?.role === "admin") {
      await db.from("user_roles").update({ user_id: uid }).eq("id", byEmail.id);
      return true;
    }
  }
  return false;
}

type Audience = "all_users" | "waitlist_creators" | "all_subscribers" | "newsletter";

interface RequestBody {
  subject: string;
  bodyHtml: string;
  audience: Audience;
  senderId?: string | null;
  testRecipient?: string | null;
}

const FROM_ADDRESS = "UserOath <abhay@useroath.com>";
const SITE_URL = "https://useroath.com";

const wrapHtml = (subject: string, bodyHtml: string, unsubUrl: string) => `<!doctype html>
<html lang="en"><head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="color-scheme" content="dark only">
  <meta name="supported-color-schemes" content="dark only">
  <title>${subject}</title>
</head>
<body style="margin:0;padding:0;background:#000000;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#e0e0e0;-webkit-font-smoothing:antialiased;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${subject}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#000000;padding:32px 16px;">
    <tr><td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;background:#0a0a0a;border-radius:16px;overflow:hidden;border:1px solid #1a1a1a;box-shadow:0 1px 3px rgba(0,0,0,1);">
        <tr><td style="padding:32px 40px 8px 40px;">
          <a href="${SITE_URL}" style="text-decoration:none;color:#f0f0f1;font-family:Georgia,'Times New Roman',serif;font-size:18px;font-weight:600;letter-spacing:-0.01em;">UserOath</a>
        </td></tr>
        <tr><td style="padding:16px 40px 8px 40px;">
          <h1 style="font-family:Georgia,'Times New Roman',serif;font-weight:500;font-size:28px;line-height:1.25;margin:0 0 24px;color:#f0f0f1;letter-spacing:-0.015em;">${subject}</h1>
        </td></tr>
        <tr><td style="padding:0 40px 32px 40px;font-size:16px;line-height:1.7;color:#e0e0e0;">
          <div class="uo-content">${bodyHtml}</div>
        </td></tr>
        <tr><td style="padding:0 40px 32px 40px;">
          <div style="border-top:1px solid #333333;padding-top:24px;font-size:12px;color:#888888;line-height:1.7;">
            You're receiving this because you signed up at <a href="${SITE_URL}" style="color:#10b981;text-decoration:none;">useroath.com</a>.<br>
            <a href="${unsubUrl}" style="color:#888888;text-decoration:underline;">Unsubscribe</a> · <a href="${SITE_URL}" style="color:#888888;text-decoration:underline;">Visit site</a>
          </div>
        </td></tr>
      </table>
      <div style="max-width:600px;margin:16px auto 0;text-align:center;font-size:11px;color:#666666;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">
        © UserOath · Validated waitlists for indie builders
      </div>
    </td></tr>
  </table>
  <style>
    .uo-content a { color:#10b981; text-decoration:underline; }
    .uo-content h2 { font-family:Georgia,'Times New Roman',serif; font-size:22px; margin:32px 0 12px; color:#f0f0f1; line-height:1.3; }
    .uo-content h3 { font-family:Georgia,'Times New Roman',serif; font-size:18px; margin:24px 0 10px; color:#f0f0f1; }
    .uo-content p { margin:0 0 18px; }
    .uo-content img { max-width:100%; height:auto; border-radius:10px; margin:8px 0 20px; }
    .uo-content blockquote { margin:20px 0; padding:8px 20px; border-left:3px solid #10b981; background:#111111; color:#cccccc; font-style:italic; border-radius:0 8px 8px 0; }
    .uo-content ul, .uo-content ol { margin:0 0 18px; padding-left:22px; }
    .uo-content li { margin:0 0 8px; }
    .uo-content code { background:#1a1a1a; color:#10b981; padding:2px 6px; border-radius:4px; font-size:13px; }
    .uo-content hr { border:none; border-top:1px solid #333333; margin:28px 0; }
  </style>
</body></html>`;

const chunk = <T,>(arr: T[], size: number): T[][] => {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const fbToken = req.headers.get("x-firebase-token");
    if (!fbToken) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const verified = await verifyFirebaseToken(fbToken);
    if (!verified) {
      return new Response(JSON.stringify({ error: "Invalid token" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");
    if (!RESEND_API_KEY) throw new Error("RESEND_API_KEY is not configured (Resend connector)");
    if (!SUPABASE_URL || !SERVICE_KEY) throw new Error("Supabase env not configured");

    const supabaseAdminCheck = createClient(SUPABASE_URL, SERVICE_KEY);
    if (!(await isAdmin(supabaseAdminCheck, verified.uid, verified.email))) {
      return new Response(JSON.stringify({ error: "Admin only" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = (await req.json()) as RequestBody;
    if (!body?.subject?.trim()) throw new Error("subject is required");
    if (!body?.bodyHtml?.trim()) throw new Error("bodyHtml is required");
    const allowed: Audience[] = ["all_users", "waitlist_creators", "all_subscribers", "newsletter"];
    const isTest = !!body.testRecipient;
    if (!isTest && !allowed.includes(body.audience)) throw new Error("invalid audience");

    const subject = body.subject.trim().slice(0, 200);
    const html = wrapHtml(subject, body.bodyHtml);

    const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

    // Test send: bypass audience resolution and unsubscribe filters. Sends
    // a single email to the provided test recipient (admin self-check).
    let recipients: string[] = [];
    if (isTest) {
      const t = String(body.testRecipient).trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(t)) throw new Error("invalid test recipient");
      recipients = [t];
    } else {

    // Resolve recipients based on audience.
    const [paymentsRes, signupsRes, newsletterRes] = await Promise.all([
      supabase.from("payments").select("email").eq("status", "completed"),
      supabase.from("waitlist_signups").select("email"),
      supabase.from("newsletter_subscribers").select("email").eq("status", "active"),
    ]);
    if (paymentsRes.error) throw paymentsRes.error;
    if (signupsRes.error) throw signupsRes.error;
    if (newsletterRes.error) throw newsletterRes.error;

    const creatorEmails = new Set(
      (paymentsRes.data || []).map((p: any) => p.email?.toLowerCase()).filter(Boolean) as string[],
    );
    const subscriberEmails = new Set(
      (signupsRes.data || []).map((s: any) => s.email?.toLowerCase()).filter(Boolean) as string[],
    );
    const newsletterEmails = new Set(
      (newsletterRes.data || []).map((s: any) => s.email?.toLowerCase()).filter(Boolean) as string[],
    );

    if (body.audience === "waitlist_creators") recipients = [...creatorEmails];
    else if (body.audience === "all_subscribers") recipients = [...subscriberEmails];
    else if (body.audience === "newsletter") recipients = [...newsletterEmails];
    else recipients = [...new Set([...creatorEmails, ...subscriberEmails, ...newsletterEmails])];

    // Filter out unsubscribed newsletter addresses globally
    const { data: unsubRows } = await supabase
      .from("newsletter_subscribers")
      .select("email")
      .eq("status", "unsubscribed");
    const unsubSet = new Set((unsubRows || []).map((r: any) => r.email?.toLowerCase()).filter(Boolean));
    recipients = recipients.filter((e) => !unsubSet.has(e));
    } // end non-test branch

    // Log the broadcast as pending first so we always have a record.
    const { data: logRow, error: logErr } = await supabase
      .from("broadcast_emails")
      .insert({
        subject: isTest ? `[TEST] ${subject}` : subject,
        body_html: body.bodyHtml,
        audience: isTest ? "test" : body.audience,
        recipient_count: recipients.length,
        status: "pending",
        sender_id: body.senderId || null,
      })
      .select("id")
      .single();
    if (logErr) throw logErr;
    const broadcastId = logRow.id;

    if (recipients.length === 0) {
      await supabase.from("broadcast_emails")
        .update({ status: "sent", sent_at: new Date().toISOString() })
        .eq("id", broadcastId);
      return new Response(JSON.stringify({ ok: true, recipientCount: 0, broadcastId }), {
        status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Per-recipient unsubscribe tokens (lookup or create).
    async function unsubTokenFor(email: string): Promise<string> {
      const { data: existing } = await supabase
        .from("newsletter_subscribers")
        .select("unsubscribe_token")
        .eq("email", email)
        .maybeSingle();
      if (existing?.unsubscribe_token) return existing.unsubscribe_token as string;
      const { data: ins } = await supabase
        .from("newsletter_subscribers")
        .insert({ email, source: "broadcast" })
        .select("unsubscribe_token")
        .single();
      return (ins?.unsubscribe_token as string) || "";
    }

    // Resend's /emails endpoint allows up to 50 recipients per `to` field,
    // but BCC is not supported on /emails. To preserve privacy + throughput
    // we send each email individually, in parallel batches of 10.
    let sent = 0;
    let firstError: string | null = null;
    for (const batch of chunk(recipients, 10)) {
      const results = await Promise.allSettled(
        batch.map(async (to) => {
          const token = await unsubTokenFor(to);
          const unsubUrl = `${SITE_URL}/unsubscribe?token=${encodeURIComponent(token)}`;
          const html = wrapHtml(subject, body.bodyHtml, unsubUrl);
          const res = await fetch(`${GATEWAY_URL}/emails`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${LOVABLE_API_KEY}`,
              "X-Connection-Api-Key": RESEND_API_KEY,
            },
            body: JSON.stringify({
              from: FROM_ADDRESS,
              to: [to],
              subject,
              html,
              headers: {
                "List-Unsubscribe": `<${unsubUrl}>`,
                "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
              },
              tags: [{ name: "broadcast_id", value: broadcastId }],
            }),
          });
          if (!res.ok) {
            const text = await res.text();
            await supabase.from("broadcast_events").insert({
              broadcast_id: broadcastId, recipient_email: to,
              audience_segment: body.audience, event_type: "failed",
              metadata: { status: res.status, error: text.slice(0, 500) },
            });
            throw new Error(`[${res.status}] ${text}`);
          }
          const data = await res.json();
          await supabase.from("broadcast_events").insert({
            broadcast_id: broadcastId, recipient_email: to,
            audience_segment: body.audience, event_type: "sent",
            resend_email_id: data?.id || null,
          });
          return data;
        }),
      );
      for (const r of results) {
        if (r.status === "fulfilled") sent++;
        else if (!firstError) firstError = (r.reason as Error)?.message || "unknown error";
      }
    }

    const status = sent === recipients.length ? "sent" : sent > 0 ? "sent" : "failed";
    await supabase.from("broadcast_emails")
      .update({
        status,
        sent_at: new Date().toISOString(),
        error_message: firstError,
        recipient_count: sent,
      })
      .eq("id", broadcastId);

    return new Response(JSON.stringify({
      ok: true,
      broadcastId,
      recipientCount: sent,
      totalAttempted: recipients.length,
      firstError,
    }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: any) {
    console.error("send-broadcast error", err);
    return new Response(JSON.stringify({ error: err?.message || "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
