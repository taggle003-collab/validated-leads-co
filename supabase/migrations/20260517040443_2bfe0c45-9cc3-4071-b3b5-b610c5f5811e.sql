
-- 1) Remove public INSERT on payments; writes go through secure-write (service role bypasses RLS)
DROP POLICY IF EXISTS "Anyone can insert payments" ON public.payments;

-- Explicit deny for anon/authenticated clients
CREATE POLICY "Deny all client access" ON public.payments
  AS PERMISSIVE FOR ALL TO anon, authenticated
  USING (false) WITH CHECK (false);

-- 2) Restrict storage.objects writes for project-logos bucket to service role only
DROP POLICY IF EXISTS "Deny client writes to project-logos" ON storage.objects;
CREATE POLICY "Deny client writes to project-logos" ON storage.objects
  AS RESTRICTIVE FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id <> 'project-logos');

DROP POLICY IF EXISTS "Deny client updates to project-logos" ON storage.objects;
CREATE POLICY "Deny client updates to project-logos" ON storage.objects
  AS RESTRICTIVE FOR UPDATE TO anon, authenticated
  USING (bucket_id <> 'project-logos') WITH CHECK (bucket_id <> 'project-logos');

DROP POLICY IF EXISTS "Deny client deletes to project-logos" ON storage.objects;
CREATE POLICY "Deny client deletes to project-logos" ON storage.objects
  AS RESTRICTIVE FOR DELETE TO anon, authenticated
  USING (bucket_id <> 'project-logos');
