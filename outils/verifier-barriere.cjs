// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

// Contrôle de la barrière d'accès (demande de Fred, 11 déc. 2026 : accueil et toute page future protégés).
// Après npm run build : si src/cle.js définit une empreinte, CHAQUE page HTML de dist/ doit être verrouillée
// d'origine (<html class="verrou">), porter la fenêtre de la clé et le script avec cette empreinte.
// Chaque page doit aussi porter le pied d'état façon vim (#pied-etat, demande de Fred du 11 déc. 2026), lui aussi
// écrit par Base.astro. Une page qui n'utilise pas src/layouts/Base.astro (directement ou par PageEntrainement) échoue ici.
// Usage : node outils/verifier-barriere.cjs [dossier=dist]   (lancé par la CI à chaque pull request)
const fs = require("fs");
const path = require("path");

const dossier = process.argv[2] || "dist";
const cle = fs.readFileSync(path.join(__dirname, "..", "src", "cle.js"), "utf8");
const h = (/export const EMPREINTE_CLE = "([0-9a-f]*)";/.exec(cle) || [])[1];
if (h === undefined) { console.error("✗ ligne EMPREINTE_CLE introuvable dans src/cle.js"); process.exit(1); }
if (!h) { console.log("Pas d'empreinte dans src/cle.js : barrière inactive, rien à vérifier."); process.exit(0); }

const pages = [];
(function parcourir(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) parcourir(p);
    else if (/\.html?$/i.test(e.name)) pages.push(p);
  }
})(dossier);
if (!pages.length) { console.error(`✗ aucune page HTML dans ${dossier}/ : lancer npm run build d'abord`); process.exit(1); }

let fautes = 0;
for (const p of pages) {
  const s = fs.readFileSync(p, "utf8");
  const manque = [];
  if (!/<html\b[^>]*\bclass="[^"]*\bverrou\b/.test(s)) manque.push('<html class="verrou">');
  if (!s.includes('id="barriere"')) manque.push("fenêtre de la clé (#barriere)");
  if (!s.includes(`"empreinte":"${h}"`)) manque.push("script avec l'empreinte de src/cle.js");
  if (!s.includes('id="pied-etat"')) manque.push("pied d'état (#pied-etat)");
  if (manque.length) { fautes++; console.error(`✗ ${p} : manque ${manque.join(", ")}`); }
  else console.log(`✓ ${p}`);
}
if (fautes) {
  console.error(`\n${fautes} page(s) sans barrière d'accès ou sans pied d'état. Toute page doit utiliser src/layouts/Base.astro (voir GUIDE.md).`);
  process.exit(1);
}
console.log(`\nBarrière et pied d'état présents sur les ${pages.length} pages.`);
