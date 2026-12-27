// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

// Mise en page : les 10 pages aux 10 affichages cibles, puis à 320 px de large, avec le texte à 200 %
// et avec les espacements WCAG 1.4.12.
import affichages from "../outils/affichages.cjs";
import { EXERCICES, LECONS, PAGES, activerClavier, expect, nom, ouvrir, pourChaqueVue, test } from "./donnees/commun.js";

const AIDE_QUI_DEFILE = "14d@150";

// l'aide « ? » s'ouvre et tient sans défiler
async function verifierAide(page) {
  await page.evaluate(() => document.activeElement?.blur());
  await page.keyboard.press("Shift+Slash");
  const aide = page.locator("dialog.aide-clavier");
  await expect(aide).toBeVisible();
  expect(await aide.evaluate((d) => d.scrollHeight - d.clientHeight), "défilement de l'aide (px)").toBeLessThanOrEqual(1);
}

for (const [affichage, width, height, sw, sh, echelle, base] of affichages.AFFICHAGES) {
  test.describe(`affichage ${affichage}`, () => {
    test.use({ viewport: { width, height }, screen: { width: sw, height: sh }, deviceScaleFactor: echelle });

    for (const p of PAGES) {
      test(`${nom(p)} tient dans la fenêtre`, async ({ page }) => {
        await activerClavier(page);
        await ouvrir(page, p);
        expect(await page.evaluate(() => [screen.width, screen.height, devicePixelRatio])).toEqual([sw, sh, echelle]);

        // zone utile = fenêtre moins ce qui colle en haut (barre, thèmes) et le pied d'état
        let cartes = 0;
        await pourChaqueVue(page, p, async (vue) => {
          const m = await page.evaluate(() => {
            const collants = [...document.querySelectorAll("nav.bar, #barre, #sel-theme")]
              .filter((e) => e.checkVisibility() && getComputedStyle(e).position === "sticky");
            const utile = innerHeight - collants.reduce((h, e) => h + e.offsetHeight, 0)
              - (document.querySelector("#pied-etat")?.offsetHeight ?? 0);
            const cartes = [...document.querySelectorAll(".card")].filter((c) => c.checkVisibility()).map((c) => c.offsetHeight);
            return {
              base: parseFloat(getComputedStyle(document.documentElement).fontSize),
              debord: document.documentElement.scrollWidth - document.documentElement.clientWidth,
              utile, cartes: cartes.length, carteMax: Math.max(0, ...cartes),
            };
          });
          cartes += m.cartes;
          expect.soft(m.debord, `débordement horizontal (px) ${vue}`).toBeLessThanOrEqual(0);
          expect.soft(Math.abs(m.base - base), `taille de base ${m.base} px, attendue ${base} px`).toBeLessThanOrEqual(0.1);
          expect.soft(m.carteMax, `plus haut exercice dans la zone utile (${m.utile} px) ${vue}`).toBeLessThanOrEqual(m.utile);
        });
        if (EXERCICES.includes(p)) expect(cartes, "exercices présents").toBeGreaterThan(0);
        // tous les exercices de la leçon ont été mesurés : au moins ceux des séries en grille, et les 40 de S'entraîner
        if (LECONS.includes(p)) {
          const annonces = await page.locator("#texte .drill").evaluateAll((l) => l.reduce((n, d) => n + Number(d.dataset.n), 0));
          expect(annonces, "exercices des séries de la leçon").toBeGreaterThanOrEqual(60);
          expect(cartes, "tous les exercices de la page mesurés").toBeGreaterThanOrEqual(annonces + 40);
        }

        // défaut connu à 14d@150 sur les pages d'exercices à l'ancien affichage : vérifié à part, plus bas
        if (!(affichage === AIDE_QUI_DEFILE && EXERCICES.includes(p))) await verifierAide(page);
      });
    }

    if (affichage === AIDE_QUI_DEFILE) {
      for (const p of EXERCICES) {
        test(`${nom(p)} : l'aide « ? » tient sans défiler`, async ({ page }) => {
          // DÉFAUT EXISTANT : à 703 × 780 px (14" en demi-écran, Windows à 150 %), l'aide des raccourcis
          // des pages d'exercices dépasse de 17 px (767 px de contenu pour 750 px). Signalé aussi par
          // l'ancien outils/controle-ergonomie.cjs.
          test.fail(!LECONS.includes(p)); // corrigé dans la nouvelle page de leçon
          await activerClavier(page);
          await ouvrir(page, p);
          await verifierAide(page);
        });
      }
    }
  });
}

const TEXTE_200 = "texte à 200 %";
const SEGMENTS_ROGNES = ["conjugaison-n5", "conjugaison-n5-rapidite", "modalites-n5", "mada-mou-n5", "indefinis-n5", "questions-reponses-n5"]; // corrigé dans la nouvelle page de leçon

async function preparer(page, p, css) {
  await ouvrir(page, p);
  if (css) await page.addStyleTag({ content: css });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
}

const EPREUVES = [
  { titre: "320 px de large", width: 320 },
  { titre: TEXTE_200, width: 1920, css: "html{font-size:237.5% !important}" }, // 38 px, le double de 19 px
  {
    titre: "espacements WCAG 1.4.12",
    width: 1920,
    css: "*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}",
  },
];

for (const { titre, width, css } of EPREUVES) {
  test.describe(titre, () => {
    test.use({ viewport: { width, height: 1000 }, screen: { width: 1920, height: 1080 } });

    for (const p of PAGES) {
      test(`${nom(p)} : rien ne déborde`, async ({ page }) => {
        await preparer(page, p, css);
        await pourChaqueVue(page, p, async (vue) => {
          const m = await page.evaluate(() => {
            const W = document.documentElement.clientWidth;
            // ce qui défile dans son propre cadre (tableaux larges, barre de thèmes, carte) ne déborde pas de la page
            const dansUnCadre = (e) => {
              for (let p = e.parentElement; p && p !== document.body; p = p.parentElement)
                if (/auto|scroll/.test(getComputedStyle(p).overflowX) && p.getBoundingClientRect().right <= W + 1) return true;
              return false;
            };
            return {
              debord: document.documentElement.scrollWidth - W,
              sortis: [...document.querySelectorAll("body *")]
                .filter((e) => e.getBoundingClientRect().right > W + 1 && getComputedStyle(e).position !== "fixed" && !dansUnCadre(e)
                && !e.closest(".sr-only")) // réservé aux lecteurs d'écran : rogné à un pixel, rien n'en dépasse
                .slice(0, 6).map((e) => `${e.tagName}.${e.getAttribute("class") ?? ""} ${e.textContent.trim().slice(0, 20)}`),
            };
          });
          expect.soft(m.debord, `débordement horizontal (px) ${vue}`).toBeLessThanOrEqual(0);
          expect.soft(m.sortis, `éléments qui sortent de la fenêtre ${vue}`).toEqual([]);
        });
      });

      test(`${nom(p)} : aucune commande rognée`, async ({ page }) => {
        // DÉFAUT EXISTANT : texte à 200 %, les réglages en segments du tableau de bord (.seg : furigana et
        // forme demandée) coupent leurs libellés (« masquée », « au-delà du N5 »).
        test.fail(titre === TEXTE_200 && SEGMENTS_ROGNES.includes(p));
        await preparer(page, p, css);
        await pourChaqueVue(page, p, async (vue) =>
          expect(await page.evaluate(() => [...document.querySelectorAll("button,.chip,.seg,nav a,.cell")]
            .filter((e) => e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 2)
            .slice(0, 6).map((e) => `${e.tagName}.${e.getAttribute("class") ?? ""} ${e.textContent.trim().slice(0, 20)}`)), vue).toEqual([]));
      });
    }
  });
}
