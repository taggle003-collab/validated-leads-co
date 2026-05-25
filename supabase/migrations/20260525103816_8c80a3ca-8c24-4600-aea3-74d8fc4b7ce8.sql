
CREATE TABLE IF NOT EXISTS public.broadcast_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NULL,
  project_name TEXT NULL,
  sender_user_id TEXT NULL,
  sender_name TEXT NULL,
  sender_email TEXT NULL,
  from_address TEXT NULL,
  reply_to_email TEXT NULL,
  subject TEXT NULL,
  target TEXT NULL,
  recipient_count INTEGER NULL,
  decision TEXT NOT NULL CHECK (decision IN ('accepted','rejected')),
  reason TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.broadcast_consents ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_broadcast_consents_created_at ON public.broadcast_consents (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_broadcast_consents_sender_user_id ON public.broadcast_consents (sender_user_id);
