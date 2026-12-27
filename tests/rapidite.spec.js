// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

// Entraînement de rapidité : le champ ne bouge pas pendant une série, les deux onglets, les records et réglages
// gardés, l'adresse #reviser.
import affichages from "../outils/affichages.cjs";
import { VERBS, rb } from "../src/lecons/conjugaison-n5/langue.js";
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

// Le tirage est aléatoire : les cas qui changeraient la hauteur au-dessus du champ sont écrits à la place du verbe tiré,
// avec la même structure que le moteur (afficher() de rapidite.js). Vrais verbes de la leçon.
const html = VERBS.map((v) => ({ v: rb(v.v), fr: v.fr }));
const trouver = (f) => html.find(f);
const CAS = [
  ["furigana affiché", trouver((x) => x.v.includes("<ruby>"))],
  ["furigana masqué (kanji du niveau)", trouver((x) => x.v.includes('class="connu"') && !x.v.includes("<ruby>"))],
  ["sans furigana", trouver((x) => !x.v.includes("<ruby>") && !x.v.includes("<ruby "))],
  ["sens le plus long", [...html].sort((a, b) => b.fr.length - a.fr.length)[0]],
];
const nu = (v) => v.replace(/<rt>.*?<\/rt>|<[^>]+>/g, "");
CAS.push(["verbe le plus long", [...html].sort((a, b) => nu(b.v).length - nu(a.v).length)[0]]);
const CONSIGNES = [["à la forme て", "〜て / 〜で"], ["au passé négatif poli", "〜ませんでした"]];

async function champImmobile(page) {
  await ouvrir(page, PAGE);
  await page.keyboard.press("Enter");
  await expect(champ(page)).toBeFocused();
  const releves = [];
  for (const furi of ["furi-n4", "furi-all", "furi-none"]) {
    for (const [nom, cas] of CAS) {
      for (const [consigne, terminaison] of CONSIGNES) {
        expect(cas, nom).toBeTruthy();
        await page.evaluate(([furi, cas, consigne, terminaison]) => {
          const $ = (id) => document.getElementById(id);
          document.body.classList.remove("furi-n4", "furi-all", "furi-none");
          document.body.classList.add(furi);
          $("verbe").innerHTML = `<span class="jp">${cas.v}</span>`;
          $("verbe-sens").textContent = cas.fr;
          $("famille").textContent = "à revoir";
          $("consigne-forme").textContent = consigne;
          $("consigne-terminaison").innerHTML = `<span class="jp">${terminaison}</span>`;
        }, [furi, cas, consigne, terminaison]);
        releves.push([`${furi}, ${nom}, ${consigne}`, await haut(page)]);
      }
    }
  }
  const hauts = new Set(releves.map((r) => r[1]));
  expect(hauts.size, `haut du champ selon le cas :\n${releves.map((r) => r.join(" : ")).join("\n")}`).toBe(1);
}

for (const [affichage, width, height, sw, sh, echelle] of [...affichages.AFFICHAGES, ["320 px", 320, 640, 320, 640, 1]]) {
  test.describe(`affichage ${affichage}`, () => {
    test.use({ viewport: { width, height }, screen: { width: sw, height: sh }, deviceScaleFactor: echelle });
    test("le champ ne dépend ni du furigana, ni de la longueur du sens ou de la consigne", async ({ page }) => {
      await champImmobile(page);
    });
  });
}

test.describe("320 px, texte à 200 %", () => {
  test.use({ viewport: { width: 320, height: 640 } });
  test("le champ ne bouge pas", async ({ page }) => {
    await page.addInitScript(() => addEventListener("DOMContentLoaded", () => (document.documentElement.style.fontSize = "200%")));
    await champImmobile(page);
    await champ(page).evaluate((e) => e.scrollIntoView({ block: "nearest" }));
    await expect(page.locator("#verbe")).toBeInViewport({ ratio: 1 });
    await expect(champ(page)).toBeInViewport({ ratio: 1 });
  });
});

test("compteur : « 1 verbe », « 2 verbes »", async ({ page }) => {
  await ouvrir(page, PAGE);
  await page.locator("#commencer").click();
  const compteur = page.locator(".hud > div").first();
  for (const attendu of [/^0\s*verbe$/, /^1\s*verbe$/, /^2\s*verbes$/]) {
    await expect(compteur).toHaveText(attendu);
    await passer(page);
  }
});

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
