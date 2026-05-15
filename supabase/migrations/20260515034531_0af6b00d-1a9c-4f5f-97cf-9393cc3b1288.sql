-- Cookie consent decisions log
CREATE TABLE public.cookie_consent_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_id text,
  decision text NOT NULL CHECK (decision IN ('accepted','rejected')),
  user_agent text,
  path text,
  referrer text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.cookie_consent_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can log consent" ON public.cookie_consent_log
  FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE INDEX idx_cookie_consent_log_created ON public.cookie_consent_log(created_at DESC);

-- Cookie-based visitor pageview tracking
CREATE TABLE public.visitor_pageviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_id text NOT NULL,
  path text NOT NULL,
  referrer text,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.visitor_pageviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can log pageviews" ON public.visitor_pageviews
  FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE INDEX idx_visitor_pageviews_visitor ON public.visitor_pageviews(visitor_id);
CREATE INDEX idx_visitor_pageviews_created ON public.visitor_pageviews(created_at DESC);
CREATE INDEX idx_visitor_pageviews_path ON public.visitor_pageviews(path);