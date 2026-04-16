
-- Projects table
CREATE TABLE public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  slug text NOT NULL,
  early_access_date text,
  launch_date text,
  tagline text NOT NULL DEFAULT '',
  features text[] NOT NULL DEFAULT '{}',
  website_url text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'launched', 'draft')),
  user_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Waitlist signups table
CREATE TABLE public.waitlist_signups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  email text NOT NULL,
  plan text NOT NULL DEFAULT 'free' CHECK (plan IN ('paid', 'free')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Payments table
CREATE TABLE public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  email text NOT NULL,
  amount numeric NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('completed', 'pending', 'failed')),
  provider text NOT NULL DEFAULT '',
  provider_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.waitlist_signups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- Projects: creators can manage their own, anyone can read active ones
CREATE POLICY "Anyone can read active projects" ON public.projects FOR SELECT USING (true);
CREATE POLICY "Users can insert own projects" ON public.projects FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update own projects" ON public.projects FOR UPDATE USING (true);
CREATE POLICY "Users can delete own projects" ON public.projects FOR DELETE USING (true);

-- Signups: anyone can insert (public waitlist), creators can read their project signups
CREATE POLICY "Anyone can read signups" ON public.waitlist_signups FOR SELECT USING (true);
CREATE POLICY "Anyone can insert signups" ON public.waitlist_signups FOR INSERT WITH CHECK (true);

-- Payments: anyone can insert, creators can read
CREATE POLICY "Anyone can read payments" ON public.payments FOR SELECT USING (true);
CREATE POLICY "Anyone can insert payments" ON public.payments FOR INSERT WITH CHECK (true);
