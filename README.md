This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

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

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
