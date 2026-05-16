-- Lock down creator_subscriptions: remove public-read policy
DROP POLICY IF EXISTS "Subscriptions are readable" ON public.creator_subscriptions;

-- Lock down project-logos storage: remove permissive policies.
-- Files remain publicly viewable via direct CDN URLs (public bucket).
-- All writes will go through the secure-write edge function (service role).
DROP POLICY IF EXISTS "Public read project logos" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can upload project logos" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can update project logos" ON storage.objects;