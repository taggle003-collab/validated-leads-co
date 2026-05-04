-- Drop public SELECT policies on sensitive tables
DROP POLICY IF EXISTS "Anyone can read signups" ON public.waitlist_signups;
DROP POLICY IF EXISTS "Anyone can read payments" ON public.payments;
DROP POLICY IF EXISTS "Anyone can read broadcasts" ON public.broadcast_emails;
DROP POLICY IF EXISTS "Anyone can read broadcast events" ON public.broadcast_events;
DROP POLICY IF EXISTS "Anyone can read custom domains" ON public.custom_domains;

-- Ensure RLS still enabled (no-op if already)
ALTER TABLE public.waitlist_signups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.broadcast_emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.broadcast_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.custom_domains ENABLE ROW LEVEL SECURITY;

-- Public RPC: resolve hostname -> project_id without exposing the verification token.
CREATE OR REPLACE FUNCTION public.get_project_id_for_hostname(p_hostname text)
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT project_id
  FROM public.custom_domains
  WHERE domain = lower(p_hostname)
    AND verified = true
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.get_project_id_for_hostname(text) TO anon, authenticated;
