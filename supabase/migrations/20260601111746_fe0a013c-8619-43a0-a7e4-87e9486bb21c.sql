ALTER TABLE public.waitlist_signups ADD COLUMN IF NOT EXISTS visitor_id text;
CREATE INDEX IF NOT EXISTS idx_waitlist_signups_visitor_id ON public.waitlist_signups(visitor_id);
CREATE INDEX IF NOT EXISTS idx_visitor_pageviews_visitor_created ON public.visitor_pageviews(visitor_id, created_at);