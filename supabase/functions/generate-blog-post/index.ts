// AI blog draft generator. Verifies the caller is an admin (Firebase token),
// then asks Lovable AI to produce a unique 1000-1500 word post on the topic.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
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

async function verifyAdmin(token: string): Promise<{ uid: string; email?: string } | null> {
  try {
    const { payload } = await jwtVerify(token, JWKS, {
      issuer: `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`,
      audience: FIREBASE_PROJECT_ID,
    });
    const uid = typeof payload.sub === "string" ? payload.sub : null;
    if (!uid) return null;
    return { uid, email: typeof payload.email === "string" ? payload.email : undefined };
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
    const claims = await verifyAdmin(fbToken);
    if (!claims) return json(401, { error: "Invalid token" });

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const db = createClient(SUPABASE_URL, SERVICE_KEY);
    const { data: roleRow } = await db
      .from("user_roles").select("role").eq("user_id", claims.uid).maybeSingle();
    let role = roleRow?.role;
    if (!role && claims.email) {
      const { data: byEmail } = await db
        .from("user_roles").select("role").eq("email", claims.email.toLowerCase()).maybeSingle();
      role = byEmail?.role;
    }
    if (role !== "admin") return json(403, { error: "Admin only" });

    const body = await req.json().catch(() => ({}));
    const topic = (body?.topic || "").toString().trim();
    if (!topic) return json(400, { error: "Topic is required" });
    if (topic.length > 300) return json(400, { error: "Topic too long" });

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) return json(500, { error: "LOVABLE_API_KEY not configured" });

    // Random angle hints to ensure each generation is different even on the same topic.
    const angles = [
      "a fresh contrarian perspective",
      "a step-by-step tactical playbook",
      "a story-driven narrative with concrete examples",
      "a data-informed deep dive with original analogies",
      "a beginner-friendly walkthrough with real-world examples",
      "an expert-level analysis covering trade-offs and edge cases",
      "a case-study format with a hypothetical founder journey",
      "a myth-busting piece that challenges common assumptions",
    ];
    const angle = angles[Math.floor(Math.random() * angles.length)];
    const seed = crypto.randomUUID();

    const system = `You are a senior content writer for UserOath, a SaaS platform that helps founders and creators validate product ideas with paid waitlists.
Write blog posts that are friendly and enjoyable to read but maintain a professional tone. Audience: founders, indie hackers, marketers, creators.
Hard rules:
- Length: STRICTLY between 1000 and 1500 words in the body.
- 100% original writing — never copy from any source. No quoted passages.
- Use clear H2 (<h2>) and H3 (<h3>) headings, short paragraphs (<p>), and bullet lists (<ul><li>) where useful.
- Output VALID HTML only for the body (no <html>/<head>/<body> wrapper, no markdown).
- No filler like "in conclusion" — end with a punchy practical takeaway.
- Vary structure each time. Today use this angle: ${angle}.
- Diversity seed (do not mention this in the post): ${seed}.`;

    const tool = {
      type: "function",
      function: {
        name: "publish_blog_post",
        description: "Return the structured blog post.",
        parameters: {
          type: "object",
          properties: {
            title: { type: "string", description: "SEO-friendly title under 70 chars." },
            slug: { type: "string", description: "kebab-case slug, lowercase, max 60 chars." },
            excerpt: { type: "string", description: "1-2 sentence summary, 140-200 chars." },
            body_html: { type: "string", description: "Full article HTML, 1000-1500 words." },
          },
          required: ["title", "slug", "excerpt", "body_html"],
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
        model: "google/gemini-2.5-pro",
        messages: [
          { role: "system", content: system },
          { role: "user", content: `Write a blog post on this topic: "${topic}".` },
        ],
        tools: [tool],
        tool_choice: { type: "function", function: { name: "publish_blog_post" } },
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

    const slug = String(parsed.slug || "")
      .toLowerCase().trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-").replace(/-+/g, "-")
      .slice(0, 60);

    return json(200, {
      title: String(parsed.title || "").slice(0, 120),
      slug: slug || crypto.randomUUID().slice(0, 8),
      excerpt: String(parsed.excerpt || "").slice(0, 280),
      body_html: String(parsed.body_html || ""),
    });
  } catch (e) {
    console.error("generate-blog-post error", e);
    return json(500, { error: e instanceof Error ? e.message : "Unknown error" });
  }
});