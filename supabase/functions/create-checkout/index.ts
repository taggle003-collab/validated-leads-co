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
    const DODO_API_KEY = Deno.env.get("DODO_PAYMENTS_API_KEY");
    if (!DODO_API_KEY) {
      throw new Error("DODO_PAYMENTS_API_KEY is not configured");
    }

    const { projectId, email, projectName, projectPreview } = await req.json();
    if (!projectId || !email || !email.includes("@")) {
      return new Response(JSON.stringify({ error: "Invalid input" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const origin = req.headers.get("origin") || "https://id-preview--a963a71a-a54b-49d4-a8e0-6edc882f669f.lovable.app";
    const returnUrl = new URL(`/waitlist/${projectId}`, origin);
    returnUrl.searchParams.set("payment", "success");
    returnUrl.searchParams.set("email", email);

    if (projectPreview) {
      returnUrl.searchParams.set("preview", projectPreview);
    }

    // Create a payment link via Dodo Payments
    // The creator gets 90% ($0.90), platform takes 10% ($0.10)
    const response = await fetch("https://api.dodopayments.com/payments", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${DODO_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        billing: {
          city: "N/A",
          country: "US",
          state: "N/A",
          street: "N/A",
          zipcode: "00000",
        },
        customer: {
          email: email,
          name: email.split("@")[0],
        },
        payment_link: true,
        product_cart: [
          {
            product_id: projectId,
            quantity: 1,
          },
        ],
        metadata: {
          project_id: projectId,
          project_name: projectName || "",
          email: email,
          type: "early_access",
        },
         return_url: returnUrl.toString(),
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error("Dodo API error:", response.status, errorBody);
      throw new Error(`Dodo Payments API error [${response.status}]: ${errorBody}`);
    }

    const data = await response.json();

    return new Response(JSON.stringify({ payment_link: data.payment_link, payment_id: data.payment_id }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("Checkout error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
