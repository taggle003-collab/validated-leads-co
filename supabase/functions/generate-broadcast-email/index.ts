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
    const audience = (body?.audience || "all").toString();
    const preset = (body?.preset || "custom").toString(); // "early-launch" | "public-launch" | "custom"
    const tone = (body?.tone || "friendly and concise").toString().slice(0, 80);

    if (!prompt && preset === "custom") return json(400, { error: "Prompt is required" });
    if (prompt.length > 1000) return json(400, { error: "Prompt too long" });

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) return json(500, { error: "LOVABLE_API_KEY not configured" });

    const audienceLine =
      audience === "paid"
        ? "These are PAID early-access subscribers who paid $1 to get priority access. Treat them as VIPs — they get the product FIRST, before the public launch."
        : audience === "free"
        ? "These are FREE waitlist subscribers. They are getting access at the PUBLIC launch (after the paid early-access cohort)."
        : "These are mixed waitlist subscribers (paid early-access + free).";

    const presetLine =
      preset === "early-launch"
        ? "Purpose: announce EARLY LAUNCH to paid users. Make them feel exclusive, include the access link/instructions placeholder [ACCESS_LINK], thank them for their early support."
        : preset === "public-launch"
        ? "Purpose: announce PUBLIC LAUNCH to free waitlist users. Build excitement, include the launch link placeholder [LAUNCH_LINK], invite them to try it now."
        : `Purpose: custom broadcast. User instructions: ${prompt}`;

    const system = `You are an expert email copywriter for waitlist creators.
Write a single broadcast email for the project "${projectName}".
${audienceLine}
${presetLine}
Tone: ${tone}.

Hard rules:
- Output valid HTML for the email body only (no <html>/<head>/<body> wrapper).
- Use simple inline-friendly tags: <p>, <h2>, <ul>, <li>, <strong>, <a>.
- Keep it between 80 and 250 words.
- No placeholders like {{name}} unless the user asked. Use [ACCESS_LINK] / [LAUNCH_LINK] only where relevant.
- Do NOT include unsubscribe footer — the system adds one.
- End with a clear single call-to-action.`;

    const tool = {
      type: "function",
      function: {
        name: "compose_email",
        description: "Return the broadcast email.",
        parameters: {
          type: "object",
          properties: {
            subject: { type: "string", description: "Catchy subject line under 70 chars." },
            body_html: { type: "string", description: "Email body HTML, 80-250 words." },
          },
          required: ["subject", "body_html"],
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

    return json(200, {
      subject: String(parsed.subject || "").slice(0, 140),
      body_html: String(parsed.body_html || ""),
    });
  } catch (e) {
    console.error("generate-broadcast-email error", e);
    return json(500, { error: e instanceof Error ? e.message : "Unknown error" });
  }
});