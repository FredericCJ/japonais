// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

// Liste des pages du site, dans l'ordre d'affichage de l'accueil.
// id = nom du fichier src/pages/<id>.astro, et clé de sauvegarde de la progression : ne jamais le changer.
export const PAGES = [
  {
    id: "conjugaison-n5",
    niveau: "N5",
    sujet: "Conjugaison",
    titre: "Conjuguer sans hésiter : godan, ない, て, passé",
    resume: "Verbes godan par terminaison, faux ichidan, négation en ない, forme て et passé. Carte de maîtrise par terminaison et par forme.",
    couleur: 1,
  },
  {
    id: "conjugaison-n5-rapidite",
    niveau: "N5",
    sujet: "Rapidité",
    titre: "Conjuguer vite : un verbe, une forme, Entrée",
    resume: "Entraînement de rapidité à côté de la page de conjugaison : réponse en hiragana ou en Hepburn, chronométrée, avec records et carte de vitesse par famille et par forme.",
    couleur: 1,
  },
  {
    id: "modalites-n5",
    niveau: "N5",
    sujet: "Modalités",
    titre: "Obligation, interdiction, permission, conseil, demande",
    resume: "なければならない, てはいけない, てもいい, たほうがいい, てください : formes, registres et situations.",
    couleur: 2,
  },
  {
    id: "mada-mou-n5",
    niveau: "N5",
    sujet: "まだ et もう",
    titre: "まだ et もう : encore, pas encore, déjà, ne plus",
    resume: "Quatre sens selon que le verbe est affirmatif ou négatif, réponses まだです, politesse et autres emplois.",
    couleur: 3,
  },
  {
    id: "indefinis-n5",
    niveau: "N5",
    sujet: "Indéfinis",
    titre: "Quelqu'un, personne, n'importe qui : 誰か, 誰も, 何か, 何も, 誰でも",
    resume: "Quelqu'un, personne, quelque chose, rien, n'importe qui : particules か, も, でも avec les interrogatifs.",
    couleur: 4,
  },
  {
    id: "questions-reponses-n5",
    niveau: "N5",
    sujet: "Révision",
    titre: "Questions et réponses : quelle question appelle quelle réponse",
    resume: "Révision des quatre pages N5 : répondre à une question, retrouver la question d'une réponse, selon la personne.",
    couleur: 5,
  },
  {
    id: "comparaison-yori",
    niveau: "N5",
    sujet: "Comparaisons",
    titre: "Comparer : より, のほうが, どちら, 一番, ほど",
    resume: "AはBより, BよりAのほうが, どちら / どっち, 一番, ほど〜ない, 同じぐらい, puis 思ったより, 何より, というより, くらいなら… Exercices intensifs pour rendre l'ordre japonais automatique.",
    couleur: 8,
  },
  {
    id: "demo-combinaisons-lettres",
    niveau: "A1",
    cadre: "フランス語 CEFR",
    sujet: "デモ：つづりと発音",
    titre: "フランス語のつづりの組み合わせをマスターする",
    resume: "Page de démonstration, entièrement en japonais, pour des Japonais qui apprennent le français : ou, eau, ai, oi, an/en, on, in/ain, ch, gn, qu, ill, ui… Sert à faire essayer le site à des collègues.",
    couleur: 6,
    demo: true,
  },
  {
    id: "ecoute-extensive",
    niveau: "N5–N1",
    sujet: "Écoute extensive",
    titre: "Vidéos pour l'écoute extensive, de la plus facile à la plus difficile",
    resume: "Des milliers de vidéos YouTube où quelqu'un parle de quelque chose, en 8 paliers de difficulté, avec chaîne, durée, sujets, filtres et vues préréglées. Coche celles que tu as écoutées.",
    couleur: 7,
    ressource: true,
  },
];

export const fiche = (id) => {
  const p = PAGES.find((x) => x.id === id);
  if (!p) throw new Error("Page absente du catalogue : " + id);
  return p;
};
