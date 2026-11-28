# Modèle de données — Carnet de stats

![Modèle de données — Carnet de stats](modele.png)

## Tables

### profiles
Une ligne = une personne (coach ou joueur). Structure imposée par Supabase,
compatible avec le trigger handle_new_user.
| Colonne | Type | Contraintes |
|---|---|---|
| id | uuid | PK, référence auth.users |
| firstname | text | |
| lastname | text | |
| email | text | NOT NULL, UNIQUE |
| avatar_url | text | |
| role | text | NOT NULL, défaut 'player', CHECK (role IN ('coach','player')) |
| created_at | timestamptz | NOT NULL, défaut now() |
| updated_at | timestamptz | NOT NULL, défaut now() |

### matchs
Une ligne = un match joué par l'équipe.
| Colonne | Type | Contraintes |
|---|---|---|
| id | int8 | PK |
| created_at | timestamptz | NOT NULL, défaut now() |
| updated_at | timestamptz | NOT NULL, défaut now() |
| played_on | date | NOT NULL |
| opponent | text | NOT NULL |

### stats
Une ligne = la performance d'un joueur sur un match.
| Colonne | Type | Contraintes |
|---|---|---|
| id | int8 | PK |
| created_at | timestamptz | NOT NULL, défaut now() |
| updated_at | timestamptz | NOT NULL, défaut now() |
| player_id | uuid | NOT NULL, FK vers profiles.id |
| match_id | int8 | NOT NULL, FK vers matchs.id |
| points | int | NOT NULL, défaut 0, CHECK >= 0 |
| rebounds | int | NOT NULL, défaut 0, CHECK >= 0 |
| assists | int | NOT NULL, défaut 0, CHECK >= 0 |

Contrainte de table : UNIQUE (player_id, match_id)

## Relations
- profiles 1 → n stats : un joueur a plusieurs lignes de stats, une ligne
  n'appartient qu'à un joueur. La clé étrangère est dans stats.
- matchs 1 → n stats : un match a plusieurs lignes de stats, une ligne
  n'appartient qu'à un match. La clé étrangère est dans stats.
- profiles n ↔ n matchs : relation résolue par la table stats, qui sert de
  table de jonction et porte ses propres colonnes.

## Choix de conception
- Les totaux et les moyennes ne sont pas stockés : ils se calculent à la
  requête avec SUM, AVG et GROUP BY.
- UNIQUE (player_id, match_id) empêche les doublons de saisie.
- Un joueur qui n'a pas joué un match n'a pas de ligne de stats. Un joueur
  qui a joué sans marquer a une ligne avec des 0.
- Le rôle est une valeur de la colonne role, pas une colonne par rôle.
- Le rôle par défaut est 'player' : un nouveau compte n'a aucun droit
  d'écriture. Le coach est promu à la main. C'est le principe du moindre
  privilège. Le DEFAULT est obligatoire, sinon le trigger handle_new_user,
  qui n'insère que id et email, ne pourrait plus créer de ligne.
