import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    console.log("Dodo webhook received:", JSON.stringify(body));

    // Dodo Payments sends webhook events for payment status updates
    const event = body;
    
    if (event.type === "payment.completed" || event.status === "succeeded") {
      const metadata = event.metadata || {};
      const projectId = metadata.project_id;
      const email = metadata.email || event.customer?.email;

      if (projectId && email) {
        // Store payment record in Firestore via a simple log
        // The frontend will pick up the signup from Firestore
        console.log(`Payment completed: project=${projectId}, email=${email}`);
      }
    }

    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("Webhook error:", error);
    return new Response(JSON.stringify({ error: "Webhook processing failed" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
