
CREATE TABLE IF NOT EXISTS public.waitlist_broadcasts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID,
  project_name TEXT,
  sender_user_id TEXT,
  sender_name TEXT,
  sender_email TEXT,
  reply_to_email TEXT,
  subject TEXT NOT NULL,
  body_html TEXT,
  target TEXT,
  recipient_count INTEGER NOT NULL DEFAULT 0,
  success_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.waitlist_broadcasts ENABLE ROW LEVEL SECURITY;

-- No client-side policies: only the service role (edge functions) can read/write.
CREATE INDEX IF NOT EXISTS idx_waitlist_broadcasts_created_at ON public.waitlist_broadcasts (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_waitlist_broadcasts_project_id ON public.waitlist_broadcasts (project_id);
CREATE INDEX IF NOT EXISTS idx_waitlist_broadcasts_sender ON public.waitlist_broadcasts (sender_user_id);
