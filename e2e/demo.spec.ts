import { expect, test } from "@playwright/test";

// Ces tests n'écrivent rien dans la base : la démo n'en a pas besoin.
// Chaque test démarre avec un navigateur vierge, sans cookies.

test("sans compte, la démo s'ouvre et n'appelle jamais Supabase", async ({
  page,
}) => {
  // On compte seulement : une URL affichée dans un échec n'a pas à l'être
  let appelsSupabase = 0;
  page.on("request", (requete) => {
    if (/supabase/i.test(requete.url())) appelsSupabase++;
  });

  await page.goto("/demo");

  await expect(page).toHaveURL("/demo");
  await expect(page.getByRole("heading", { name: "Matchs" })).toBeVisible();
  await expect(
    page.getByText("Démo avec des données fictives. Rien n'est enregistré."),
  ).toBeVisible();
  await expect(
    page.getByText("Ouvre un match et change les stats pour essayer."),
  ).toBeVisible();

  // Une sous-page de la démo s'ouvre aussi, et la vue joueur se choisit
  await page.getByRole("link", { name: "Équipe" }).click();
  await expect(page).toHaveURL("/demo/equipe");
  await page.getByRole("button", { name: "Vue joueur" }).click();
  await expect(page).toHaveURL("/demo");
  await expect(page.getByRole("link", { name: "Mes stats" })).toBeVisible();
  await expect(
    page.getByText(
      "Tu es connecté comme Léa Moreau, une joueuse. Chaque joueur ne voit que ses propres stats.",
    ),
  ).toBeVisible();

  expect(appelsSupabase).toBe(0);
});

test("sans compte, le reste de l'application renvoie toujours vers /login", async ({
  page,
}) => {
  for (const chemin of ["/matchs", "/equipe", "/mes-stats"]) {
    await page.goto(chemin);
    await expect(page).toHaveURL("/login");
  }

  // « /demo » n'ouvre pas « /demonstration » : seul /demo et ses sous-pages
  await page.goto("/demonstration");
  await expect(page).toHaveURL("/login");
});

test("la page de connexion propose la démo", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("link", { name: "Voir la démo sans compte" }).click();
  await expect(page).toHaveURL("/demo");
});

test("une modification reste pendant la visite et disparaît au rechargement", async ({
  page,
}) => {
  await page.goto("/demo");
  await page.locator('a[href^="/demo/matchs/"]').first().click();
  await expect(page).toHaveURL(/\/demo\/matchs\/\d+$/);
  const adresse = page.url();

  // Les champs du premier joueur de la page, aucun nom écrit en dur
  const points = page.getByRole("textbox", { name: /^Points :/ }).first();
  const ajouterPoint = page
    .getByRole("button", { name: /^Ajouter un point à / })
    .first();

  const avant = await points.inputValue();
  const apres = String(Number(avant) + 1);

  await ajouterPoint.click();
  await expect(points).toHaveValue(apres);
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await expect(page.getByRole("status")).toHaveText(
    "Stats enregistrées dans cette démo.",
  );

  // En naviguant dans la démo (sans recharger), la modification est toujours là
  await page.getByRole("link", { name: "Matchs" }).click();
  await expect(page).toHaveURL("/demo");
  await page.locator('a[href^="/demo/matchs/"]').first().click();
  await expect(page).toHaveURL(adresse);
  await expect(points).toHaveValue(apres);

  // Après rechargement, la démo repart de ses données d'origine
  await page.reload();
  await expect(points).toHaveValue(avant);
});
