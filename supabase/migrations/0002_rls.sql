-- RLS activée : tout est refusé par défaut
alter table profiles enable row level security;
alter table matchs   enable row level security;
alter table stats    enable row level security;

-- GRANT : les connectés atteignent les tables, la RLS filtre les lignes.
-- Le rôle anon n'obtient rien : un visiteur non connecté ne lit rien.
grant usage on schema public to authenticated;
grant select, insert, update, delete on table matchs   to authenticated;
grant select, insert, update, delete on table stats    to authenticated;
grant select, update                 on table profiles to authenticated;

-- Qui est le coach ? security definer pour éviter la récursion infinie :
-- cette fonction lit profiles, qui a elle-même une policy.
create function public.is_coach()
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'coach'
  );
$$;

-- profiles
create policy "profiles_select_connectes"
on profiles for select to authenticated
using (true);

create policy "profiles_update_coach"
on profiles for update to authenticated
using (public.is_coach())
with check (public.is_coach());

-- matchs
create policy "matchs_select_connectes"
on matchs for select to authenticated
using (true);

create policy "matchs_insert_coach"
on matchs for insert to authenticated
with check (public.is_coach());

create policy "matchs_update_coach"
on matchs for update to authenticated
using (public.is_coach())
with check (public.is_coach());

create policy "matchs_delete_coach"
on matchs for delete to authenticated
using (public.is_coach());

-- stats
create policy "stats_select_coach_ou_proprietaire"
on stats for select to authenticated
using (public.is_coach() or player_id = (select auth.uid()));

create policy "stats_insert_coach"
on stats for insert to authenticated
with check (public.is_coach());

create policy "stats_update_coach"
on stats for update to authenticated
using (public.is_coach())
with check (public.is_coach());

create policy "stats_delete_coach"
on stats for delete to authenticated
using (public.is_coach());
