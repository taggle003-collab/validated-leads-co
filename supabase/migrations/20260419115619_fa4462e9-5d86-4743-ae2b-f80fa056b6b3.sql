-- Custom domains for waitlist projects
CREATE TABLE public.custom_domains (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  domain TEXT NOT NULL UNIQUE,
  verification_token TEXT NOT NULL DEFAULT encode(gen_random_bytes(16), 'hex'),
  verified BOOLEAN NOT NULL DEFAULT false,
  verified_at TIMESTAMP WITH TIME ZONE,
  last_checked_at TIMESTAMP WITH TIME ZONE,
  last_error TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_custom_domains_project ON public.custom_domains(project_id);
CREATE INDEX idx_custom_domains_domain ON public.custom_domains(domain);

ALTER TABLE public.custom_domains ENABLE ROW LEVEL SECURITY;

-- Permissive policies (matches the pattern used by projects table while real auth is being wired up)
CREATE POLICY "Anyone can read custom domains" ON public.custom_domains FOR SELECT USING (true);
CREATE POLICY "Anyone can insert custom domains" ON public.custom_domains FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update custom domains" ON public.custom_domains FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete custom domains" ON public.custom_domains FOR DELETE USING (true);
