-- Comptes visiteurs (acheteurs / vendeurs) et compteurs de la carte par catégorie.

create table public.customers (
  id uuid primary key references auth.users on delete cascade,
  email text not null,
  first_name text not null,
  last_name text not null,
  phone text not null default '',
  postal_code text not null default '',
  city text not null default '',
  max_bouquet numeric,
  max_rente numeric,
  categories text[] not null default '{}',   -- slugs de src/lib/categories.ts
  regions text[] not null default '{}',      -- slugs de src/lib/regions.ts
  default_message text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.customers enable row level security;
-- Création par le serveur (clé service) à l'inscription ; ensuite chacun lit et modifie sa fiche, l'équipe la consulte.
create policy "fiche client lisible par soi ou l'équipe" on public.customers for select using (id = auth.uid() or is_staff());
create policy "fiche client modifiable par soi" on public.customers for update using (id = auth.uid()) with check (id = auth.uid());

alter table public.messages add column customer_id uuid references public.customers on delete set null;

-- Compteurs par région ET par type de viager (la carte des pages catégories filtre par type).
drop view public.region_counts;
create view public.region_counts as
  select region, category, count(*)::int as total from public.listings where published group by region, category;
grant select on public.region_counts to anon, authenticated;

-- Recharge le cache de l'API (PostgREST) pour exposer la nouvelle colonne de la vue.
notify pgrst, 'reload schema';
