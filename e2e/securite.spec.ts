import { expect, test } from "@playwright/test";

// Chaque test démarre avec un navigateur vierge, sans cookies : le visiteur
// n'est donc pas connecté.
test("un visiteur non connecté est renvoyé de /matchs vers /login", async ({
  page,
}) => {
  await page.goto("/matchs");

  await expect(page).toHaveURL("/login");
  await expect(
    page.getByRole("heading", { name: "Carnet de stats" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Se connecter" }),
  ).toBeVisible();
  // La page demandée ne doit pas s'afficher
  await expect(page.getByRole("heading", { name: "Matchs" })).toHaveCount(0);
});
