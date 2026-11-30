-- Jeu de données de test — base de développement uniquement.
-- Ne jamais exécuter sur la production.
-- Les 5 comptes sont créés à la main dans Supabase > Authentication,
-- le trigger handle_new_user crée les lignes profiles correspondantes.

-- 1. Prénoms, noms, et promotion du coach
update profiles set firstname = 'Karim',  lastname = 'Benali',  role = 'coach'
  where email = 'karim.benali@example.com';
update profiles set firstname = 'Marie',  lastname = 'Laurent'
  where email = 'marie.laurent@example.com';
update profiles set firstname = 'Thomas', lastname = 'Renard'
  where email = 'thomas.renard@example.com';
update profiles set firstname = 'Sarah',  lastname = 'Kessler'
  where email = 'sarah.kessler@example.com';
update profiles set firstname = 'Lucas',  lastname = 'Martin'
  where email = 'lucas.martin@example.com';

-- 2. Les matchs
insert into matchs (played_on, opponent) values
  ('2026-10-04', 'Bagnolet BC'),
  ('2026-10-18', 'Montreuil Basket'),
  ('2026-11-01', 'Pantin Olympique'),
  ('2026-11-15', 'Lilas Basket');

-- 3. Les stats. Les ids étant générés par la base, on retrouve chaque
-- joueur par son email et chaque match par sa date.
-- Lucas n'a pas joué le 18 octobre : aucune ligne pour ce match.
insert into stats (player_id, match_id, points, rebounds, assists)
select
  (select id from profiles where email     = d.email),
  (select id from matchs   where played_on = d.played_on),
  d.points, d.rebounds, d.assists
from (values
  ('marie.laurent@example.com',  date '2026-10-04', 12, 5, 3),
  ('marie.laurent@example.com',  date '2026-10-18', 18, 4, 5),
  ('marie.laurent@example.com',  date '2026-11-01',  9, 7, 2),
  ('marie.laurent@example.com',  date '2026-11-15', 14, 6, 4),
  ('thomas.renard@example.com',  date '2026-10-04',  8, 2, 6),
  ('thomas.renard@example.com',  date '2026-10-18', 11, 3, 4),
  ('thomas.renard@example.com',  date '2026-11-01', 15, 5, 7),
  ('thomas.renard@example.com',  date '2026-11-15',  6, 1, 3),
  ('sarah.kessler@example.com',  date '2026-10-04', 21, 8, 1),
  ('sarah.kessler@example.com',  date '2026-10-18', 16, 9, 2),
  ('sarah.kessler@example.com',  date '2026-11-01', 19, 6, 3),
  ('sarah.kessler@example.com',  date '2026-11-15', 23, 7, 2),
  ('lucas.martin@example.com',   date '2026-10-04',  5, 3, 2),
  ('lucas.martin@example.com',   date '2026-11-01',  7, 4, 1),
  ('lucas.martin@example.com',   date '2026-11-15', 10, 5, 3)
) as d(email, played_on, points, rebounds, assists);

-- 4. Vérification : les totaux et moyennes par joueur.
-- C'est la requête que la fiche joueur devra reproduire.
-- Rien n'est stocké : tout est calculé.
-- select
--   p.firstname, p.lastname,
--   count(*)                as matchs_joues,
--   sum(s.points)           as total_points,
--   round(avg(s.points), 1) as moyenne_points
-- from stats s
-- join profiles p on p.id = s.player_id
-- group by p.id, p.firstname, p.lastname
-- order by moyenne_points desc;
