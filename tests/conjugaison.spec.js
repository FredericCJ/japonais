// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

// Conjugaison N5 : la carte « familles × formes » montre les niveaux d'une sauvegarde faite avec l'ancien moteur de la page.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, ouvrir, test } from "./donnees/commun.js";

const SAUVEGARDE = fileURLToPath(new URL("./donnees/progression-site.json", import.meta.url));
const { cases } = JSON.parse(readFileSync(new URL("./donnees/conjugaison-n5.json", import.meta.url), "utf8"));
const { sk } = JSON.parse(readFileSync(SAUVEGARDE, "utf8")).pages["conjugaison-n5"];

test("après import, la carte garde ses 120 cases et leurs niveaux", async ({ page }) => {
  await ouvrir(page, "");
  await page.locator("#donnees-site input[type=file]").setInputFiles(SAUVEGARDE);
  await expect(page.locator("#donnees-site [role=status]")).toContainText("importée");
  await ouvrir(page, "conjugaison-n5");
  // lignes : familles ; colonnes : formes (le même ordre que la liste des cases)
  const niveaux = await page.locator("#heat .cell").evaluateAll((l) => l.map((c) => c.dataset.l));
  expect(niveaux).toEqual(cases.map((c) => (sk[c] ? String(sk[c][0]) : "n")));
  expect(niveaux.filter((n) => n !== "n").length).toBeGreaterThan(5);
});

test("une case de la carte lance sa série, et la réponse change son niveau", async ({ page }) => {
  await ouvrir(page, "conjugaison-n5", "#progression");
  const cellule = page.locator("#heat .cell").nth(cases.indexOf("te:ku"));
  await expect(cellule).toHaveAttribute("data-l", "n");
  await cellule.click();
  await expect(page.locator("#mur .piste > *")).toHaveCount(12);
  await page.locator("#mur").getByRole("button", { name: "Grille" }).click();
  const cartes = page.locator("#mur .card");
  await expect(cartes).toHaveCount(12);
  const champ = cartes.filter({ has: page.locator("input.ans") }).first();
  await champ.getByRole("button", { name: "Voir la réponse" }).click(); // une erreur, niveau 0
  await expect(cellule).toHaveAttribute("data-l", "0");
  const competences = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("n5-conjugaison-v1")).sk));
  expect(competences).toEqual(["te:ku"]);
});
