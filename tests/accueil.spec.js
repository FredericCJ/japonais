// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

// Accueil : première visite, ordre des blocs, accords, « à revoir » qui mène droit à la révision.
import { fileURLToPath } from "node:url";
import { activerClavier, expect, ouvrir, test } from "./donnees/commun.js";

const SAUVEGARDE = fileURLToPath(new URL("./donnees/progression-site.json", import.meta.url));
const MAINTENANT = new Date("2026-12-27T13:00:00Z"); // le jour de la sauvegarde
// à revoir par page dans la sauvegarde de référence
const REVOIR = {
  "conjugaison-n5": 28, "modalites-n5": 20, "mada-mou-n5": 24, "indefinis-n5": 29,
  "questions-reponses-n5": 22, "comparaison-yori": 24, "demo-combinaisons-lettres": 25,
};

async function importer(page) {
  await ouvrir(page, "");
  await page.locator("#donnees-site input[type=file]").setInputFiles(SAUVEGARDE);
  await expect(page.locator("#donnees-site [role=status]")).toContainText("importée");
  await ouvrir(page, "");
}

test.beforeEach(async ({ page }) => { await page.clock.setFixedTime(MAINTENANT); });

test("première visite : une invitation, ni chiffres à zéro ni calendrier vide", async ({ page }) => {
  await ouvrir(page, "");
  await expect(page.locator("#invitation")).toBeVisible();
  await expect(page.getByRole("link", { name: "Commencer la première leçon" })).toBeVisible();
  for (const absent of ["#reprise", "#reprendre", "#dash", "#calendrier", "#barre-revoir"])
    await expect(page.locator(absent), absent).toBeHidden();
  await expect(page.locator(".suivi-revoir")).toHaveCount(0);
  // ce qui permet de retrouver une progression reste là
  await expect(page.locator("#donnees-site input[type=file]")).toBeAttached();
  await expect(page.locator('#sauvegarde [data-exporter="mada-mou-n5"]')).toBeVisible();
});

test("ordre des blocs, à l'écran en une colonne comme dans le DOM", async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 800 });
  await importer(page);
  const BLOCS = ["#reprise", "#pages", "#dash", "#donnees-site", "#sauvegarde"];
  for (const b of BLOCS) await expect(page.locator(b), b).toBeVisible();
  const r = await page.evaluate((blocs) => blocs.map((s, i) => ({
    haut: document.querySelector(s).getBoundingClientRect().top,
    suit: !i || !!(document.querySelector(blocs[i - 1]).compareDocumentPosition(document.querySelector(s)) & Node.DOCUMENT_POSITION_FOLLOWING),
  })), BLOCS);
  expect(r.map((x) => x.suit)).toEqual(BLOCS.map(() => true));
  expect(r.map((x) => x.haut)).toEqual(r.map((x) => x.haut).sort((a, b) => a - b));
});

test("après import : reprise, accords, et la barre mène à la page qui a le plus à revoir", async ({ page }) => {
  await importer(page);
  await expect(page.locator("#invitation")).toBeHidden();
  await expect(page.locator("#reprendre")).toBeVisible();
  await expect(page.locator("#reprise-detail")).toContainText("Dernière visite aujourd'hui");
  await expect(page.locator("#g-serie-lib")).toHaveText("jour de suite");
  await expect(page.locator("#g-revoir-sub")).toHaveText("exercices ratés, sur 7 pages");
  await expect(page.locator("#barre-revoir")).toHaveText("172 à revoir");
  await expect(page.locator("#barre-revoir")).toHaveAttribute("href", /\/indefinis-n5\/#reviser$/);
  for (const id of Object.keys(REVOIR))
    await expect(page.locator(`.fiche[data-id="${id}"] .suivi-revoir`)).toHaveAttribute("href", new RegExp(`/${id}/#reviser$`));
});

for (const id of Object.keys(REVOIR)) {
  test(`« à revoir » ouvre la révision : ${id}`, async ({ page }) => {
    await importer(page);
    await page.locator(`.fiche[data-id="${id}"]`).getByRole("link", { name: `${REVOIR[id]} à revoir` }).click();
    await expect(page).toHaveURL(new RegExp(`/${id}/#reviser$`));
    await expect(page.locator("#mur")).toContainText(id.startsWith("demo") ? /./ : "Révision de tes erreurs");
    await expect(page.locator("#mur .card").first()).toBeInViewport();
  });
}

test("toute la ligne ouvre la leçon", async ({ page }) => {
  await ouvrir(page, "");
  await page.locator('.fiche[data-id="mada-mou-n5"] .f-sujet').click({ force: true });
  await expect(page).toHaveURL(/\/mada-mou-n5\/(#.*)?$/);
});

test("clavier : j k w b parcourent les leçons, un chiffre ouvre la page, p reprend", async ({ page }) => {
  await activerClavier(page);
  await importer(page);
  const titre = () => page.evaluate(() => document.activeElement.closest(".fiche")?.dataset.id);
  for (const [touche, id] of [["j", "conjugaison-n5"], ["j", "conjugaison-n5-rapidite"], ["k", "conjugaison-n5"],
    ["w", "conjugaison-n5-rapidite"], ["b", "conjugaison-n5"]]) {
    await page.keyboard.press(touche);
    expect(await titre(), touche).toBe(id);
  }
  await page.keyboard.press("3");
  await expect(page).toHaveURL(/\/modalites-n5\/(#.*)?$/); // la leçon écrit dans l'adresse le thème qu'elle ouvre
  await ouvrir(page, "");
  await page.keyboard.press("p");
  await expect(page).toHaveURL(/\/modalites-n5\/(#.*)?$/);
});

test("insécables à l'affichage, et copier rend des espaces ordinaires", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await importer(page);
  const revoir = page.locator('.fiche[data-id="conjugaison-n5"] .suivi-maitrise');
  expect(await revoir.textContent()).toContain("0\u00a0%");
  const copie = await revoir.evaluate((e) => {
    getSelection().selectAllChildren(e);
    const data = new DataTransfer();
    e.dispatchEvent(new ClipboardEvent("copy", { clipboardData: data, bubbles: true, cancelable: true }));
    return data.getData("text/plain");
  });
  expect(copie).toContain("Maîtrise 0 %");
  expect(copie).not.toMatch(/[\u00a0\u202f]/);
});
