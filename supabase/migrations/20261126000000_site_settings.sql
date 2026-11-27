-- Site settings Kyler flips in /admin/settings with no deploy.
--   site_theme   -> jsonb string, a theme id from src/components/seasonal/registry.ts
--                   ("none" = off). Unknown values fall back to "none" in code.
--   kindle_badge -> jsonb boolean, the homepage "Free on Kindle" badge
--                   (still date-gated to the KDP free days in src/lib/sale.ts).
-- Public pages read these through /api/site-settings (anon key, read-only).
-- Writes come only from the admin Server Action, which checks the admin
-- session first and then writes as that authenticated user.

create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

insert into public.site_settings (key, value) values
  ('site_theme', '"winter_holidays"'::jsonb),
  ('kindle_badge', 'true'::jsonb)
on conflict (key) do nothing;

alter table public.site_settings enable row level security;

-- Supabase grants anon/authenticated broad defaults; RLS shouldn't be the
-- only barrier (same hardening as insights/orders/chat).
revoke all on public.site_settings from anon, authenticated;
grant select on public.site_settings to anon, authenticated;
grant insert, update on public.site_settings to authenticated;

create policy "Anyone can read site settings"
  on public.site_settings for select to anon, authenticated using (true);
create policy "Admin can insert site settings"
  on public.site_settings for insert to authenticated with check (true);
create policy "Admin can update site settings"
  on public.site_settings for update to authenticated using (true) with check (true);
-- No delete policy for anyone.
