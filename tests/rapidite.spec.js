// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

// Entraînement de rapidité : le champ ne bouge pas pendant une série, les deux onglets, les records et réglages
// gardés, l'adresse #reviser.
import affichages from "../outils/affichages.cjs";
import { expect, ouvrir, test } from "./donnees/commun.js";

const PAGE = "conjugaison-n5-rapidite";
const champ = (page) => page.locator("#reponse");
const haut = (page) => champ(page).evaluate((e) => Math.round(e.getBoundingClientRect().top + scrollY));
async function passer(page) { // Entrée Entrée sur un champ vide : je ne sais pas
  await champ(page).press("Enter");
  await champ(page).press("Enter");
}

for (const [affichage, width, height, sw, sh, echelle] of affichages.AFFICHAGES) {
  test.describe(`affichage ${affichage}`, () => {
    test.use({ viewport: { width, height }, screen: { width: sw, height: sh }, deviceScaleFactor: echelle });

    test("le champ reste à la même place, visible, et la réponse précédente tient sous lui", async ({ page }) => {
      await ouvrir(page, PAGE);
      await page.keyboard.press("Enter");
      await expect(champ(page)).toBeFocused();
      const depart = await haut(page);
      await champ(page).fill("ああああ");
      await champ(page).press("Enter");
      await expect(page.locator("#message")).toContainText("Pas tout à fait");
      expect(await haut(page), "après une erreur").toBe(depart);
      await champ(page).fill("");
      for (let i = 0; i < 6; i++) {
        await passer(page);
        await expect(page.locator("#hud-n")).toHaveText(String(i + 1));
        expect(await haut(page), `verbe ${i + 2}`).toBe(depart);
      }
      const bas = await page.evaluate(() => [
        document.querySelector("#precedent").getBoundingClientRect().bottom,
        innerHeight - document.querySelector("#pied-etat").offsetHeight,
      ]);
      expect(bas[0], "réponse précédente entière à l'écran").toBeLessThanOrEqual(bas[1]);
    });
  });
}

test("deux onglets ; la carte lance une série ciblée ; records et réglages gardés", async ({ page }) => {
  await ouvrir(page, PAGE);
  await page.locator("#choix-duree button", { hasText: "20 verbes" }).click();
  await page.locator("#commencer").click();
  await expect(page.locator("#barre")).toBeHidden();
  await passer(page);
  await champ(page).press("0");
  await expect(page.locator("#vue-bilan")).toBeVisible();
  await expect(page.locator("#barre-revoir")).toHaveText("1 à revoir");

  await page.reload();
  await expect(page.locator("#choix-duree button[aria-pressed=true]")).toHaveText(/20 verbes/);
  await expect(page.locator("#records")).toBeHidden();
  await page.getByRole("link", { name: "Progression" }).click();
  await expect(page.locator("#piste")).toBeHidden();
  await expect(page.locator("#records")).toContainText("Séries faites1");
  await expect(page.locator("#historique tbody tr")).toHaveCount(1);
  await expect(page.locator("#n-total")).toHaveText("1");

  await page.locator('#heat .cell[data-c="ichi"][data-f="te"]').click();
  await expect(page.locator("#vue-course")).toBeVisible();
  await expect(page.locator("#consigne-forme")).toHaveText("à la forme て");
  await champ(page).press("0");
  await expect(page.getByRole("link", { name: "S'entraîner" })).toHaveAttribute("aria-current", "page");
  await expect(page.locator("#vue-bilan")).toBeVisible();
});

test("#reviser ouvre la série des erreurs", async ({ page }) => {
  await ouvrir(page, PAGE);
  await page.locator("#commencer").click();
  await passer(page);
  await champ(page).press("0");
  await page.goto("about:blank");
  await ouvrir(page, PAGE, "#reviser");
  await expect(page.locator("#vue-course")).toBeVisible();
});
