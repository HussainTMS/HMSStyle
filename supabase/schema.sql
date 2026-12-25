-- HMSstyle database setup.
-- Paste this whole file into Supabase > SQL Editor > New query, then press "Run".

-- 1. Artworks -------------------------------------------------------------
create table if not exists public.artworks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  medium text,              -- e.g. "Oil on canvas"
  dimensions text,          -- e.g. "60 x 90 cm"
  year int,
  price numeric(10,2),      -- in CA$; leave empty for "Price on request"
  image_url text not null,
  image_path text,          -- path inside the storage bucket (used when deleting)
  sold boolean not null default false,
  published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.artworks enable row level security;

-- Anyone can see published artworks.
drop policy if exists "Public can view published artworks" on public.artworks;
create policy "Public can view published artworks"
  on public.artworks for select
  using (published = true or auth.role() = 'authenticated');

-- Only the signed-in owner can add / change / remove artworks.
drop policy if exists "Owner can manage artworks" on public.artworks;
create policy "Owner can manage artworks"
  on public.artworks for all
  to authenticated
  using (true) with check (true);

-- 2. Purchase requests (a backup copy of every emailed request) -----------
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  artwork_id uuid references public.artworks(id) on delete set null,
  artwork_title text,
  name text not null,
  email text not null,
  phone text,
  message text,
  created_at timestamptz not null default now()
);

alter table public.inquiries enable row level security;

drop policy if exists "Anyone can send a request" on public.inquiries;
create policy "Anyone can send a request"
  on public.inquiries for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Owner can read requests" on public.inquiries;
create policy "Owner can read requests"
  on public.inquiries for select
  to authenticated
  using (true);

-- 3. Table permissions ---------------------------------------------------
-- Newer Supabase projects don't grant these by default. The row security
-- rules above still decide which rows each visitor can see or change.
grant usage on schema public to anon, authenticated;
grant select on public.artworks to anon;
grant select, insert, update, delete on public.artworks to authenticated;
grant insert on public.inquiries to anon;
grant select, insert on public.inquiries to authenticated;

-- 4. Image storage --------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('artworks', 'artworks', true)
on conflict (id) do nothing;

drop policy if exists "Public can view artwork images" on storage.objects;
create policy "Public can view artwork images"
  on storage.objects for select
  using (bucket_id = 'artworks');

drop policy if exists "Owner can upload artwork images" on storage.objects;
create policy "Owner can upload artwork images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'artworks');

drop policy if exists "Owner can update artwork images" on storage.objects;
create policy "Owner can update artwork images"
  on storage.objects for update to authenticated
  using (bucket_id = 'artworks');

drop policy if exists "Owner can delete artwork images" on storage.objects;
create policy "Owner can delete artwork images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'artworks');

-- IMPORTANT: in Supabase > Authentication > Sign In / Providers, turn OFF
-- "Allow new users to sign up", then add yourself under Authentication > Users.
-- That way you are the only person who can log in to the admin area.
