// Process withdrawal: creates a Dodo Payments payout for an approved request.
// Called by admin to approve+pay, or used to reject.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface ActionPayload {
  action: "approve" | "reject";
  withdrawalId: string;
  adminNotes?: string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const DODO_API_KEY = Deno.env.get("DODO_PAYMENTS_API_KEY");

    const supabase = createClient(SUPABASE_URL, SERVICE_KEY);
    const body = (await req.json()) as ActionPayload;

    if (!body.withdrawalId || !body.action) {
      return new Response(
        JSON.stringify({ error: "withdrawalId and action are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const { data: wr, error: fetchErr } = await supabase
      .from("withdrawal_requests")
      .select("*")
      .eq("id", body.withdrawalId)
      .single();

    if (fetchErr || !wr) {
      return new Response(JSON.stringify({ error: "Withdrawal not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (wr.status !== "pending") {
      return new Response(
        JSON.stringify({ error: `Cannot process. Current status: ${wr.status}` }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    if (body.action === "reject") {
      const { error: updErr } = await supabase
        .from("withdrawal_requests")
        .update({
          status: "rejected",
          admin_notes: body.adminNotes || null,
          reviewed_at: new Date().toISOString(),
        })
        .eq("id", wr.id);

      if (updErr) throw updErr;
      return new Response(JSON.stringify({ success: true, status: "rejected" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // action === "approve" → call Dodo Payments payout API
    let dodoPayoutId: string | null = null;
    let payoutStatus: "paid" | "approved" | "failed" = "approved";
    let payoutError: string | null = null;

    if (DODO_API_KEY) {
      try {
        const dodoRes = await fetch("https://api.dodopayments.com/payouts", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${DODO_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            amount: Math.round(Number(wr.amount) * 100), // cents
            currency: wr.currency || "USD",
            method: wr.payout_method,
            destination: wr.payout_destination,
            metadata: {
              withdrawal_id: wr.id,
              requester_id: wr.requester_id,
              role: wr.role,
            },
          }),
        });

        const dodoJson = await dodoRes.json().catch(() => ({}));

        if (dodoRes.ok) {
          dodoPayoutId = dodoJson.id || dodoJson.payout_id || null;
          payoutStatus = "paid";
        } else {
          payoutStatus = "failed";
          payoutError = `Dodo error [${dodoRes.status}]: ${JSON.stringify(dodoJson)}`;
          console.error(payoutError);
        }
      } catch (e) {
        payoutStatus = "failed";
        payoutError = e instanceof Error ? e.message : "Unknown Dodo error";
        console.error("Dodo payout exception:", payoutError);
      }
    } else {
      console.warn("DODO_PAYMENTS_API_KEY not set — marking as approved (manual payout required)");
      payoutStatus = "approved"; // admin will pay manually
    }

    const { error: updErr } = await supabase
      .from("withdrawal_requests")
      .update({
        status: payoutStatus,
        admin_notes: payoutError
          ? `${body.adminNotes || ""}\n[Auto] ${payoutError}`.trim()
          : body.adminNotes || null,
        dodo_payout_id: dodoPayoutId,
        reviewed_at: new Date().toISOString(),
        paid_at: payoutStatus === "paid" ? new Date().toISOString() : null,
      })
      .eq("id", wr.id);

    if (updErr) throw updErr;

    return new Response(
      JSON.stringify({
        success: payoutStatus !== "failed",
        status: payoutStatus,
        dodo_payout_id: dodoPayoutId,
        error: payoutError,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    console.error("process-withdrawal error:", msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
