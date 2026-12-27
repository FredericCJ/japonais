// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

// Contraste du texte (au moins 7:1, règle du site) et contrôle axe-core (WCAG 2 A, AA et 2.2 AA),
// page telle qu'elle s'ouvre, puis avec des réponses justes et fausses.
import { fileURLToPath } from "node:url";
import AxeBuilder from "@axe-core/playwright";
import { EXERCICES, LECONS, PAGES, choisirAffichage, expect, nom, ouvrir, pourChaqueVue, repondre, test } from "./donnees/commun.js";
import { controler } from "./donnees/controle.js";

test.use({ viewport: { width: 1920, height: 900 }, screen: { width: 1920, height: 1080 } });

for (const p of PAGES) {
  test(`${nom(p)} : à l'ouverture`, async ({ page }) => {
    await ouvrir(page, p);
    await controler(page, "à l'ouverture");
  });
}

for (const p of EXERCICES) {
  test(`${nom(p)} : après des réponses justes et fausses, panneaux ouverts`, async ({ page }) => {
    await ouvrir(page, p);
    await repondre(page);
    await page.evaluate(() => document.querySelectorAll("details").forEach((d) => { d.open = true; }));
    if (!LECONS.includes(p)) { await controler(page, "après réponses"); return; }
    // une vue à la fois : la grille où l'on vient de répondre, puis chacune des autres
    test.slow();
    await controler(page, "après réponses, grille");
    await choisirAffichage(page, "Un par un");
    await controler(page, "après réponses, un par un");
    await pourChaqueVue(page, p, (vue) => controler(page, vue));
  });
}

test("la liste des dernières erreurs se fait défiler au clavier", async ({ page }) => {
  // DÉFAUT EXISTANT : #liste-erreurs (hauteur limitée, défilement propre) ne contient rien qui prenne le focus
  // et n'est pas focalisable : au clavier, on ne peut pas la faire défiler (axe : scrollable-region-focusable).
  test.fail();
  await ouvrir(page, "mada-mou-n5");
  await page.locator("#donnees-page input[type=file]")
    .setInputFiles(fileURLToPath(new URL("./donnees/progression-site.json", import.meta.url)));
  await page.locator("#stats-memoire summary").click();
  await expect(page.locator("#liste-erreurs li")).toHaveCount(12);
  const { violations } = await new AxeBuilder({ page }).withRules(["scrollable-region-focusable"]).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
});
