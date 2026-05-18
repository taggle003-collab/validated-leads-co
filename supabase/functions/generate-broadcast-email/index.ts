// AI broadcast email writer. Verifies the caller via Firebase token, then asks
// Lovable AI to compose a subject + HTML body for a waitlist broadcast.
import { jwtVerify, createRemoteJWKSet } from "https://esm.sh/jose@5.9.6";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-firebase-token",
};

const FIREBASE_PROJECT_ID = "validator-757ba";
const JWKS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"),
);

async function verifyUser(token: string): Promise<{ uid: string } | null> {
  try {
    const { payload } = await jwtVerify(token, JWKS, {
      issuer: `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`,
      audience: FIREBASE_PROJECT_ID,
    });
    const uid = typeof payload.sub === "string" ? payload.sub : null;
    return uid ? { uid } : null;
  } catch {
    return null;
  }
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const fbToken = req.headers.get("x-firebase-token");
    if (!fbToken) return json(401, { error: "Unauthorized" });
    const claims = await verifyUser(fbToken);
    if (!claims) return json(401, { error: "Invalid token" });

    const body = await req.json().catch(() => ({}));
    const prompt = (body?.prompt || "").toString().trim();
    const projectName = (body?.projectName || "your project").toString().slice(0, 120);
    const projectUrl = (body?.projectUrl || "").toString().slice(0, 500);
    const audience = (body?.audience || "all").toString();
    const preset = (body?.preset || "custom").toString(); // "early-launch" | "public-launch" | "custom"
    const tone = (body?.tone || "friendly and concise").toString().slice(0, 80);

    if (!prompt && preset === "custom") return json(400, { error: "Prompt is required" });
    if (prompt.length > 1000) return json(400, { error: "Prompt too long" });

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) return json(500, { error: "LOVABLE_API_KEY not configured" });

    const ctaUrl = projectUrl || "https://www.useroath.com";
    const ctaLabel =
      preset === "early-launch" ? "Access your early invite" :
      preset === "public-launch" ? "Try it now" :
      "Open the project";

    const audienceLine =
      audience === "paid"
        ? "These are PAID early-access subscribers who paid $1 to get priority access. Treat them as VIPs — they get the product FIRST, before the public launch."
        : audience === "free"
        ? "These are FREE waitlist subscribers. They are getting access at the PUBLIC launch (after the paid early-access cohort)."
        : "These are mixed waitlist subscribers (paid early-access + free).";

    const presetLine =
      preset === "early-launch"
        ? "Purpose: announce EARLY LAUNCH to paid users. Make them feel exclusive, thank them for backing the project with $1, and drive them to the access link."
        : preset === "public-launch"
        ? "Purpose: announce PUBLIC LAUNCH to free waitlist users. Build excitement and drive them to try the product."
        : `Purpose: custom broadcast. User instructions: ${prompt}`;

    // Pre-built premium HTML shell. The AI only writes the COPY (heading,
    // intro paragraph, body paragraphs, CTA label). We assemble the final
    // HTML server-side so links, branding and styling are always correct.
    const system = `You are an expert email copywriter for waitlist creators.
Project name: "${projectName}".
${audienceLine}
${presetLine}
Tone: ${tone}.

You MUST return ONLY structured JSON via the compose_email tool with these fields:
- subject: a short, catchy subject line (under 70 chars). No emoji spam, max 1 emoji.
- preheader: a single-line preview snippet (80–110 chars) that previews the email in the inbox.
- heading: a punchy headline shown at the top of the email (under 60 chars).
- intro: a 1–2 sentence opener that hooks the reader (plain text, no HTML).
- paragraphs: an array of 2–3 short body paragraphs (plain text, no HTML). No greetings like "Hey there" in these — the heading + intro already greets.
- cta_label: 2–4 words for the call-to-action button (e.g. "Get early access", "Try it now").
- signoff: a short warm signoff like "— The {ProjectName} team".

Hard rules:
- NEVER include URLs, links, [ACCESS_LINK], [LAUNCH_LINK], or any href in any field. The system adds the real link to the CTA button.
- NEVER include HTML tags in any field. Plain text only.
- NEVER include unsubscribe text. The system adds it.
- Keep total body under 180 words.`;

    const tool = {
      type: "function",
      function: {
        name: "compose_email",
        description: "Return the structured copy for the broadcast email.",
        parameters: {
          type: "object",
          properties: {
            subject:    { type: "string" },
            preheader:  { type: "string" },
            heading:    { type: "string" },
            intro:      { type: "string" },
            paragraphs: { type: "array", items: { type: "string" } },
            cta_label:  { type: "string" },
            signoff:    { type: "string" },
          },
          required: ["subject", "preheader", "heading", "intro", "paragraphs", "cta_label", "signoff"],
          additionalProperties: false,
        },
      },
    };

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: system },
          { role: "user", content: prompt || presetLine },
        ],
        tools: [tool],
        tool_choice: { type: "function", function: { name: "compose_email" } },
      }),
    });

    if (!aiRes.ok) {
      if (aiRes.status === 429) return json(429, { error: "AI is rate-limited. Try again in a minute." });
      if (aiRes.status === 402) return json(402, { error: "AI credits exhausted. Add credits in Settings → Workspace → Usage." });
      const t = await aiRes.text();
      console.error("AI gateway error", aiRes.status, t);
      return json(500, { error: "AI generation failed" });
    }

    const data = await aiRes.json();
    const call = data?.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
    if (!call) return json(500, { error: "AI returned no structured output" });

    let parsed: any;
    try { parsed = JSON.parse(call); } catch {
      return json(500, { error: "AI returned invalid JSON" });
    }

    // Sanitize: strip any stray HTML / link placeholders the model might have leaked.
    const clean = (s: unknown) =>
      String(s ?? "")
        .replace(/<[^>]+>/g, "")
        .replace(/\[(ACCESS|LAUNCH)_LINK\]/gi, "")
        .trim();
    const esc = (s: string) =>
      s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

    const subject   = clean(parsed.subject).slice(0, 140) || `News from ${projectName}`;
    const preheader = clean(parsed.preheader).slice(0, 140);
    const heading   = clean(parsed.heading).slice(0, 120) || `Big news from ${projectName}`;
    const intro     = clean(parsed.intro).slice(0, 400);
    const paragraphs: string[] = Array.isArray(parsed.paragraphs)
      ? parsed.paragraphs.map((p: unknown) => clean(p)).filter(Boolean).slice(0, 4)
      : [];
    const ctaLabelOut = clean(parsed.cta_label).slice(0, 40) || ctaLabel;
    const signoff   = clean(parsed.signoff).slice(0, 120) || `— The ${projectName} team`;

    // Premium, dark-emerald branded HTML email (matches UserOath brand).
    const bodyHtml = `
<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#0a0a0a;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">
  <tr><td align="center">
    <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;background:#111111;border:1px solid #1f1f1f;border-radius:16px;overflow:hidden;">
      <tr><td style="padding:28px 32px 8px;border-bottom:1px solid #1f1f1f;">
        <div style="font-size:13px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:#10b981;">${esc(projectName)}</div>
      </td></tr>
      <tr><td style="padding:32px;">
        <h1 style="margin:0 0 16px;font-size:26px;line-height:1.25;color:#ffffff;font-weight:700;letter-spacing:-0.01em;">${esc(heading)}</h1>
        <p style="margin:0 0 20px;font-size:16px;line-height:1.6;color:#d4d4d4;">${esc(intro)}</p>
        ${paragraphs.map(p => `<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#a3a3a3;">${esc(p)}</p>`).join("")}
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0 8px;"><tr><td style="border-radius:10px;background:#10b981;">
          <a href="${esc(ctaUrl)}" style="display:inline-block;padding:14px 28px;font-size:15px;font-weight:600;color:#0a0a0a;text-decoration:none;border-radius:10px;">${esc(ctaLabelOut)} →</a>
        </td></tr></table>
        <p style="margin:20px 0 0;font-size:13px;line-height:1.5;color:#737373;">Or open this link directly:<br><a href="${esc(ctaUrl)}" style="color:#10b981;text-decoration:none;word-break:break-all;">${esc(ctaUrl)}</a></p>
        <p style="margin:28px 0 0;font-size:14px;color:#a3a3a3;">${esc(signoff)}</p>
      </td></tr>
    </table>
  </td></tr>
</table>`.trim();

    return json(200, {
      subject,
      body_html: bodyHtml,
      fields: {
        preheader,
        projectName,
        heading,
        intro,
        paragraphs,
        cta_label: ctaLabelOut,
        cta_url: ctaUrl,
        signoff,
      },
    });
  } catch (e) {
    console.error("generate-broadcast-email error", e);
    return json(500, { error: e instanceof Error ? e.message : "Unknown error" });
  }
});