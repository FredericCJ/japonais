// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

// Écoute extensive : vues préréglées, filtres, cases « écoutée » gardées (clé et format d'avant le nouveau design).
import { expect, ouvrir, test } from "./donnees/commun.js";

const CLE = "japonais-ecoute-extensive-v1";

test("vues, filtres et cases cochées : gardés au rechargement, titres inchangés à l'affichage", async ({ page }) => {
  await ouvrir(page, "ecoute-extensive");
  const total = await page.evaluate(() => window.VIDEOS.v.length);
  const nombre = () => page.locator("#compte b").first().evaluate((b) => Number(b.textContent.replace(/\s/g, "")));
  expect(await nombre()).toBe(total);
  // les titres sont des données : ni espaces insécables du français, ni découpage
  expect(await page.evaluate(() => [...document.querySelectorAll("#liste .titre a")]
    .filter((a) => a.textContent !== window.VIDEOS.v[+a.closest("li").dataset.i][1] || a.children.length).length)).toBe(0);

  await page.locator("#liste input").first().check();
  await page.getByRole("button", { name: "Mon niveau" }).click();
  await expect(page.locator('#seg-pal button[aria-pressed="true"]')).toHaveText(["1", "2"]);
  await expect(page.locator("#f-etat")).toHaveValue("non");
  const retenues = await nombre();
  expect(retenues).toBeLessThan(total);

  await page.reload();
  expect(await nombre()).toBe(retenues);
  await expect(page.getByRole("button", { name: "Mon niveau" })).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate((c) => JSON.parse(localStorage.getItem(c)).e.length, CLE)).toBe(1);
  await page.locator("#f-etat").selectOption("oui");
  await expect(page.locator("#liste li")).toHaveCount(1);
  await expect(page.locator("#liste input")).toBeChecked();
});

test("une case cochée avant le nouveau design le reste, filtres compris", async ({ page }) => {
  await ouvrir(page, "ecoute-extensive");
  const id = await page.evaluate(() => window.VIDEOS.v[0][0]);
  await page.evaluate(([c, v]) => localStorage.setItem(c, JSON.stringify({ e: [v], f: { dur: "10", vue: "" }, o: false })), [CLE, id]);
  await page.reload();
  await expect(page.locator("#f-dur")).toHaveValue("10");
  await expect(page.locator("#filtres")).toBeHidden();
  await expect(page.locator("#compte")).toContainText("1 écoutée");
});

test("la barre d'actions reste en haut quand la liste défile", async ({ page }) => {
  await page.setViewportSize({ width: 703, height: 780 });
  await ouvrir(page, "ecoute-extensive");
  await page.locator("#liste li").nth(60).scrollIntoViewIfNeeded();
  expect(await page.locator(".outils").evaluate((e) => Math.round(e.getBoundingClientRect().top))).toBe(0);
});
