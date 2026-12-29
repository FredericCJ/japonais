// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

// Progression : une sauvegarde faite avant la refonte doit redonner exactement les mêmes chiffres.
// tests/donnees/progression-site.json a été exportée par le site le 27 décembre 2026.
import { fileURLToPath } from "node:url";
import { EXERCICES, LECONS, expect, libelle, ouvrir, repondre, test } from "./donnees/commun.js";

const SAUVEGARDE = fileURLToPath(new URL("./donnees/progression-site.json", import.meta.url));
const MAINTENANT = new Date("2026-12-27T13:00:00Z"); // le jour de la sauvegarde, une heure après

// maîtrise | détail | à revoir : les trois parties de la ligne de suivi d'une leçon
const ligne = (maitrise, justes, revoir) =>
  `Maîtrise ${maitrise} % | 36 réponses · ${justes} % justes · vue aujourd'hui | ${revoir} à revoir`;
// page → ligne de suivi de l'accueil et nombre d'exercices à revoir
const SUIVI = {
  "conjugaison-n5": [ligne(0, 19, 28), 28],
  "conjugaison-n5-rapidite": ["Ouverte aujourd'hui, aucun exercice fait", 0],
  "modalites-n5": [ligne(0, 11, 20), 20],
  "mada-mou-n5": [ligne(1, 28, 24), 24],
  "indefinis-n5": [ligne(0, 11, 29), 29],
  "questions-reponses-n5": [ligne(1, 28, 22), 22],
  "comparaison-yori": [ligne(1, 19, 24), 24],
  // leçons parues après la sauvegarde
  "suru-yaru": ["Pas encore commencée", 0],
  "usages-suru": ["Pas encore commencée", 0],
  "usages-yaru": ["Pas encore commencée", 0],
  "ouvrir-aku-hiraku": ["Pas encore commencée", 0],
  "usages-kekkou": ["Pas encore commencée", 0],
  "demo-combinaisons-lettres": [ligne(1, 14, 25), 25],
};
const ATTENDU = {
  totaux: { "g-today": "252", "g-serie": "1", "g-total": "252", "g-revoir": "172" },
  fiches: Object.fromEntries(Object.entries(SUIVI).map(([id, [texte]]) => [id, texte])),
};

const releve = (page) => page.evaluate(() => ({
  totaux: Object.fromEntries(["g-today", "g-serie", "g-total", "g-revoir"].map((i) => [i, document.getElementById(i).textContent])),
  // les insécables d'affichage mises à part
  fiches: Object.fromEntries([...document.querySelectorAll(".fiche[data-id]")].map((f) => [f.dataset.id,
    [...f.querySelector(".suivi").children].map((e) => e.textContent.replace(/[\u00a0\u202f]/g, " ")).join(" | ")])),
}));

async function importer(page, fichier) {
  await ouvrir(page, "");
  await page.locator("#donnees-site input[type=file]").setInputFiles(fichier);
  await expect(page.locator("#donnees-site [role=status]")).toContainText("importée");
  await ouvrir(page, ""); // l'accueil relit tout
}

test.beforeEach(async ({ page }) => { await page.clock.setFixedTime(MAINTENANT); });

test("l'import redonne les totaux et les lignes de suivi", async ({ page }) => {
  await importer(page, SAUVEGARDE);
  expect(await releve(page)).toEqual(ATTENDU);
});

for (const id of EXERCICES.filter((p) => SUIVI[p][1])) { // celles de la sauvegarde
  test(`après import, les compteurs de ${id}`, async ({ page }) => {
    await importer(page, SAUVEGARDE);
    await ouvrir(page, id);
    await expect(page.locator("#n-today")).toHaveText("36");
    await expect(page.locator("#n-total")).toHaveText("36");
    await expect(page.locator("#n-serie")).toHaveText("1");
    await expect(page.locator("#n-revoir")).toHaveText(String(SUIVI[id][1]));
    await ouvrir(page, ""); // ouvrir la page ne doit rien avoir changé
    expect(await releve(page)).toEqual(ATTENDU);
  });
}

test("importer deux fois ne compte pas double", async ({ page }) => {
  await importer(page, SAUVEGARDE);
  await importer(page, SAUVEGARDE);
  expect(await releve(page)).toEqual(ATTENDU);
});

test("export puis réimport dans un navigateur vide", async ({ page }, info) => {
  await importer(page, SAUVEGARDE);
  const [telechargement] = await Promise.all([
    page.waitForEvent("download"),
    page.locator('#donnees-site [data-exporter="site"]').click(),
  ]);
  const export_ = info.outputPath("export.json");
  await telechargement.saveAs(export_);
  await page.evaluate(() => localStorage.clear());
  await ouvrir(page, "");
  await expect(page.locator("#g-total")).toHaveText("0");
  await importer(page, export_);
  expect(await releve(page)).toEqual(ATTENDU);
});

test("effacer une page laisse les autres", async ({ page }) => {
  await importer(page, SAUVEGARDE);
  const bouton = page.locator('#sauvegarde [data-effacer="mada-mou-n5"]');
  await bouton.click(); // deux clics, sans fenêtre de confirmation
  await bouton.click();
  await expect(page.locator("#sauvegarde [role=status]")).toContainText("effacée");
  await ouvrir(page, "");
  expect(await releve(page)).toEqual({
    totaux: { "g-today": "216", "g-serie": "1", "g-total": "216", "g-revoir": "148" },
    fiches: { ...ATTENDU.fiches, "mada-mou-n5": "Ouverte aujourd'hui, aucun exercice fait" },
  });
});

for (const id of LECONS) {
  test(`${id} : une erreur est « à revoir » et « Réviser mes erreurs » la repropose`, async ({ page }) => {
    await ouvrir(page, id);
    const reviser = page.locator("#btn-reviser"), compteur = page.locator("#n-revoir");
    await expect(compteur).toHaveText("0");
    await expect(reviser).toBeDisabled();
    await repondre(page);
    await expect(compteur).not.toHaveText("0");
    await expect(reviser).toBeEnabled();
    await page.locator("#barre").getByRole("link", { name: libelle(id, "Progression") }).click();
    await expect(page.locator("#liste-erreurs li").first()).toContainText(libelle(id, "à revoir"));
    await reviser.click();
    await expect(page).toHaveURL(/#reviser$/);
    const mur = page.locator("#mur");
    await expect(mur).toContainText(libelle(id, "Révision de tes erreurs"));
    await expect(mur.getByRole("button", { name: libelle(id, "Revenir à ma série") })).toBeVisible();
    await expect(mur.locator(".card").first()).toBeVisible();
    await expect(mur.locator(".card.ok, .card.bad")).toHaveCount(0);
  });
}
