// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

// Contrôle de la barrière d'accès (demande de Fred, 11 déc. 2026 : accueil et toute page future protégés).
// Après npm run build : si src/cle.js définit une empreinte, CHAQUE page HTML de dist/ doit être verrouillée
// d'origine (<html class="verrou">), porter la fenêtre de la clé et le script avec cette empreinte.
// Chaque page doit aussi porter le pied d'état façon vim (#pied-etat, demande de Fred du 11 déc. 2026), lui aussi
// écrit par Base.astro. Et chaque page doit rester UN SEUL fichier : ni <script src>, ni feuille de style ou module
// préchargé du site (les paquets de src/entrees/ sont écrits dans la page).
// Une page qui n'utilise pas src/layouts/Base.astro (directement ou par PageEntrainement) échoue ici.
// Usage : node outils/verifier-barriere.cjs [dossier=dist]   (lancé par la CI à chaque pull request)
//
// Exception unique : les pages publiques HORS SITE, copiées telles quelles depuis public/ (dossiers de HORS_SITE).
// Demande de Fred (26 déc. 2026) : une page pour un livreur, publique, sans clé, que rien ne référence.
// Elles ne portent ni barrière ni pied d'état ; en échange, aucune page du site ne doit contenir de lien vers elles.
const fs = require("fs");
const path = require("path");

const dossier = process.argv[2] || "dist";
const HORS_SITE = ["livraison"]; // dossiers de premier niveau sous public/ (donc sous dist/)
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

// Fichiers du site chargés par la page : <script src>, <link> de style ou de préchargement (les polices Google, https:, sont admises)
function fichiersExternes(html) {
  const sans = html.replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi, "$1"); // le contenu des scripts n'est pas du HTML
  const attribut = (balise, nom) => { const m = new RegExp(`\\s${nom}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(balise); return m ? m[1] ?? m[2] ?? m[3] : null; };
  const scripts = (sans.match(/<script\b[^>]*>/gi) || []).map((b) => attribut(b, "src")).filter(Boolean);
  const liens = (sans.match(/<link\b[^>]*>/gi) || []).filter((b) => /\b(stylesheet|preload|modulepreload)\b/i.test(attribut(b, "rel") || ""))
    .map((b) => attribut(b, "href")).filter((u) => u && !/^https?:/i.test(u));
  return [...scripts, ...liens];
}

let fautes = 0;
const horsSite = (p) => HORS_SITE.includes(path.relative(dossier, p).split(path.sep)[0]);
const lienHorsSite = new RegExp(`/japonais/(${HORS_SITE.join("|")})/|["'(](\\.?\\.?/)*(${HORS_SITE.join("|")})/`);
for (const p of pages) {
  const s = fs.readFileSync(p, "utf8");
  if (horsSite(p)) { console.log(`– ${p} : page publique hors site, sans barrière (exception voulue)`); continue; }
  if (lienHorsSite.test(s)) { fautes++; console.error(`✗ ${p} : contient un lien vers une page hors site (${HORS_SITE.join(", ")}/), qui ne doit être référencée nulle part`); continue; }
  const manque = [];
  if (!/<html\b[^>]*\bclass="[^"]*\bverrou\b/.test(s)) manque.push('<html class="verrou">');
  if (!s.includes('id="barriere"')) manque.push("fenêtre de la clé (#barriere)");
  if (!s.includes(`"empreinte":"${h}"`)) manque.push("script avec l'empreinte de src/cle.js");
  if (!s.includes('id="pied-etat"')) manque.push("pied d'état (#pied-etat)");
  const externes = fichiersExternes(s);
  if (externes.length) manque.push(`page en un seul fichier (elle charge ${externes.join(", ")})`);
  if (manque.length) { fautes++; console.error(`✗ ${p} : manque ${manque.join(", ")}`); }
  else console.log(`✓ ${p}`);
}
if (fautes) {
  console.error(`\n${fautes} page(s) en faute : sans barrière d'accès, sans pied d'état, en plusieurs fichiers ou avec un lien hors site. Toute page doit utiliser src/layouts/Base.astro (voir GUIDE.md).`);
  process.exit(1);
}
console.log(`\nBarrière et pied d'état présents sur les ${pages.filter((p) => !horsSite(p)).length} pages du site.`);
