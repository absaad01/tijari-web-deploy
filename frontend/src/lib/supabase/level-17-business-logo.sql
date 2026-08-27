-- =========================================================
-- TIJARI LEVEL 17: BUSINESS LOGO
-- =========================================================
-- Free on every plan (Absaad's call — not tied to storage_limit_mb,
-- which stays unused for now until something else needs it, like
-- product images later).
--
-- Uploads go through a server action using the admin client after
-- requireUser() already confirmed the caller owns that business, so
-- storage writes don't need to trust client-side RLS. Only a public
-- SELECT policy is needed so the logo can be displayed in <img> tags
-- and on printed receipts without auth.

alter table public.businesses
add column if not exists logo_url text;

insert into storage.buckets (id, name, public)
values ('business-logos', 'business-logos', true)
on conflict (id) do nothing;

drop policy if exists "business_logos_public_read" on storage.objects;
create policy "business_logos_public_read"
on storage.objects
for select
to public
using (bucket_id = 'business-logos');
