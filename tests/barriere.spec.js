// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

// Barrière d'accès, et pages autonomes (un seul fichier HTML, seules les polices sont externes).
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { EXERCICES, LECONS, PAGES, estPolice, expect, nom, ouvrir, test } from "./donnees/commun.js";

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
      await expect(page.locator("#barriere [role=alert]").first()).toContainText(p.startsWith("demo-") ? "アクセスキーが違います" : "Clé incorrecte");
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

// La bonne clé, sans connaître celle du site : dans la page servie, l'empreinte de src/cle.js est remplacée par
// celle d'une clé jetable, inventée ici. L'accent et l'espace intérieur éprouvent la normalisation.
const CLE_JETABLE = "Clé jetable des tests 42";
const JETABLE = createHash("sha256").update(CLE_JETABLE, "utf8").digest("hex");

function remplacerEmpreinte(html) {
  expect(html, "empreinte de src/cle.js présente dans la page construite").toContain(EMPREINTE);
  return html.replaceAll(EMPREINTE, JETABLE);
}
const servirAvecCleJetable = (page) => page.route((url) => url.pathname.startsWith("/japonais/"), async (route) => {
  if (route.request().resourceType() !== "document") return route.fallback();
  const reponse = await route.fetch();
  await route.fulfill({ response: reponse, body: remplacerEmpreinte(await reponse.text()) });
});

async function saisir(page, cle) {
  await page.locator("#barriere-cle").fill(cle);
  await page.locator("#barriere button[type=submit]").click();
}
async function attendreOuverte(page) {
  await expect(page.locator("#barriere")).toBeHidden();
  await expect(page.locator("html")).not.toHaveClass(/\bverrou\b/);
  await expect(page.locator("h1:not(#barriere h1)")).toBeVisible();
  await expect(page.locator("#pied-etat")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("japonais-cle"))).toBe(JETABLE);
}

test.describe("avec la bonne clé", () => {
  test.use({ verrou: true });
  test.skip(EMPREINTE === "", "barrière retirée : empreinte vide dans src/cle.js");

  for (const p of ["", "mada-mou-n5", "ecoute-extensive"]) {
    test(`${nom(p)} : la page s'ouvre et le reste après rechargement`, async ({ page }) => {
      await servirAvecCleJetable(page);
      await ouvrir(page, p);
      await expect(page.locator("#barriere")).toBeVisible();
      await saisir(page, CLE_JETABLE);
      await attendreOuverte(page);
      await page.reload();
      await attendreOuverte(page);
    });
  }

  test("espaces des bords et accents décomposés sont acceptés, pas une autre casse", async ({ page }) => {
    await servirAvecCleJetable(page);
    await ouvrir(page, "");
    for (const fausse of [CLE_JETABLE.toLowerCase(), CLE_JETABLE.toUpperCase(), CLE_JETABLE.replaceAll(" ", "")]) {
      await saisir(page, fausse);
      // le champ est marqué à chaque refus, et la saisie suivante retire la marque
      await expect(page.locator("#barriere-cle")).toHaveAttribute("aria-invalid", "true");
      await expect(page.locator("#barriere [role=alert]").first()).toContainText("Clé incorrecte");
      await expect(page.locator("html")).toHaveClass(/\bverrou\b/);
    }
    const decomposee = CLE_JETABLE.normalize("NFD");
    expect(decomposee).not.toBe(CLE_JETABLE);
    await saisir(page, `  ${decomposee} \t`);
    await attendreOuverte(page);
  });

  // la page téléchargée, ouverte depuis le disque : Chromium y fournit crypto.subtle
  test("page ouverte comme fichier : la clé peut y être donnée", async ({ page }, info) => {
    const copie = info.outputPath("page.html");
    writeFileSync(copie, remplacerEmpreinte(readFileSync(fileURLToPath(fichier("mada-mou-n5")), "utf8")));
    await page.goto(pathToFileURL(copie).href);
    expect(await page.evaluate(() => [location.protocol, !!crypto.subtle])).toEqual(["file:", true]);
    await saisir(page, CLE_JETABLE);
    await attendreOuverte(page);
    await page.reload();
    await attendreOuverte(page);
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
    // la nouvelle page de leçon s'ouvre sur son mode d'emploi : le premier exercice est derrière « Commencer »
    if (LECONS.includes(p)) await page.getByRole("button", { name: /^(Commencer|始める)/ }).click();
    await expect(page.locator(LECONS.includes(p) ? "#exo .card" : ".drill .card").first()).toBeVisible();
    // l'alerte « section nuances manquante » s'adresse à l'auteur, en local : ni sur le site publié, ni dans un fichier
    await expect(page.locator(".alerte")).toHaveCount(0);
  });
}
