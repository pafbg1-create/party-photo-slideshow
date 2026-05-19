-- Party Photo Slideshow schema and policies
-- Run this in the Supabase SQL editor for your project.

create extension if not exists pgcrypto;

create table if not exists public.parties (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  code text not null unique check (code ~ '^[A-Z0-9]{6,12}$'),
  created_at timestamptz not null default now()
);

create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  party_id uuid not null references public.parties(id) on delete cascade,
  storage_path text not null unique,
  public_url text not null,
  approved boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists photos_party_id_created_at_idx
  on public.photos (party_id, created_at desc);

alter table public.parties enable row level security;
alter table public.photos enable row level security;

drop policy if exists "Anyone can create parties" on public.parties;
create policy "Anyone can create parties"
  on public.parties
  for insert
  to anon
  with check (true);

drop policy if exists "Anyone can read parties by code" on public.parties;
create policy "Anyone can read parties by code"
  on public.parties
  for select
  to anon
  using (true);

drop policy if exists "Anyone can add photos" on public.photos;
create policy "Anyone can add photos"
  on public.photos
  for insert
  to anon
  with check (approved = true);

drop policy if exists "Anyone can read approved photos" on public.photos;
create policy "Anyone can read approved photos"
  on public.photos
  for select
  to anon
  using (approved = true);

drop policy if exists "Anyone with admin link can delete photos" on public.photos;
create policy "Anyone with admin link can delete photos"
  on public.photos
  for delete
  to anon
  using (true);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'party-photos',
  'party-photos',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Anyone can view party photos" on storage.objects;
create policy "Anyone can view party photos"
  on storage.objects
  for select
  to anon
  using (bucket_id = 'party-photos');

drop policy if exists "Anyone can upload party photos" on storage.objects;
create policy "Anyone can upload party photos"
  on storage.objects
  for insert
  to anon
  with check (bucket_id = 'party-photos');

drop policy if exists "Anyone with admin link can delete party photos" on storage.objects;
create policy "Anyone with admin link can delete party photos"
  on storage.objects
  for delete
  to anon
  using (bucket_id = 'party-photos');

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'photos'
  ) then
    alter publication supabase_realtime add table public.photos;
  end if;
end $$;
