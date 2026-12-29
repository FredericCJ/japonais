// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

// Nouvelle page de leçon (src/layouts/PageLecon.astro) : trois vues, un thème et un exercice à la fois.
// La tenue à l'écran est mesurée en jouant : la carte entière reste visible avant et après la réponse, et le bouton
// d'action ne bouge pas entre « Vérifier » et « Suivant ». « Un seul fichier » : barriere.spec.js.
// Le détail est éprouvé sur comparaison-yori ; ce qui dépend du contenu (cartes, tableaux, coupures, nuances, réglages,
// clavier) l'est sur chaque leçon.
import { fileURLToPath } from "node:url";
import affichages from "../outils/affichages.cjs";
import { LECONS, activerClavier, DEMO, choisirAffichage, expect, libelle, ouvrir, test, themesAvecSerie } from "./donnees/commun.js";
import { controler } from "./donnees/controle.js";

const ID = "comparaison-yori", CLE = `gram-${ID}-v1`;
// tableaux de chaque leçon, écrits en dur : une page qui en perd un doit faire échouer les tests
const TABLEAUX_ATTENDUS = {
  "conjugaison-n5": 11, "modalites-n5": 7, "mada-mou-n5": 10, "indefinis-n5": 9, "questions-reponses-n5": 14, "comparaison-yori": 15,
  "suru-yaru": 10, "usages-suru": 23, "usages-yaru": 16, "ouvrir-aku-hiraku": 14, "usages-kekkou": 12, [DEMO]: 11,
};
const SAUVEGARDE = fileURLToPath(new URL("./donnees/progression-site.json", import.meta.url));

test.use({ viewport: { width: 1920, height: 900 }, screen: { width: 1920, height: 1080 } });

const serie = (page) => page.locator(".serie:visible").first(); // écran étroit : application puis nuances, dans le texte
const carte = (page) => serie(page).locator(".card:visible").first();
const principal = (page) => carte(page).locator(".actions .b:not(.ghost, .quiet)");
const champ = (page) => carte(page).locator("input.ans");
const segments = (page) => serie(page).locator(".piste > *");
const compte = (page) => serie(page).locator(".serie-tete .compte");
const bilan = (page) => serie(page).locator(".bilan");
const onglet = (page, nom) => page.locator("#barre").getByRole("link", { name: nom });
const vue = (page) => page.evaluate(() => document.documentElement.dataset.vue);
const theme = (page) => page.evaluate(() =>
  [...document.querySelectorAll("#sel-theme option")].map((o) => o.value).filter((i) => !document.getElementById(i).closest("[hidden]")));
const foyer = (page) => page.evaluate(() => document.activeElement.textContent.trim() || document.activeElement.className);
const memoire = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), CLE);
const ecrire = (page, ancre) => page.evaluate((a) => { location.hash = a; }, ancre);

// rate l'exercice affiché, quel que soit son genre, et laisse sa correction à l'écran
async function rater(page) {
  const c = carte(page);
  if (await champ(page).count()) {
    for (let i = 0; i < 2; i++) { await champ(page).fill("これはだめ"); await champ(page).press("Enter"); }
  } else if (await c.locator(".opts").count()) {
    await c.locator(".opts button").first().click();
  } else {
    const reste = c.locator(".tiles:not(.line) button");
    while (await reste.count()) await reste.last().click();
    await principal(page).click();
    if (await principal(page).textContent() === "Vérifier") await principal(page).click();
  }
  await expect(principal(page)).toHaveText(/Suivant|Voir le bilan/);
}

// joue toute une série en la ratant ; s'arrête au bilan
async function raterSerie(page) {
  for (let i = 0; i < 80 && await carte(page).count(); i++) { await rater(page); await principal(page).click(); }
  await expect(bilan(page)).toBeVisible();
}

/* ---------- la carte tient à l'écran, le bouton ne bouge pas ---------- */

// Rate, un par un, tous les exercices de la vue affichée ; renvoie ce qui sort de la zone utile et ce qui bouge.
const JOUER = async (selecteurSerie) => {
  const image = () => new Promise((r) => requestAnimationFrame(r)), exo = document.getElementById("exo");
  const collant = (e) => (e.checkVisibility() && getComputedStyle(e).position === "sticky" ? e.offsetHeight : 0);
  const bouton = (c) => [...c.querySelectorAll(".actions .b")].find((b) => !b.hidden && !b.matches(".ghost, .quiet"));
  const mesure = (c, etat) => {
    const r = c.getBoundingClientRect(), b = bouton(c)?.getBoundingClientRect();
    const haut = exo.contains(c) ? exo.getBoundingClientRect().top : collant(document.getElementById("barre")) + collant(document.getElementById("sel-theme"));
    const bas = innerHeight - document.getElementById("pied-etat").offsetHeight;
    return { etat, sort: Math.max(haut - r.top, r.bottom - bas, r.left < 0 ? -r.left : 0, r.right - document.documentElement.clientWidth), x: b?.left, y: b?.top };
  };
  const serie = document.querySelector(selecteurSerie), genres = { champ: 0, qcm: 0, ordre: 0 }, fautes = [];
  serie.querySelector(".piste button").click();
  for (let i = 0; i < 80; i++) {
    await image();
    const c = [...serie.querySelectorAll(".card")].find((x) => x.checkVisibility());
    if (!c) break;
    const saisie = c.querySelector("input.ans"), m = [], p = c.querySelector(".actions .b:not(.ghost, .quiet)");
    const verifier = (etat) => { p.click(); m.push(mesure(c, etat)); };
    if (saisie) {
      genres.champ++; saisie.focus(); await image(); m.push(mesure(c, "question"));
      saisie.value = "これはだめですよねか"; verifier("premier essai"); verifier("faute");
    } else if (c.querySelector(".opts")) {
      genres.qcm++; m.push(mesure(c, "question"));
      const l = c.querySelectorAll(".opts button"); l[i % l.length].click(); m.push(mesure(c, "correction"));
    } else {
      genres.ordre++; m.push(mesure(c, "question"));
      const reste = c.querySelector(".tiles:not(.line)");
      while (reste.children.length) reste.lastElementChild.click();
      await image(); m.push(mesure(c, "phrase posée")); verifier("premier essai");
      if (/^(Vérifier|答え合わせ)$/.test(p.textContent)) verifier("faute");
    }
    const ou = `${selecteurSerie} n° ${i + 1} : ${c.querySelector(".q").textContent.slice(0, 40)}`;
    for (const x of m) if (x.sort > 1) fautes.push(`${ou}, ${x.etat} : sort de ${Math.round(x.sort)} px`);
    const pos = m.filter((x) => x.y !== undefined);
    if (pos.some((x) => Math.abs(x.y - pos[0].y) > 1 || Math.abs(x.x - pos[0].x) > 1)) fautes.push(`${ou} : le bouton bouge, ${pos.map((x) => Math.round(x.y)).join(" → ")}`);
    p.click();
  }
  return { genres, fautes };
};

// Tableaux de la leçon : aucun ne défile, rien de court n'est coupé, une colonne de texte garde sa largeur minimale.
const TABLEAUX = async () => {
  const fautes = [], rem = parseFloat(getComputedStyle(document.documentElement).fontSize), etats = {};
  let n = 0;
  for (const t of [...document.querySelectorAll("#sel-theme option")].map((o) => o.value)) {
    location.hash = "#" + t;
    await new Promise((r) => setTimeout(r, 50));
    document.querySelectorAll(`#${t} .tw`).forEach((tw, i) => {
      const etat = tw.dataset.tableau, ou = `${t} ${i} (${etat})`;
      n++; etats[etat] = (etats[etat] || 0) + 1;
      if (tw.scrollWidth > tw.clientWidth + 1) fautes.push(`${ou} défile de ${tw.scrollWidth - tw.clientWidth} px`);
      if (etat === "fiches") return;
      const retours = (e) => { // retours à la ligne ; hors furigana, posés au-dessus de la ligne
        const y = [], m = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), r = document.createRange();
        while (m.nextNode()) if (!m.currentNode.parentElement.closest("rt")) { r.selectNodeContents(m.currentNode); y.push(...[...r.getClientRects()].map((x) => x.bottom)); }
        return y.sort((a, b) => a - b).filter((v, i) => i && v - y[i - 1] > rem * .8).length;
      };
      tw.querySelectorAll(".entier").forEach((e) => { if (retours(e) > e.querySelectorAll("br").length) fautes.push(`${ou} coupe « ${e.textContent} »`); });
      tw.querySelectorAll("th").forEach((th) => {
        const demande = (v) => parseFloat(th.style.getPropertyValue(v)) || 0;
        const voulu = Math.max(Math.min(demande("--mini"), etat === "serre" ? 7 : 9), demande("--long"));
        if (th.offsetWidth < voulu * rem - 1) fautes.push(`${ou}, colonne « ${th.textContent} » : ${(th.offsetWidth / rem).toFixed(1)} rem`);
      });
    });
  }
  return { fautes, n, etats };
};
const tableauxTenus = async (page, id = ID) => {
  const r = await page.evaluate(TABLEAUX);
  expect(r.fautes).toEqual([]);
  expect(r.n, "tableaux vus").toBe(TABLEAUX_ATTENDUS[id]);
  return r.etats;
};

// comparaison-yori aux dix affichages ; les autres leçons aux deux plus serrés : panneau le plus bas, demi-écran le plus étroit
const SERRES = ["14@150", "14d@150"];

// Coupures de ligne interdites dans le texte de chaque thème : renvoie « ce qui précède | ce qui suit ».
const COUPURES = async () => {
  const fautes = [];
  for (const t of [...document.querySelectorAll("#sel-theme option")].map((o) => o.value)) {
    location.hash = "#" + t;
    await new Promise((r) => setTimeout(r, 50));
    for (const bloc of document.querySelectorAll(`#${t} :is(p, li, td, h2, h3, .quand, .pourquoi, .sit > .jp, .paire .jp)`)) {
      if (!bloc.checkVisibility() || bloc.closest(".drill, [role=row]:first-child")) continue;
      const lettres = [], m = document.createTreeWalker(bloc, NodeFilter.SHOW_TEXT), r = document.createRange();
      while (m.nextNode()) {
        const n = m.currentNode;
        if (n.parentElement.closest("rt, rp")) continue;
        for (let i = 0; i < n.length; i++) {
          r.setStart(n, i); r.setEnd(n, i + 1);
          const q = r.getClientRects();
          lettres.push({ c: n.nodeValue[i], y: /\s/.test(n.nodeValue[i]) || !q.length ? null : q[q.length - 1] });
        }
      }
      for (let i = 1; i < lettres.length; i++) {
        const a = lettres[i - 1], b = lettres[i];
        if (!a.y || !b.y || b.y.top < a.y.bottom - 2) continue; // même ligne, ou coupure à une espace
        const suite = lettres.slice(i, i + 2).map((x) => x.c).join("");
        if (/[〜×]/.test(a.c) || /[」』）。、？！ょゃゅっー]/.test(b.c) || (a.c === "は" && suite === "い、"))
          fautes.push(`${t} : ${lettres.slice(Math.max(0, i - 8), i).map((x) => x.c).join("")} | ${lettres.slice(i, i + 8).map((x) => x.c).join("")}`);
      }
    }
  }
  return fautes;
};

// ce que cache le réglage d'aide de chaque leçon (page.libelleForme)
const REGLAGE = {
  [DEMO]: "発音記号",
  "conjugaison-n5": "Terminaison demandée", "modalites-n5": "Forme demandée", "mada-mou-n5": "Forme demandée", "indefinis-n5": "Forme du verbe",
  "questions-reponses-n5": "Traduction française", "comparaison-yori": "Aide (amorce, traduction)",
  // leçons d'usage : même réglage partout
  ...Object.fromEntries(["suru-yaru", "usages-suru", "usages-yaru", "ouvrir-aku-hiraku", "usages-kekkou"].map((id) => [id, "Aide (début et fin de phrase)"])),
};

for (const [affichage, width, height, sw, sh, echelle] of affichages.AFFICHAGES) {
  test.describe(`affichage ${affichage}`, () => {
    test.use({ viewport: { width, height }, screen: { width: sw, height: sh }, deviceScaleFactor: echelle });

    for (const id of LECONS.filter((p) => p === ID || SERRES.includes(affichage))) {
      test(`${id} : carte entière à l'écran avant et après la réponse, bouton immobile, 7 rem collants au plus`, async ({ page }) => {
        test.slow();
        await ouvrir(page, id);
        const themes = await themesAvecSerie(page);
        await ecrire(page, "#" + themes[0]);
        const collants = await page.evaluate(() => {
          const l = [...document.querySelectorAll("body *")].filter((e) => /sticky|fixed/.test(getComputedStyle(e).position) && e.checkVisibility()
            && !e.closest("#exo, #rail, .skip-link")); // panneau et rail : à côté du texte ; lien d'évitement : hors de l'écran
          return { rem: l.reduce((h, e) => h + e.offsetHeight, 0) / parseFloat(getComputedStyle(document.documentElement).fontSize), noms: l.map((e) => e.id) };
        });
        expect.soft(collants.rem, `éléments collants : ${collants.noms}`).toBeLessThanOrEqual(7);

        const total = { champ: 0, qcm: 0, ordre: 0 }, fautes = [];
        let annonces = 40; // S'entraîner
        const jouer = async (selecteur) => {
          const r = await page.evaluate(JOUER, selecteur);
          fautes.push(...r.fautes);
          for (const g in total) total[g] += r.genres[g];
        };
        for (const t of themes) {
          await ecrire(page, "#" + t);
          await expect.poll(() => theme(page)).toEqual([t]);
          const choix = page.locator("#exo .exo-choix button"), series = page.locator(`#${t} .drill`), n = await series.count();
          for (let i = 0; i < n; i++) {
            annonces += Number(await series.nth(i).getAttribute("data-n"));
            if (await page.locator("#exo").isVisible()) {
              if (n > 1) await choix.nth(i).click();
              await jouer("#exo .serie");
            } else {
              await page.evaluate(([t, i]) => document.querySelectorAll(`#${t} .drill`)[i].setAttribute("data-essai", i), [t, i]);
              await jouer(`#${t} .drill[data-essai="${i}"] .serie`);
            }
          }
        }
        await ecrire(page, "#entrainement");
        await jouer("#vue-entrainement .serie");
        expect(fautes).toEqual([]);
        expect(total.champ + total.qcm + total.ordre, "exercices joués").toBeGreaterThanOrEqual(annonces);
        expect(total.champ, "champs joués").toBeGreaterThan(id === ID ? 50 : 20);
        expect(total.qcm, "QCM joués").toBeGreaterThan(id === ID ? 30 : 20);
        expect(total.ordre, "phrases remises en ordre").toBeGreaterThan(id === ID ? 5 : 0);
      });
    }

    test("chaque état tient en largeur et reste lisible", async ({ page }) => {
      await ouvrir(page, ID, "#hodo");
      const largeur = async (etat) => expect.soft(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), etat).toBeLessThanOrEqual(0);
      await rater(page); await largeur("faute");
      await principal(page).click();
      await raterSerie(page); await largeur("bilan");
      await onglet(page, "Progression").click(); await largeur("progression");
    });

    for (const id of LECONS) {
      test(`${id} : tableaux répartis selon leur contenu, sans défilement`, async ({ page }) => {
        await ouvrir(page, id);
        const etats = await tableauxTenus(page, id);
        // un tableau reste d'abord un tableau, sauf dans la colonne étroite d'un demi-écran de 14 pouces
        if (id === ID || !affichage.startsWith("14")) expect(etats.fiches || 0, "tableaux passés en fiches").toBeLessThan(TABLEAUX_ATTENDUS[id] / 2 + .5);
      });
    }
  });
}

test("tableaux à 320 px : une fiche par ligne, chaque valeur nommée", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await ouvrir(page, ID, "#hou");
  expect((await tableauxTenus(page)).fiches).toBe(15);
  await ecrire(page, "#hou");
  const cellules = page.locator("#hou .tw").nth(1).getByRole("row").nth(2).getByRole("cell");
  await expect(cellules.first()).toHaveText("BよりAのほうが P");
  await expect(cellules.nth(1)).toHaveAttribute("data-colonne", "Angle");
  // une cellule qui couvre plusieurs colonnes ne porte pas le nom de la première
  await expect(page.locator("#principe td[colspan]")).not.toHaveAttribute("data-colonne");
});

for (const id of LECONS) {
  test(`${id} : tableaux à 320 px, puis avec un texte à 200 %`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await ouvrir(page, id);
    expect((await tableauxTenus(page, id)).fiches).toBe(TABLEAUX_ATTENDUS[id]);
    // en fiches, une case vide ne laisse pas une étiquette seule
    expect(await page.locator("#texte td").evaluateAll((l) => l.filter((c) => !c.textContent.trim() && c.dataset.colonne).length)).toBe(0);
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.addInitScript(() => addEventListener("DOMContentLoaded", () => { document.documentElement.style.fontSize = "200%"; }));
    await page.reload();
    await tableauxTenus(page, id);
  });

  // le navigateur couperait après « 〜 », après le « × » d'une phrase fautive, au milieu de はい, ou devant une ponctuation quand un mot dépasse sa colonne
  test(`${id} : le japonais de la leçon ne se coupe pas n'importe où`, async ({ page }) => {
    test.slow();
    for (const [width, screen] of [[1920, "24"], [1440, "14 à 150 %"], [703, "demi-écran"]]) {
      await page.setViewportSize({ width, height: 900 });
      await ouvrir(page, id);
      expect(await page.evaluate(COUPURES), screen).toEqual([]);
    }
  });

  // leçon sans « Nuances et cas d'usage » : ni choix à un seul bouton, ni bloc vide ; le titre de la série reste complet
  test(`${id} : le choix Application / Nuances n'apparaît que s'il y a deux séries`, async ({ page }) => {
    await ouvrir(page, id);
    for (const t of await themesAvecSerie(page)) {
      await ecrire(page, "#" + t);
      await expect.poll(() => theme(page)).toEqual([t]);
      const n = await page.locator(`#${t} .drill`).count(), titre = await page.locator(`#${t} .drill`).first().getAttribute("data-title");
      await expect(page.locator("#exo .exo-choix button:visible"), t).toHaveCount(n > 1 ? n : 0);
      await expect(page.locator(`#${t} .nuances`), t).toHaveCount(n > 1 ? 1 : 0);
      if (n < 2) expect(await page.locator("#exo .serie-tete h3").evaluate((h) => h.innerText.replace(/\s/g, " ")), t).toBe(titre.replace(/\s/g, " "));
      // le titre garde sous le choix le même écart qu'au-dessus de la piste
      for (let i = 0; n > 1 && i < n; i++) {
        await page.locator("#exo .exo-choix button").nth(i).click();
        const [choix, h3, piste] = [await page.locator("#exo .exo-choix").boundingBox(), await page.locator("#exo .serie-tete h3").boundingBox(), await page.locator("#exo .piste").boundingBox()];
        expect(h3.y - choix.y - choix.height, `${t}, série ${i + 1}`).toBeGreaterThan(9);
        expect(Math.abs((h3.y - choix.y - choix.height) - (piste.y - h3.y - h3.height)), `${t}, série ${i + 1}`).toBeLessThan(2);
      }
    }
  });

  test(`${id} : le réglage de l'aide, dans « Affichage », dit ce qu'il cache et agit sur les exercices`, async ({ page }) => {
    await ouvrir(page, id, "#entrainement");
    await page.getByRole("button", { name: libelle(id, "Grille") }).click();
    const textes = () => page.locator("#mur .card").evaluateAll((l) => l.map((c) => c.innerText).join("\n"));
    const avant = await textes();
    await page.getByRole("button", { name: libelle(id, "Affichage") }).focus();
    await page.keyboard.press("Enter");
    const menu = page.locator("[popover]").filter({ has: page.locator("#seg-hint") });
    await expect(menu).toBeVisible();
    await expect(menu.locator("#lab-forme")).toHaveText(REGLAGE[id]);
    await expect(menu.locator('#seg-hint [aria-pressed="true"]')).toHaveText(new RegExp(`^${libelle(id, "affichée")}`));
    await menu.getByRole("button", { name: libelle(id, "masquée") }).focus();
    await page.keyboard.press("Enter");
    await expect(menu.locator('#seg-hint [aria-pressed="true"]')).toContainText(libelle(id, "masquée"));
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    expect(await textes(), "les exercices pas commencés sont refaits").not.toBe(avant);
    await page.reload(); // le choix est gardé, et le mode d'emploi le nomme comme le menu
    await expect(page.locator('#seg-hint [aria-pressed="true"]')).toContainText(libelle(id, "masquée"));
    const mode = await page.locator("#mode-emploi").textContent();
    expect(mode.replace(/\s/g, " ")).toContain(id === DEMO ? `「${REGLAGE[id]}：` : `« ${REGLAGE[id]} »`);
  });
}

test("vue d'ensemble sans exercices : son tableau prend toute la largeur s'il n'a pas la place à côté du panneau", async ({ page }) => {
  await ouvrir(page, "conjugaison-n5", "#carte");
  const tableau = page.locator("#carte .tw"), invitation = page.locator("#exo").getByRole("button", { name: "S'entraîner" });
  await expect(tableau).not.toHaveAttribute("data-tableau", "fiches");
  expect(await tableau.evaluate((t) => t.scrollWidth - t.clientWidth)).toBeLessThanOrEqual(1);
  const [t, i] = [await tableau.boundingBox(), await invitation.boundingBox()];
  expect(t.width).toBeGreaterThan(1100);
  expect(i.y, "l'invitation passe sous le tableau").toBeGreaterThan(t.y + t.height);
  await ecrire(page, "#passe"); // un thème avec exercices retrouve son panneau
  await expect(page.locator("#exo .card:visible")).toHaveCount(1);
  expect((await page.locator("#exo").boundingBox()).x).toBeGreaterThan((await page.locator("#passe").boundingBox()).x + 500);
  await ecrire(page, "#carte");
  await page.setViewportSize({ width: 943, height: 900 }); // demi-écran : une fiche par verbe, deux formes par ligne
  await expect(tableau).toHaveAttribute("data-tableau", "fiches");
  const formes = tableau.getByRole("row").nth(1).getByRole("cell");
  const [a, b] = [await formes.nth(1).boundingBox(), await formes.nth(2).boundingBox()];
  expect(b.y).toBe(a.y);
  expect(b.x).toBeGreaterThan(a.x + 200);
});

test("le rail numérote les thèmes comme le texte de la leçon", async ({ page }) => {
  for (const id of LECONS) {
    await ouvrir(page, id);
    const entrees = await page.locator("#rail a").evaluateAll((l) => l.map((a) => {
      const s = document.querySelector(a.getAttribute("href")), k = s.querySelector(".kicker");
      return { id: s.id, rail: a.firstElementChild.textContent, texte: /\d+/.exec(k?.textContent ?? "")?.[0] ?? "", serie: !!s.querySelector(".drill"), note: /%/.test(a.textContent) };
    }));
    expect(entrees.length, id).toBeGreaterThan(4);
    for (const e of entrees) {
      expect(e.rail, `${id}#${e.id}`).toBe(e.texte);
      if (!e.serie) expect(e.note, `${id}#${e.id} : pas de maîtrise sans exercices`).toBe(false);
    }
  }
});

/* ---------- contraste, axe, cibles, dans chaque état ---------- */

const PETITES = () => [...document.querySelectorAll("a[href], button, input, select, summary, [role=switch], .heat [tabindex]")]
  .filter((e) => e.checkVisibility() && !e.closest("#barriere") && !e.classList.contains("sr-only"))
  .filter((e) => !(e.matches("a") && getComputedStyle(e).display === "inline")) // lien dans une phrase
  .map((e) => [e, e.type === "file" ? e.closest("label").getBoundingClientRect() : e.getBoundingClientRect()])
  .filter(([, r]) => r.width && r.height && (r.width < 24 || r.height < 24))
  .map(([e, r]) => `${e.tagName}.${e.className} ${e.textContent.trim().slice(0, 20)} : ${Math.round(r.width)} × ${Math.round(r.height)}`);

test("question, faute, juste, bilan, grille, progression, aide : contraste 7:1, axe, cibles de 24 px", async ({ page }) => {
  test.slow();
  await activerClavier(page);
  await ouvrir(page, ID, "#yori");
  const etat = async (nom) => {
    await controler(page, nom);
    expect.soft(await page.evaluate(PETITES), `cibles sous 24 px (${nom})`).toEqual([]);
  };
  await champ(page).focus(); await etat("question");
  await champ(page).fill("これはだめ"); await champ(page).press("Enter"); await etat("premier essai");
  await champ(page).press("Enter"); await etat("faute");
  const attendu = await reponseAffichee(page);
  await carte(page).getByRole("button", { name: "Refaire" }).click();
  await champ(page).fill(attendu); await champ(page).press("Enter");
  await expect(carte(page)).toHaveClass(/\bok\b/); await etat("juste");
  await principal(page).click();
  await raterSerie(page); await etat("bilan");
  await page.getByRole("button", { name: "Grille" }).click(); await etat("grille");
  await onglet(page, "S'entraîner").click(); await etat("S'entraîner");
  await onglet(page, "Progression").click(); await etat("progression");
  await page.keyboard.press("Shift+Slash");
  await expect(page.locator("dialog.aide-clavier")).toBeVisible(); await etat("aide");
});

// la bonne réponse telle qu'elle est corrigée, sans les furigana
const reponseAffichee = (page) => carte(page).locator("[data-reponse] .jp").evaluate((e) => {
  const c = e.cloneNode(true); c.querySelectorAll("rt").forEach((x) => x.remove()); return c.textContent;
});

/* ---------- vues et adresses ---------- */

test("un seul thème à la fois ; les autres restent trouvables par la recherche du navigateur", async ({ page }) => {
  await ouvrir(page, ID);
  expect(await theme(page)).toEqual(["mode-emploi"]);
  await page.getByRole("button", { name: /^Commencer/ }).click();
  expect(await theme(page)).toEqual(["yori"]);
  await expect(page).toHaveURL(/#yori$/);
  expect(await page.locator("#hodo").getAttribute("hidden")).toBe("until-found");
  // la recherche du navigateur envoie « beforematch » au bloc caché où elle a trouvé le texte
  await page.locator("#hodo").evaluate((e) => e.dispatchEvent(new Event("beforematch", { bubbles: true })));
  expect(await theme(page)).toEqual(["hodo"]);
  await expect(page).toHaveURL(/#hodo$/);
  await expect(page.locator('#rail [aria-current]')).toHaveAttribute("href", "#hodo");
});

test("sans until-found, les autres thèmes sont cachés pour de bon et la page marche", async ({ page }) => {
  await page.addInitScript(() => { delete HTMLElement.prototype.onbeforematch; delete Element.prototype.onbeforematch; });
  await ouvrir(page, ID, "#yori");
  expect(await page.locator("#hodo").getAttribute("hidden")).toBe("");
  await expect(page.locator("#hodo")).toBeHidden();
  await page.locator('#rail a[href="#hodo"]').click();
  await expect(page.locator("#hodo")).toBeVisible();
  await expect(page.locator("#yori")).toBeHidden();
});

for (const [ancre, attendue, themes] of [
  ["#hodo", "lecon", ["hodo"]], ["#entrainement", "entrainement", []], ["#mur", "entrainement", []],
  ["#progression", "progression", []], ["#carte-maitrise", "progression", []], ["#stats-memoire", "progression", []],
]) {
  test(`adresse ${ancre}, à l'ouverture et écrite à la main`, async ({ page }) => {
    await ouvrir(page, ID, ancre);
    expect(await vue(page)).toBe(attendue);
    expect(await theme(page)).toEqual(themes);
    await ecrire(page, "#dochira");
    await expect.poll(() => theme(page)).toEqual(["dochira"]);
    await ecrire(page, ancre);
    await expect.poll(() => vue(page)).toBe(attendue);
    await expect.poll(() => foyer(page), "le focus suit").not.toBe("");
    await expect(page.locator(`[data-vue="${attendue}"] :focus`)).toHaveCount(1);
  });
}

test("Précédent et Suivant du navigateur, titre, focus et position", async ({ page }) => {
  await ouvrir(page, ID, "#yori");
  const titre = () => page.title();
  expect(await titre()).toContain("la référence –");
  await page.mouse.move(700, 500);
  await page.mouse.wheel(0, 600);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(300);
  await page.waitForTimeout(400); // la position s'écrit dans l'historique après une pause
  const y = await page.evaluate(() => scrollY);
  await page.locator('#rail a[href="#hodo"]').click();
  expect(await titre()).toContain("autant ou pas");
  await expect(page.locator("#hodo h2")).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await onglet(page, "Progression").click();
  expect(await titre()).toMatch(/^Progression – /);
  await expect(page.locator("#vue-progression h2")).toBeFocused();
  await page.goBack();
  await expect.poll(() => theme(page)).toEqual(["hodo"]);
  await page.goBack();
  await expect.poll(() => theme(page)).toEqual(["yori"]);
  expect(Math.abs(await page.evaluate(() => scrollY) - y)).toBeLessThanOrEqual(2);
  await page.goForward();
  await expect.poll(() => theme(page)).toEqual(["hodo"]);
  await expect(page).toHaveURL(/#hodo$/);
});

test("furigana de deux mots voisins (一番忙しい) : un espace entre les lectures, les kanji restent en place", async ({ page }) => {
  await ouvrir(page, ID, "#ichiban");
  const paires = await page.locator("#ichiban").evaluate((s) => {
    const boite = (n) => { const r = document.createRange(); r.selectNodeContents(n); return r.getBoundingClientRect(); };
    return [...s.querySelectorAll("ruby.suite")].filter((r) => r.checkVisibility()).map((r) => {
      let n = r; while (!n.previousSibling) n = n.parentElement;
      n = n.previousSibling; while (n.tagName !== "RUBY") n = n.lastChild;
      const l = (x) => boite(x.querySelector("rt").firstChild), k = (x) => boite(x.firstChild), taille = parseFloat(getComputedStyle(r).fontSize);
      return { mots: n.firstChild.data + r.firstChild.data, meme: Math.abs(l(n).top - l(r).top) < 3, lectures: (l(r).left - l(n).right) / taille, kanji: (k(r).left - k(n).right) / taille };
    }).filter((x) => x.meme);
  });
  expect(paires.length).toBeGreaterThan(3);
  for (const x of paires) { expect(x.lectures, x.mots).toBeGreaterThan(0.12); expect(x.kanji, x.mots).toBeLessThan(0.5); }
});

test("titre qui reçoit le focus : aucun cadre à la souris, un cadre de la largeur du texte au clavier", async ({ page }) => {
  await ouvrir(page, ID, "#yori");
  const cadre = () => page.evaluate(() => {
    const e = document.activeElement, r = document.createRange(); r.selectNodeContents(e);
    return { titre: e.tagName, trait: getComputedStyle(e).outlineStyle !== "none", marge: e.offsetWidth - r.getBoundingClientRect().width };
  });
  await champ(page).click(); await page.keyboard.type("あ"); // une saisie au clavier juste avant ne change rien
  await onglet(page, "Progression").click();
  expect(await cadre()).toMatchObject({ titre: "H2", trait: false });
  await onglet(page, "Leçon").click();
  expect(await cadre()).toMatchObject({ titre: "H2", trait: false });
  for (const nom of ["Progression", "S'entraîner", "Leçon"]) {
    await onglet(page, nom).focus(); await page.keyboard.press("Enter");
    const c = await cadre();
    expect(c, nom).toMatchObject({ titre: "H2", trait: true });
    expect(c.marge, nom).toBeLessThan(24);
  }
});

test("thème suivant et précédent en bas de page ; le dernier thème lu est repris", async ({ page }) => {
  await ouvrir(page, ID, "#yori");
  await page.locator("#theme-suite").getByRole("link").last().click();
  expect(await theme(page)).toEqual(["hou"]);
  await page.mouse.move(700, 500);
  await page.mouse.wheel(0, 500);
  await expect.poll(async () => (await memoire(page))?.meta?.pos?.id).toBe("hou");
  await ouvrir(page, ""); // ailleurs, puis retour sans ancre
  await ouvrir(page, ID);
  expect(await theme(page)).toEqual(["hou"]);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(200);
});

test("maîtrise de chaque thème dans le rail et dans le sélecteur", async ({ page }) => {
  await ouvrir(page, "");
  await page.locator("#donnees-site input[type=file]").setInputFiles(SAUVEGARDE);
  await expect(page.locator("#donnees-site [role=status]")).toContainText("importée");
  await ouvrir(page, ID, "#yori");
  const notes = await page.locator("#rail a").evaluateAll((l) => l.map((a) => /(\d+)\s*%/.exec(a.textContent)?.[1]).filter(Boolean).map(Number));
  expect(notes).toHaveLength(6);
  expect(Math.max(...notes)).toBeGreaterThan(0);
  const options = await page.locator("#sel-theme option").evaluateAll((l) => l.map((a) => /(\d+)\s*%/.exec(a.textContent)?.[1]).filter(Boolean).map(Number));
  expect(options).toEqual(notes);
});

/* ---------- exercices ---------- */

test("série au clavier seul : Entrée vérifie puis enchaîne, la faute montre l'écart et la règle", async ({ page }) => {
  // même tirage à chaque ouverture : la réponse est relevée une première fois, puis donnée avec une faute
  await ouvrir(page, ID, "#yori");
  await carte(page).getByRole("button", { name: "Voir la réponse" }).click();
  const attendu = await reponseAffichee(page);
  expect(attendu).toContain("より");
  await page.evaluate(() => { location.hash = "#progression"; });
  for (let i = 0; i < 2; i++) await page.locator(`#donnees-page [data-effacer="${ID}"]`).click();
  await ouvrir(page, "");
  await ouvrir(page, ID, "#yori");
  await champ(page).focus();
  await page.keyboard.type(attendu.replace("より", "から"));
  const place = await principal(page).boundingBox();
  await page.keyboard.press("Enter");
  const correction = carte(page).locator("[role=status]");
  await expect(correction).toContainText("Il te reste un essai");
  await expect(correction.locator("s")).toHaveText(["から"]);
  await expect(champ(page)).toBeFocused();
  await expect(principal(page)).toHaveText("Vérifier");
  await page.keyboard.press("Enter");
  await expect(principal(page)).toHaveText("Suivant");
  await expect(principal(page)).toBeFocused();
  expect(await principal(page).boundingBox()).toMatchObject({ x: place.x, y: place.y });
  await expect(correction.locator("s")).toHaveText(["から"]);
  await expect(correction.locator("[data-reponse] b")).toContainText("より"); // ce qui manquait, dans la bonne réponse
  await expect(correction.locator(".why")).not.toBeEmpty();
  await expect(segments(page).first()).toHaveAttribute("data-etat", "faux");
  await page.keyboard.press("Enter"); // Suivant : deuxième exercice
  await expect(compte(page)).toContainText("2 sur");
  await expect(page.locator(":focus")).toHaveCount(1);
  expect(await carte(page).evaluate((c) => c.contains(document.activeElement))).toBe(true);
  expect((await memoire(page)).err).toHaveLength(1);
});

test("réponse sans rapport avec la bonne : montrée telle quelle, sans écart", async ({ page }) => {
  await ouvrir(page, ID, "#yori");
  for (let i = 0; i < 2; i++) { await champ(page).fill("ねこがすき"); await champ(page).press("Enter"); }
  const correction = carte(page).locator("[role=status]");
  await expect(correction.locator(".donnee")).toHaveText("Ta réponse : ねこがすき");
  await expect(correction.locator("s, .manque, [data-reponse] b")).toHaveCount(0);
  await expect(correction.locator("[data-reponse]")).not.toBeEmpty();
});

test("bilan de fin de série : score, fautes à reprendre, révision ; rechargement", async ({ page }) => {
  test.slow();
  await ouvrir(page, ID, "#yori");
  await raterSerie(page);
  await expect(bilan(page).locator("h4").first()).toBeFocused();
  const total = await segments(page).count();
  await expect(bilan(page).locator(".bilan-score")).toContainText(`sur ${total}`);
  const fautes = await bilan(page).locator(".bilan-fautes li").count();
  expect(fautes).toBeGreaterThan(10);
  await bilan(page).locator(".bilan-fautes button").first().click(); // revoir la première faute
  await expect(carte(page).locator("[role=status]")).toBeVisible();
  // toutes les variantes ajoutées : la piste dépasserait deux lignes, une barre la remplace
  await expect(serie(page).getByRole("progressbar")).toHaveAttribute("aria-valuenow", String(total));
  await expect(principal(page)).toHaveText("Voir le bilan");
  await principal(page).click();
  await bilan(page).getByRole("button", { name: "Réviser mes erreurs" }).click();
  await expect(page).toHaveURL(/#reviser$/);
  await expect(page.locator("#mur")).toContainText("Révision de tes erreurs");
  const aRevoir = Number(await page.locator("#n-revoir").textContent());
  expect(aRevoir).toBeGreaterThan(3);
  await expect(segments(page)).toHaveCount(aRevoir);
  await page.reload();
  await expect(page.locator("#mur")).toContainText("Révision de tes erreurs");
  await expect(page.locator("#n-revoir")).toHaveText(String(aRevoir));
});

test("changer de thème, de vue ou d'exercice ne perd ni la saisie ni la série", async ({ page }) => {
  await ouvrir(page, ID, "#yori");
  await rater(page);
  await principal(page).click();
  while (!await champ(page).count()) { await rater(page); await principal(page).click(); }
  await champ(page).fill("とちゅう");
  const etats = () => segments(page).evaluateAll((l) => l.map((b) => b.dataset.etat));
  const avant = await etats(), question = await carte(page).locator(".q").textContent();
  await page.locator('#rail a[href="#hodo"]').click();
  await onglet(page, "Progression").click();
  await onglet(page, "Leçon").click();
  await page.locator('#rail a[href="#yori"]').click();
  await expect(champ(page)).toHaveValue("とちゅう");
  expect(await etats()).toEqual(avant);
  await segments(page).nth(5).click();
  await expect(compte(page)).toContainText("6 sur");
  await segments(page).nth(avant.indexOf("courant")).click();
  await expect(champ(page)).toHaveValue("とちゅう");
  expect(await carte(page).locator(".q").textContent()).toBe(question);
});

test("grille au choix, mémorisée à part pour les thèmes et pour S'entraîner", async ({ page }) => {
  await ouvrir(page, ID, "#yori");
  await champ(page).fill("とちゅう");
  await page.getByRole("button", { name: "Grille" }).click();
  expect(await page.locator("#yori .drill .card:visible").count()).toBeGreaterThan(14); // application et nuances, à leur place
  await expect(champ(page)).toHaveValue("とちゅう");
  await page.reload();
  expect(await page.locator("#yori .drill .card:visible").count()).toBeGreaterThan(14);
  await onglet(page, "S'entraîner").click();
  await expect(page.locator("#mur .card:visible")).toHaveCount(1); // l'autre réglage n'a pas changé
  await onglet(page, "Leçon").click();
  await page.locator("#yori").getByRole("button", { name: "Un par un" }).first().click();
  await expect(page.locator("#exo .card:visible")).toHaveCount(1);
  expect((await memoire(page)).set.vueThemes).toBe("un");
});

test("piste de plus de deux lignes à 320 px : une barre de progression, les exercices restent accessibles", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await ouvrir(page, ID, "#entrainement");
  const piste = serie(page).locator(".piste"), barre = serie(page).getByRole("progressbar");
  await expect(piste).toBeHidden();
  await expect(barre).toHaveAttribute("aria-valuetext", "0 sur 40 fait");
  expect((await barre.boundingBox()).height).toBeLessThanOrEqual(24);
  await rater(page);
  await expect(barre).toHaveAttribute("aria-valuenow", "1");
  await expect(barre.locator("i").first()).toHaveAttribute("data-etat", "faux");
  await serie(page).getByRole("button", { name: "Exercice suivant" }).click();
  await expect(compte(page)).toContainText("2 sur 4");
  await serie(page).getByRole("button", { name: "Exercice précédent" }).click();
  await expect(compte(page)).toContainText("1 sur 4");
  await serie(page).getByRole("button", { name: "Grille" }).click();
  expect(await serie(page).locator(".card:visible").count()).toBeGreaterThanOrEqual(40);
  await serie(page).getByRole("button", { name: "Un par un" }).click();
  // série courte, ou écran plus large : la piste de boutons revient
  await page.setViewportSize({ width: 900, height: 900 });
  await expect(piste).toBeVisible();
  await expect(barre).toBeHidden();
  await page.setViewportSize({ width: 320, height: 900 });
  await expect(piste).toBeHidden();
  await ecrire(page, "#yori");
  await expect(piste).toBeVisible();
});

test("S'entraîner : filtres de thème, de type et de nombre ; chaque choix garde sa série", async ({ page }) => {
  await ouvrir(page, ID, "#entrainement");
  await expect(segments(page)).toHaveCount(40);
  await rater(page);
  const texte = await carte(page).locator(".q").textContent();
  const filtre = (nom) => page.locator(".filtres label").filter({ hasText: nom }).locator("select");
  await filtre("Thème").selectOption({ label: "ほど, 同じ : autant ou pas" });
  await expect(carte(page).locator(".chip.t")).toContainText("autant ou pas");
  await filtre("Type").selectOption("ecrire");
  await expect(champ(page)).toHaveCount(1);
  await filtre("Nombre").selectOption("10");
  await expect(segments(page)).toHaveCount(10);
  await filtre("Nombre").selectOption("40");
  await filtre("Type").selectOption("all");
  await filtre("Thème").selectOption("all");
  expect(await carte(page).locator(".q").textContent()).toBe(texte);
  await expect(carte(page)).toHaveClass(/\b(ok|bad)\b/);
});

test("pas de coup double : Entrée gardée enfoncée et double clic s'arrêtent sur la correction", async ({ page }) => {
  await ouvrir(page, ID, "#yori");
  await champ(page).fill("これはだめ");
  await champ(page).press("Enter");
  await principal(page).dblclick();
  await expect(principal(page)).toHaveText("Suivant");
  await expect(compte(page)).toContainText("1 sur");
});

/* ---------- progression ---------- */

test("Progression : une case de la carte lance sa série ciblée, au clavier aussi", async ({ page }) => {
  await ouvrir(page, ID, "#progression");
  const cases = page.locator("#heat td button, #heat td [tabindex]");
  expect(await cases.count()).toBeGreaterThan(20);
  await cases.first().focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#entrainement$/);
  await expect(page.locator("#mur .serie-tete")).toContainText("Série ciblée");
  await rater(page);
  await page.getByRole("button", { name: "Revenir à ma série" }).click();
  await expect(page.locator("#mur .serie-tete")).toContainText("Exercices mélangés");
});

test("Progression : la liste des dernières erreurs se lit entière au clavier, sans cadre à défiler", async ({ page }) => {
  await ouvrir(page, ID, "#progression");
  await page.locator("#donnees-page input[type=file]").setInputFiles(SAUVEGARDE);
  await expect(page.locator("#donnees-page [role=status]")).toContainText("importée");
  await expect(page.locator("#liste-erreurs li")).toHaveCount(12);
  const cadres = await page.locator("#liste-erreurs").evaluate((e) => {
    const l = []; for (; e && e !== document.body; e = e.parentElement) if (e.scrollHeight > e.clientHeight + 1 && /auto|scroll|hidden/.test(getComputedStyle(e).overflowY)) l.push(e.id || e.className); return l;
  });
  expect(cadres, "la page défile, pas la liste").toEqual([]);
  await expect(page.locator("#n-total")).toHaveText("36");
  await expect(page.locator("#n-total-lib")).toHaveText("réponses au total");
  await expect(page.locator("#n-revoir")).toHaveText("24");
  await expect(page.locator("#n-revoir-lib")).toHaveText("exercices à revoir");
  await expect(page.locator("#btn-reviser")).toBeEnabled();
  await controler(page, "progression importée");
});

test("Effacer demande deux clics, vide les compteurs et garde les réglages et la clé de stockage", async ({ page }) => {
  await ouvrir(page, ID, "#yori");
  await rater(page);
  await page.getByRole("button", { name: "Grille" }).click();
  await onglet(page, "Progression").click();
  await expect(page.locator("#n-today")).toHaveText("1");
  const effacer = page.locator(`#donnees-page [data-effacer="${ID}"]`);
  await effacer.click();
  await expect(page.locator("#n-today")).toHaveText("1");
  await effacer.click();
  await expect(page.locator("#n-today")).toHaveText("0");
  await expect(page.locator("#btn-reviser")).toBeDisabled();
  expect((await memoire(page)).set.vueThemes).toBe("grille");
  expect(await page.evaluate(() => Object.keys(localStorage).sort())).toEqual([CLE, "japonais-cle"]);
});

test("une erreur est « à revoir », et la barre ouvre sa révision", async ({ page }) => {
  await ouvrir(page, ID, "#yori");
  await expect(page.locator("#n-revoir")).toHaveText("0");
  await expect(page.locator("#n-revoir-lib")).toHaveText("exercice à revoir");
  await rater(page);
  await expect(page.locator("#n-revoir")).toHaveText("1");
  await expect(page.locator("#n-serie-lib")).toHaveText("jour de suite");
  await expect(page.locator("#n-total-lib")).toHaveText("réponse au total");
  await expect(page.locator("#heat .cell[aria-label$=', 1 réponse']")).toHaveCount(1);
  const un = await page.locator("#vue-progression").evaluate((v) => v.textContent.match(/(?<!\d)1 (?:jours|réponses|exercices|erreurs)/g));
  expect(un, "« 1 » suivi d'un pluriel").toBeNull();
  await expect(page.locator("#barre-revoir")).toContainText("1 à revoir");
  await page.locator("#barre-revoir").click();
  await expect(page.locator("#mur")).toContainText("Révision de tes erreurs");
  await expect(page.locator("#mur").getByRole("button", { name: "Revenir à ma série" })).toBeVisible();
  await expect(page.locator("#mur .card.ok, #mur .card.bad")).toHaveCount(0);
  expect(await page.locator("#mur .card:visible").count()).toBe(1);
});

/* ---------- clavier ---------- */

const mode = (page) => page.locator("#pied-etat .pied-mode");
const aide = (page) => page.locator("dialog.aide-clavier");

test("raccourcis coupés par défaut, activés par l'interrupteur, choix gardé", async ({ page }) => {
  await ouvrir(page, ID, "#yori");
  await page.evaluate(() => document.activeElement.blur());
  const interrupteur = page.getByRole("switch", { name: "Navigation au clavier façon vim" });
  await expect(interrupteur).toHaveAttribute("aria-checked", "false");
  for (const k of ["]", "s", "w", "1", "Shift+G", "Shift+Slash"]) await page.keyboard.press(k);
  await expect(aide(page)).toBeHidden();
  expect(await vue(page)).toBe("lecon");
  expect(await theme(page)).toEqual(["yori"]);
  await expect(compte(page)).toContainText("1 sur");
  await expect(page.locator(".card.ok, .card.bad")).toHaveCount(0);
  await interrupteur.click();
  await expect(mode(page)).toHaveText("NORMAL");
  await page.reload();
  await expect(interrupteur).toHaveAttribute("aria-checked", "true");
});

test("]s [s w b n G gg gl r ? : mêmes touches que sur les autres pages, adaptées aux vues", async ({ page }) => {
  await activerClavier(page);
  await ouvrir(page, ID, "#yori");
  await page.keyboard.type("]s");
  await expect.poll(() => theme(page)).toEqual(["hou"]);
  expect(await carte(page).evaluate((c) => c.contains(document.activeElement))).toBe(true);
  await expect(mode(page)).toHaveText("NORMAL");
  await page.keyboard.press("w");
  await expect(compte(page)).toContainText("2 sur");
  await page.keyboard.press("b");
  await expect(compte(page)).toContainText("1 sur");
  await page.keyboard.press("l");
  await expect(compte(page)).toContainText("2 sur");
  await page.keyboard.press("n");
  await expect(compte(page)).toContainText("3 sur");
  await page.keyboard.type("[s");
  await expect.poll(() => theme(page)).toEqual(["yori"]);
  await page.keyboard.press("Shift+G");
  await expect.poll(() => vue(page)).toBe("entrainement");
  await page.keyboard.type("gl");
  await expect.poll(() => vue(page)).toBe("lecon");
  await page.mouse.move(700, 500);
  await page.mouse.wheel(0, 500);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(100);
  await page.keyboard.type("gg");
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await page.keyboard.press("s");
  await expect.poll(() => vue(page)).toBe("progression");
  await page.keyboard.press("Shift+Slash");
  await expect(aide(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(aide(page)).toBeHidden();
});

for (const id of LECONS.filter((p) => p !== ID)) {
  test(`${id} : au clavier seul, changer de thème et d'exercice, répondre, écrire`, async ({ page }) => {
    await activerClavier(page);
    await ouvrir(page, id);
    const [premier, second] = await themesAvecSerie(page);
    await ecrire(page, "#" + premier);
    await page.keyboard.type("]s");
    await expect.poll(() => theme(page)).toEqual([second]);
    expect(await carte(page).evaluate((c) => c.contains(document.activeElement))).toBe(true);
    await expect(mode(page)).toHaveText(libelle(id, "NORMAL"));
    const avancer = async (genre) => {
      for (let i = 0; i < 60; i++) {
        if (await carte(page).locator(genre).count() && !await carte(page).evaluate((c) => c.matches(".ok, .bad"))) return;
        await page.keyboard.press("w");
      }
      throw new Error(`aucun exercice ${genre}`);
    };
    await page.keyboard.press("Shift+G"); // S'entraîner : tous les genres
    await expect.poll(() => vue(page)).toBe("entrainement");
    await avancer(".opts");
    const rang = await compte(page).textContent();
    await page.keyboard.press("1");
    await expect(carte(page)).toHaveClass(/\b(ok|bad)\b/);
    await page.keyboard.press("Enter");
    await expect(compte(page)).not.toHaveText(rang);
    await avancer("input.ans");
    await page.keyboard.type("gi");
    await expect(champ(page)).toBeFocused();
    await expect(mode(page)).toHaveText(libelle(id, "INSERTION"));
    await page.keyboard.type("jw1G?");
    await expect(champ(page)).toHaveValue("jw1G?");
    await expect(aide(page)).toBeHidden();
    await page.keyboard.press("Escape");
    await expect(mode(page)).toHaveText(libelle(id, "NORMAL"));
    await page.keyboard.press("Shift+Slash");
    await expect(aide(page)).toBeVisible();
  });
}

test("1 à 9 répondent ou posent un morceau, x le reprend, Entrée enchaîne", async ({ page }) => {
  await activerClavier(page);
  await ouvrir(page, ID, "#hodo");
  await page.keyboard.type("gg");
  const avancer = async (genre) => {
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press("w");
      if (await carte(page).locator(genre).count()) return;
    }
    throw new Error(`aucun exercice ${genre}`);
  };
  await avancer(".opts");
  const rang = await compte(page).textContent();
  await page.keyboard.press("1");
  await expect(carte(page)).toHaveClass(/\b(ok|bad)\b/);
  await page.keyboard.press("Enter");
  await expect(compte(page)).not.toHaveText(rang);
  await avancer(".tiles.line");
  const pose = carte(page).locator(".tiles.line button");
  const deuxieme = await carte(page).locator(".tiles:not(.line) button").nth(1).textContent();
  await page.keyboard.press("2");
  await expect(pose).toHaveText([deuxieme]);
  await page.keyboard.press("1");
  await expect(pose).toHaveCount(2);
  await page.keyboard.press("x");
  await expect(pose).toHaveText([deuxieme]);
});

test("les lettres tapées dans un champ, et la composition japonaise, ne déclenchent rien", async ({ page }) => {
  await activerClavier(page);
  await ouvrir(page, ID, "#yori");
  await page.keyboard.type("gi");
  await expect(champ(page)).toBeFocused();
  await expect(mode(page)).toHaveText("INSERTION");
  await expect(champ(page)).toHaveValue("");
  for (const k of ["j", "w", "x", "1", "Shift+G", "Shift+Slash"]) await page.keyboard.press(k);
  await expect(champ(page)).toHaveValue("jwx1G?");
  await expect(aide(page)).toBeHidden();
  expect(await vue(page)).toBe("lecon");
  // Entrée et Échap appartiennent à la composition : la conversion se valide, l'exercice attend
  const composer = (key, keyCode) => champ(page).evaluate((e, [key, keyCode]) => {
    e.value = "きのう";
    e.dispatchEvent(new KeyboardEvent("keydown", { key, keyCode, isComposing: true, bubbles: true, cancelable: true }));
  }, [key, keyCode]);
  await composer("Enter", 229);
  await expect(carte(page).locator("[role=status]")).toBeEmpty();
  await composer("Escape", 229);
  await expect(champ(page)).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(champ(page)).not.toBeFocused();
  await expect(mode(page)).toHaveText("NORMAL");
});

test("réglages : aide masquée refait les exercices pas commencés, garde les autres", async ({ page }) => {
  await ouvrir(page, ID, "#yori");
  await rater(page);
  const fait = await carte(page).locator(".q").textContent();
  await page.getByRole("button", { name: /^Affichage/ }).click();
  await page.locator('#seg-hint [data-v="0"]').click();
  await page.keyboard.press("Escape");
  expect(await carte(page).locator(".q").textContent()).toBe(fait);
  await expect(carte(page)).toHaveClass(/\bbad\b/);
  expect((await memoire(page)).set.hint).toBe(0);
});

test("les pages de la liste LECONS ont bien la nouvelle page de leçon", async ({ page }) => {
  for (const p of LECONS) {
    await ouvrir(page, p);
    await choisirAffichage(page, "Un par un");
    await expect(page.locator("#barre .onglets a")).toHaveCount(3);
  }
});
