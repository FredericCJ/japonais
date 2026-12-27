// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* =====================================================================
   Moteur des pages d'entraînement : fonctions pures, sans DOM, utilisables dans la page comme sous Node (vérificateur,
   tests). Tout le contenu vient de l'objet de la leçon (src/lecons/<id>/donnees.js).

     const M=creerMoteur(lecon,{etat,alea});
       etat : progression de la page (progression.js), lue à chaque tirage ; vide par défaut
       alea : creerAlea() par défaut ; creerAlea(graine(1)) pour un tirage reproductible

   M.N                données préparées (preparation.js) : page, themes, THEME, fonctions, carte…
   M.TX, M.tx         libellés de la page (libelles.js)
   M.build(theme,n,mode,case)   une série : theme ou "all", mode "all"|"ecrire"|"qcm"|"nuance", case « ligne|colonne » facultative
   M.buildRevision(competences) une série sur les compétences données
   M.fabriques()      toutes les sources d'exercices : {cat, t, skill, poids, gen, cells, make}
   M.niveau, M.du, M.poids(competence), M.aRevoir()   lecture de l'état
   M.rb, M.jp, M.norm, M.matcher, M.latine            texte selon la page (texte.js)
   et les fabriques une à une (fabriques.js : mkFill, accepted, MOTS…), pour le vérificateur et les tests.
   ===================================================================== */
import {creerAlea} from "./alea.js";
import {creerTexte} from "./texte.js";
import {creerLibelles} from "./libelles.js";
import {prepare} from "./preparation.js";
import {creerFabriques} from "./fabriques.js";
import {creerTirage} from "./tirage.js";
import * as progression from "./progression.js";

export function creerMoteur(lecon,{etat=progression.vide(progression.REGLAGES),alea=creerAlea()}={}){
  const N=prepare(lecon);
  const {TX,tx}=creerLibelles(N.page);
  const texte=creerTexte(N.page);
  const poids=id=>progression.poids(etat,id);
  const fabriques=creerFabriques({N,TX,texte,alea,etat,poids});
  const tirage=creerTirage({N,alea,poids,factories:fabriques.factories});
  return {N,etat,alea,TX,tx,...texte,...fabriques,...tirage,poids,
    niveau:id=>progression.niveau(etat,id),
    du:id=>progression.du(etat,id),
    aRevoir:()=>progression.aRevoir(etat)};
}
