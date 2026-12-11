// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

// Les six affichages cibles, partagés par captures-ecrans.cjs et controle-ergonomie.cjs.
// Largeur : plein écran = largeur de l'écran ; demi-écran = moitié de l'écran moins 17 px de barre de défilement.
// Hauteur (règle de Fred du 11 déc. 2026) : la VRAIE hauteur de la zone d'affichage, pas celle de l'écran.
// Windows 11 à 100 %, barre des tâches en bas (48 px), Chrome, Edge ou Firefox maximisé ou ancré sur une moitié,
// avec onglets, barre d'adresse et barre de favoris. Budget d'interface : 48 + 132 = 180 px
// (Chrome maximisé ≈ 121 px, fenêtre ancrée ≈ 130 px, marge pour Edge). Détail et sources : GUIDE.md,
// section « Hauteur utile ». Le pied d'état collant (Base.astro) prend encore 1,75 rem en bas.
const BARRE_DES_TACHES = 48;
const INTERFACE_NAVIGATEUR = 132;
const hauteur = (ecran) => ecran - BARRE_DES_TACHES - INTERFACE_NAVIGATEUR; // 1080 → 900, 1440 → 1260

// [nom, largeur et hauteur de la zone d'affichage, largeur et hauteur de l'écran physique]
const AFFICHAGES = [
  ["14", 2160, hauteur(1440), 2160, 1440],
  ["27", 2560, hauteur(1440), 2560, 1440],
  ["24", 1920, hauteur(1080), 1920, 1080],
  ["14d", 1063, hauteur(1440), 2160, 1440],
  ["27d", 1263, hauteur(1440), 2560, 1440],
  ["24d", 943, hauteur(1080), 1920, 1080],
];
// Infimum des six (plus grande zone contenue dans toutes) : 943 × 900. C'est la cible garantie.
const INFIMUM = [Math.min(...AFFICHAGES.map((a) => a[1])), Math.min(...AFFICHAGES.map((a) => a[2]))];

module.exports = { AFFICHAGES, INFIMUM, BARRE_DES_TACHES, INTERFACE_NAVIGATEUR, hauteur };
