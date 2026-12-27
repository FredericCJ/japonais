// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

// Les dix affichages cibles, partagés par captures-ecrans.cjs et tests/affichages.spec.js.
// Largeur : plein écran = largeur de l'écran ; demi-écran = moitié de l'écran moins 17 px de barre de défilement.
// Hauteur (règle de Fred du 11 déc. 2026) : la VRAIE hauteur de la zone d'affichage, pas celle de l'écran.
// Windows 11, barre des tâches en bas (48 px), Chrome, Edge ou Firefox maximisé ou ancré sur une moitié,
// avec onglets, barre d'adresse et barre de favoris. Budget d'interface : 48 + 132 = 180 px
// (Chrome maximisé ≈ 121 px, fenêtre ancrée ≈ 130 px, marge pour Edge). Détail et sources : GUIDE.md,
// section « Hauteur utile ». Le pied d'état collant (Base.astro) prend encore 1,75 rem en bas.
//
// Mise à l'échelle de Windows à 150 % (demande de Fred du 12 déc. 2026, écrans 14" et 27") : tout est compté en
// pixels CSS, qui valent alors 1,5 pixel réel. L'écran 2160 × 1440 devient 1440 × 960 px CSS, le 2560 × 1440
// devient 1707 × 960. La barre des tâches et l'interface du navigateur grandissent avec l'échelle : le même budget
// de 180 px CSS (270 px réels) s'applique. Le site garde la même taille réelle de texte qu'à 100 % (base de
// 18 px CSS au 14", 16 px CSS au 27", voir style.css) : la largeur en rem est la même, seule la hauteur baisse.
const BARRE_DES_TACHES = 48;
const INTERFACE_NAVIGATEUR = 132;
const BARRE_DE_DEFILEMENT = 17;
// hauteur de la zone d'affichage, en px CSS, pour un écran de `ecran` px CSS de haut : 1080 → 900, 1440 → 1260, 960 → 780
const hauteur = (ecran) => ecran - BARRE_DES_TACHES - INTERFACE_NAVIGATEUR;
const demi = (ecran) => Math.floor(ecran / 2) - BARRE_DE_DEFILEMENT;

// Écran physique : [largeur, hauteur] en pixels réels, et taille de base du texte en pixels réels (style.css).
const ECRANS = { 14: [2160, 1440, 27], 27: [2560, 1440, 24], 24: [1920, 1080, 19] };

// Un affichage : écran, demi-écran ou non, mise à l'échelle de Windows (1 = 100 %, 1.5 = 150 %).
// Nom : « 14 », « 14d » (demi-écran), « 14@150 », « 14d@150 ».
function affichage(ecran, estDemi, echelle = 1) {
  const [lp, hp, base] = ECRANS[ecran];
  const sw = Math.round(lp / echelle), sh = Math.round(hp / echelle); // écran en px CSS (screen.width × height)
  const nom = ecran + (estDemi ? "d" : "") + (echelle === 1 ? "" : "@" + Math.round(echelle * 100));
  return [nom, estDemi ? demi(sw) : sw, hauteur(sh), sw, sh, echelle, base / echelle];
}

// [nom, largeur et hauteur de la zone d'affichage (px CSS), largeur et hauteur de l'écran (px CSS),
//  mise à l'échelle (devicePixelRatio), taille de base attendue (px CSS)]
const AFFICHAGES = [
  affichage(14, false), //  14     2160 × 1260
  affichage(27, false), //  27     2560 × 1260
  affichage(24, false), //  24     1920 × 900
  affichage(14, true), //   14d    1063 × 1260
  affichage(27, true), //   27d    1263 × 1260
  affichage(24, true), //   24d     943 × 900
  affichage(14, false, 1.5), // 14@150   1440 × 780  (base 18 px CSS)
  affichage(27, false, 1.5), // 27@150   1707 × 780  (base 16 px CSS)
  affichage(27, true, 1.5), //  27d@150   836 × 780
  affichage(14, true, 1.5), //  14d@150   703 × 780
];
// Infimum des affichages à 100 % (plus grande zone contenue dans toutes) : 943 × 900 px.
const A100 = AFFICHAGES.filter((a) => a[5] === 1);
const INFIMUM = [Math.min(...A100.map((a) => a[1])), Math.min(...A100.map((a) => a[2]))];
// Infimum en rem, sur les dix (ce qui compte pour la mise en page, toutes échelles confondues) : 39 × 43,3 rem
// (largeur du demi-14", hauteur du 14" à 150 %).
const rem = (px, base) => Math.round((px / base) * 10) / 10;
const INFIMUM_REM = [Math.min(...AFFICHAGES.map((a) => rem(a[1], a[6]))), Math.min(...AFFICHAGES.map((a) => rem(a[2], a[6])))];

module.exports = { AFFICHAGES, INFIMUM, INFIMUM_REM, ECRANS, BARRE_DES_TACHES, INTERFACE_NAVIGATEUR, BARRE_DE_DEFILEMENT, hauteur, demi };

if (require.main === module) {
  for (const [n, w, h, sw, sh, e, b] of AFFICHAGES)
    console.log(n.padEnd(8), `${w} × ${h} px CSS`.padEnd(20), `écran ${sw} × ${sh}`.padEnd(18), `×${e}`.padEnd(5), `base ${+b.toFixed(2)} px`.padEnd(13), `${rem(w, b)} × ${rem(h, b)} rem`);
  console.log("Infimum à 100 % :", INFIMUM.join(" × "), "px ; infimum en rem :", INFIMUM_REM.join(" × "));
}
