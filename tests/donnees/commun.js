// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

// Ce que partagent les tests navigateur : liste des pages, ouverture avec la clé, surveillance des erreurs
// JavaScript, polices externes gardées en mémoire, réponses aux exercices.
import { expect, test as base } from "@playwright/test";
import deverrouiller from "../../outils/deverrouiller.cjs";

export { expect };

// Les pages du site, écrites en dur : une page qui disparaît ou change d'adresse doit faire échouer les tests.
export const PAGES = [
  "", "conjugaison-n5", "conjugaison-n5-rapidite", "modalites-n5", "mada-mou-n5", "indefinis-n5",
  "questions-reponses-n5", "comparaison-yori", "suru-yaru", "usages-suru", "usages-yaru", "ouvrir-aku-hiraku", "usages-kekkou",
  "demo-combinaisons-lettres", "ecoute-extensive",
];
export const EXERCICES = [
  "conjugaison-n5", "modalites-n5", "mada-mou-n5", "indefinis-n5",
  "questions-reponses-n5", "comparaison-yori", "suru-yaru", "usages-suru", "usages-yaru", "ouvrir-aku-hiraku", "usages-kekkou",
  "demo-combinaisons-lettres",
];
// Pages déjà passées à la nouvelle page de leçon (src/layouts/PageLecon.astro) : un thème et un exercice à la fois.
// Ce qui supposait toutes les cartes à l'écran les ouvre d'abord : voir pourChaqueVue().
export const LECONS = [
  "conjugaison-n5", "modalites-n5", "mada-mou-n5", "indefinis-n5", "questions-reponses-n5", "comparaison-yori",
  "suru-yaru", "usages-suru", "usages-yaru", "ouvrir-aku-hiraku", "usages-kekkou",
  "demo-combinaisons-lettres",
];
// la démonstration est en japonais : ses libellés, là où une page française a les siens
export const DEMO = "demo-combinaisons-lettres";
const LIBELLES_DEMO = {
  "Grille": "一覧", "Un par un": "1問ずつ", "Vérifier": "答え合わせ", "Affichage": "表示設定", "Progression": "記録",
  "affichée": "表示", "masquée": "非表示", "NORMAL": "ノーマル", "INSERTION": "入力", "à revoir": "要復習",
  "Révision de tes erreurs": "復習", "Revenir à ma série": "元のシリーズに戻る",
};
export function libelle(id, texte) {
  if (id !== DEMO) return texte;
  if (!LIBELLES_DEMO[texte]) throw new Error(`libellé japonais inconnu : ${texte}`);
  return LIBELLES_DEMO[texte];
}
export const nom = (p) => p || "accueil";
const POLICES = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
export const estPolice = (url) => POLICES.test(url);

// Mêmes exercices à chaque exécution : Math.random remplacé par une suite à graine fixe (mulberry32).
function tirageFixe() {
  let a = 20261227;
  Math.random = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const test = base.extend({
  verrou: [false, { option: true }], // true : garder la barrière d'accès fermée

  // une réponse par police et par worker : sans cela, chaque contexte les retélécharge toutes
  cachePolices: [async ({}, use) => { await use(new Map()); }, { scope: "worker" }],

  context: async ({ context, cachePolices }, use) => {
    await context.route(POLICES, async (route) => {
      const url = route.request().url();
      try {
        if (!cachePolices.has(url)) {
          const r = await route.fetch({ timeout: 10_000 });
          if (!r.ok()) throw new Error(`réponse ${r.status()}`);
          cachePolices.set(url, { status: r.status(), headers: r.headers(), body: await r.body() });
        }
        await route.fulfill(cachePolices.get(url));
      } catch (e) {
        if (!/closed/.test(e.message)) console.warn(`Police externe indisponible (police de repli) : ${url} — ${e.message}`);
        await route.abort().catch(() => {});
      }
    });
    await use(context);
    await context.unrouteAll({ behavior: "ignoreErrors" });
  },

  // échoue sur toute erreur JavaScript ou erreur de console (hors polices externes indisponibles)
  page: async ({ page, verrou }, use) => {
    const erreurs = [];
    page.on("pageerror", (e) => erreurs.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error" && !estPolice(m.location().url)) erreurs.push(m.text());
    });
    if (!verrou) await deverrouiller(page);
    await page.addInitScript(tirageFixe);
    await use(page);
    expect(erreurs, "erreurs JavaScript").toEqual([]);
  },
});

export async function ouvrir(page, p, ancre = "") {
  await page.goto((p ? `./${p}/` : "./") + ancre);
  await page.evaluate(() => document.fonts.ready.then(() => {}));
}

// Raccourcis clavier activés d'avance (ils sont coupés par défaut).
export const activerClavier = (page) =>
  page.addInitScript(() => localStorage.setItem("japonais-clavier", "oui"));

const deuxImages = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

// Nouvelle page de leçon : identifiants des thèmes qui ont au moins une série, dans l'ordre de la page.
export const themesAvecSerie = (page) => page.evaluate(() =>
  [...document.querySelectorAll("#sel-theme option")].map((o) => o.value).filter((id) => document.querySelector(`#${id} .drill`)));

// Nouvelle page de leçon : exercices tous affichés (grille) ou un par un, dans S'entraîner et dans les thèmes. La page reste
// sur le premier thème qui a une série.
export async function choisirAffichage(page, texte) {
  const nomBouton = libelle(page.url().includes(`/${DEMO}/`) ? DEMO : "", texte);
  for (const id of ["entrainement", (await themesAvecSerie(page))[0]]) {
    await page.evaluate((a) => { location.hash = a; }, id);
    await deuxImages(page);
    await page.locator(".serie").getByRole("button", { name: nomBouton }).first().click();
  }
}

// Appelle controle(nom de la vue) sur tout ce que montre la page : une fois pour une page à l'ancien affichage, où tout est
// déjà là ; pour une nouvelle page de leçon, sur chaque thème et chaque vue, exercices en grille puis un par un.
export async function pourChaqueVue(page, p, controle) {
  if (!LECONS.includes(p)) { await controle(""); return; }
  const themes = await page.locator("#sel-theme option").evaluateAll((l) => l.map((o) => o.value));
  expect(themes.length, "thèmes de la leçon").toBeGreaterThan(3);
  for (const texte of ["Grille", "Un par un"]) {
    await choisirAffichage(page, texte);
    for (const v of [...themes, "entrainement", "progression"]) {
      await page.evaluate((a) => { location.hash = a; }, v);
      await deuxImages(page);
      await controle(`${v}, ${texte.toLowerCase()}`);
    }
  }
}

// Répond jusqu'à avoir au moins un QCM juste et un faux, puis rate deux champs (deux essais chacun).
// Nouvelle page de leçon : dans la grille de son premier thème, puis, pour les genres qui y manquent, dans celle de S'entraîner.
export async function repondre(page) {
  if (await page.locator("#sel-theme").count()) await choisirAffichage(page, "Grille");
  const bilan = await page.evaluate(() => {
    const cartes = [...document.querySelectorAll(".drill .card, #mur .card")];
    let i = 0;
    for (const c of cartes.filter((x) => x.querySelector(".opts"))) {
      if (document.querySelector(".card.ok .opts") && document.querySelector(".card.bad .opts")) break;
      const boutons = c.querySelectorAll(".opts button");
      boutons[i++ % boutons.length].click();
    }
    for (const c of cartes.filter((x) => x.querySelector("input.ans")).slice(0, 2)) {
      const champ = c.querySelector("input.ans");
      for (let essai = 0; essai < 2 && !champ.disabled; essai++) {
        champ.value = "あ";
        c.querySelector("button.b:not(.ghost):not(.quiet)").click();
      }
    }
    return { justes: document.querySelectorAll(".card.ok").length, fausses: document.querySelectorAll(".card.bad").length };
  });
  expect(bilan.justes, "au moins une réponse juste").toBeGreaterThan(0);
  expect(bilan.fausses, "au moins une réponse fausse").toBeGreaterThan(0);
}
