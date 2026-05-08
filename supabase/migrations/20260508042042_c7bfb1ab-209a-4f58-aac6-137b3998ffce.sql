create unique index if not exists waitlist_signups_project_email_exact_unique
on public.waitlist_signups (project_id, email);