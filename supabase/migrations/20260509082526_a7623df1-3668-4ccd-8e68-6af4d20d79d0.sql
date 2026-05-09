DROP POLICY IF EXISTS "Anyone can read active projects" ON public.projects;
CREATE POLICY "Anyone can read active projects"
ON public.projects
FOR SELECT
TO public
USING (status = 'active'::text);