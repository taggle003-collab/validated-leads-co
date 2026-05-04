// Process withdrawal: creates a Dodo Payments payout for an approved request.
// Called by admin to approve+pay, or used to reject.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { jwtVerify, createRemoteJWKSet } from "https://esm.sh/jose@5.9.6";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-firebase-token",
};

interface ActionPayload {
  action: "approve" | "reject";
  withdrawalId: string;
  adminNotes?: string;
}

const FIREBASE_PROJECT_ID = "validator-757ba";
const FIREBASE_JWKS = createRemoteJWKSet(
  new URL(
    "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com",
  ),
);

/** Verify Firebase token; return { uid, email }. */
async function verifyFirebaseTokenFull(
  token: string,
): Promise<{ uid: string; email?: string } | null> {
  try {
    const { payload } = await jwtVerify(token, FIREBASE_JWKS, {
      issuer: `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`,
      audience: FIREBASE_PROJECT_ID,
    });
    if (typeof payload.sub !== "string") return null;
    return {
      uid: payload.sub,
      email: typeof payload.email === "string" ? payload.email : undefined,
    };
  } catch (e) {
    console.error("Firebase token verification failed:", e instanceof Error ? e.message : e);
    return null;
  }
}

/** Look up admin role from Supabase user_roles table. */
async function isAdmin(db: any, uid: string, email: string | undefined): Promise<boolean> {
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

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // ---- AUTH: require a valid Firebase ID token from an admin user ----
    const fbToken = req.headers.get("x-firebase-token");
    if (!fbToken) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const verified = await verifyFirebaseTokenFull(fbToken);
    if (!verified) {
      return new Response(JSON.stringify({ error: "Invalid token" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const DODO_API_KEY = Deno.env.get("DODO_PAYMENTS_API_KEY");
    const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

    const admin = await isAdmin(supabase, verified.uid, verified.email);
    if (!admin) {
      return new Response(JSON.stringify({ error: "Forbidden: admin only" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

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
