-- Blog posts authored from the admin panel.
-- Public can SELECT only published posts; anyone can manage (no auth role table yet,
-- the admin panel route is gated on the client).
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text not null default '',
  body_html text not null default '',
  cover_image_url text,
  author_name text not null default 'UserOath Team',
  author_id text,
  status text not null default 'draft', -- 'draft' | 'published'
  reading_time text not null default '3 min read',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists blog_posts_status_published_at_idx
  on public.blog_posts (status, published_at desc);

create index if not exists blog_posts_slug_idx
  on public.blog_posts (slug);

alter table public.blog_posts enable row level security;

drop policy if exists "Anyone can read published posts" on public.blog_posts;
create policy "Anyone can read published posts"
  on public.blog_posts for select
  using (status = 'published');

drop policy if exists "Authors can read all posts" on public.blog_posts;
create policy "Authors can read all posts"
  on public.blog_posts for select
  using (true);

drop policy if exists "Anyone can insert posts" on public.blog_posts;
create policy "Anyone can insert posts"
  on public.blog_posts for insert
  with check (true);

drop policy if exists "Anyone can update posts" on public.blog_posts;
create policy "Anyone can update posts"
  on public.blog_posts for update
  using (true);

drop policy if exists "Anyone can delete posts" on public.blog_posts;
create policy "Anyone can delete posts"
  on public.blog_posts for delete
  using (true);

drop trigger if exists set_updated_at_blog_posts on public.blog_posts;
create trigger set_updated_at_blog_posts
  before update on public.blog_posts
  for each row execute function public.update_updated_at_column();

-- Broadcast email log (so we know what was sent and to whom)
create table if not exists public.broadcast_emails (
  id uuid primary key default gen_random_uuid(),
  subject text not null,
  body_html text not null,
  audience text not null, -- 'all_users' | 'waitlist_creators' | 'all_subscribers'
  recipient_count integer not null default 0,
  status text not null default 'pending', -- 'pending' | 'sent' | 'failed'
  resend_broadcast_id text,
  error_message text,
  sender_id text,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

alter table public.broadcast_emails enable row level security;

drop policy if exists "Anyone can read broadcasts" on public.broadcast_emails;
create policy "Anyone can read broadcasts"
  on public.broadcast_emails for select using (true);

drop policy if exists "Anyone can insert broadcasts" on public.broadcast_emails;
create policy "Anyone can insert broadcasts"
  on public.broadcast_emails for insert with check (true);

drop policy if exists "Anyone can update broadcasts" on public.broadcast_emails;
create policy "Anyone can update broadcasts"
  on public.broadcast_emails for update using (true);
