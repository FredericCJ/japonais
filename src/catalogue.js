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
];

export const fiche = (id) => {
  const p = PAGES.find((x) => x.id === id);
  if (!p) throw new Error("Page absente du catalogue : " + id);
  return p;
};
