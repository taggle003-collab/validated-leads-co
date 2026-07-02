import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import { jwtVerify, createRemoteJWKSet } from "https://esm.sh/jose@5.9.6";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-firebase-token",
};

const RESEND_GATEWAY_URL = "https://connector-gateway.lovable.dev/resend";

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
    return { uid: payload.sub, email: typeof payload.email === "string" ? payload.email : undefined };
  } catch {
    return null;
  }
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

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    if (!RESEND_API_KEY) throw new Error("RESEND_API_KEY is not configured");

    // ---- AUTH: require a valid Firebase ID token ----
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

    const authDb = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const callerIsAdmin = await isAdmin(authDb, verified.uid, verified.email);

    const { projectId, subject, body, target, to, html, fromName, fromEmail, replyTo, projectName, ownerName, ownerEmail, senderUserId } = await req.json();

    // ---- AUTHORIZATION ----
    // Direct arbitrary-recipient sends ("to") are admin-only — they are a
    // spam/phishing vector otherwise. Project broadcasts require that the
    // caller OWNS the project (or is an admin).
    if (to && !projectId) {
      if (!callerIsAdmin) {
        return new Response(JSON.stringify({ error: "Forbidden" }), {
          status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    } else if (projectId) {
      const { data: ownerRow } = await authDb
        .from("projects").select("user_id").eq("id", projectId).maybeSingle();
      if (!ownerRow) {
        return new Response(JSON.stringify({ error: "Project not found" }), {
          status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (ownerRow.user_id !== verified.uid && !callerIsAdmin) {
        return new Response(JSON.stringify({ error: "Forbidden" }), {
          status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    } else {
      return new Response(JSON.stringify({ error: "projectId or to is required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const clean = (s: string, n = 80) => String(s || "").replace(/[<>\"]/g, "").slice(0, n);

    // Support both direct `to/html` and project-based broadcast
    let recipients: { email: string; plan: string }[] = [];
    let emailHtml = html || "";
    let emailSubject = subject || "";
    let resolvedProjectName = clean(projectName || fromName, 60);
    let resolvedOwnerName = clean(ownerName, 60);
    let resolvedOwnerEmail = clean(ownerEmail || fromEmail || replyTo, 120).replace(/\s/g, "");
    let projectOwnerUserId: string | null = null;

    if (to) {
      const arr = Array.isArray(to) ? to : [to];
      recipients = arr.map((e: string) => ({ email: e, plan: "free" }));
      emailHtml = html || body || "";
    } else if (projectId) {
      // Fetch emails from the database
      const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
      const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
      const supabase = createClient(supabaseUrl, supabaseKey);

      const { data: projectRow, error: projectError } = await supabase
        .from("projects")
        .select("name, user_id")
        .eq("id", projectId)
        .maybeSingle();
      if (projectError) throw projectError;
      if (projectRow?.name) resolvedProjectName = clean(projectRow.name, 60);
      if (projectRow?.user_id) projectOwnerUserId = projectRow.user_id;

      if (projectRow?.user_id) {
        const { data: ownerRow } = await supabase
          .from("user_roles")
          .select("email")
          .eq("user_id", projectRow.user_id)
          .maybeSingle();
        if (ownerRow?.email) resolvedOwnerEmail = clean(ownerRow.email, 120).replace(/\s/g, "");
      }

      let query = supabase.from("waitlist_signups").select("email, plan").eq("project_id", projectId);
      if (target === "paid") query = query.eq("plan", "paid");
      else if (target === "free") query = query.eq("plan", "free");

      const { data, error } = await query;
      if (error) throw error;
      recipients = (data || []).map((r: any) => ({ email: r.email, plan: r.plan === "paid" ? "paid" : "free" }));
      emailHtml = body || "";
    }

    if (!emailSubject || !emailHtml) {
      return new Response(JSON.stringify({ error: "Missing subject or body" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (recipients.length === 0) {
      return new Response(JSON.stringify({ error: "No recipients found", results: [] }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const results = [];
    // We can only physically send from our verified domain, but we surface
    // the WAITLIST NAME in the From display name so recipients immediately
    // know which waitlist this is. Owner is shown in the body header and
    // routed in Reply-To.
    const waitlistName = resolvedProjectName || "Waitlist";
    const ownerDisplay = resolvedOwnerName;
    const ownerMail = resolvedOwnerEmail;
    const fromMail = clean(fromEmail, 120).replace(/\s/g, "");
    const fromAddress = `${waitlistName} <abhay@useroath.com>`;
    const effectiveReplyTo = replyTo || ownerMail || fromMail || undefined;

    // If the caller passed a plain/unwrapped body, wrap it in a branded
    // dark-theme shell so every broadcast looks polished.
    const buildBranding = (headerLabel: string, ownerLine: string) => `
      <div style="font-family:Georgia,serif;font-size:12px;color:#10b981;letter-spacing:0.14em;text-transform:uppercase;font-weight:700;">${headerLabel}</div>
      ${ownerLine ? `<div style="margin-top:8px;font-size:13px;color:#a8a8a8;">from <span style="color:#e0e0e0;">${ownerLine}</span></div>` : ""}
      <div style="margin-top:14px;height:1px;background:#1f1f1f;"></div>
    `;

    const escapeHtml = (s: string) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const applyWaitlistReferences = (html: string, headerLabel: string) => {
      const label = escapeHtml(headerLabel);
      return String(html || "")
        .replace(/(>\s*)WAITLIST(\s*<)/g, `$1${label}$2`)
        .replace(/(>\s*)Waitlist(\s*<)/g, `$1${label}$2`)
        .replace(/(joined the\s*<strong[^>]*>)Waitlist(<\/strong>\s*waitlist)/gi, `$1${label}$2`);
    };

    const wrapIfNeeded = (rawHtml: string, subj: string, headerLabel: string, ownerLine: string, planBadge: string) => {
      if (/<table|<!doctype|<html/i.test(rawHtml)) {
        return injectBranding(rawHtml, headerLabel, ownerLine);
      }
      const safe = String(rawHtml || "")
        .split(/\n{2,}/)
        .map((p) => `<p style="margin:0 0 18px;font-size:16px;line-height:1.7;color:#e0e0e0;">${p.replace(/\n/g, "<br>")}</p>`)
        .join("");
      return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark only"><title>${subj}</title></head>
<body style="margin:0;padding:0;background:#000;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#e0e0e0;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#000;padding:32px 16px;"><tr><td align="center">
    <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;background:#0a0a0a;border:1px solid #1a1a1a;border-radius:16px;overflow:hidden;">
      <tr><td style="padding:28px 36px 18px;">${buildBranding(headerLabel, ownerLine)}</td></tr>
      <tr><td style="padding:18px 36px 24px;">
        <h1 style="margin:0 0 20px;font-family:Georgia,serif;font-size:26px;line-height:1.25;color:#f0f0f1;font-weight:600;">${subj}</h1>
        ${safe}
        ${planBadge ? `<div style="margin-top:28px;display:inline-block;padding:6px 12px;border-radius:999px;border:1px solid #1f3a2e;background:#0d2419;font-size:11px;color:#10b981;letter-spacing:0.06em;text-transform:uppercase;">${planBadge}</div>` : ""}
      </td></tr>
      <tr><td style="padding:18px 36px 28px;border-top:1px solid #222;font-size:12px;color:#777;line-height:1.6;">
        You're receiving this because you joined the <strong style="color:#bdbdbd;">${headerLabel}</strong> waitlist${ownerLine ? ` run by <strong style="color:#bdbdbd;">${ownerLine}</strong>` : ""}.<br>
        Sent via UserOath — verified waitlist updates.
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`;
    };

    const ownerLine = ownerDisplay && ownerMail
      ? `${ownerDisplay} &lt;${ownerMail}&gt;`
      : ownerDisplay || ownerMail || (fromMail || "");
    // If the caller sent a pre-wrapped HTML (from the rich generator),
    // inject the waitlist + owner branding banner right after <body> so
    // recipients always see which waitlist this is and who runs it.
    const injectBranding = (html: string, headerLabel: string, ownerLine: string) => {
      const banner = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#000;padding:20px 16px 0;"><tr><td align="center"><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;background:#0a0a0a;border:1px solid #1a1a1a;border-radius:16px;padding:22px 28px;">${buildBranding(headerLabel, ownerLine)}</table></td></tr></table>`;
      if (!/<body/i.test(html)) return `${banner}${html}`;
      return html.replace(/<body([^>]*)>/i, `<body$1>${banner}`);
    };
    const rawBody = applyWaitlistReferences(emailHtml, waitlistName);
    for (const { email, plan } of recipients) {
      const planBadge = plan === "paid" ? "Paid early-access member" : "Free waitlist member";
      const perRecipientHtml = wrapIfNeeded(rawBody, emailSubject, waitlistName, ownerLine, planBadge);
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
          html: perRecipientHtml,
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

    // Persist an admin-visible audit log of this broadcast so platform
    // admins can prove which owner sent what to which waitlist.
    try {
      const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
      const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
      const db = createClient(supabaseUrl, supabaseKey);
      const successCount = results.filter((r) => r.success).length;
      await db.from("waitlist_broadcasts").insert({
        project_id: projectId || null,
        project_name: resolvedProjectName || null,
        sender_user_id: verified.uid,
        sender_name: resolvedOwnerName || null,
        sender_email: resolvedOwnerEmail || null,
        reply_to_email: effectiveReplyTo || null,
        subject: emailSubject,
        body_html: emailHtml,
        target: target || (to ? "direct" : "all"),
        recipient_count: recipients.length,
        success_count: successCount,
      });
    } catch (logErr) {
      console.error("Failed to write waitlist_broadcasts audit log", logErr);
    }

    return new Response(JSON.stringify({ results, total: recipients.length }), {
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
