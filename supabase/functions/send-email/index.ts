import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const RESEND_GATEWAY_URL = "https://connector-gateway.lovable.dev/resend";

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    if (!RESEND_API_KEY) throw new Error("RESEND_API_KEY is not configured");

    const { projectId, subject, body, target, to, html, fromName, fromEmail, replyTo } = await req.json();

    // Support both direct `to/html` and project-based broadcast
    let emails: string[] = [];
    let emailHtml = html || "";
    let emailSubject = subject || "";

    if (to) {
      emails = Array.isArray(to) ? to : [to];
      emailHtml = html || body || "";
    } else if (projectId) {
      // Fetch emails from the database
      const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
      const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
      const supabase = createClient(supabaseUrl, supabaseKey);

      let query = supabase.from("waitlist_signups").select("email").eq("project_id", projectId);
      if (target === "paid") query = query.eq("plan", "paid");
      else if (target === "free") query = query.eq("plan", "free");

      const { data, error } = await query;
      if (error) throw error;
      emails = (data || []).map((r: any) => r.email);
      emailHtml = body || "";
    }

    if (!emailSubject || !emailHtml) {
      return new Response(JSON.stringify({ error: "Missing subject or body" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (emails.length === 0) {
      return new Response(JSON.stringify({ error: "No recipients found", results: [] }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const results = [];
    // We can only physically send from our verified domain (abhay@useroath.com),
    // but we surface the CREATOR'S identity in the From display name so the
    // recipient sees who it's really from. Replies route back to the creator
    // via Reply-To.
    const cleanName = (fromName || "Waitlist").replace(/[<>"]/g, "").slice(0, 60);
    const cleanEmail = (fromEmail || "").replace(/[<>"\s]/g, "").slice(0, 120);
    // Show the waitlist name as the sender so recipients immediately know
    // which waitlist this is from. Owner identity is in Reply-To + body header.
    const fromAddress = `${cleanName} <abhay@useroath.com>`;
    const effectiveReplyTo = replyTo || cleanEmail || undefined;

    // If the caller passed a plain/unwrapped body, wrap it in a branded
    // dark-theme shell so every broadcast looks polished.
    const wrapIfNeeded = (rawHtml: string, subj: string, creatorLine: string) => {
      if (/<table|<!doctype|<html/i.test(rawHtml)) return rawHtml;
      const safe = String(rawHtml || "")
        .split(/\n{2,}/)
        .map((p) => `<p style="margin:0 0 18px;font-size:16px;line-height:1.7;color:#e0e0e0;">${p.replace(/\n/g, "<br>")}</p>`)
        .join("");
      return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark only"><title>${subj}</title></head>
<body style="margin:0;padding:0;background:#000;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#e0e0e0;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#000;padding:32px 16px;"><tr><td align="center">
    <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;background:#0a0a0a;border:1px solid #1a1a1a;border-radius:16px;overflow:hidden;">
      <tr><td style="padding:28px 36px 8px;font-family:Georgia,serif;font-size:13px;color:#10b981;letter-spacing:0.08em;text-transform:uppercase;">${creatorLine}</td></tr>
      <tr><td style="padding:8px 36px 24px;"><h1 style="margin:0 0 20px;font-family:Georgia,serif;font-size:26px;line-height:1.25;color:#f0f0f1;font-weight:600;">${subj}</h1>${safe}</td></tr>
      <tr><td style="padding:0 36px 28px;border-top:1px solid #222;padding-top:18px;font-size:12px;color:#777;">Sent via UserOath — verified waitlist updates.</td></tr>
    </table>
  </td></tr></table>
</body></html>`;
    };

    const creatorLine = cleanEmail ? `${cleanName} · ${cleanEmail}` : cleanName;
    emailHtml = wrapIfNeeded(emailHtml, emailSubject, creatorLine);
    for (const email of emails) {
      const response = await fetch(`${RESEND_GATEWAY_URL}/emails`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${LOVABLE_API_KEY}`,
          "X-Connection-Api-Key": RESEND_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [email],
          subject: emailSubject,
          html: emailHtml,
          ...(effectiveReplyTo ? { reply_to: effectiveReplyTo } : {}),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        console.error(`Failed to send to ${email}:`, data);
        results.push({ email, success: false, error: data });
      } else {
        results.push({ email, success: true, id: data.id });
      }
    }

    return new Response(JSON.stringify({ results, total: emails.length }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("Error sending email:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
