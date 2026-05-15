
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS logo_url text;

INSERT INTO storage.buckets (id, name, public)
VALUES ('project-logos', 'project-logos', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read project logos" ON storage.objects;
CREATE POLICY "Public read project logos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'project-logos');

DROP POLICY IF EXISTS "Anyone can upload project logos" ON storage.objects;
CREATE POLICY "Anyone can upload project logos"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'project-logos');

DROP POLICY IF EXISTS "Anyone can update project logos" ON storage.objects;
CREATE POLICY "Anyone can update project logos"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'project-logos');
