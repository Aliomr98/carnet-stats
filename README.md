# Carnet de stats

App web de suivi des stats d'une équipe de basket amateur. Le coach saisit les
stats de ses joueurs match par match ; chaque joueur consulte les siennes.

Production : <https://carnet-stats-seven.vercel.app>

Démo sans compte : `/demo` (données fictives, rien n'est enregistré, aucun
appel à Supabase).

Stack : Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Supabase.

## Lancer le projet

Il faut Node.js 20.12 ou plus récent et un projet Supabase de développement.

1. Installer les dépendances : `npm install`.
2. Copier `.env.example` en `.env.local`, puis renseigner
   `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Sur une base neuve, exécuter dans l'ordre les fichiers de
   `supabase/migrations/` (0001 à 0004) dans le SQL Editor de Supabase.
4. Créer les comptes à la main dans Supabase > Authentication, puis promouvoir
   le coach dans la table `profiles`. Pour des données de test, voir
   `supabase/seed.sql` (**développement uniquement**).
5. Lancer `npm run dev` et ouvrir <http://localhost:3000>.

Autres commandes : `npm run build`, `npm run lint`.

## Tests E2E

Deux tests Playwright dans `e2e/` : un visiteur non connecté est renvoyé vers
`/login`, et le coach crée un match, saisit des stats, les retrouve après
rechargement puis supprime le match.

**Ils écrivent dans la base : uniquement celle de développement, jamais la
production.**

1. Dans `.env.local`, renseigner `E2E_COACH_EMAIL` et `E2E_COACH_PASSWORD`
   (compte coach de la base de développement, qui doit contenir au moins un
   joueur).
2. Une seule fois sur la machine : `npx playwright install chromium`.
3. Lancer `npm run test:e2e`. Les résultats s'affichent dans le terminal.

Ne pas activer le rapport HTML ni les traces (`--reporter=html`,
`--trace on`, mode `--ui`) avec le vrai mot de passe sans supprimer ensuite les
fichiers produits : ils le contiennent en clair.

Par défaut, Playwright lance `npm run dev` (ou réutilise le serveur déjà ouvert
sur le port 3000 : vérifier que c'est bien cette application). Pour viser un
autre serveur, renseigner `E2E_BASE_URL`. Une adresse non locale est refusée
sans `E2E_AUTORISER_URL_DISTANTE=1`.

Si un test s'interrompt brutalement, un match nommé `E2E …` peut rester dans la
base : le supprimer depuis l'app.

## Documentation

- [Brief](docs/brief.md) : le besoin, les user stories, les zones d'ombre
- [Modèle de données](docs/modele.md) : tables, vue et relations
- [Écrans](docs/ecrans.md) : pages, parcours et redirections
- [Design system](docs/design-system.md) : couleurs, typographie, composants
- [Sécurité](docs/securite.md) : règles d'accès et attaques testées
- [Prototype](docs/prototype.html) : maquette HTML
