// Cron-invoked: publishes any draft blog posts whose scheduled_for time has passed.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const db = createClient(SUPABASE_URL, SERVICE_KEY);
    const now = new Date().toISOString();

    const { data: due, error } = await db
      .from("blog_posts")
      .select("id, slug")
      .eq("status", "draft")
      .not("scheduled_for", "is", null)
      .lte("scheduled_for", now);
    if (error) throw error;

    let published = 0;
    for (const p of due || []) {
      const { error: upErr } = await db
        .from("blog_posts")
        .update({ status: "published", published_at: now, scheduled_for: null })
        .eq("id", p.id);
      if (!upErr) published++;
    }

    return new Response(JSON.stringify({ ok: true, published, checked: due?.length || 0 }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e?.message || "error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});