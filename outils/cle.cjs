// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

// Définit la clé d'accès du site : écrit son empreinte SHA-256 dans src/cle.js, jamais la clé elle-même.
// Usage :
//   npm run cle                 demande la clé deux fois, sans l'afficher
//   printf '%s' 'ma clé' | npm run cle      lit la clé sur l'entrée standard
//   npm run cle -- --empreinte <64 caractères hexadécimaux>   empreinte déjà calculée
//   npm run cle -- --aucune     retire la barrière (empreinte vide)
// La clé est normalisée comme dans le navigateur (src/moteur/barriere.js) : Unicode NFC, espaces des bords retirés.
// Empreinte à la main : printf '%s' 'ma clé' | sha256sum (Linux) ou | shasum -a 256 (macOS).
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const FICHIER = path.join(__dirname, "..", "src", "cle.js");
const empreinte = (cle) => crypto.createHash("sha256").update(cle.normalize("NFC").trim(), "utf8").digest("hex");

function ecrire(h) {
  const s = fs.readFileSync(FICHIER, "utf8");
  const re = /export const EMPREINTE_CLE = "[0-9a-f]*";/;
  if (!re.test(s)) throw new Error("ligne EMPREINTE_CLE introuvable dans src/cle.js");
  fs.writeFileSync(FICHIER, s.replace(re, `export const EMPREINTE_CLE = "${h}";`));
  console.log(h ? `Empreinte écrite dans src/cle.js : ${h}` : "Barrière retirée (empreinte vide) dans src/cle.js.");
  console.log("Reconstruire (npm run build) ou pousser sur main pour publier. Les navigateurs déjà entrés redemanderont la clé.");
}

// lecture masquée au terminal : rien ne s'affiche, Retour arrière efface, Ctrl+C annule
function demander(question) {
  return new Promise((resolve) => {
    const e = process.stdin;
    process.stdout.write(question);
    e.setRawMode(true); e.resume(); e.setEncoding("utf8");
    let v = "";
    const lire = (c) => {
      for (const ch of c) {
        if (ch === "\r" || ch === "\n") { e.setRawMode(false); e.pause(); e.off("data", lire); process.stdout.write("\n"); return resolve(v); }
        if (ch === "\u0003") { process.stdout.write("\nAnnulé.\n"); process.exit(1); }
        if (ch === "\u007f" || ch === "\b") v = [...v].slice(0, -1).join("");
        else v += ch;
      }
    };
    e.on("data", lire);
  });
}

(async () => {
  const args = process.argv.slice(2);
  if (args[0] === "--aucune") return ecrire("");
  if (args[0] === "--empreinte") {
    const h = String(args[1] || "").trim().toLowerCase();
    if (!/^[0-9a-f]{64}$/.test(h)) { console.error("Empreinte invalide : 64 caractères hexadécimaux attendus."); process.exit(1); }
    return ecrire(h);
  }
  let cle;
  if (process.stdin.isTTY) {
    cle = await demander("Clé d'accès (rien ne s'affiche) : ");
    if ((await demander("Encore une fois : ")) !== cle) { console.error("Les deux saisies diffèrent, rien n'a changé."); process.exit(1); }
  } else {
    cle = fs.readFileSync(0, "utf8").replace(/\r?\n$/, "");
  }
  if (!cle.normalize("NFC").trim()) { console.error("Clé vide, rien n'a changé (pour retirer la barrière : --aucune)."); process.exit(1); }
  ecrire(empreinte(cle));
})();
