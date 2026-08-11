-- ============================================================================
-- KN CLEANING — Schéma Supabase
-- À exécuter UNE FOIS : Supabase → SQL Editor → collez tout → RUN.
-- ============================================================================

-- Tables ---------------------------------------------------------------------
create table if not exists customers (
  id uuid primary key,
  first_name text, last_name text, phone text, email text,
  address text, zip text, city text, lang text, notes text,
  demo boolean default false,
  created_at timestamptz default now()
);

create table if not exists vehicles (
  id uuid primary key,
  customer_id uuid,
  brand text, model text, plate text, type text, color text, year text,
  notes text, archived boolean default false,
  demo boolean default false,
  created_at timestamptz default now()
);

create table if not exists services (
  id uuid primary key,
  name_fr text, name_nl text, desc_fr text, desc_nl text,
  price numeric, duration int, active boolean default true,
  "order" int, archived boolean default false,
  demo boolean default false,
  created_at timestamptz default now()
);

create table if not exists bookings (
  id uuid primary key,
  ref text,
  customer_id uuid, vehicle_id uuid, service_id uuid,
  date text, time text, duration int, price numeric, deposit numeric,
  status text, source text, notes text, client_message text,
  demo boolean default false,
  created_at timestamptz default now()
);

create table if not exists payments (
  id uuid primary key,
  booking_id uuid, customer_id uuid,
  amount numeric, method text, date text, reference text, notes text,
  demo boolean default false,
  created_at timestamptz default now()
);

create table if not exists blocked_slots (
  id uuid primary key,
  date text, all_day boolean, start text, "end" text, reason text,
  demo boolean default false,
  created_at timestamptz default now()
);

create table if not exists settings (
  id int primary key,
  data jsonb,
  updated_at timestamptz default now()
);

-- Sécurité (RLS) : accès réservé aux utilisateurs connectés --------------------
alter table customers      enable row level security;
alter table vehicles       enable row level security;
alter table services       enable row level security;
alter table bookings       enable row level security;
alter table payments       enable row level security;
alter table blocked_slots  enable row level security;
alter table settings       enable row level security;

-- Une policy par table : tout est permis aux comptes authentifiés.
do $$
declare t text;
begin
  foreach t in array array['customers','vehicles','services','bookings','payments','blocked_slots','settings']
  loop
    execute format('drop policy if exists "auth_all" on %I;', t);
    execute format(
      'create policy "auth_all" on %I for all to authenticated using (true) with check (true);', t);
  end loop;
end $$;

-- Formulaire de réservation du site public --------------------------------
-- Un visiteur non connecté (rôle "anon") peut UNIQUEMENT créer une demande
-- de rendez-vous "en attente" — il ne peut ni la lire, ni la modifier, ni la
-- supprimer, ni définir un client, un prix ou un statut différent de "pending".
-- L'admin la valide ensuite manuellement depuis le dashboard.
drop policy if exists "anon_insert_site_booking" on bookings;
create policy "anon_insert_site_booking" on bookings
  for insert to anon
  with check (status = 'pending' and source = 'site' and customer_id is null and price is null);
