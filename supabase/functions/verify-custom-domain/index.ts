// Verify a creator-supplied custom domain by polling DNS for the expected
// TXT record. Updates the custom_domains row with the result.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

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
