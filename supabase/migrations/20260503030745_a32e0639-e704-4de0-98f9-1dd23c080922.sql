
-- Scheduling on blog posts
ALTER TABLE public.blog_posts
  ADD COLUMN IF NOT EXISTS scheduled_for timestamptz;

CREATE INDEX IF NOT EXISTS idx_blog_posts_scheduled
  ON public.blog_posts (scheduled_for)
  WHERE status = 'draft' AND scheduled_for IS NOT NULL;

-- Newsletter subscribers
CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'active', -- 'active' | 'unsubscribed'
  source text NOT NULL DEFAULT 'signup',
  unsubscribe_token text NOT NULL DEFAULT encode(extensions.gen_random_bytes(24), 'hex'),
  user_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  unsubscribed_at timestamptz
);

ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can subscribe"
  ON public.newsletter_subscribers FOR INSERT
  WITH CHECK (true);

-- Per-recipient broadcast events for analytics
CREATE TABLE IF NOT EXISTS public.broadcast_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  broadcast_id uuid REFERENCES public.broadcast_emails(id) ON DELETE CASCADE,
  recipient_email text NOT NULL,
  audience_segment text,
  event_type text NOT NULL, -- sent | delivered | opened | clicked | bounced | complained | failed
  resend_email_id text,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_broadcast_events_broadcast ON public.broadcast_events(broadcast_id);
CREATE INDEX IF NOT EXISTS idx_broadcast_events_resend_id ON public.broadcast_events(resend_email_id);

ALTER TABLE public.broadcast_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read broadcast events"
  ON public.broadcast_events FOR SELECT
  USING (true);
