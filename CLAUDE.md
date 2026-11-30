@AGENTS.md

# Carnet de stats

App web de suivi des stats d'une équipe de basket amateur. Le coach saisit
les stats de ses joueurs match par match ; chaque joueur consulte ses
propres stats. Projet de fin de formation, à rendre et à soutenir : je dois
pouvoir expliquer chaque ligne de code et chaque requête SQL.

## Stack

- Next.js (App Router, Server Components par défaut, "use client"
  uniquement quand nécessaire)
- TypeScript strict. Pas de `any` ; au pire `unknown` + narrowing
- React 19, Tailwind CSS v4 (tokens dans globals.css via @theme, pas de
  fichier de config JS, pas de CSS modules)
- shadcn/ui. Utilise les composants existants avant d'en créer, installe-les
  via `npx shadcn@latest add <component>`
- Icônes : lucide-react
- Formulaires : zod pour la validation, toujours côté serveur.
  react-hook-form pour les formulaires à plusieurs champs ; useActionState
  suffit pour les formulaires simples.
- Données : Supabase via @supabase/ssr
- Écritures : Server Actions

## Base de données

Trois tables : `profiles`, `matchs`, `stats`. Le modèle est figé et
documenté dans `docs/modele.md` — ne le modifie pas sans me demander.

- `stats` porte deux clés étrangères, `player_id` (uuid, vers profiles) et
  `match_id` (int8, vers matchs), et résout le n-n entre joueurs et matchs
- contrainte `UNIQUE (player_id, match_id)` : une seule ligne par joueur et
  par match
- les totaux et les moyennes ne sont **jamais** stockés : ils se calculent à
  la requête avec SUM, AVG et GROUP BY

Règles de schéma, non négociables :
- tout changement passe par un nouveau fichier numéroté dans
  `supabase/migrations/`. Jamais de modification à la main dans le dashboard
- la RLS est activée sur toutes les tables, avec des policies explicites
  (USING / WITH CHECK) et les GRANT correspondants. L'option « Grant API
  access to new tables automatically » est désactivée côté Supabase, les
  GRANT sont donc à écrire à la main
- un trigger `updated_at` sur les trois tables
- deux clients Supabase séparés dans `src/lib/supabase/` : `createServerClient`
  côté serveur, `createBrowserClient` côté navigateur
- clé anon côté client, protégée par la RLS. Clé service_role côté serveur
  uniquement, jamais dans un bundle client

## Sécurité

- aucune protection ne repose sur l'interface seule : une redirection est du
  confort, la RLS est le rempart
- chaque Server Action vérifie l'identité et les droits à chaque appel
- toute entrée utilisateur est validée par un schéma zod avant d'atteindre
  la base
- aucun secret en `NEXT_PUBLIC_`, `.env*` dans le `.gitignore`
- jamais de `dangerouslySetInnerHTML` sur du contenu utilisateur

## Rôles

- `coach` : lit et écrit tout
- `player` : lit seulement, et uniquement ses propres lignes de `stats`

Le rôle par défaut d'un nouveau compte est `player` : aucun droit
d'écriture. Le coach est promu à la main. Personne ne peut modifier son
propre `role`.

## Design

Le design system est dans `docs/design-system.md`, applique-le. Direction
« Scoreboard » : fond sombre, grands chiffres, accent jaune. Chiffres en
`tabular-nums`, cibles tactiles de 44px minimum (`h-11` sur les champs et
boutons shadcn), contraste 4.5:1 pour le texte et 3:1 pour les bordures.
N'anime que `transform` et `opacity`, et respecte `prefers-reduced-motion`.

## Conventions

- `src/app/` pour les routes, `src/components/` pour le réutilisable,
  `src/lib/` pour les utilitaires
- Server Components par défaut. Passe en "use client" uniquement pour
  l'interactivité, garde ces composants petits, et mets au-dessus de chaque
  "use client" un commentaire en français qui explique pourquoi
- `cn()` pour composer les classes conditionnelles
- commentaires en français, sobres, qui expliquent le pourquoi
- une user story = une branche = une Pull Request

## Ce que tu ne fais pas

- pas de CSS inline ni de fichier .css custom (sauf globals.css)
- pas d'autre librairie UI (Material UI, Chakra…)
- pas de valeur Tailwind arbitraire hors des tokens de globals.css
- pas de React Query ni de fetch client pour ce qu'un Server Component peut
  charger
- pas d'abstraction prématurée : la solution correcte la plus simple,
  des fichiers courts
