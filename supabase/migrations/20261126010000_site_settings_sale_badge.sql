-- Third independent switch: the homepage hero "20% off signed copies" badge
-- (takes the hero badge slot after the Kindle free days; date-gated in
-- src/lib/sale.ts getHeroBadge). Missing row / read failure = on, in code.
insert into public.site_settings (key, value) values
  ('sale_badge', 'true'::jsonb)
on conflict (key) do nothing;
