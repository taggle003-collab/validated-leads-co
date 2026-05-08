create unique index if not exists payments_provider_provider_id_unique
on public.payments (provider, provider_id)
where provider_id is not null;

create unique index if not exists waitlist_signups_project_email_unique
on public.waitlist_signups (project_id, lower(email));