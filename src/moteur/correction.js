// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Correction d'un exercice : essais, aide et score, sans rien afficher. L'interface crée une correction par carte,
   lui donne ce que l'élève fait et affiche le résultat {etat, score, rappel} :
     "vide", "latin"   saisie à refaire, rien n'est compté
     "encore"          faux, il reste un essai (rappel = rappel ciblé, pour un champ)
     "juste"           du premier coup : score 1
     "aide"            champ juste après un indice ou au deuxième essai : score 0.5
     "deuxieme"        ordre juste au deuxième essai : score 0.5
     "faux"            score 0 ; "affichee" : réponse demandée, score 0
   score n'est défini que quand l'exercice est fini. */
import {kanji} from "./texte.js";

const ESSAIS=2; // champs et ordre ; un QCM n'a qu'un essai

export function creerCorrection(it,{norm,latine}){
  let rates=0,aide=false,fini=false;
  const finir=(etat,score)=>{fini=true;return {etat,score};};
  return {
    get fini(){return fini;},
    aider(){aide=true;},                       // indice demandé
    abandonner:()=>finir("affichee",0),        // « Voir la réponse »
    choisir:o=>finir(o.ok?"juste":"faux",o.ok?1:0), // option d'un QCM
    ecrire(brut){                              // champ
      const n=norm(brut);
      if(!n) return {etat:"vide"};
      if(!latine&&/[a-z]/i.test(n)) return {etat:"latin"};
      if(it.acc.test(n)) return rates===0&&!aide?finir("juste",1):finir("aide",.5);
      if(++rates>=ESSAIS) return finir("faux",0);
      return {etat:"encore",rappel:it.diag?it.diag(n):it.why};
    },
    ordonner(morceaux){                        // morceaux posés, dans l'ordre, en kanji
      if(morceaux.join("")===it.r.ch.map(kanji).join("")) return rates?finir("deuxieme",.5):finir("juste",1);
      if(++rates>=ESSAIS) return finir("faux",0);
      return {etat:"encore"};
    }
  };
}
