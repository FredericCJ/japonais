// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Textes affichés autour des exercices (boutons, verdicts, filtres du mur, carte…), en français par défaut.
   page.libelles (donnees.js) les remplace un à un, pour cette page seulement (page de démonstration en japonais).
   tx("cle",{n:3}) remplace aussi les {n} du texte. */
export function creerLibelles(page){
  const TX=Object.assign({
    verifier:"Vérifier",indice:"Indice",voir:"Voir la réponse",reponse:"Réponse :",phrase:"Phrase :",taReponse:"Ta réponse",
    placeholder:page.saisie==="latin"?"":"en kana ou en kanji",vide:"Écris d'abord ta réponse dans le champ.",
    latin:"Écris en japonais, en kana ou avec les kanji, pas en lettres latines.",accents:"Presque : vérifie les accents.",
    juste:"✓ Juste",justeAide:"✓ Juste, avec de l'aide",justeDeux:"✓ Juste au deuxième essai",pasEncore:"✗ Pas encore",
    unEssai:"✗ Pas tout à fait. Il te reste un essai.",ordreEssai:"✗ Pas dans cet ordre. Il te reste un essai.",affichee:"Réponse affichée",
    pasCa:"✗ Ce n'était pas ça",indiceTitre:"Indice.",rappel:"Rappel : ",taReponseQcm:"Ta réponse : ",
    ordreConsigne:"Remets les morceaux en ordre :",ordreRappel:"Rappel : le complément vient avant le verbe, et la terminaison se colle au verbe sans rien entre les deux.",
    intrus:" Attention, un morceau ne sert à rien.",avecIntrus:"avec intrus",enOrdre:"à remettre en ordre",chipNuance:"nuance",
    variante:"Une variante a été ajoutée à la fin de la série.",numero:"n° ",melange:"Mélange",
    score:"{fait} / {total} faits · {juste} justes du premier coup",exercices:"Exercices",theme:"Thème",tous:"tous",type:"Type",
    modes:["mélangé","champs à remplir","QCM et ordre","nuances et cas d'usage"],nouveauMur:"Tirer un nouveau mur",nouvelleSerie:"Nouvelle série",
    ajouter:"Ajouter 20 exercices",aucun:"Pas encore d'exercice de ce type pour ce thème.",
    revision:"Révision de tes erreurs : <b>{n}</b> exercice{s} à revoir. Chacun sort de la liste après deux réussites du premier coup.",
    revenir:"Revenir au mur complet",ciblee:"Série ciblée : ",carteClic:"clique une case pour lancer une série ciblée",
    carteAxes:{fn:"sens",reg:"registres",t:"thèmes",gabarit:"formes",famille:"familles"},carteLignes:"lignes",carteColonnes:"colonnes",
    niveau:" : niveau {n} sur 5, {r} réponse{s}",pasVu:" : pas encore vu",auDela:"au-delà du {niveau}",
    alerteNuances:"Section « Nuances et cas d'usage » manquante pour ce thème. Elle est obligatoire."
  },page.libelles||{});
  const tx=(k,v)=>String(TX[k]).replace(/\{(\w+)\}/g,(m,x)=>v&&v[x]!=null?v[x]:m);
  return {TX,tx};
}
