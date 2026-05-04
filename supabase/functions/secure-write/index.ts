// Secure write proxy: verifies Firebase ID token + ownership/admin role,
// then performs whitelisted DB writes using the Supabase service role.
// This replaces direct client writes that previously relied on permissive RLS.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { jwtVerify, createRemoteJWKSet } from "https://esm.sh/jose@5.9.6";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-firebase-token",
};

const FIREBASE_PROJECT_ID = "validator-757ba";
const FIREBASE_JWKS = createRemoteJWKSet(
  new URL(
    "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com",
  ),
);

async function verifyFirebaseToken(token: string): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, FIREBASE_JWKS, {
      issuer: `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`,
      audience: FIREBASE_PROJECT_ID,
    });
    return typeof payload.sub === "string" ? payload.sub : null;
  } catch (e) {
    console.error("Firebase token verification failed:", e instanceof Error ? e.message : e);
    return null;
  }
}

async function getFirebaseRole(uid: string): Promise<string> {
  try {
    const url = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents/profiles/${uid}`;
    const res = await fetch(url);
    if (!res.ok) return "creator";
    const doc = await res.json();
    return doc?.fields?.role?.stringValue || "creator";
  } catch {
    return "creator";
  }
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

type Action =
  // Project ops (owner only)
  | { type: "project.create"; payload: Record<string, unknown> }
  | { type: "project.update"; projectId: string; payload: Record<string, unknown> }
  | { type: "project.delete"; projectId: string }
  // Custom domain ops (project owner only)
  | { type: "domain.create"; projectId: string; domain: string }
  | { type: "domain.delete"; domainId: string }
  | { type: "domain.listByProject"; projectId: string }
  // Withdrawals
  | { type: "withdrawal.create"; payload: Record<string, unknown> }
  | { type: "withdrawal.cancel"; withdrawalId: string }
  | { type: "withdrawal.listMine" }
  | { type: "withdrawal.listAll"; status?: string }
  // Blog ops (admin only)
  | { type: "blog.create"; payload: Record<string, unknown> }
  | { type: "blog.update"; postId: string; payload: Record<string, unknown> }
  | { type: "blog.delete"; postId: string }
  // Signups (project owner / admin)
  | { type: "signups.listByProject"; projectId: string }
  | { type: "signups.listMine" }
  | { type: "signups.statsByProject"; projectId: string }
  | { type: "signups.emailsByProject"; projectId: string; target?: "all" | "paid" | "free" }
  // Payments (project owner / admin)
  | { type: "payments.listByProject"; projectId: string }
  | { type: "payments.listMine" }
  // Broadcasts (admin only)
  | { type: "broadcast.history"; limit?: number }
  | { type: "broadcast.events"; broadcastIds: string[] }
  | { type: "broadcast.recipientCounts" }
  // Admin overview (admin only)
  | { type: "admin.overview" };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const fbToken = req.headers.get("x-firebase-token");
    if (!fbToken) return json(401, { error: "Unauthorized" });

    const uid = await verifyFirebaseToken(fbToken);
    if (!uid) return json(401, { error: "Invalid token" });

    const role = await getFirebaseRole(uid);
    const isAdmin = role === "admin";

    const action = (await req.json()) as Action;
    if (!action || typeof action.type !== "string") {
      return json(400, { error: "Missing action" });
    }

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const db = createClient(SUPABASE_URL, SERVICE_KEY);

    switch (action.type) {
      case "project.create": {
        const p = { ...(action.payload as any), user_id: uid };
        // Force user_id to caller; never trust client-provided value.
        const { data, error } = await db.from("projects").insert(p).select("id").single();
        if (error) return json(400, { error: error.message });
        return json(200, { id: data.id });
      }

      case "project.update": {
        const { data: existing, error: fErr } = await db
          .from("projects")
          .select("user_id")
          .eq("id", action.projectId)
          .maybeSingle();
        if (fErr) return json(400, { error: fErr.message });
        if (!existing) return json(404, { error: "Not found" });
        if (existing.user_id !== uid && !isAdmin) return json(403, { error: "Forbidden" });
        const patch = { ...(action.payload as any) };
        delete patch.user_id; // never let client change owner
        delete patch.id;
        const { error } = await db.from("projects").update(patch).eq("id", action.projectId);
        if (error) return json(400, { error: error.message });
        return json(200, { ok: true });
      }

      case "project.delete": {
        const { data: existing } = await db
          .from("projects")
          .select("user_id")
          .eq("id", action.projectId)
          .maybeSingle();
        if (!existing) return json(404, { error: "Not found" });
        if (existing.user_id !== uid && !isAdmin) return json(403, { error: "Forbidden" });
        const { error } = await db.from("projects").delete().eq("id", action.projectId);
        if (error) return json(400, { error: error.message });
        return json(200, { ok: true });
      }

      case "domain.create": {
        const { data: proj } = await db
          .from("projects")
          .select("user_id")
          .eq("id", action.projectId)
          .maybeSingle();
        if (!proj) return json(404, { error: "Project not found" });
        if (proj.user_id !== uid && !isAdmin) return json(403, { error: "Forbidden" });
        const { data, error } = await db
          .from("custom_domains")
          .insert({ project_id: action.projectId, domain: action.domain })
          .select("*")
          .single();
        if (error) {
          if ((error as any).code === "23505") {
            return json(409, { error: "This domain is already connected to a project" });
          }
          return json(400, { error: error.message });
        }
        return json(200, { domain: data });
      }

      case "domain.delete": {
        const { data: dom } = await db
          .from("custom_domains")
          .select("project_id")
          .eq("id", action.domainId)
          .maybeSingle();
        if (!dom) return json(404, { error: "Not found" });
        const { data: proj } = await db
          .from("projects")
          .select("user_id")
          .eq("id", dom.project_id)
          .maybeSingle();
        if (!proj) return json(404, { error: "Project not found" });
        if (proj.user_id !== uid && !isAdmin) return json(403, { error: "Forbidden" });
        const { error } = await db.from("custom_domains").delete().eq("id", action.domainId);
        if (error) return json(400, { error: error.message });
        return json(200, { ok: true });
      }

      case "withdrawal.cancel": {
        const { data: w } = await db
          .from("withdrawal_requests")
          .select("requester_id, status")
          .eq("id", action.withdrawalId)
          .maybeSingle();
        if (!w) return json(404, { error: "Not found" });
        if (w.requester_id !== uid && !isAdmin) return json(403, { error: "Forbidden" });
        if (w.status !== "pending") return json(400, { error: `Cannot cancel: ${w.status}` });
        const { error } = await db
          .from("withdrawal_requests")
          .update({ status: "rejected", admin_notes: "Cancelled by user" })
          .eq("id", action.withdrawalId);
        if (error) return json(400, { error: error.message });
        return json(200, { ok: true });
      }

      case "withdrawal.create": {
        const p = action.payload as any;
        // Server-trust: requester_id always = caller uid; role 'admin' only allowed for admins.
        const role = p.role === "admin" && isAdmin ? "admin" : "creator";
        const insert = {
          requester_id: uid,
          requester_email: p.requester_email,
          role,
          amount: p.amount,
          payout_method: p.payout_method,
          payout_destination: p.payout_destination,
          project_id: p.project_id || null,
        };
        const { data, error } = await db
          .from("withdrawal_requests")
          .insert(insert)
          .select("id")
          .single();
        if (error) return json(400, { error: error.message });
        return json(200, { id: data.id });
      }

      case "withdrawal.listMine": {
        const { data, error } = await db
          .from("withdrawal_requests")
          .select("*")
          .eq("requester_id", uid)
          .order("created_at", { ascending: false });
        if (error) return json(400, { error: error.message });
        return json(200, { rows: data || [] });
      }

      case "withdrawal.listAll": {
        if (!isAdmin) return json(403, { error: "Admin only" });
        let q = db.from("withdrawal_requests").select("*").order("created_at", { ascending: false });
        if (action.status) q = q.eq("status", action.status);
        const { data, error } = await q;
        if (error) return json(400, { error: error.message });
        return json(200, { rows: data || [] });
      }

      case "blog.create": {
        if (!isAdmin) return json(403, { error: "Admin only" });
        const { data, error } = await db
          .from("blog_posts")
          .insert(action.payload as any)
          .select("id")
          .single();
        if (error) return json(400, { error: error.message });
        return json(200, { id: data.id });
      }

      case "blog.update": {
        if (!isAdmin) return json(403, { error: "Admin only" });
        const { error } = await db.from("blog_posts").update(action.payload as any).eq("id", action.postId);
        if (error) return json(400, { error: error.message });
        return json(200, { ok: true });
      }

      case "blog.delete": {
        if (!isAdmin) return json(403, { error: "Admin only" });
        const { error } = await db.from("blog_posts").delete().eq("id", action.postId);
        if (error) return json(400, { error: error.message });
        return json(200, { ok: true });
      }

      default:
        return json(400, { error: "Unknown action type" });
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    console.error("secure-write error:", msg);
    return json(500, { error: msg });
  }
});