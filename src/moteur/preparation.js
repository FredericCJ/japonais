// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Préparation des données d'une leçon : l'objet écrit dans src/lecons/<id>/donnees.js (tableaux courts, valeurs
   facultatives) devient l'objet complet et régulier que lisent les fabriques, l'interface et le vérificateur.
   L'objet de la leçon n'est jamais modifié : on peut créer plusieurs moteurs sur les mêmes données.
   Réglages facultatifs d'une leçon qui garde ses propres mots ou ses anciennes compétences (modalites-n5) :
     regle:(mot,jeton)=>"…"        règle de conjugaison affichée dans les indices et les rappels, à la place de celle de
                                   conjugaison.js (les messages d'erreurs typiques, écrits pour elle, ne servent plus)
     page.maitrise:"gabarits"      la maîtrise affichée ne compte que les compétences des gabarits (toutes par défaut)
     page.registreAvecSens:true    QCM de registre comptés et tirés avec ceux de sens (compétence « s: », dosage qcm), au lieu
                                   d'une compétence « g: » à part, tirée avec les nuances
     gabarit : cell:"ligne|colonne" case imposée ; affichee:true  forme toujours nommée, même en mode « forme masquée » ;
               consigne  peut contenir {mot} et {fr}
     transformation : regle:"TE"   ajoute la règle de ce jeton à l'indice et à l'explication ;
               series:{all:1,ob:.5}  poids dans la série de chaque thème et dans le mur (all), comme pour un générateur */
import {analyse} from "./conjugaison.js";

export function prepare(X){
  const P=Object.assign({id:"lecon",niveau:"N5",kanjiConnus:"",mur:40,libelleForme:"Forme demandée"},X.page||{});
  const themes=(X.themes||[]).map((a,i)=>Array.isArray(a)?{id:a[0],nom:a[1],couleur:a[2]||i+1,mur:a[3]!==false}:Object.assign({couleur:i+1,mur:true},a));
  const REG=Object.assign({f:"familier",n:"neutre",e:"écrit, formel",p:"poli",pp:"très poli"},X.registres||{});
  const REGEQ=Object.assign({e:"n"},X.registresEquivalents||{});
  const fonctions={};
  for(const k in X.fonctions||{}){const v=X.fonctions[k];fonctions[k]=Array.isArray(v)?{nom:v[0],desc:v[1],fr:v[2]}:v;}
  const lexique=(X.lexique||[]).map(a=>analyse(Array.isArray(a)?{avant:a[0],mot:a[1],cl:a[2],fr:a[3],tags:a[4]||"",poids:a[5]||1}:Object.assign({avant:"",tags:"",poids:1},a)));
  const gabarits=(X.gabarits||[]).map(a=>{
    const g=Array.isArray(a)?Object.assign({id:a[0],t:a[1],fn:a[2],reg:a[3],lab:a[4],tpl:a[5],how:a[6],fr:a[7]},a[8]||{}):Object.assign({},a);
    g.toks=[...new Set((g.tpl.match(/\{(\w+)\}/g)||[]).map(x=>x.slice(1,-1)))];
    g.cls=g.fn+"-"+(REGEQ[g.reg]||g.reg);
    if(g.fr===undefined&&fonctions[g.fn]) g.fr=fonctions[g.fn].fr;
    return g;
  });
  const qcm=(X.qcm||[]).map(a=>Array.isArray(a)?Object.assign({id:a[0],t:a[1],q:a[2],o:a[3],e:a[4]},a[5]||{}):a);
  const champs=(X.champs||[]).map(a=>Array.isArray(a)?Object.assign({id:a[0],t:a[1],q:a[2],avant:a[3]||"",apres:a[4]||"",rep:a[5],e:a[6]},a[7]||{}):a);
  const ordre=(X.ordre||[]).map(a=>Array.isArray(a)?Object.assign({id:a[0],t:a[1],fr:a[2],ch:a[3]},a[4]||{}):a);
  const transformations=(X.transformations||[]).map(a=>Array.isArray(a)?Object.assign({id:a[0],t:a[1],de:a[2],vers:a[3],how:a[4],consigne:a[5]||"Écris la forme contractée (familière) de :"},a[6]||{}):a);
  const situations=(X.situations||[]).map(a=>Array.isArray(a)?{id:a[0],t:a[1],texte:a[2],fn:a[3],ok:a[4],e:a[5]||"",tolere:a[6]||[]}:Object.assign({tolere:[]},a));
  const pieges=(X.pieges||[]).map(a=>({re:new RegExp(a[0]),msg:a[1]}));
  const genres=Object.assign({remplir:1,forme:.35,retour:.25,sens:.5,prod:.5,registre:.5,situation:1,famille:0,transformation:.6,qcm:1,champ:1,ordre:1},X.genres||{});
  const dosage=Object.assign({
    all:{ecrire:.52,qcm:.2,nuance:.2,ordre:.08},
    ecrire:{ecrire:1},
    qcm:{qcm:.5,nuance:.35,ordre:.15},
    nuance:{nuance:1}},X.dosage||{});
  // compétence qui porte le niveau d'une case « ligne|colonne » de la carte : « @ligne|colonne », comptée à côté de celle de
  // l'exercice, sauf si la leçon nomme elle-même ses cases : carte.competence(ligne,colonne)
  const nommer=(X.carte||{}).competence,competenceCase=nommer?c=>nommer(...c.split("|")):c=>"@"+c;
  return {page:P,themes,THEME:Object.fromEntries(themes.map(t=>[t.id,t])),REG,REGEQ,fonctions,lexique,gabarits,variantes:X.variantes||{},
    qcm,champs,ordre,transformations,situations,pieges,genres,dosage,carte:X.carte||null,competenceCase,generateurs:X.generateurs||[],regle:X.regle||null};
}
