import { expect, test, type Page } from "@playwright/test";

// Les sélecteurs passent par les rôles et les libellés. getByRole ignore les
// éléments masqués : avec cacheComponents, Next.js garde les pages quittées
// dans le DOM, cachées.

// Nom du match créé par le test, null tant qu'il n'y a rien à nettoyer
let matchASupprimer: string | null = null;

// Depuis la page d'un match : le supprime et confirme dans le dialogue
async function supprimerLeMatchOuvert(page: Page) {
  await page.getByRole("button", { name: "Supprimer le match" }).click();
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Supprimer", exact: true })
    .click();
  await expect(page).toHaveURL("/matchs");
}

// Filet de sécurité : si le test échoue avant sa propre suppression, on
// supprime quand même le match pour ne pas laisser de données dans la base
test.afterEach(async ({ page }) => {
  if (!matchASupprimer) return;

  await page.goto("/matchs");
  // Le bouton et la liste arrivent ensemble : une fois le bouton affiché, on
  // peut savoir si le match existe
  await expect(
    page.getByRole("link", { name: "Nouveau match" }),
  ).toBeVisible();

  const lien = page.getByRole("link", { name: matchASupprimer });
  if ((await lien.count()) === 0) return;

  await lien.click();
  await supprimerLeMatchOuvert(page);
  matchASupprimer = null;
});

test("le coach crée un match, saisit des stats puis supprime le match", async ({
  page,
}) => {
  // Les identifiants ne sont jamais écrits dans le code
  const email = process.env.E2E_COACH_EMAIL;
  const motDePasse = process.env.E2E_COACH_PASSWORD;
  if (!email || !motDePasse) {
    throw new Error(
      "Ajoute E2E_COACH_EMAIL et E2E_COACH_PASSWORD dans .env.local.",
    );
  }

  // Nom unique : le test ne peut pas confondre son match avec un autre
  const adversaire = `E2E ${Date.now()}`;
  const lienDuMatch = page.getByRole("link", { name: adversaire });
  const boutonNouveauMatch = page.getByRole("link", { name: "Nouveau match" });

  await test.step("se connecter", async () => {
    await page.goto("/login");
    await page.getByRole("textbox", { name: "Email" }).fill(email);
    // Un champ mot de passe n'a pas de rôle : on le cible par son libellé
    await page.getByLabel("Mot de passe").fill(motDePasse);
    await page.getByRole("button", { name: "Se connecter" }).click();

    await expect(page).toHaveURL("/matchs");
  });

  await test.step("créer un match", async () => {
    // Ce bouton n'existe que pour le coach
    await boutonNouveauMatch.click();
    await expect(page).toHaveURL("/matchs/nouveau");

    // Un champ date attend le format AAAA-MM-JJ
    await page.getByLabel("Date").fill(new Date().toISOString().slice(0, 10));
    await page.getByRole("textbox", { name: "Adversaire" }).fill(adversaire);
    // Noté avant l'envoi : même si la suite échoue, le match sera nettoyé
    matchASupprimer = adversaire;
    await page.getByRole("button", { name: "Enregistrer" }).click();

    await expect(page).toHaveURL("/matchs");
    await expect(lienDuMatch).toBeVisible();
  });

  // Les champs du premier joueur de la page : aucun nom n'est écrit en dur
  const points = page.getByRole("textbox", { name: /^Points :/ }).first();
  const rebonds = page.getByRole("textbox", { name: /^Rebonds :/ }).first();
  const passes = page.getByRole("textbox", { name: /^Passes :/ }).first();
  const ajouterPoint = page
    .getByRole("button", { name: /^Ajouter un point à / })
    .first();
  const retirerPoint = page
    .getByRole("button", { name: /^Retirer un point à / })
    .first();

  await test.step("ouvrir le match", async () => {
    await lienDuMatch.click();
    await expect(page).toHaveURL(/\/matchs\/\d+$/);
    await expect(
      page.getByRole("heading", { name: adversaire }),
    ).toBeVisible();
  });

  await test.step("ajuster avec les boutons − et +", async () => {
    // Champ vide (pas joué) : − ne crée pas de 0, + donne 1
    await expect(points).toHaveValue("");
    await expect(retirerPoint).toBeDisabled();
    await ajouterPoint.click();
    await expect(points).toHaveValue("1");

    // 0 reste une valeur, et − s'arrête là
    await retirerPoint.click();
    await expect(points).toHaveValue("0");
    await expect(retirerPoint).toBeDisabled();

    // Au maximum, + est bloqué
    await points.fill("150");
    await expect(ajouterPoint).toBeDisabled();

    // Tab passe de champ en champ, sans s'arrêter sur les boutons
    await points.press("Tab");
    await expect(rebonds).toBeFocused();
  });

  await test.step("tenir sur un téléphone de 375 px", async () => {
    await page.setViewportSize({ width: 375, height: 812 });

    // Aucun défilement horizontal de la page
    const largeur = await page.evaluate(
      () => document.documentElement.scrollWidth,
    );
    expect(largeur).toBeLessThanOrEqual(375);

    // Zones tactiles de 44 px au minimum
    for (const cible of [retirerPoint, points, ajouterPoint]) {
      const boite = await cible.boundingBox();
      expect(boite?.width).toBeGreaterThanOrEqual(44);
      expect(boite?.height).toBeGreaterThanOrEqual(44);
    }
  });

  await test.step("saisir et enregistrer des stats", async () => {
    // 16 au clavier, puis + : la valeur du bouton doit être enregistrée
    await points.fill("16");
    await ajouterPoint.click();
    await rebonds.fill("8");
    await passes.fill("5");
    await page.getByRole("button", { name: "Enregistrer" }).click();

    await expect(page.getByRole("status")).toHaveText("Stats enregistrées.");
  });

  await test.step("retrouver les valeurs après rechargement", async () => {
    // Après rechargement, les valeurs ne peuvent venir que de la base
    await page.reload();

    await expect(points).toHaveValue("17");
    await expect(rebonds).toHaveValue("8");
    await expect(passes).toHaveValue("5");
  });

  await test.step("supprimer le match", async () => {
    await supprimerLeMatchOuvert(page);

    await expect(boutonNouveauMatch).toBeVisible();
    await expect(lienDuMatch).toHaveCount(0);
    matchASupprimer = null;
  });
});
