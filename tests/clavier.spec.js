// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

// Navigation au clavier façon vim sur une page à l'ancien affichage : coupée par défaut, puis les mouvements et les réponses.
// La nouvelle page de leçon a ses propres raccourcis, éprouvés sur chaque leçon dans lecon.spec.js.
import { activerClavier, expect, ouvrir, test } from "./donnees/commun.js";

test.use({ viewport: { width: 1920, height: 900 }, screen: { width: 1920, height: 1080 } });

// rang de l'exercice qui a le focus (ou qui le contient), -1 s'il n'y en a pas
const rang = (page) => page.evaluate(() =>
  [...document.querySelectorAll(".drill .card")].indexOf(document.activeElement?.closest(".card")));
const mode = (page) => page.locator("#pied-etat .pied-mode");
const aide = (page) => page.locator("dialog.aide-clavier");

// avance avec w jusqu'à un exercice non fait du genre voulu (sélecteur), renvoie son rang
async function allerSur(page, genre) {
  for (let i = 0; i < 40; i++) {
    const n = await rang(page);
    if (n >= 0 && await page.evaluate(([n, g]) => {
      const c = document.querySelectorAll(".drill .card")[n];
      return !!c.querySelector(g) && !c.matches(".ok,.bad");
    }, [n, genre])) return n;
    await page.keyboard.press("w");
  }
  throw new Error(`aucun exercice ${genre}`);
}

// la seule page encore à l'ancien affichage, en japonais ; à retirer avec lui
for (const id of ["demo-combinaisons-lettres"]) {
  test.describe(id, () => {
    test("raccourcis coupés par défaut, activés par l'interrupteur", async ({ page }) => {
      await ouvrir(page, id);
      const interrupteur = page.getByRole("switch", { name: "Navigation au clavier façon vim" });
      await expect(interrupteur).toHaveAttribute("aria-checked", "false");
      await expect(mode(page)).toHaveText("DÉSACTIVÉ");
      for (const k of ["]", "s", "j", "w", "1", "Shift+G", "Shift+Slash"]) await page.keyboard.press(k);
      await expect(aide(page)).toBeHidden();
      expect(await rang(page)).toBe(-1);
      expect(await page.evaluate(() => scrollY)).toBe(0);
      await expect(page.locator(".card.ok, .card.bad")).toHaveCount(0);

      await interrupteur.click();
      await expect(interrupteur).toHaveAttribute("aria-checked", "true");
      await expect(mode(page)).toHaveText("NORMAL");
      await ouvrir(page, id); // le choix est gardé
      await expect(interrupteur).toHaveAttribute("aria-checked", "true");
    });

    test("]s, j/k et w/b déplacent l'exercice actif", async ({ page }) => {
      await activerClavier(page);
      await ouvrir(page, id);
      await page.keyboard.type("]s");
      await expect.poll(() => rang(page)).toBe(0);
      await page.keyboard.press("w");
      await expect.poll(() => rang(page)).toBe(1);
      await page.keyboard.press("b");
      await expect.poll(() => rang(page)).toBe(0);
      await page.keyboard.press("j");
      await expect.poll(() => rang(page)).toBeGreaterThan(0);
      await page.keyboard.press("k");
      await expect.poll(() => rang(page)).toBe(0);
      await expect(mode(page)).toHaveText("NORMAL");
    });

    test("1 à 9 répondent, Entrée passe au suivant", async ({ page }) => {
      await activerClavier(page);
      await ouvrir(page, id);
      await page.keyboard.type("]s");
      const n = await allerSur(page, ".opts");
      await page.keyboard.press("1");
      await expect(page.locator(".drill .card").nth(n)).toHaveClass(/\b(ok|bad)\b/);
      await page.keyboard.press("Enter");
      await expect.poll(() => rang(page)).toBeGreaterThan(n);
    });

    test("Entrée et gi écrivent, Échap ressort ; les lettres tapées n'agissent pas", async ({ page }) => {
      await activerClavier(page);
      await ouvrir(page, id);
      await page.keyboard.type("]s");
      const n = await allerSur(page, "input.ans");
      await expect(mode(page)).toHaveText("NORMAL");
      const champ = page.locator(".drill .card").nth(n).locator("input.ans");
      await page.keyboard.press("Enter");
      await expect(champ).toBeFocused();
      await expect(mode(page)).toHaveText("INSERTION");
      await page.keyboard.press("Escape");
      await expect(champ).not.toBeFocused();
      await expect(mode(page)).toHaveText("NORMAL");
      expect(await rang(page)).toBe(n);

      await page.keyboard.type("gi");
      await expect(mode(page)).toHaveText("INSERTION");
      const saisi = page.locator(".drill input.ans:focus");
      await expect(saisi).toHaveCount(1);
      const y = await page.evaluate(() => scrollY), r = await rang(page);
      for (const k of ["j", "k", "g", "Shift+G", "Shift+Slash"]) await page.keyboard.press(k);
      await expect(saisi).toHaveValue("jkgG?");
      await expect(aide(page)).toBeHidden();
      expect(await page.evaluate(() => scrollY)).toBe(y);
      expect(await rang(page)).toBe(r);
    });

    test("G va au mur, gg revient en haut, ? ouvre l'aide", async ({ page }) => {
      await activerClavier(page);
      await ouvrir(page, id);
      await page.keyboard.press("Shift+G");
      await expect(page.locator("#mur")).toBeInViewport();
      expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0);
      await page.keyboard.type("gg");
      await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
      await page.keyboard.press("Shift+Slash");
      await expect(aide(page)).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(aide(page)).toBeHidden();
    });
  });
}
