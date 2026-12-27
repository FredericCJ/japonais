// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

// Captures d'une page aux dix affichages cibles (outils/affichages.cjs), à la vraie hauteur de la zone d'affichage
// (Windows 11, barre des tâches, onglets, adresse et favoris déduits) : plein écran 14" 2160×1260, 27" 2560×1260,
// 24" 1920×900, et demi-écran (moitié de la largeur, 17 px de barre de défilement) : 14d 1063×1260, 27d 1263×1260,
// 24d 943×900 ; puis Windows à 150 % (px CSS, image à la densité réelle ×1,5) : 14@150 1440×780, 27@150 1707×780,
// 27d@150 836×780, 14d@150 703×780. Option : ne faire que certains affichages, ex. ECRANS=14d,24d,14d@150.
// dans <dossier>/<prefixe>-<affichage>.png, avec taille de base, débordement horizontal et erreurs JavaScript.
// Usage : npm run build, puis
//   node outils/captures-ecrans.cjs dist/<page>/index.html <prefixe> [full] [dossier=/tmp/captures]
const path = require("path");
const { chromium } = require("@playwright/test");
const deverrouiller = require("./deverrouiller.cjs"); // barrière d'accès : page ouverte comme avec la clé (VERROU=1 pour la garder)
const { AFFICHAGES } = require("./affichages.cjs"); // [nom, zone d'affichage (largeur, hauteur), écran (px CSS), échelle, base]
const VP = AFFICHAGES
  .filter(([n]) => !process.env.ECRANS || process.env.ECRANS.split(",").includes(n));
(async () => {
  const [, , fichier, pre, full, dossier = "/tmp/captures"] = process.argv;
  require("fs").mkdirSync(dossier, { recursive: true });
  const b = await chromium.launch();
  for (const [n, w, h, sw, sh, echelle, base] of VP) {
    const p = await b.newPage({ viewport: { width: w, height: h }, screen: { width: sw, height: sh }, deviceScaleFactor: echelle });
    const err = [];
    p.on("pageerror", (e) => err.push(e.message));
    p.on("console", (m) => { if (m.type() === "error" && !/fonts\.g/.test(m.text())) err.push(m.text()); });
    await deverrouiller(p);
    await p.goto("file://" + path.resolve(fichier), { waitUntil: "load" });
    await p.waitForTimeout(800);
    await p.screenshot({ path: `${dossier}/${pre}-${n}.png`, fullPage: full === "full" });
    const info = await p.evaluate(() => ({
      base: getComputedStyle(document.documentElement).fontSize,
      ecran: document.documentElement.dataset.ecran,
      echelle: document.documentElement.dataset.echelle,
      debord: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      hauteur: document.documentElement.scrollHeight,
      cartes: document.querySelectorAll(".card").length,
    }));
    if (Math.abs(parseFloat(info.base) - base) > 0.1) err.push(`taille de base ${info.base} au lieu de ${+base.toFixed(2)} px`);
    console.log(n, JSON.stringify(info), err.length ? "ERREURS : " + err.join(" | ") : "aucune erreur");
    await p.close();
  }
  await b.close();
})();
