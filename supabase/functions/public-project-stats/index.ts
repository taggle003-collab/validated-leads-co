// Public, unauthenticated endpoint returning aggregate counts only for a project.
// No PII is returned (no emails). Safe to expose for the public waitlist page.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const { projectId } = await req.json();
    if (!projectId || typeof projectId !== "string") {
      return json(400, { error: "projectId required" });
    }
    const db = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const [totalRes, paidRes] = await Promise.all([
      db.from("waitlist_signups").select("id", { count: "exact", head: true }).eq("project_id", projectId),
      db.from("waitlist_signups").select("id", { count: "exact", head: true }).eq("project_id", projectId).eq("plan", "paid"),
    ]);
    const total = totalRes.count || 0;
    const paid = paidRes.count || 0;
    const free = total - paid;
    const conversion = total > 0 ? ((paid / total) * 100).toFixed(1) : "0";
    return json(200, { total, paid, free, conversion });
  } catch (e) {
    return json(500, { error: e instanceof Error ? e.message : "Unknown error" });
  }
});