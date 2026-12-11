// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

// Pour les outils de contrôle (captures, ergonomie) : ouvre les pages comme un navigateur qui a déjà
// donné la clé d'accès, en posant l'empreinte de src/cle.js dans le localStorage avant le chargement.
// VERROU=1 dans l'environnement garde la barrière, pour la contrôler elle-même.
const fs = require("fs");
const path = require("path");
const s = fs.readFileSync(path.join(__dirname, "..", "src", "cle.js"), "utf8");
const h = (/export const EMPREINTE_CLE = "([0-9a-f]*)";/.exec(s) || [])[1] || "";
module.exports = async function deverrouiller(page) {
  if (!h || process.env.VERROU === "1") return;
  await page.addInitScript((v) => { try { localStorage.setItem("japonais-cle", v); } catch (e) {} }, h);
};
