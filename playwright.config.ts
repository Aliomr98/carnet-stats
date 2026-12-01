import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

// Playwright ne lit pas .env.local tout seul : on le charge ici pour que les
// tests trouvent les variables E2E_* (fichier ignoré par git).
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

// E2E_BASE_URL absente ou vide : l'application locale
const urlDemandee = process.env.E2E_BASE_URL;
const baseURL = urlDemandee || "http://localhost:3000";

// Garde-fou : les tests écrivent dans la base. Une URL distante peut être celle
// de la production, il faut donc l'autoriser explicitement.
const estLocale = ["localhost", "127.0.0.1", "[::1]"].includes(
  new URL(baseURL).hostname,
);
if (!estLocale && process.env.E2E_AUTORISER_URL_DISTANTE !== "1") {
  throw new Error(
    `E2E_BASE_URL vise un serveur distant (${baseURL}). Si sa base est bien ` +
      "celle de développement, ajoute E2E_AUTORISER_URL_DISTANTE=1.",
  );
}

export default defineConfig({
  testDir: "./e2e",
  // En développement, Next.js compile chaque page à sa première visite :
  // on laisse donc plus de temps aux tests et aux vérifications.
  timeout: 90_000,
  expect: { timeout: 15_000 },
  // Résultats dans le terminal seulement. Pas de rapport HTML ni de trace :
  // tous deux enregistreraient en clair le mot de passe saisi à la connexion.
  reporter: "list",
  // Même raison : après un échec, Playwright décrit la page (valeurs des champs
  // comprises) dans test-results/. On ne conserve pas ces fichiers.
  preserveOutput: "never",
  use: {
    baseURL,
    trace: "off",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // Sans E2E_BASE_URL, Playwright lance l'application avant les tests
  // (ou réutilise celle déjà lancée sur le port 3000)
  webServer: urlDemandee
    ? undefined
    : {
        command: "npm run dev",
        url: `${baseURL}/login`,
        reuseExistingServer: true,
        timeout: 120_000,
      },
});
