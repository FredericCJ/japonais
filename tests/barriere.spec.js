// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

// Barrière d'accès, et pages autonomes (un seul fichier HTML, seules les polices sont externes).
import { readFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { EXERCICES, PAGES, estPolice, expect, nom, ouvrir, test } from "./donnees/commun.js";

const EMPREINTE = /EMPREINTE_CLE = "([0-9a-f]*)"/.exec(readFileSync(new URL("../src/cle.js", import.meta.url), "utf8"))?.[1];
const fichier = (p) => pathToFileURL(fileURLToPath(new URL(`../dist/${p ? p + "/" : ""}index.html`, import.meta.url))).href;

test.describe("sans la clé", () => {
  test.use({ verrou: true });
  test.skip(EMPREINTE === "", "barrière retirée : empreinte vide dans src/cle.js");

  for (const p of PAGES) {
    test(`${nom(p)} : verrouillée, contenu caché, mauvaise clé refusée`, async ({ page }) => {
      await ouvrir(page, p);
      const racine = page.locator("html"), contenu = page.locator("header h1, h1:not(#barriere h1)").first();
      await expect(racine).toHaveClass(/\bverrou\b/);
      await expect(page.locator("#barriere")).toBeVisible();
      await expect(contenu).toBeHidden();
      await expect(page.locator("#pied-etat")).toBeHidden();

      await page.locator("#barriere-cle").fill("ce n'est pas la clé");
      await page.locator("#barriere button[type=submit]").click();
      await expect(page.locator("#barriere [role=alert]").first()).toContainText("Clé incorrecte");
      await expect(racine).toHaveClass(/\bverrou\b/);
      await expect(contenu).toBeHidden();
      expect(await page.evaluate(() => localStorage.getItem("japonais-cle"))).toBeNull();
    });
  }

  test("une empreinte périmée gardée par le navigateur ne déverrouille pas", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("japonais-cle", "0".repeat(64)));
    await ouvrir(page, "");
    await expect(page.locator("#barriere")).toBeVisible();
    await expect(page.locator("html")).toHaveClass(/\bverrou\b/);
  });
});

for (const p of PAGES) {
  test(`${nom(p)} : un seul fichier, aucun script ni feuille de style à côté`, async ({ page }) => {
    const requetes = [];
    page.on("request", (r) => { if (["script", "stylesheet", "fetch", "xhr"].includes(r.resourceType())) requetes.push(r.url()); });
    await ouvrir(page, p);
    expect(await page.evaluate(() => [...document.querySelectorAll('script[src], link[rel~="stylesheet"], link[rel~="modulepreload"]')]
      .map((e) => e.getAttribute("src") ?? e.href).filter((u) => !/^https:\/\/fonts\.googleapis\.com\//.test(u)))).toEqual([]);
    expect(requetes.filter((u) => !estPolice(u))).toEqual([]);
  });
}

// le fichier téléchargé doit marcher tel quel, ouvert depuis le disque
for (const p of EXERCICES) {
  test(`${nom(p)} : marche ouverte comme fichier`, async ({ page }) => {
    await page.goto(fichier(p));
    await expect(page.locator(".drill .card").first()).toBeVisible();
  });
}
