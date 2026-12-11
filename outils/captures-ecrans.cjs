// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

// Captures d'une page aux six affichages cibles : plein écran 14" 2160×1440, 27" 2560×1440, 24" 1920×1080,
// et demi-écran (fenêtre de la moitié de la largeur, 17 px de barre de défilement, ~150 px d'interface du navigateur) :
// 14d = moitié du 14" (1080 px, 1063 utiles), 27d = moitié du 27" (1280 px, 1263 utiles),
// 24d = moitié du 24" (960 px, 943 utiles). Option : ne faire que certains affichages, ex. ECRANS=14d,24d.
// dans <dossier>/<prefixe>-<écran>.png, avec taille de base, débordement horizontal et erreurs JavaScript.
// Usage : npm run build, puis
//   node outils/captures-ecrans.cjs dist/<page>/index.html <prefixe> [full] [dossier=/tmp/captures]
const path = require("path");
const { chromium } = require("playwright");
const deverrouiller = require("./deverrouiller.cjs"); // barrière d'accès : page ouverte comme avec la clé (VERROU=1 pour la garder)
// [nom, largeur et hauteur de la fenêtre, largeur et hauteur de l'écran]
const VP = [["14", 2160, 1440], ["27", 2560, 1440], ["24", 1920, 1080],
  ["14d", 1063, 1290, 2160, 1440], ["27d", 1263, 1290, 2560, 1440], ["24d", 943, 930, 1920, 1080]]
  .filter(([n]) => !process.env.ECRANS || process.env.ECRANS.split(",").includes(n));
(async () => {
  const [, , fichier, pre, full, dossier = "/tmp/captures"] = process.argv;
  require("fs").mkdirSync(dossier, { recursive: true });
  const b = await chromium.launch();
  for (const [n, w, h, sw = w, sh = h] of VP) {
    const p = await b.newPage({ viewport: { width: w, height: h }, screen: { width: sw, height: sh }, deviceScaleFactor: 1 });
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
      debord: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      hauteur: document.documentElement.scrollHeight,
      cartes: document.querySelectorAll(".card").length,
    }));
    console.log(n, JSON.stringify(info), err.length ? "ERREURS : " + err.join(" | ") : "aucune erreur");
    await p.close();
  }
  await b.close();
})();
