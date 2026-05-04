-- Roles
CREATE TYPE public.app_role AS ENUM ('admin', 'creator');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL,
  email text,
  role public.app_role NOT NULL DEFAULT 'creator',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
-- No policies: only the service role (edge functions) can read/write.

-- Seed admin by email; user_id will be backfilled the first time they sign in
-- through secure-write's role lookup. We also set user_id to a sentinel that
-- the edge function recognizes (email match).
INSERT INTO public.user_roles (user_id, email, role)
VALUES ('pending', 'ayayumi986@gmail.com', 'admin')
ON CONFLICT DO NOTHING;
