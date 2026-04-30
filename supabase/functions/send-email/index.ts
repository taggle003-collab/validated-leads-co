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

    const { projectId, subject, body, target, to, html, fromName, replyTo } = await req.json();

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
    // Always send from the verified domain. Use creator's email as reply-to
    // so replies route back to them.
    const displayName = (fromName || "UserOath").replace(/[<>"]/g, "").slice(0, 60);
    const fromAddress = `${displayName} <abhay@useroath.com>`;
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
          ...(replyTo ? { reply_to: replyTo } : {}),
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
