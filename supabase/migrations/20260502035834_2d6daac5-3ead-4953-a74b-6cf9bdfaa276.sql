-- Lock down public write access on sensitive tables.
-- All privileged writes now go through edge functions that verify
-- a Firebase ID token and check ownership/admin role server-side,
-- using the service role (which bypasses RLS).

-- projects
DROP POLICY IF EXISTS "Users can insert own projects" ON public.projects;
DROP POLICY IF EXISTS "Users can update own projects" ON public.projects;
DROP POLICY IF EXISTS "Users can delete own projects" ON public.projects;

-- custom_domains
DROP POLICY IF EXISTS "Anyone can insert custom domains" ON public.custom_domains;
DROP POLICY IF EXISTS "Anyone can update custom domains" ON public.custom_domains;
DROP POLICY IF EXISTS "Anyone can delete custom domains" ON public.custom_domains;

-- blog_posts
DROP POLICY IF EXISTS "Anyone can insert posts" ON public.blog_posts;
DROP POLICY IF EXISTS "Anyone can update posts" ON public.blog_posts;
DROP POLICY IF EXISTS "Anyone can delete posts" ON public.blog_posts;
DROP POLICY IF EXISTS "Authors can read all posts" ON public.blog_posts;

-- withdrawal_requests: block ALL direct public access
DROP POLICY IF EXISTS "Anyone can read withdrawal requests" ON public.withdrawal_requests;
DROP POLICY IF EXISTS "Anyone can insert withdrawal requests" ON public.withdrawal_requests;
DROP POLICY IF EXISTS "Anyone can update withdrawal requests" ON public.withdrawal_requests;

-- broadcast_emails
DROP POLICY IF EXISTS "Anyone can insert broadcasts" ON public.broadcast_emails;
DROP POLICY IF EXISTS "Anyone can update broadcasts" ON public.broadcast_emails;