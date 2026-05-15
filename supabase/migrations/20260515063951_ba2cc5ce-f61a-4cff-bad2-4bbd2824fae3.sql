
CREATE TABLE public.creator_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL UNIQUE,
  plan text NOT NULL DEFAULT 'free' CHECK (plan IN ('free','pro','lifetime')),
  waitlist_limit integer NOT NULL DEFAULT 1,
  status text NOT NULL DEFAULT 'active',
  dodo_payment_id text,
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.creator_subscriptions ENABLE ROW LEVEL SECURITY;

-- Public read so the client can fetch its own plan; writes are blocked (service role bypasses RLS).
CREATE POLICY "Subscriptions are readable"
  ON public.creator_subscriptions
  FOR SELECT
  USING (true);

CREATE TRIGGER update_creator_subscriptions_updated_at
  BEFORE UPDATE ON public.creator_subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_creator_subscriptions_user_id ON public.creator_subscriptions(user_id);
