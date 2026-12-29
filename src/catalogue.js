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
    id: "suru-yaru",
    niveau: "N5",
    sujet: "する et やる",
    titre: "する ou やる : deux verbes pour « faire »",
    resume: "Quand les deux marchent, quand un seul est possible, quand le choix change le sens. Test simple, paires, registre, puis exercices intensifs.",
    couleur: 1,
  },
  {
    id: "usages-suru",
    niveau: "N5",
    sujet: "する",
    titre: "Tous les usages de する : faire, porter, coûter, choisir, sentir",
    resume: "Activités, 〜がする, 〜をしている, 〜くする / 〜にする, ことにする, ようとする, 五万円する, お持ちする… et le « faire » français qui n'est pas する.",
    couleur: 2,
  },
  {
    id: "usages-yaru",
    niveau: "N5",
    sujet: "やる",
    titre: "Tous les usages de やる : faire, donner, passer, réussir",
    resume: "水をやる ou あげる, 〜てやる, やっている (ouvert, à l'affiche), やった！, やられた, やる気, やり方, やり直す… avec les registres à éviter.",
    couleur: 3,
  },
  {
    id: "ouvrir-aku-hiraku",
    niveau: "N5",
    sujet: "« Ouvrir »",
    titre: "Ouvrir : 開く (あく), 開く (ひらく), 開ける",
    resume: "S'ouvrir ou ouvrir, dégager ou déployer, lire 開く sans se tromper, 閉まる / 閉める / 閉じる, les magasins, et 空く, 明ける.",
    couleur: 4,
  },
  {
    id: "usages-kekkou",
    niveau: "N5",
    sujet: "結構",
    titre: "Tous les usages de 結構 : assez, non merci, c'est parfait",
    resume: "けっこう + adjectif, refuser avec 結構です, accepter avec 〜で結構です, éloge soutenu, ironie : reconnaître le oui et le non.",
    couleur: 5,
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
