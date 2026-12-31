# Sécurité — Carnet de stats

## Rôles

- **coach** : lit et écrit tout. Il est promu à la main dans Supabase, aucun
  écran de l'app ne permet de le devenir.
- **player** : lit les matchs et les profils de l'équipe, et uniquement ses
  propres lignes de stats. C'est le rôle par défaut de tout nouveau compte.
- **visiteur non connecté** : aucun accès à aucune donnée.

## Règles d'accès

| Table | Lire | Créer | Modifier | Supprimer |
|---|---|---|---|---|
| profiles | tout utilisateur connecté | personne | coach | personne |
| matchs | tout utilisateur connecté | coach | coach | coach |
| stats | coach : toutes les lignes / joueur : ses lignes uniquement | coach | coach | coach |

Les comptes ne se créent pas depuis l'app : ils sont créés à la main dans
Supabase, et le trigger `handle_new_user` crée la ligne `profiles`
correspondante.

## Où ces règles sont appliquées

Dans la base, par la RLS. Chaque table a `enable row level security` et des
policies explicites, une par table et par action. La fonction
`public.is_coach()` est en `security definer` pour éviter la récursion
infinie : elle lit `profiles`, qui a elle-même une policy.

Le proxy Next.js (src/proxy.ts, anciennement middleware) redirige vers `/login` tout visiteur non connecté, et
l'interface masque les boutons réservés au coach. **Ces deux protections ne
sont que du confort.** Quelqu'un qui appellerait l'API Supabase directement
avec la clé publique les contournerait toutes les deux. Le seul vrai rempart
est la RLS.

**Démo publique.** `/demo` et ses sous-pages sont ouvertes sans compte, et
rien d'autre. Le proxy les laisse passer avant même de créer le client
Supabase : la démo n'appelle jamais la base, ni en lecture ni en écriture. Ses
données sont inventées et écrites dans le code (`src/lib/demo/donnees.ts`) ;
les modifications restent dans la page et disparaissent au rechargement. Elle
n'ouvre donc aucun accès aux vraies données. Un test (`e2e/demo.spec.ts`)
vérifie que `/matchs`, `/equipe` et `/mes-stats` renvoient toujours vers
`/login`.

## Risques identifiés et traités

**Élévation de privilège.** La colonne `profiles.role` décide de tous les
droits. Si un joueur pouvait modifier sa propre ligne, il se promouvrait
coach. Une policy RLS travaille ligne par ligne et non colonne par colonne :
elle ne saurait pas autoriser le prénom et refuser le rôle. Aucune policy
`update` n'est donc accordée aux joueurs sur `profiles`.

**Énumération de comptes.** La page de connexion renvoie le même message,
« Email ou mot de passe incorrect. », que l'email existe ou non. Sans cela,
tester une liste d'adresses permettrait de savoir lesquelles ont un compte.

**Secrets.** Seules l'URL du projet et la clé publique sont exposées, en
`NEXT_PUBLIC_`, et c'est leur usage prévu — la RLS protège les données
derrière. La clé `service_role` n'est utilisée nulle part. `.env.local` est
ignoré par git, `.env.example` ne contient que les noms des variables.

**Vue SQL et RLS.** Une vue SQL contourne la RLS par défaut :
`security_invoker = true` + un filtre explicite, car la policy de `profiles`
est lisible par tous. Appliqué dans la vue `stats_joueurs`
(`supabase/migrations/0004_vues_stats.sql`).

## Attaques testées

| Attaque | Résultat | Corrigé ? |
|---|---|---|
| Un joueur tente d'insérer un match (simulé dans le SQL Editor avec le rôle `authenticated` et l'id d'un joueur) | Refusé : erreur 42501 `new row violates row-level security policy for table matchs`. Contre-test avec l'id du coach : accepté. | Rien à corriger : la RLS bloque |
| Un joueur tente d'insérer une ligne dans stats (test en SQL) | Refusé : erreur 42501, refus de la RLS. | Rien à corriger : la RLS bloque |
| Un joueur tente une suppression (delete) refusée par la RLS. Comportement de PostgreSQL, pas encore rejoué en SQL sur la base. | 0 ligne supprimée, sans erreur : l'absence d'erreur ne prouve pas que la suppression a eu lieu. | Oui : l'action `supprimerMatch` vérifie les lignes renvoyées (`.select("id")`) et affiche un message si aucune ne l'est. |
| Un visiteur non connecté lit la vue `stats_joueurs` | Refusé : erreur 42501 `permission denied`. | Rien à corriger : le rôle `anon` n'a reçu aucun GRANT sur la vue |
| Un joueur lit la vue `stats_joueurs` | Une seule ligne, la sienne. | Rien à corriger : le filtre `p.id = (select auth.uid())` de la vue écarte les autres joueurs |
| Contre-test : le coach lit la vue `stats_joueurs` | Tous les joueurs. | Rien à corriger : accès prévu, ouvert par `public.is_coach()` |
| **PROD, 02/12/2026** : un joueur (compte de démo) tente d'insérer un match | Refusé : erreur 42501. | Rien à corriger : la RLS bloque |
| **PROD, 02/12/2026** : un joueur (compte de démo) lit la vue `stats_joueurs` | Une seule ligne, la sienne. | Rien à corriger : la vue filtre sur la personne connectée |
| **PROD, 02/12/2026** : un visiteur non connecté lit la vue `stats_joueurs` | Refusé : `permission denied`. | Rien à corriger : le rôle `anon` n'a aucun GRANT sur la vue |

Les lignes marquées **PROD** ont été testées sur la base de production
(`carnet-stats-prod`). Les migrations 0001 à 0004 de `supabase/migrations/`
y ont été rejouées dans l'ordre.
