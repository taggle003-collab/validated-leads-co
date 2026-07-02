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

const LEGACY_ANON_JWT =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVoeWV1eWp6dmhpd3V6YmF1dXdlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYwODE2NDQsImV4cCI6MjA5MTY1NzY0NH0.xqvcNSttf_0wP-sAFCSN6izlkJ-3Exn3eX8E5q2k4P8";

const getFunctionGatewayJwt = () => {
  const envAnonKey = Deno.env.get("SUPABASE_ANON_KEY") || "";
  return envAnonKey.split(".").length === 3 ? envAnonKey : LEGACY_ANON_JWT;
};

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

async function decodeFirebaseClaims(token: string): Promise<{ email?: string }> {
  try {
    const { payload } = await jwtVerify(token, FIREBASE_JWKS, {
      issuer: `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`,
      audience: FIREBASE_PROJECT_ID,
    });
    return { email: typeof payload.email === "string" ? payload.email : undefined };
  } catch {
    return {};
  }
}

async function getRole(db: any, uid: string, email: string | undefined): Promise<string> {
  // 1) Direct match on user_id
  const { data: byUid } = await db
    .from("user_roles").select("role").eq("user_id", uid).maybeSingle();
  if (byUid?.role) return byUid.role;

  // 2) Pending email-based seed: backfill user_id and return the role.
  if (email) {
    const { data: byEmail } = await db
      .from("user_roles").select("id, role")
      .eq("email", email.toLowerCase())
      .eq("user_id", "pending")
      .maybeSingle();
    if (byEmail?.role) {
      await db.from("user_roles").update({ user_id: uid }).eq("id", byEmail.id);
      return byEmail.role;
    }
  }
  return "creator";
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
  | { type: "project.listMine" }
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
  | { type: "blog.uploadCover"; fileBase64: string; contentType: string; ext: string }
  | { type: "blog.listAll" }
  | { type: "blog.getById"; postId: string }
  | { type: "blog.analytics" }
  // Signups (project owner / admin)
  | { type: "signups.listByProject"; projectId: string }
  | { type: "signups.listMine" }
  | { type: "signups.statsByProject"; projectId: string }
  | { type: "signups.emailsByProject"; projectId: string; target?: "all" | "paid" | "free" }
  // Waitlists the current user has joined (as a subscriber)
  | { type: "signups.listJoined" }
  // Payments (project owner / admin)
  | { type: "payments.listByProject"; projectId: string }
  | { type: "payments.listMine" }
  | { type: "payments.refund"; paymentId: string; reason?: string }
  // Broadcasts (admin only)
  | { type: "broadcast.history"; limit?: number }
  | { type: "broadcast.events"; broadcastIds: string[] }
  | { type: "broadcast.recipientCounts" }
  // Admin-only: per-creator waitlist broadcast audit log
  | { type: "waitlistBroadcasts.listAll"; limit?: number }
  // Broadcast consent log: any signed-in owner records their accept/reject
  // decision; admins read the full list.
  | { type: "broadcastConsents.record"; payload: Record<string, unknown> }
  | { type: "broadcastConsents.listAll"; limit?: number }
  // Admin overview (admin only)
  | { type: "admin.overview" }
  // Cookie & visitor analytics (admin only)
  | { type: "cookies.overview"; days?: number }
  // Role lookup for the current caller
  | { type: "roles.me" }
  // Plan lookup for the current caller
  | { type: "plan.me" }
  // Project logo upload (project owner / admin)
  | { type: "logo.upload"; fileBase64: string; contentType: string; ext: string }
  // Admin-only: list all creators with their plan
  | { type: "users.listAllWithPlans" }
  // Admin-only: notifications inbox
  | { type: "notifications.listAdmin"; limit?: number }
  | { type: "notifications.markRead"; id: string }
  // Admin-only: unified audience emails (newsletter + waitlist + creators)
  | { type: "audience.listEmails" }
  // Admin-only: manually send one welcome email to a specific recipient
  | { type: "emails.sendWelcome"; recipientEmail: string; projectName?: string; test?: boolean }
  // Feedback (any signed-in user can submit & list own; admin can list/respond/update status)
  | { type: "feedback.submit"; category: string; message: string }
  | { type: "feedback.listMine" }
  | { type: "feedback.listAll"; status?: string }
  | { type: "feedback.respond"; id: string; admin_response?: string; status?: string }
  // SEO keyword tracking (admin only)
  | { type: "seo.list" }
  | { type: "seo.upsert"; id?: string; keyword: string; target_url?: string; priority?: string; status?: string; current_position?: number | null; notes?: string }
  | { type: "seo.delete"; id: string }
  | { type: "seo.suggestTopics"; keyword: string; count?: number };


Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const fbToken = req.headers.get("x-firebase-token");
    if (!fbToken) return json(401, { error: "Unauthorized" });

    const uid = await verifyFirebaseToken(fbToken);
    if (!uid) return json(401, { error: "Invalid token" });

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const db = createClient(SUPABASE_URL, SERVICE_KEY);

    const { email } = await decodeFirebaseClaims(fbToken);
    const role = await getRole(db, uid, email);
    const isAdmin = role === "admin";

    const action = (await req.json()) as Action;
    if (!action || typeof action.type !== "string") {
      return json(400, { error: "Missing action" });
    }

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

      case "project.listMine": {
        const query = db
          .from("projects")
          .select("*")
          .order("created_at", { ascending: false });
        const { data, error } = isAdmin
          ? await query
          : await query.eq("user_id", uid);
        if (error) return json(400, { error: error.message });
        return json(200, { projects: data || [] });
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

      case "blog.listAll": {
        if (!isAdmin) return json(403, { error: "Admin only" });
        const { data, error } = await db
          .from("blog_posts")
          .select("*")
          .order("updated_at", { ascending: false });
        if (error) return json(400, { error: error.message });
        return json(200, { rows: data || [] });
      }

      case "blog.getById": {
        if (!isAdmin) return json(403, { error: "Admin only" });
        const { data, error } = await db
          .from("blog_posts")
          .select("*")
          .eq("id", action.postId)
          .maybeSingle();
        if (error) return json(400, { error: error.message });
        return json(200, { row: data });
      }

      case "blog.analytics": {
        if (!isAdmin) return json(403, { error: "Admin only" });
        // Aggregate /blog/<slug> pageviews from the visitor_pageviews log.
        const { data: posts, error: pErr } = await db
          .from("blog_posts")
          .select("id,slug,title,status,published_at");
        if (pErr) return json(400, { error: pErr.message });
        const { data: pv, error: vErr } = await db
          .from("visitor_pageviews")
          .select("path,visitor_id,created_at")
          .like("path", "/blog/%")
          .limit(50000);
        if (vErr) return json(400, { error: vErr.message });
        const now = Date.now();
        const DAY = 86400_000;
        const byPath: Record<string, { views: number; uniques: Set<string>; last7: number; last30: number }> = {};
        for (const row of pv || []) {
          const raw: string = (row as any).path || "";
          // Strip query string and trailing slash, expect /blog/<slug>
          const path = raw.split("?")[0].replace(/\/+$/, "");
          const m = path.match(/^\/blog\/([^/]+)$/);
          if (!m) continue;
          const slug = m[1];
          const t = new Date((row as any).created_at).getTime();
          const key = slug;
          const b = (byPath[key] ||= { views: 0, uniques: new Set(), last7: 0, last30: 0 });
          b.views++;
          if ((row as any).visitor_id) b.uniques.add((row as any).visitor_id);
          if (now - t <= 7 * DAY) b.last7++;
          if (now - t <= 30 * DAY) b.last30++;
        }
        const rows = (posts || []).map((p: any) => {
          const s = byPath[p.slug];
          return {
            id: p.id,
            slug: p.slug,
            title: p.title,
            status: p.status,
            published_at: p.published_at,
            views: s?.views || 0,
            unique_visitors: s?.uniques.size || 0,
            views_7d: s?.last7 || 0,
            views_30d: s?.last30 || 0,
          };
        });
        return json(200, { rows });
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

      case "blog.uploadCover": {
        if (!isAdmin) return json(403, { error: "Admin only" });
        const a = action as Extract<Action, { type: "blog.uploadCover" }>;
        const allowed = ["image/png", "image/jpeg", "image/webp", "image/gif"];
        const allowedExt = ["png", "jpg", "jpeg", "webp", "gif"];
        if (!allowed.includes(a.contentType)) return json(400, { error: "Unsupported type" });
        const ext = (a.ext || "png").toLowerCase().replace(/[^a-z0-9]/g, "");
        if (!allowedExt.includes(ext)) return json(400, { error: "Unsupported extension" });
        if (typeof a.fileBase64 !== "string" || a.fileBase64.length === 0) {
          return json(400, { error: "Missing file" });
        }
        let bytes: Uint8Array;
        try {
          const bin = atob(a.fileBase64);
          bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        } catch {
          return json(400, { error: "Invalid file encoding" });
        }
        if (bytes.byteLength > 5 * 1024 * 1024) return json(400, { error: "File too large (5MB max)" });
        const path = `covers/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error: upErr } = await db.storage
          .from("blog-images")
          .upload(path, bytes, { contentType: a.contentType, upsert: false });
        if (upErr) return json(400, { error: upErr.message });
        const { data: pub } = db.storage.from("blog-images").getPublicUrl(path);
        return json(200, { url: pub.publicUrl, path });
      }

      case "domain.listByProject": {
        const { data: proj } = await db
          .from("projects").select("user_id").eq("id", action.projectId).maybeSingle();
        if (!proj) return json(404, { error: "Project not found" });
        if (proj.user_id !== uid && !isAdmin) return json(403, { error: "Forbidden" });
        const { data, error } = await db
          .from("custom_domains").select("*")
          .eq("project_id", action.projectId)
          .order("created_at", { ascending: false });
        if (error) return json(400, { error: error.message });
        return json(200, { rows: data || [] });
      }

      case "signups.listByProject": {
        const { data: proj } = await db
          .from("projects").select("user_id").eq("id", action.projectId).maybeSingle();
        if (!proj) return json(404, { error: "Not found" });
        if (proj.user_id !== uid && !isAdmin) return json(403, { error: "Forbidden" });
        const { data, error } = await db
          .from("waitlist_signups").select("*")
          .eq("project_id", action.projectId)
          .order("created_at", { ascending: false });
        if (error) return json(400, { error: error.message });
        return json(200, { rows: data || [] });
      }

      case "signups.listMine": {
        const { data: projs } = await db.from("projects").select("id").eq("user_id", uid);
        const ids = (projs || []).map((p: any) => p.id);
        if (ids.length === 0) return json(200, { rows: [] });
        const { data, error } = await db
          .from("waitlist_signups").select("*")
          .in("project_id", ids)
          .order("created_at", { ascending: false });
        if (error) return json(400, { error: error.message });
        return json(200, { rows: data || [] });
      }

      case "signups.statsByProject": {
        // Public stats for the public waitlist page — no auth needed.
        // We allow this without ownership check because counts are not sensitive
        // and the public page needs them. Skip the uid check for this action.
        const projectId = action.projectId;
        const [totalRes, paidRes] = await Promise.all([
          db.from("waitlist_signups").select("id", { count: "exact", head: true }).eq("project_id", projectId),
          db.from("waitlist_signups").select("id", { count: "exact", head: true }).eq("project_id", projectId).eq("plan", "paid"),
        ]);
        const total = totalRes.count || 0;
        const paid = paidRes.count || 0;
        const free = total - paid;
        const conversion = total > 0 ? ((paid / total) * 100).toFixed(1) : "0";
        return json(200, { total, paid, free, conversion });
      }

      case "signups.emailsByProject": {
        const { data: proj } = await db
          .from("projects").select("user_id").eq("id", action.projectId).maybeSingle();
        if (!proj) return json(404, { error: "Not found" });
        if (proj.user_id !== uid && !isAdmin) return json(403, { error: "Forbidden" });
        let q = db.from("waitlist_signups").select("email").eq("project_id", action.projectId);
        if (action.target && action.target !== "all") q = q.eq("plan", action.target);
        const { data, error } = await q;
        if (error) return json(400, { error: error.message });
        return json(200, { emails: (data || []).map((r: any) => r.email) });
      }

      case "signups.listJoined": {
        if (!email) return json(200, { rows: [] });
        const { data: signups, error: sErr } = await db
          .from("waitlist_signups")
          .select("id, project_id, email, plan, created_at")
          .eq("email", email.toLowerCase())
          .order("created_at", { ascending: false });
        if (sErr) return json(400, { error: sErr.message });
        const ids = Array.from(new Set((signups || []).map((s: any) => s.project_id)));
        let projects: any[] = [];
        if (ids.length > 0) {
          const { data: projs, error: pErr } = await db
            .from("projects")
            .select("id, name, slug, tagline, early_access_date, launch_date, website_url, category, status")
            .in("id", ids);
          if (pErr) return json(400, { error: pErr.message });
          projects = projs || [];
        }
        const projMap = new Map(projects.map((p: any) => [p.id, p]));
        const rows = (signups || []).map((s: any) => ({
          id: s.id,
          plan: s.plan,
          joinedAt: s.created_at,
          project: projMap.get(s.project_id) || null,
        }));
        return json(200, { rows });
      }

      case "payments.listByProject": {
        const { data: proj } = await db
          .from("projects").select("user_id").eq("id", action.projectId).maybeSingle();
        if (!proj) return json(404, { error: "Not found" });
        if (proj.user_id !== uid && !isAdmin) return json(403, { error: "Forbidden" });
        const { data, error } = await db
          .from("payments").select("*")
          .eq("project_id", action.projectId)
          .order("created_at", { ascending: false });
        if (error) return json(400, { error: error.message });
        return json(200, { rows: data || [] });
      }

      case "payments.listMine": {
        const { data: projs } = await db.from("projects").select("id").eq("user_id", uid);
        const ids = (projs || []).map((p: any) => p.id);
        if (ids.length === 0) return json(200, { rows: [] });
        const { data, error } = await db
          .from("payments").select("*")
          .in("project_id", ids)
          .order("created_at", { ascending: false });
        if (error) return json(400, { error: error.message });
        return json(200, { rows: data || [] });
      }

      case "payments.refund": {
        if (!action.paymentId) return json(400, { error: "paymentId required" });
        const { data: payment, error: pErr } = await db
          .from("payments")
          .select("id, project_id, email, amount, status, provider, provider_id")
          .eq("id", action.paymentId)
          .maybeSingle();
        if (pErr) return json(400, { error: pErr.message });
        if (!payment) return json(404, { error: "Payment not found" });

        const { data: proj } = await db
          .from("projects").select("user_id").eq("id", payment.project_id).maybeSingle();
        if (!proj) return json(404, { error: "Project not found" });
        if (proj.user_id !== uid && !isAdmin) return json(403, { error: "Forbidden" });

        if (payment.status === "refunded") {
          return json(400, { error: "Payment already refunded" });
        }
        if (payment.status !== "completed") {
          return json(400, { error: `Cannot refund a payment with status "${payment.status}"` });
        }
        if (payment.provider !== "dodo" || !payment.provider_id) {
          return json(400, { error: "This payment cannot be refunded automatically (missing provider id)" });
        }

        const apiKey = Deno.env.get("DODO_PAYMENTS_API_KEY");
        if (!apiKey) return json(500, { error: "Payment provider not configured" });

        const TEST_BASE_URL = "https://test.dodopayments.com";
        const LIVE_BASE_URL = "https://live.dodopayments.com";
        const mode = (Deno.env.get("DODO_PAYMENTS_ENVIRONMENT") || "test_mode").toLowerCase();
        const preferred = mode === "live" || mode === "live_mode" ? LIVE_BASE_URL : TEST_BASE_URL;
        const fallback = preferred === LIVE_BASE_URL ? TEST_BASE_URL : LIVE_BASE_URL;

        const callRefund = async (baseUrl: string) => {
          const res = await fetch(`${baseUrl}/refunds`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${apiKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              payment_id: payment.provider_id,
              reason: action.reason || "Creator-initiated refund via UserOath",
            }),
          });
          return { res, text: await res.text() };
        };

        let attempt = await callRefund(preferred);
        if (attempt.res.status === 401 || attempt.res.status === 404) {
          const retry = await callRefund(fallback);
          if (retry.res.ok) attempt = retry;
        }
        if (!attempt.res.ok) {
          console.error("Dodo refund failed", attempt.res.status, attempt.text);
          return json(400, { error: `Refund failed (${attempt.res.status}): ${attempt.text.slice(0, 200)}` });
        }

        let refundId: string | null = null;
        try {
          const parsed = JSON.parse(attempt.text);
          refundId = parsed?.refund_id || parsed?.id || null;
        } catch { /* ignore */ }

        await db.from("payments")
          .update({ status: "refunded" })
          .eq("id", payment.id);

        // Remove the paid signup so they no longer occupy the priority list.
        await db.from("waitlist_signups")
          .update({ plan: "free" })
          .eq("project_id", payment.project_id)
          .eq("email", payment.email);

        return json(200, { ok: true, refundId });
      }

      case "broadcast.history": {
        if (!isAdmin) return json(403, { error: "Admin only" });
        const { data, error } = await db
          .from("broadcast_emails").select("*")
          .order("created_at", { ascending: false })
          .limit(action.limit || 20);
        if (error) return json(400, { error: error.message });
        return json(200, { rows: data || [] });
      }

      case "broadcast.events": {
        if (!isAdmin) return json(403, { error: "Admin only" });
        if (!Array.isArray(action.broadcastIds) || action.broadcastIds.length === 0) {
          return json(200, { rows: [] });
        }
        const { data, error } = await db
          .from("broadcast_events").select("broadcast_id,event_type")
          .in("broadcast_id", action.broadcastIds);
        if (error) return json(400, { error: error.message });
        return json(200, { rows: data || [] });
      }

      case "broadcast.recipientCounts": {
        if (!isAdmin) return json(403, { error: "Admin only" });
        const [{ data: payments }, { data: signups }, { data: newsletter }] = await Promise.all([
          db.from("payments").select("email").eq("status", "completed"),
          db.from("waitlist_signups").select("email"),
          db.from("newsletter_subscribers").select("email").eq("status", "active"),
        ]);
        const creatorEmails = new Set((payments || []).map((p: any) => p.email).filter(Boolean));
        const subscriberEmails = new Set((signups || []).map((s: any) => s.email).filter(Boolean));
        const newsletterEmails = new Set((newsletter || []).map((n: any) => n.email).filter(Boolean));
        const all = new Set([...creatorEmails, ...subscriberEmails, ...newsletterEmails]);
        return json(200, {
          creators: creatorEmails.size,
          subscribers: subscriberEmails.size,
          newsletter: newsletterEmails.size,
          all: all.size,
        });
      }

      case "waitlistBroadcasts.listAll": {
        if (!isAdmin) return json(403, { error: "Admin only" });
        const limit = Math.min(Math.max(Number(action.limit) || 100, 1), 500);
        const { data, error } = await db
          .from("waitlist_broadcasts")
          .select("id, project_id, project_name, sender_user_id, sender_name, sender_email, reply_to_email, subject, body_html, target, recipient_count, success_count, created_at")
          .order("created_at", { ascending: false })
          .limit(limit);
        if (error) return json(400, { error: error.message });
        return json(200, { rows: data || [] });
      }

      case "broadcastConsents.record": {
        const p = (action.payload || {}) as Record<string, any>;
        const decision = p.decision === "rejected" ? "rejected" : "accepted";
        const { data, error } = await db.from("broadcast_consents").insert({
          project_id: p.project_id || null,
          project_name: p.project_name ? String(p.project_name).slice(0, 200) : null,
          sender_user_id: uid,
          sender_name: p.sender_name ? String(p.sender_name).slice(0, 200) : null,
          sender_email: p.sender_email ? String(p.sender_email).slice(0, 200) : null,
          from_address: p.from_address ? String(p.from_address).slice(0, 200) : null,
          reply_to_email: p.reply_to_email ? String(p.reply_to_email).slice(0, 200) : null,
          subject: p.subject ? String(p.subject).slice(0, 300) : null,
          target: p.target ? String(p.target).slice(0, 20) : null,
          recipient_count: typeof p.recipient_count === "number" ? p.recipient_count : null,
          decision,
          reason: p.reason ? String(p.reason).slice(0, 500) : null,
        }).select("id").maybeSingle();
        if (error) return json(400, { error: error.message });
        return json(200, { id: data?.id, decision });
      }

      case "broadcastConsents.listAll": {
        if (!isAdmin) return json(403, { error: "Admin only" });
        const limit = Math.min(Math.max(Number(action.limit) || 200, 1), 1000);
        const { data, error } = await db
          .from("broadcast_consents")
          .select("id, project_id, project_name, sender_user_id, sender_name, sender_email, from_address, reply_to_email, subject, target, recipient_count, decision, reason, created_at")
          .order("created_at", { ascending: false })
          .limit(limit);
        if (error) return json(400, { error: error.message });
        return json(200, { rows: data || [] });
      }

      case "admin.overview": {
        if (!isAdmin) return json(403, { error: "Admin only" });
        const [{ data: projects }, { data: signups }, { data: payments }] = await Promise.all([
          db.from("projects").select("id, name, user_id, status"),
          db.from("waitlist_signups").select("project_id, plan"),
          db.from("payments").select("project_id, amount, status"),
        ]);
        return json(200, {
          projects: projects || [],
          signups: signups || [],
          payments: payments || [],
        });
      }

      case "users.listAllWithPlans": {
        if (!isAdmin) return json(403, { error: "Admin only" });
        const [{ data: roles }, { data: subs }, { data: projects }] = await Promise.all([
          db.from("user_roles").select("user_id, email, role"),
          db.from("creator_subscriptions").select("user_id, plan, status, waitlist_limit, updated_at"),
          db.from("projects").select("user_id"),
        ]);
        const subMap = new Map((subs || []).map((s: any) => [s.user_id, s]));
        const projectCount = new Map<string, number>();
        (projects || []).forEach((p: any) => {
          projectCount.set(p.user_id, (projectCount.get(p.user_id) || 0) + 1);
        });
        const rows = (roles || [])
          .filter((r: any) => r.user_id && r.user_id !== "pending")
          .map((r: any) => {
            const sub = subMap.get(r.user_id) as any;
            return {
              user_id: r.user_id,
              email: r.email,
              role: r.role,
              plan: sub?.plan || "free",
              status: sub?.status || "active",
              waitlist_limit: sub?.waitlist_limit ?? 1,
              projects: projectCount.get(r.user_id) || 0,
              updated_at: sub?.updated_at || null,
            };
          });
        return json(200, { rows });
      }

      case "notifications.listAdmin": {
        if (!isAdmin) return json(403, { error: "Admin only" });
        const limit = Math.min(Math.max(Number(action.limit) || 50, 1), 200);
        const { data, error } = await db
          .from("admin_notifications")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(limit);
        if (error) return json(400, { error: error.message });
        return json(200, { rows: data || [] });
      }

      case "notifications.markRead": {
        if (!isAdmin) return json(403, { error: "Admin only" });
        const { error } = await db
          .from("admin_notifications")
          .update({ read_at: new Date().toISOString() })
          .eq("id", action.id);
        if (error) return json(400, { error: error.message });
        return json(200, { ok: true });
      }

      case "audience.listEmails": {
        if (!isAdmin) return json(403, { error: "Admin only" });
        const [
          { data: newsletter },
          { data: signups },
          { data: projects },
          { data: creators },
        ] = await Promise.all([
          db.from("newsletter_subscribers").select("email,status,source,created_at"),
          db.from("waitlist_signups").select("email,plan,project_id,created_at"),
          db.from("projects").select("id,name"),
          db.from("user_roles").select("email,role,created_at"),
        ]);
        const projMap = new Map<string, string>((projects || []).map((p: any) => [p.id, p.name]));
        type Row = {
          email: string;
          sources: string[];
          newsletter: boolean;
          newsletter_status?: string;
          waitlist_projects: { id: string; name: string; plan: string }[];
          is_creator: boolean;
          role?: string;
          first_seen: string;
        };
        const map = new Map<string, Row>();
        const touch = (rawEmail: string, created: string): Row | null => {
          const email = (rawEmail || "").trim().toLowerCase();
          if (!email) return null;
          let r = map.get(email);
          if (!r) {
            r = { email, sources: [], newsletter: false, waitlist_projects: [], is_creator: false, first_seen: created };
            map.set(email, r);
          }
          if (created && (!r.first_seen || new Date(created) < new Date(r.first_seen))) r.first_seen = created;
          return r;
        };
        for (const n of newsletter || []) {
          const r = touch(n.email, n.created_at);
          if (!r) continue;
          r.newsletter = n.status === "active";
          r.newsletter_status = n.status;
          if (!r.sources.includes("newsletter")) r.sources.push("newsletter");
        }
        for (const s of signups || []) {
          const r = touch(s.email, s.created_at);
          if (!r) continue;
          r.waitlist_projects.push({
            id: s.project_id,
            name: projMap.get(s.project_id) || "Unknown",
            plan: s.plan || "free",
          });
          if (!r.sources.includes("waitlist")) r.sources.push("waitlist");
        }
        for (const c of creators || []) {
          if (!c.email) continue;
          const r = touch(c.email, c.created_at);
          if (!r) continue;
          r.is_creator = true;
          r.role = c.role;
          if (!r.sources.includes("creator")) r.sources.push("creator");
        }
        const rows = Array.from(map.values()).sort(
          (a, b) => new Date(b.first_seen).getTime() - new Date(a.first_seen).getTime(),
        );
        return json(200, { rows, total: rows.length });
      }

      case "emails.sendWelcome": {
        if (!isAdmin) return json(403, { error: "Admin only" });
        const a = action as Extract<Action, { type: "emails.sendWelcome" }>;
        const recipientEmail = (a.recipientEmail || "").trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail)) {
          return json(400, { error: "Enter a valid email address" });
        }
        const projectName = (a.projectName || "UserOath community").trim().slice(0, 120) || "UserOath community";
        const idempotencyKey = `admin-welcome-${a.test ? "test" : "manual"}-${Date.now()}-${crypto.randomUUID()}`;
        const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
        const anonKey = getFunctionGatewayJwt();
        const resp = await fetch(`${supabaseUrl}/functions/v1/send-transactional-email`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${anonKey}`,
            apikey: anonKey,
          },
          body: JSON.stringify({
            templateName: "welcome-to-community",
            recipientEmail,
            idempotencyKey,
            from: "Abhay <abhay@useroath.com>",
            replyTo: "abhay@useroath.com",
            templateData: { projectName },
          }),
        });
        if (!resp.ok) {
          const txt = await resp.text();
          console.error("send-transactional-email failed", resp.status, txt);
          return json(400, { error: `Email failed (${resp.status}): ${txt.slice(0, 200)}` });
        }
        return json(200, { ok: true, queued: true, test: !!a.test });
      }

      case "cookies.overview": {
        if (!isAdmin) return json(403, { error: "Admin only" });
        const days = Math.min(Math.max(Number(action.days) || 30, 1), 365);
        const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
        const [{ data: consent }, { data: views }, { data: signups }] = await Promise.all([
          db.from("cookie_consent_log")
            .select("decision, visitor_id, path, referrer, user_agent, created_at")
            .gte("created_at", since)
            .order("created_at", { ascending: false })
            .limit(500),
          db.from("visitor_pageviews")
            .select("visitor_id, path, referrer, user_agent, created_at")
            .gte("created_at", since)
            .order("created_at", { ascending: false })
            .limit(5000),
          db.from("waitlist_signups")
            .select("visitor_id, email, created_at")
            .gte("created_at", since)
            .not("visitor_id", "is", null)
            .limit(5000),
        ]);
        const consentRows = consent || [];
        const viewRows = views || [];
        const accepted = consentRows.filter((r: any) => r.decision === "accepted").length;
        const rejected = consentRows.filter((r: any) => r.decision === "rejected").length;
        const uniqueVisitors = new Set(viewRows.map((r: any) => r.visitor_id)).size;
        // Top paths
        const pathCounts = new Map<string, number>();
        viewRows.forEach((r: any) => {
          pathCounts.set(r.path, (pathCounts.get(r.path) || 0) + 1);
        });
        const topPaths = Array.from(pathCounts.entries())
          .map(([path, count]) => ({ path, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 10);

        // === Drop-off analytics ===
        // Group pageviews into sessions per visitor (30min inactivity gap).
        const signedUpVisitorIds = new Set<string>((signups || []).map((s: any) => s.visitor_id).filter(Boolean));
        const byVisitor = new Map<string, any[]>();
        // Sort ascending for session grouping
        const sortedViews = [...viewRows].sort((a: any, b: any) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );
        sortedViews.forEach((v: any) => {
          if (!v.visitor_id) return;
          const arr = byVisitor.get(v.visitor_id) || [];
          arr.push(v);
          byVisitor.set(v.visitor_id, arr);
        });
        const SESSION_GAP_MS = 30 * 60 * 1000;
        interface Sess {
          visitor_id: string;
          startedAt: string;
          endedAt: string;
          durationSec: number;
          pageCount: number;
          entryPath: string;
          exitPath: string;
          referrer: string | null;
          signedUp: boolean;
          dropoffReason: string;
        }
        const sessions: Sess[] = [];
        for (const [vid, evs] of byVisitor.entries()) {
          let cur: any[] = [];
          const flush = () => {
            if (!cur.length) return;
            const start = new Date(cur[0].created_at).getTime();
            const end = new Date(cur[cur.length - 1].created_at).getTime();
            const durationSec = Math.round((end - start) / 1000);
            const signedUp = signedUpVisitorIds.has(vid);
            const exitPath = cur[cur.length - 1].path || "";
            // Inferred drop-off reason for non-signups
            let dropoffReason = "Signed up";
            if (!signedUp) {
              if (cur.length === 1 && durationSec < 10) dropoffReason = "Instant bounce (≤10s)";
              else if (cur.length === 1) dropoffReason = "Single page, didn't explore";
              else if (durationSec < 30) dropoffReason = "Quick exit (<30s)";
              else if (!cur.some((e: any) => /waitlist|signup|join/i.test(e.path || "")))
                dropoffReason = "Never reached signup page";
              else dropoffReason = "Reached signup but didn't submit";
            }
            sessions.push({
              visitor_id: vid,
              startedAt: cur[0].created_at,
              endedAt: cur[cur.length - 1].created_at,
              durationSec,
              pageCount: cur.length,
              entryPath: cur[0].path || "",
              exitPath,
              referrer: cur[0].referrer || null,
              signedUp,
              dropoffReason,
            });
            cur = [];
          };
          for (const e of evs) {
            if (!cur.length) { cur.push(e); continue; }
            const last = new Date(cur[cur.length - 1].created_at).getTime();
            const now = new Date(e.created_at).getTime();
            if (now - last > SESSION_GAP_MS) { flush(); cur = [e]; }
            else cur.push(e);
          }
          flush();
        }
        const totalSessions = sessions.length;
        const signedUpSessions = sessions.filter((s) => s.signedUp).length;
        const notSignedUpSessions = totalSessions - signedUpSessions;
        const avgTimeOnSiteSec = totalSessions
          ? Math.round(sessions.reduce((a, s) => a + s.durationSec, 0) / totalSessions)
          : 0;
        const avgPagesPerSession = totalSessions
          ? Number((sessions.reduce((a, s) => a + s.pageCount, 0) / totalSessions).toFixed(2))
          : 0;
        const conversionRate = totalSessions
          ? Number(((signedUpSessions / totalSessions) * 100).toFixed(1))
          : 0;
        // Drop-off reason breakdown (non-signups only)
        const reasonCounts = new Map<string, number>();
        sessions.filter((s) => !s.signedUp).forEach((s) => {
          reasonCounts.set(s.dropoffReason, (reasonCounts.get(s.dropoffReason) || 0) + 1);
        });
        const dropoffReasons = Array.from(reasonCounts.entries())
          .map(([reason, count]) => ({ reason, count }))
          .sort((a, b) => b.count - a.count);
        // Top exit paths (non-signups)
        const exitCounts = new Map<string, number>();
        sessions.filter((s) => !s.signedUp).forEach((s) => {
          exitCounts.set(s.exitPath, (exitCounts.get(s.exitPath) || 0) + 1);
        });
        const topExitPaths = Array.from(exitCounts.entries())
          .map(([path, count]) => ({ path, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 10);
        // Recent non-signup sessions for the table (most recent first)
        const recentDropoffs = sessions
          .filter((s) => !s.signedUp)
          .sort((a, b) => new Date(b.endedAt).getTime() - new Date(a.endedAt).getTime())
          .slice(0, 50);

        return json(200, {
          summary: {
            accepted,
            rejected,
            totalConsent: accepted + rejected,
            uniqueVisitors,
            totalPageviews: viewRows.length,
            days,
          },
          consent: consentRows.slice(0, 100),
          pageviews: viewRows.slice(0, 100),
          topPaths,
          dropoff: {
            totalSessions,
            signedUpSessions,
            notSignedUpSessions,
            conversionRate,
            avgTimeOnSiteSec,
            avgPagesPerSession,
            reasons: dropoffReasons,
            topExitPaths,
            recent: recentDropoffs,
          },
        });
      }

      case "roles.me": {
        return json(200, { role, isAdmin });
      }

      case "plan.me": {
        const { data, error } = await db
          .from("creator_subscriptions")
          .select("plan, waitlist_limit, status")
          .eq("user_id", uid)
          .maybeSingle();
        if (error) return json(400, { error: error.message });
        return json(200, {
          plan: data?.plan || "free",
          waitlist_limit: data?.waitlist_limit ?? 1,
          status: data?.status || "active",
        });
      }

      case "logo.upload": {
        const allowed = ["image/png", "image/jpeg", "image/webp", "image/svg+xml"];
        const allowedExt = ["png", "jpg", "jpeg", "webp", "svg"];
        if (!allowed.includes(action.contentType)) return json(400, { error: "Unsupported type" });
        const ext = (action.ext || "png").toLowerCase().replace(/[^a-z0-9]/g, "");
        if (!allowedExt.includes(ext)) return json(400, { error: "Unsupported extension" });
        if (typeof action.fileBase64 !== "string" || action.fileBase64.length === 0) {
          return json(400, { error: "Missing file" });
        }
        let bytes: Uint8Array;
        try {
          const bin = atob(action.fileBase64);
          bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        } catch {
          return json(400, { error: "Invalid file encoding" });
        }
        if (bytes.byteLength > 2 * 1024 * 1024) return json(400, { error: "File too large (2MB max)" });
        // Scope path to caller's uid so users can never overwrite another user's logos.
        const path = `${uid}/logo-${Date.now()}.${ext}`;
        const { error: upErr } = await db.storage
          .from("project-logos")
          .upload(path, bytes, { contentType: action.contentType, upsert: false });
        if (upErr) return json(400, { error: upErr.message });
        const { data: pub } = db.storage.from("project-logos").getPublicUrl(path);
        return json(200, { url: pub.publicUrl, path });
      }

      case "feedback.submit": {
        const a = action as Extract<Action, { type: "feedback.submit" }>;
        const msg = (a.message || "").trim();
        if (!msg) return json(400, { error: "Message required" });
        if (msg.length > 5000) return json(400, { error: "Message too long" });
        const cat = (a.category || "general").trim().slice(0, 40);
        const { data, error } = await db.from("feedback").insert({
          user_id: uid,
          user_email: email || null,
          category: cat,
          message: msg,
        }).select("id").single();
        if (error) return json(400, { error: error.message });
        return json(200, { ok: true, id: data?.id });
      }

      case "feedback.listMine": {
        const { data, error } = await db.from("feedback")
          .select("*").eq("user_id", uid).order("created_at", { ascending: false });
        if (error) return json(400, { error: error.message });
        return json(200, { rows: data || [] });
      }

      case "feedback.listAll": {
        if (!isAdmin) return json(403, { error: "Admin only" });
        const a = action as Extract<Action, { type: "feedback.listAll" }>;
        let q = db.from("feedback").select("*").order("created_at", { ascending: false });
        if (a.status) q = q.eq("status", a.status);
        const { data, error } = await q;
        if (error) return json(400, { error: error.message });
        return json(200, { rows: data || [] });
      }

      case "feedback.respond": {
        if (!isAdmin) return json(403, { error: "Admin only" });
        const a = action as Extract<Action, { type: "feedback.respond" }>;
        const patch: Record<string, unknown> = {};
        if (typeof a.admin_response === "string") {
          patch.admin_response = a.admin_response.slice(0, 5000);
          patch.responded_at = new Date().toISOString();
        }
        if (a.status && ["open", "in_progress", "resolved", "closed"].includes(a.status)) {
          patch.status = a.status;
        }
        if (Object.keys(patch).length === 0) return json(400, { error: "No changes" });
        const { error } = await db.from("feedback").update(patch).eq("id", a.id);
        if (error) return json(400, { error: error.message });
        return json(200, { ok: true });
      }

      case "seo.list": {
        if (!isAdmin) return json(403, { error: "Admin only" });
        const { data, error } = await db
          .from("seo_keywords")
          .select("*")
          .order("created_at", { ascending: false });
        if (error) return json(400, { error: error.message });
        return json(200, { rows: data || [] });
      }

      case "seo.upsert": {
        if (!isAdmin) return json(403, { error: "Admin only" });
        const a = action as Extract<Action, { type: "seo.upsert" }>;
        const keyword = (a.keyword || "").trim().slice(0, 200);
        if (!keyword) return json(400, { error: "Keyword required" });
        const allowedPriority = ["low", "medium", "high"];
        const allowedStatus = ["tracking", "ranking", "needs_content", "archived"];
        const patch: Record<string, unknown> = {
          keyword,
          target_url: a.target_url ? a.target_url.slice(0, 500) : null,
          priority: allowedPriority.includes(a.priority || "") ? a.priority : "medium",
          status: allowedStatus.includes(a.status || "") ? a.status : "tracking",
          current_position: typeof a.current_position === "number" ? a.current_position : null,
          notes: a.notes ? a.notes.slice(0, 2000) : null,
        };
        if (a.id) {
          const { error } = await db.from("seo_keywords").update(patch).eq("id", a.id);
          if (error) return json(400, { error: error.message });
          return json(200, { ok: true, id: a.id });
        }
        const { data, error } = await db
          .from("seo_keywords")
          .insert({ ...patch, created_by: uid })
          .select("id")
          .single();
        if (error) return json(400, { error: error.message });
        return json(200, { ok: true, id: data.id });
      }

      case "seo.delete": {
        if (!isAdmin) return json(403, { error: "Admin only" });
        const a = action as Extract<Action, { type: "seo.delete" }>;
        const { error } = await db.from("seo_keywords").delete().eq("id", a.id);
        if (error) return json(400, { error: error.message });
        return json(200, { ok: true });
      }

      case "seo.suggestTopics": {
        if (!isAdmin) return json(403, { error: "Admin only" });
        const a = action as Extract<Action, { type: "seo.suggestTopics" }>;
        const keyword = (a.keyword || "").trim().slice(0, 200);
        if (!keyword) return json(400, { error: "Keyword required" });
        const count = Math.min(Math.max(a.count || 6, 3), 10);
        const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
        if (!LOVABLE_API_KEY) return json(500, { error: "LOVABLE_API_KEY not configured" });

        const system = `You are an SEO strategist for UserOath, a SaaS that helps founders validate ideas with paid waitlists. Generate ${count} blog post ideas that target the given keyword and would realistically rank on Google. Each idea must include:
- a click-worthy SEO title (<=65 chars) using the keyword naturally
- a primary search intent (informational, commercial, transactional, navigational)
- a difficulty estimate (easy, medium, hard) based on how competitive the term is
- 3-5 related long-tail keywords to weave into the post
- a one-sentence angle explaining what unique perspective the post will take.`;

        const tool = {
          type: "function",
          function: {
            name: "return_ideas",
            description: "Return blog post ideas optimized for the keyword.",
            parameters: {
              type: "object",
              properties: {
                ideas: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      title: { type: "string" },
                      intent: { type: "string" },
                      difficulty: { type: "string" },
                      related_keywords: { type: "array", items: { type: "string" } },
                      angle: { type: "string" },
                    },
                    required: ["title", "intent", "difficulty", "related_keywords", "angle"],
                    additionalProperties: false,
                  },
                },
              },
              required: ["ideas"],
              additionalProperties: false,
            },
          },
        };

        const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${LOVABLE_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: [
              { role: "system", content: system },
              { role: "user", content: `Target keyword: "${keyword}". Generate ${count} ranked blog ideas.` },
            ],
            tools: [tool],
            tool_choice: { type: "function", function: { name: "return_ideas" } },
          }),
        });

        if (!aiRes.ok) {
          if (aiRes.status === 429) return json(429, { error: "AI rate-limited. Try again in a minute." });
          if (aiRes.status === 402) return json(402, { error: "AI credits exhausted. Add credits in Settings → Workspace → Usage." });
          const t = await aiRes.text();
          console.error("AI gateway error", aiRes.status, t);
          return json(500, { error: "AI generation failed" });
        }
        const data = await aiRes.json();
        const call = data?.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
        if (!call) return json(500, { error: "AI returned no ideas" });
        let parsed: any;
        try { parsed = JSON.parse(call); } catch { return json(500, { error: "AI returned invalid JSON" }); }
        return json(200, { ideas: Array.isArray(parsed.ideas) ? parsed.ideas : [] });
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