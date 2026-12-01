-- Totaux et moyennes par joueur. Rien n'est stocké : une vue est une requête
-- enregistrée, recalculée à chaque lecture.
--
-- security_invoker = true : la vue s'exécute avec les droits de la personne qui
-- l'interroge. Sans cette option, elle s'exécuterait avec ceux de son
-- propriétaire et contournerait la RLS de profiles et de stats.
create view public.stats_joueurs
with (security_invoker = true)
as
select
  p.id as player_id,
  p.firstname,
  p.lastname,
  p.email,
  -- count(s.id) ignore les NULL : 0 sans match. count(*) donnerait 1.
  count(s.id)                  as matchs_joues,
  -- sum() de zéro ligne vaut NULL : un total sans match est 0
  coalesce(sum(s.points), 0)   as total_points,
  -- avg() de zéro ligne reste NULL : une moyenne sans match n'existe pas
  round(avg(s.points), 1)      as moyenne_points,
  coalesce(sum(s.rebounds), 0) as total_rebounds,
  round(avg(s.rebounds), 1)    as moyenne_rebounds,
  coalesce(sum(s.assists), 0)  as total_assists,
  round(avg(s.assists), 1)     as moyenne_assists
from public.profiles p
-- left join : un joueur sans aucune ligne de stats reste dans la liste
left join public.stats s on s.player_id = p.id
where p.role = 'player'
  -- Filtre nécessaire : la policy de profiles laisse tout connecté lire tous
  -- les profils. Sans lui, un joueur verrait aussi les autres, à 0 match.
  and (public.is_coach() or p.id = (select auth.uid()))
group by p.id, p.firstname, p.lastname, p.email;

-- Lecture seule, pour les connectés. Le rôle anon n'obtient rien.
grant select on public.stats_joueurs to authenticated;
