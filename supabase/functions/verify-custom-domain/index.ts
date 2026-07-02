// Verify a creator-supplied custom domain by polling DNS for the expected
// TXT record. Updates the custom_domains row with the result.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { jwtVerify, createRemoteJWKSet } from "https://esm.sh/jose@5.9.6";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-firebase-token, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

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

interface DohAnswer {
  name: string;
  type: number;
  TTL: number;
  data: string;
}

const lookupTxt = async (host: string): Promise<string[]> => {
  const url = `https://dns.google/resolve?name=${encodeURIComponent(host)}&type=TXT`;
  const res = await fetch(url, { headers: { Accept: "application/dns-json" } });
  if (!res.ok) throw new Error(`DNS lookup failed (${res.status})`);
  const json = (await res.json()) as { Answer?: DohAnswer[] };
  return (json.Answer || []).map((a) => a.data.replace(/^"|"$/g, ""));
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { domainId } = await req.json();
    if (!domainId || typeof domainId !== "string") {
      return new Response(JSON.stringify({ error: "domainId required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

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

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: row, error: fetchError } = await supabase
      .from("custom_domains")
      .select("*")
      .eq("id", domainId)
      .maybeSingle();
    if (fetchError) throw fetchError;
    if (!row) {
      return new Response(JSON.stringify({ error: "Domain not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ---- AUTHORIZATION: caller must own the domain's project (or be admin) ----
    const { data: proj } = await supabase
      .from("projects").select("user_id").eq("id", row.project_id).maybeSingle();
    const callerIsAdmin = await isAdmin(supabase, verified.uid, verified.email);
    if (!proj || (proj.user_id !== verified.uid && !callerIsAdmin)) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const expected = `validated-verify=${row.verification_token}`;
    const checkHost = `_validated.${row.domain}`;

    let verified = false;
    let lastError: string | null = null;
    try {
      const records = await lookupTxt(checkHost);
      verified = records.includes(expected);
      if (!verified) {
        lastError = records.length === 0
          ? `No TXT record found at ${checkHost}. DNS changes can take up to a few hours to propagate.`
          : `Found TXT record(s) but none match. Add: ${expected}`;
      }
    } catch (e) {
      lastError = (e as Error).message;
    }

    const update: Record<string, unknown> = {
      verified,
      last_checked_at: new Date().toISOString(),
      last_error: verified ? null : lastError,
    };
    if (verified) update.verified_at = new Date().toISOString();

    const { error: updateError } = await supabase
      .from("custom_domains")
      .update(update)
      .eq("id", domainId);
    if (updateError) throw updateError;

    return new Response(JSON.stringify({ verified, error: lastError }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("verify-custom-domain error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
