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

test("▶ reste sur la ligne de son mot, et la ponctuation qui suit sur celle de ▶", async ({ page }) => {
  test.slow();
  for (const width of [1920, 1440, 703, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await ouvrir(page, PAGE);
    const { fautes, vus } = await page.evaluate(async () => {
      const fautes = [], r = document.createRange();
      let vus = 0;
      const ligne = (n, i) => { r.setStart(n, i); r.setEnd(n, i + 1); return r.getBoundingClientRect(); };
      for (const t of [...document.querySelectorAll("#sel-theme option")].map((o) => o.value)) {
        location.hash = "#" + t;
        await new Promise((f) => setTimeout(f, 60));
        for (const b of document.querySelectorAll(`#${t} button.ecoute`)) {
          if (!b.checkVisibility() || b.closest(".drill, .card")) continue; // le texte de la leçon, pas les exercices
          vus++;
          const q = b.getBoundingClientRect(), mot = b.previousElementSibling, texte = document.createTreeWalker(mot, NodeFilter.SHOW_TEXT);
          let dernier; while (texte.nextNode()) dernier = texte.currentNode;
          const m = ligne(dernier, dernier.length - 1), ici = (x) => x.bottom > q.top && x.top < q.bottom;
          if (!ici(m)) fautes.push(`${t} : ▶ seul après « ${mot.textContent} »`);
          const s = b.nextSibling || b.parentElement.nextSibling;
          if (s?.nodeType === 3 && /^[、。）」』]/.test(s.nodeValue) && !ici(ligne(s, 0))) fautes.push(`${t} : « ${s.nodeValue[0]} » en début de ligne après « ${mot.textContent} »`);
        }
      }
      return { fautes, vus };
    });
    expect(vus, "boutons vus").toBeGreaterThan(100);
    expect(fautes, `${width} px`).toEqual([]);
  }
});
