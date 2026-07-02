-- =====================================================================
-- CONSOLIDATED SECURITY HARDENING
-- =====================================================================
-- This migration is idempotent and re-asserts the intended Row Level
-- Security posture for every table. Applying it guarantees the
-- locked-down state on the live database regardless of which earlier
-- migrations have already run.
--
-- Model:
--   * All privileged reads/writes go through edge functions that verify
--     a Firebase ID token + ownership/admin role and use the service
--     role (which bypasses RLS).
--   * anon / authenticated Postgrest clients get NO direct access to
--     sensitive tables ("Deny all client access").
--   * A small set of intentionally-public write endpoints remain open:
--       - waitlist_signups  : INSERT only, and only plan = 'free'
--       - newsletter_subscribers : INSERT only (subscribe)
--       - cookie_consent_log : INSERT only (analytics)
--       - visitor_pageviews  : INSERT only (analytics)
--   * blog_posts remains publicly readable for PUBLISHED posts only.
-- =====================================================================

-- Ensure RLS is enabled everywhere -----------------------------------
ALTER TABLE public.projects            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.waitlist_signups    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.custom_domains      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.withdrawal_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.broadcast_emails    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.broadcast_events    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creator_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seo_keywords        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.waitlist_broadcasts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.broadcast_consents  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cookie_consent_log  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visitor_pageviews   ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------
-- PROJECTS: no direct client access. Public reads use the SECURITY
-- DEFINER RPCs get_public_project_by_slug / _by_id.
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Anyone can read active projects" ON public.projects;
DROP POLICY IF EXISTS "Users can insert own projects"   ON public.projects;
DROP POLICY IF EXISTS "Users can update own projects"   ON public.projects;
DROP POLICY IF EXISTS "Users can delete own projects"   ON public.projects;
DROP POLICY IF EXISTS "Deny all client access on projects" ON public.projects;
DROP POLICY IF EXISTS "Deny all client access"          ON public.projects;
CREATE POLICY "Deny all client access on projects"
  ON public.projects AS PERMISSIVE FOR ALL
  TO anon, authenticated USING (false) WITH CHECK (false);

-- ---------------------------------------------------------------------
-- WAITLIST_SIGNUPS: public may INSERT, but ONLY plan = 'free'.
-- Paid signups are written exclusively by the Dodo webhook /
-- sync-dodo-payment functions using the service role (bypasses RLS).
-- No SELECT/UPDATE/DELETE for clients (owner reads go via secure-write).
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Anyone can read signups"   ON public.waitlist_signups;
DROP POLICY IF EXISTS "Anyone can insert signups" ON public.waitlist_signups;
DROP POLICY IF EXISTS "Public can insert free signups" ON public.waitlist_signups;
CREATE POLICY "Public can insert free signups"
  ON public.waitlist_signups AS PERMISSIVE FOR INSERT
  TO anon, authenticated
  WITH CHECK (plan = 'free');

-- ---------------------------------------------------------------------
-- PAYMENTS: fully locked down.
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Anyone can read payments"   ON public.payments;
DROP POLICY IF EXISTS "Anyone can insert payments" ON public.payments;
DROP POLICY IF EXISTS "Deny all client access"     ON public.payments;
CREATE POLICY "Deny all client access"
  ON public.payments AS PERMISSIVE FOR ALL
  TO anon, authenticated USING (false) WITH CHECK (false);

-- ---------------------------------------------------------------------
-- CUSTOM_DOMAINS: fully locked down.
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Anyone can read custom domains"   ON public.custom_domains;
DROP POLICY IF EXISTS "Anyone can insert custom domains" ON public.custom_domains;
DROP POLICY IF EXISTS "Anyone can update custom domains" ON public.custom_domains;
DROP POLICY IF EXISTS "Anyone can delete custom domains" ON public.custom_domains;
DROP POLICY IF EXISTS "Deny all client access"           ON public.custom_domains;
CREATE POLICY "Deny all client access"
  ON public.custom_domains AS PERMISSIVE FOR ALL
  TO anon, authenticated USING (false) WITH CHECK (false);

-- ---------------------------------------------------------------------
-- WITHDRAWAL_REQUESTS: fully locked down.
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Anyone can read withdrawal requests"   ON public.withdrawal_requests;
DROP POLICY IF EXISTS "Anyone can insert withdrawal requests" ON public.withdrawal_requests;
DROP POLICY IF EXISTS "Anyone can update withdrawal requests" ON public.withdrawal_requests;
DROP POLICY IF EXISTS "Deny all client access"                ON public.withdrawal_requests;
CREATE POLICY "Deny all client access"
  ON public.withdrawal_requests AS PERMISSIVE FOR ALL
  TO anon, authenticated USING (false) WITH CHECK (false);

-- ---------------------------------------------------------------------
-- BLOG_POSTS: public may read PUBLISHED posts only. No client writes.
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Authors can read all posts"    ON public.blog_posts;
DROP POLICY IF EXISTS "Anyone can insert posts"       ON public.blog_posts;
DROP POLICY IF EXISTS "Anyone can update posts"       ON public.blog_posts;
DROP POLICY IF EXISTS "Anyone can delete posts"       ON public.blog_posts;
DROP POLICY IF EXISTS "Anyone can read published posts" ON public.blog_posts;
CREATE POLICY "Anyone can read published posts"
  ON public.blog_posts FOR SELECT
  USING (status = 'published');

-- ---------------------------------------------------------------------
-- BROADCAST_EMAILS / BROADCAST_EVENTS: fully locked down.
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Anyone can read broadcasts"      ON public.broadcast_emails;
DROP POLICY IF EXISTS "Anyone can insert broadcasts"    ON public.broadcast_emails;
DROP POLICY IF EXISTS "Anyone can update broadcasts"    ON public.broadcast_emails;
DROP POLICY IF EXISTS "Deny all client access"          ON public.broadcast_emails;
CREATE POLICY "Deny all client access"
  ON public.broadcast_emails AS PERMISSIVE FOR ALL
  TO anon, authenticated USING (false) WITH CHECK (false);

DROP POLICY IF EXISTS "Anyone can read broadcast events" ON public.broadcast_events;
DROP POLICY IF EXISTS "Deny all client access"           ON public.broadcast_events;
CREATE POLICY "Deny all client access"
  ON public.broadcast_events AS PERMISSIVE FOR ALL
  TO anon, authenticated USING (false) WITH CHECK (false);

-- ---------------------------------------------------------------------
-- NEWSLETTER_SUBSCRIBERS: public may INSERT (subscribe) only.
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Anyone can subscribe" ON public.newsletter_subscribers;
CREATE POLICY "Anyone can subscribe"
  ON public.newsletter_subscribers FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- ---------------------------------------------------------------------
-- USER_ROLES: service role only. Never accessible to clients.
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Deny all client access" ON public.user_roles;
CREATE POLICY "Deny all client access"
  ON public.user_roles AS PERMISSIVE FOR ALL
  TO anon, authenticated USING (false) WITH CHECK (false);

-- ---------------------------------------------------------------------
-- CREATOR_SUBSCRIPTIONS: locked down (plan read via secure-write).
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Subscriptions are readable"                     ON public.creator_subscriptions;
DROP POLICY IF EXISTS "Deny all client access to creator_subscriptions" ON public.creator_subscriptions;
CREATE POLICY "Deny all client access to creator_subscriptions"
  ON public.creator_subscriptions AS RESTRICTIVE FOR ALL
  TO anon, authenticated USING (false) WITH CHECK (false);

-- ---------------------------------------------------------------------
-- ADMIN_NOTIFICATIONS / FEEDBACK / SEO_KEYWORDS: locked down.
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Deny all client access" ON public.admin_notifications;
CREATE POLICY "Deny all client access"
  ON public.admin_notifications AS PERMISSIVE FOR ALL
  TO anon, authenticated USING (false) WITH CHECK (false);

DROP POLICY IF EXISTS "Deny all client access" ON public.feedback;
CREATE POLICY "Deny all client access"
  ON public.feedback AS PERMISSIVE FOR ALL
  TO anon, authenticated USING (false) WITH CHECK (false);

DROP POLICY IF EXISTS "Deny all client access" ON public.seo_keywords;
CREATE POLICY "Deny all client access"
  ON public.seo_keywords AS PERMISSIVE FOR ALL
  TO anon, authenticated USING (false) WITH CHECK (false);

-- ---------------------------------------------------------------------
-- WAITLIST_BROADCASTS / BROADCAST_CONSENTS: locked down.
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Deny all client access" ON public.waitlist_broadcasts;
CREATE POLICY "Deny all client access"
  ON public.waitlist_broadcasts AS RESTRICTIVE FOR ALL
  TO anon, authenticated USING (false) WITH CHECK (false);

DROP POLICY IF EXISTS "Deny all client access" ON public.broadcast_consents;
CREATE POLICY "Deny all client access"
  ON public.broadcast_consents AS RESTRICTIVE FOR ALL
  TO anon, authenticated USING (false) WITH CHECK (false);

-- ---------------------------------------------------------------------
-- COOKIE_CONSENT_LOG / VISITOR_PAGEVIEWS: public may INSERT only.
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Anyone can log consent" ON public.cookie_consent_log;
CREATE POLICY "Anyone can log consent"
  ON public.cookie_consent_log FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can log pageviews" ON public.visitor_pageviews;
CREATE POLICY "Anyone can log pageviews"
  ON public.visitor_pageviews FOR INSERT
  TO anon, authenticated WITH CHECK (true);
