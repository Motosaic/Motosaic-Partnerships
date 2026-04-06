-- Motosaic Partnerships schema
create extension if not exists pgcrypto;

create table if not exists public.partners (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  first_name text not null,
  last_name text not null,
  role text not null,
  dealership_name text not null,
  email text not null,
  phone text not null,
  address_line1 text,
  address_line2 text,
  city text not null,
  state text not null,
  zip text not null,
  brands text[] not null default '{}',
  ships_out_of_state boolean not null default false,
  id_verification_method text,
  wants_pricing_deals boolean not null default false,
  notes text
);

create unique index if not exists partners_email_key on public.partners (lower(email));
create index if not exists partners_zip_idx on public.partners (zip);
create index if not exists partners_state_idx on public.partners (state);
create index if not exists partners_brands_gin on public.partners using gin (brands);

-- Admin allowlist
create table if not exists public.admins (
  email text primary key
);

-- RLS
alter table public.partners enable row level security;
alter table public.admins enable row level security;

-- Anyone (anon) can submit a new partner row
drop policy if exists "anon insert partners" on public.partners;
create policy "anon insert partners" on public.partners
  for insert to anon, authenticated
  with check (true);

-- Only admins can read/update/delete partners
drop policy if exists "admins read partners" on public.partners;
create policy "admins read partners" on public.partners
  for select to authenticated
  using (exists (select 1 from public.admins a where lower(a.email) = lower(auth.jwt() ->> 'email')));

drop policy if exists "admins update partners" on public.partners;
create policy "admins update partners" on public.partners
  for update to authenticated
  using (exists (select 1 from public.admins a where lower(a.email) = lower(auth.jwt() ->> 'email')));

drop policy if exists "admins delete partners" on public.partners;
create policy "admins delete partners" on public.partners
  for delete to authenticated
  using (exists (select 1 from public.admins a where lower(a.email) = lower(auth.jwt() ->> 'email')));

-- Admins table: only admins can read it
drop policy if exists "admins read admins" on public.admins;
create policy "admins read admins" on public.admins
  for select to authenticated
  using (exists (select 1 from public.admins a where lower(a.email) = lower(auth.jwt() ->> 'email')));

-- Seed: REPLACE this email with your Google email before running
-- insert into public.admins (email) values ('you@example.com') on conflict do nothing;
