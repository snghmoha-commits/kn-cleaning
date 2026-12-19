-- Demandes à confirmer, planning fermé par défaut, packs retirés (19/12/2026)

-- 1) Prestations : durée fixe, durée variable (« dur » = temps minimum connu) ou devis uniquement
alter table public.kn_services alter column price_cents drop not null;      -- null = prix à confirmer
alter table public.kn_services add column var boolean not null default false, add column quote boolean not null default false;
update public.kn_services set active = false where name in ('Pack Premium Detail','Pack Golden');   -- retirés, conservés pour l'historique
update public.kn_services set var = true, sort = 1 where name = 'Pack Intérieur';
insert into public.kn_services(name, dur, price_cents, sort) values ('Nettoyage extérieur', 90, null, 2);
update public.kn_services set var = true, dur = 90, sort = 3 where name = 'Pack Complet';
update public.kn_services set quote = true, dur = null, price_cents = null, from_price = false, sort = 4 where name = 'Polissage carrosserie';

-- 2) Une demande du site attend la validation du gérant. Tant qu'elle attend, « dur » est le temps retenu pour elle,
--    pas une durée annoncée au client.
alter table public.kn_appts add column state text not null default '' check (length(state) <= 60),
  add column lang text not null default 'fr' check (lang in ('fr','nl'));
alter table public.kn_appts alter column price_cents drop not null;
alter table public.kn_appts drop constraint kn_appts_status_check;
alter table public.kn_appts add constraint kn_appts_status_check check (status in ('demande','confirme','termine','annule'));
alter table public.kn_appts add constraint kn_appts_prix check (price_cents is not null or status in ('demande','annule'));

-- 3) Planning : seules les heures ouvertes par le gérant (kn_days) comptent. La semaine habituelle n'ouvre plus rien.
create or replace function public.kn_ranges(d date) returns jsonb
language sql stable security definer set search_path = ''
as $$ select coalesce((select x.ranges from public.kn_days x where x.day = d), '[]'::jsonb) $$;
update public.kn_settings set week = '{"0":[],"1":[],"2":[],"3":[],"4":[],"5":[],"6":[]}' where id = 1;

-- Minutes libres d'affilée à partir de s (0 si s n'est pas libre)
create function public.kn_room(d date, s int) returns int
language sql stable security definer set search_path = ''
as $$ select case when public.kn_is_free(d, s, 1) then greatest(0, least(1020,
    (select max((r->>1)::int) from jsonb_array_elements(public.kn_ranges(d)) r where (r->>0)::int <= s and (r->>1)::int > s),
    (select min(coalesce(b.start_min,0)) from public.kn_blocks b where d between b.from_day and b.to_day and coalesce(b.start_min,0) > s),
    (select min(a.start_min) from public.kn_appts a where a.day = d and a.status <> 'annule' and a.start_min > s)) - s) else 0 end $$;

create or replace function public.kn_public() returns jsonb
language sql stable security definer set search_path = ''
as $$ select jsonb_build_object(
  'online', s.online,
  'phone', s.biz->>'phone',
  'services', (select coalesce(jsonb_agg(jsonb_build_object('id',v.id,'name',v.name,'dur',v.dur,'var',v.var,'quote',v.quote,'price',v.price_cents,'from',v.from_price) order by v.sort, v.id),'[]')
               from public.kn_services v where v.active))
  from public.kn_settings s where s.id = 1 $$;

-- Durée inconnue : on propose une heure de départ s'il reste au moins le temps minimum (1 h à défaut)
create or replace function public.kn_slots(p_service int, p_from date, p_to date) returns table(day date, start_min int)
language sql stable security definer set search_path = ''
as $$
  select d::date, m
  from public.kn_services v
  join public.kn_settings s on s.id = 1 and s.online
  cross join lateral generate_series(greatest(p_from, (now() at time zone 'Europe/Brussels')::date)::timestamp,
       least(p_to, p_from + 45, (now() at time zone 'Europe/Brussels')::date + 92)::timestamp, interval '1 day') d
  cross join lateral jsonb_array_elements(public.kn_ranges(d::date)) r
  cross join lateral generate_series((r->>0)::int, (r->>1)::int - coalesce(v.dur, 60), 30) m
  where v.id = p_service and v.active and not v.quote and (v.var or v.dur is not null)
    and public.kn_is_free(d::date, m, coalesce(v.dur, 60))
  order by 1, 2 $$;

drop function public.kn_book(int,date,int,text,text,text,text,text);
-- Demande de rendez-vous. Durée fixe : ce temps est retenu. Durée variable : tout le temps libre qui suit est retenu
-- jusqu'à la réponse du gérant, pour ne jamais promettre deux fois la même heure.
create function public.kn_book(p_service int, p_day date, p_start int, p_client text, p_phone text, p_car text, p_addr text,
  p_note text default '', p_state text default '', p_lang text default 'fr')
returns jsonb language plpgsql volatile security definer set search_path = ''
as $$
declare v public.kn_services; tel text := regexp_replace(coalesce(p_phone,''), '\D', '', 'g'); today date := (now() at time zone 'Europe/Brussels')::date; hold int;
begin
  if not coalesce((select s.online from public.kn_settings s where s.id = 1), false) then return jsonb_build_object('error','ferme'); end if;
  if length(trim(coalesce(p_client,''))) not between 2 and 120 or length(tel) not between 9 and 15 or length(trim(p_phone)) > 40
     or length(trim(coalesce(p_car,''))) not between 2 and 120 or length(trim(coalesce(p_addr,''))) not between 4 and 250
     or length(coalesce(p_note,'')) > 1500 or length(coalesce(p_state,'')) > 60 then return jsonb_build_object('error','champs'); end if;
  select * into v from public.kn_services x where x.id = p_service and x.active and not x.quote and (x.var or x.dur is not null);
  if not found then return jsonb_build_object('error','prestation'); end if;
  if p_day is null or p_start is null or p_day > today + 92 or p_start % 30 <> 0 then return jsonb_build_object('error','pris'); end if;
  -- Freins anti-abus
  if (select count(*) from public.kn_appts a where a.src = 'Site' and a.status in ('demande','confirme') and a.day >= today
        and right(regexp_replace(a.phone,'\D','','g'),8) = right(tel,8)) >= 3
     or (select count(*) from public.kn_appts a where a.src = 'Site' and a.created_at > now() - interval '1 hour') >= 15
  then return jsonb_build_object('error','limite'); end if;
  if not public.kn_is_free(p_day, p_start, coalesce(v.dur, 60)) then return jsonb_build_object('error','pris'); end if;
  hold := case when v.var then public.kn_room(p_day, p_start) else v.dur end;
  insert into public.kn_appts(client, phone, car, addr, note, state, lang, svc, day, start_min, dur, price_cents, src, status, is_new)
  values (trim(p_client), trim(p_phone), trim(p_car), trim(p_addr), trim(coalesce(p_note,'')), trim(coalesce(p_state,'')),
    case when p_lang = 'nl' then 'nl' else 'fr' end, v.name, p_day, p_start, hold, v.price_cents, 'Site', 'demande', true);
  return jsonb_build_object('ok', true, 'svc', v.name, 'day', p_day, 'start', p_start, 'dur', v.dur, 'var', v.var, 'price', v.price_cents, 'from', v.from_price);
exception when exclusion_violation then return jsonb_build_object('error','pris');
end $$;

revoke all on function public.kn_room(date,int), public.kn_book(int,date,int,text,text,text,text,text,text,text) from public, anon, authenticated;
grant execute on function public.kn_book(int,date,int,text,text,text,text,text,text,text) to anon, authenticated;
