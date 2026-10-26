-- La Maison du Viager : schéma initial

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text not null,
  role text not null default 'editor' check (role in ('admin', 'editor')),
  created_at timestamptz not null default now()
);

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid());
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

create table public.listings (
  id bigint generated always as identity primary key,
  ref text not null unique,
  slug text not null,                       -- partie ville de l'URL /viager-{slug}_{ref}.htm
  category text not null check (category in ('viager-libre', 'viager-occupe', 'viager-sans-rente', 'vente-a-terme', 'nue-propriete')),
  label text not null,                      -- ex. « Vente à terme occupée »
  property_kind text,                       -- appartement, maison, local commercial...
  city text not null,
  postal_code text not null,
  region text not null,                     -- slug de région (voir src/lib/regions.ts)
  surface numeric,
  rooms int,
  bedrooms int,
  floor text,
  condition text,
  property_value numeric,
  bouquet numeric not null default 0,
  rente numeric not null default 0,
  age_woman int,
  age_man int,
  description text not null default '',
  video_url text,
  lat double precision,
  lng double precision,
  featured boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.listings (category, published, created_at desc);
create index on public.listings (region, published);

create table public.listing_photos (
  id bigint generated always as identity primary key,
  listing_id bigint not null references public.listings on delete cascade,
  path text not null,                       -- chemin Storage, ou URL absolue pour les photos importées
  alt text not null default '',
  position int not null default 0
);
create index on public.listing_photos (listing_id, position);

-- Pages éditables. Les colonnes *_draft contiennent les modifications non publiées.
create table public.pages (
  key text primary key,
  path text not null,
  label text not null,
  h1 text not null default '',
  body text not null default '',
  meta_title text not null default '',
  meta_description text not null default '',
  draft jsonb,
  updated_at timestamptz not null default now()
);

create table public.home_sections (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('hero', 'text', 'listings', 'categories', 'regions', 'sell')),
  title text not null default '',
  body text not null default '',
  cta_label text not null default '',
  cta_url text not null default '',
  image_path text,
  position int not null default 0,
  visible boolean not null default true,
  draft jsonb
);

create table public.settings (
  id int primary key default 1 check (id = 1),
  phone text not null default '',
  email text not null default '',
  address text not null default '',
  postal_code text not null default '',
  city text not null default '',
  opening_hours jsonb not null default '[]',   -- [{ "day": 1, "open": "09:00", "close": "18:00" }] (1 = lundi)
  closures jsonb not null default '[]',        -- [{ "from": "2026-12-24", "to": "2027-01-02", "label": "Fêtes" }]
  socials jsonb not null default '{}',         -- { "facebook": "https://..." }
  estimation_url text not null default '',
  ga_id text not null default '',
  updated_at timestamptz not null default now()
);

create table public.messages (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  phone text not null default '',
  postal_code text not null default '',
  subject text not null default '',
  message text not null,
  listing_id bigint references public.listings on delete set null,
  ip_hash text not null default '',
  read boolean not null default false
);
create index on public.messages (created_at desc);
create index on public.messages (ip_hash, created_at);

-- RLS
alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.listing_photos enable row level security;
alter table public.pages enable row level security;
alter table public.home_sections enable row level security;
alter table public.settings enable row level security;
alter table public.messages enable row level security;

create policy "profil lisible par soi ou admin" on public.profiles for select using (id = auth.uid() or is_admin());
create policy "profils gérés par admin" on public.profiles for all using (is_admin()) with check (is_admin());

create policy "annonces publiées lisibles" on public.listings for select using (published or is_staff());
create policy "annonces gérées par l'équipe" on public.listings for all using (is_staff()) with check (is_staff());

create policy "photos lisibles" on public.listing_photos for select using (
  is_staff() or exists (select 1 from listings l where l.id = listing_id and l.published)
);
create policy "photos gérées par l'équipe" on public.listing_photos for all using (is_staff()) with check (is_staff());

create policy "pages lisibles" on public.pages for select using (true);
create policy "pages gérées par l'équipe" on public.pages for all using (is_staff()) with check (is_staff());

create policy "sections lisibles" on public.home_sections for select using (true);
create policy "sections gérées par l'équipe" on public.home_sections for all using (is_staff()) with check (is_staff());

create policy "réglages lisibles" on public.settings for select using (true);
create policy "réglages gérés par admin" on public.settings for all using (is_admin()) with check (is_admin());

-- Les messages sont insérés côté serveur (clé service) après validation et anti-spam.
create policy "messages gérés par l'équipe" on public.messages for all using (is_staff()) with check (is_staff());

-- Stockage des images
insert into storage.buckets (id, name, public) values ('photos', 'photos', true) on conflict do nothing;
create policy "photos publiques" on storage.objects for select using (bucket_id = 'photos');
create policy "upload équipe" on storage.objects for insert with check (bucket_id = 'photos' and is_staff());
create policy "modif équipe" on storage.objects for update using (bucket_id = 'photos' and is_staff());
create policy "suppression équipe" on storage.objects for delete using (bucket_id = 'photos' and is_staff());

-- Nombre d'annonces publiées par région (carte de France).
create view public.region_counts as
  select region, count(*)::int as total from public.listings where published group by region;
grant select on public.region_counts to anon, authenticated;
