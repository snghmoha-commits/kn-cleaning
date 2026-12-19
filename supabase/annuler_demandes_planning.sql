-- Retour en arrière de kn_demandes_planning.sql (à exécuter avec la restauration du site).
-- Les colonnes ajoutées restent, elles ne gênent pas l'ancienne version. Rejouer ensuite, depuis kn_booking.sql,
-- les fonctions kn_ranges, kn_public, kn_slots et kn_book.
update public.kn_settings set online = false where id = 1;
drop function if exists public.kn_book(int,date,int,text,text,text,text,text,text,text);
update public.kn_services set active = true where name in ('Pack Premium Detail','Pack Golden');
update public.kn_services set active = false where name = 'Nettoyage extérieur';
update public.kn_services set price_cents = 17900, from_price = true where name = 'Polissage carrosserie';
update public.kn_settings set week = '{"0":[[420,1020]],"1":[[420,1020]],"2":[[420,1020]],"3":[[420,1020]],"4":[[420,1020]],"5":[[420,1020]],"6":[[420,1020]]}' where id = 1;
