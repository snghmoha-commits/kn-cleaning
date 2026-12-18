-- 1) Réservation en ligne : jamais hors de 7 h - 17 h, quoi qu'il arrive
create or replace function public.kn_is_free(d date, s int, len int) returns boolean
language sql stable security definer set search_path = ''
as $$ select s >= 420 and s + len <= 1020
  and exists (select 1 from jsonb_array_elements(public.kn_ranges(d)) r where (r->>0)::int <= s and (r->>1)::int >= s + len)
  and not exists (select 1 from public.kn_blocks b where d between b.from_day and b.to_day
                  and coalesce(b.start_min,0) < s + len and coalesce(b.end_min,1440) > s)
  and not exists (select 1 from public.kn_appts a where a.day = d and a.status <> 'annule'
                  and a.start_min < s + len and a.start_min + a.dur > s)
  and (d + make_interval(mins => s)) > (now() at time zone 'Europe/Brussels') $$;

-- 2) Anciennes tables : seul le gérant y accède (avant : tout compte inscrit).
--    Pour annuler : drop policy gerant_seul on public.<table>;
do $$ declare t text; begin
  foreach t in array array['audit_log','blocked_slots','bookings','customers','payments','services','settings','site_content','vehicles'] loop
    if to_regclass('public.'||t) is not null then
      execute format('create policy gerant_seul on public.%I as restrictive for all to authenticated using ((select public.kn_is_admin())) with check ((select public.kn_is_admin()))', t);
    end if;
  end loop;
end $$;

-- 3) E-mail au gérant à chaque réservation du site (fonction « kn-notify »)
create extension if not exists pg_net;
alter table public.kn_appts add column notified_at timestamptz;

create function public.kn_notify() returns trigger
language plpgsql security definer set search_path = ''
as $$ begin
  begin
    perform net.http_post(
      url := 'https://uivfnmefkfuevklnjmos.supabase.co/functions/v1/kn-notify',
      body := jsonb_build_object('id', new.id),
      headers := '{"Content-Type":"application/json"}'::jsonb);
  exception when others then null;   -- un e-mail en panne ne bloque jamais une réservation
  end;
  return null;
end $$;
revoke all on function public.kn_notify() from public, anon, authenticated;
create trigger kn_notify after insert on public.kn_appts for each row when (new.src = 'Site') execute function public.kn_notify();
