// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

// La démonstration est entièrement en japonais (pour des Japonais qui apprennent le français) : interface, barre, pied
// d'état, aide des raccourcis, fenêtre de la clé, progression. Le français étudié est marqué lang="fr".
import { activerClavier, expect, ouvrir, test } from "./donnees/commun.js";

const PAGE = "demo-combinaisons-lettres";
// mots d'interface française qui trahiraient un libellé oublié (le français étudié, marqué lang="fr", est retiré avant)
const FRANCAIS = /(?<![\p{L}-])(Affichage|Aide|Raccourcis|Thème|Leçon|Entraînement|Progression|Exercice|Réponse|Vérifier|Suivant|Précédent|Série|Grille|Bilan|Accès|Clé|Entrer|Fermer|Échap|Entrée|Maj|Position|Haut|Tout|jours?|aujourd'hui|justes?|à revoir|NORMAL|DÉSACTIVÉ)(?![\p{L}-])/u;

const textes = (page) => page.evaluate(() => {
  const copie = document.body.cloneNode(true);
  copie.querySelectorAll('script,style,[lang^="fr"],.entrees .tw,.entrees .paire,.entrees .situations').forEach((e) => e.remove());
  const attributs = [...copie.querySelectorAll("[aria-label],[title],[placeholder]")].flatMap((e) => ["aria-label", "title", "placeholder"].map((a) => e.getAttribute(a)).filter(Boolean));
  return [copie.textContent, ...attributs].join("\n");
});

test("aucun libellé français : thème, réponses, S'entraîner, progression, aide", async ({ page }) => {
  await activerClavier(page);
  await ouvrir(page, PAGE);
  const releve = async (ou) => expect((await textes(page)).match(FRANCAIS)?.[0] ?? null, ou).toBeNull();
  await releve("ouverture");
  await page.evaluate(() => { location.hash = "ou"; });
  await page.keyboard.press("i");
  await releve("thème");
  await page.keyboard.press("Escape");
  await page.evaluate(() => { location.hash = "entrainement"; });
  await releve("S'entraîner");
  await page.evaluate(() => { location.hash = "progression"; });
  await releve("progression");
  await page.keyboard.press("Shift+Slash");
  await expect(page.locator("#aide-clavier-titre")).toHaveText(/キーボードショートカット/);
  await releve("aide");
});

test("pas d'espace insécable française dans le texte japonais", async ({ page }) => {
  await ouvrir(page, PAGE);
  await expect(page.locator("#lesson.pret")).toBeVisible();
  const ajoutees = await page.evaluate(() => {
    const l = [], marche = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (marche.nextNode()) {
      const e = marche.currentNode.parentElement;
      if (/[\u00a0\u202f]/.test(marche.currentNode.nodeValue) && !e.closest("[lang]").lang.startsWith("fr") && !e.closest("script,style")) l.push(marche.currentNode.nodeValue.slice(0, 60));
    }
    return l;
  });
  expect(ajoutees).toEqual([]);
});
