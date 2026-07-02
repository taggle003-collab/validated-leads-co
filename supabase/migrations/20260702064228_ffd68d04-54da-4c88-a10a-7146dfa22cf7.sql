
-- 1. Drop the overly-permissive public SELECT policy
DROP POLICY IF EXISTS "Anyone can read active projects" ON public.projects;

-- 2. Deny all direct client access; reads now go through secure-write / RPC
CREATE POLICY "Deny all client access on projects"
  ON public.projects
  AS PERMISSIVE
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

-- 3. Public single-project lookup by slug (safe columns only, no user_id)
CREATE OR REPLACE FUNCTION public.get_public_project_by_slug(p_slug text)
RETURNS TABLE (
  id uuid,
  name text,
  description text,
  slug text,
  early_access_date text,
  launch_date text,
  tagline text,
  features text[],
  website_url text,
  category text,
  status text,
  logo_url text,
  created_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id, name, description, slug, early_access_date, launch_date,
         tagline, features, website_url, category, status, logo_url, created_at
  FROM public.projects
  WHERE slug = p_slug
    AND status = 'active'
  LIMIT 1;
$$;

-- 4. Public single-project lookup by id
CREATE OR REPLACE FUNCTION public.get_public_project_by_id(p_id uuid)
RETURNS TABLE (
  id uuid,
  name text,
  description text,
  slug text,
  early_access_date text,
  launch_date text,
  tagline text,
  features text[],
  website_url text,
  category text,
  status text,
  logo_url text,
  created_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id, name, description, slug, early_access_date, launch_date,
         tagline, features, website_url, category, status, logo_url, created_at
  FROM public.projects
  WHERE id = p_id
    AND status = 'active'
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.get_public_project_by_slug(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_public_project_by_id(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_project_by_slug(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_public_project_by_id(uuid) TO anon, authenticated;
