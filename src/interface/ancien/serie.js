// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Séries d'exercices de la page (.drill) et mur (.drill.wall) : en-tête, cartes, boutons, filtres du mur, bandeau de
   série ciblée ou de révision. Ce qui est tiré et compté : src/moteur/serie.js. */
import {$,bouton,seg,segHtml} from "../dom.js";
import {creerCarte} from "./carte.js";
import {creerSerie} from "../../moteur/serie.js";

let uid=0;

/* host : <div class="drill" data-topic data-n data-mode data-title> ; enregistrer(it,score,carte) : note la réponse.
   Renvoie {recommencer} ; pour le mur, aussi {revision (vrai pendant une révision), reviser(competences) → nombre
   d'exercices, cibler(case ou null)}. */
export function monterSerie(host,{moteur,enregistrer,nomCase}){
  const {N,TX,tx,rb}=moteur,mur=host.classList.contains("wall"),num=++uid;
  const serie=creerSerie(moteur,{theme:host.dataset.topic||"all",n:+host.dataset.n||12,mode:host.dataset.mode||"all"});

  const head=$("div","drill-head");head.append($("h3","",host.dataset.title||TX.exercices));
  const score=$("span","score");head.append(score);host.append(head);
  let filtres=null,bandeau=null;
  if(mur){
    filtres=$("div","filters");
    const th=N.themes.filter(t=>t.mur!==false).map(t=>[t.id,t.nom.toLowerCase()]);
    const modes=["all","ecrire","qcm","nuance"].map((m,i)=>[m,TX.modes[i]]);
    filtres.innerHTML="<span>"+TX.theme+" "+segHtml([["all",TX.tous]].concat(th))+"</span><span>"+TX.type+" "+segHtml(modes)+"</span>";
    host.append(filtres);
    bandeau=$("div","focus");bandeau.hidden=true;host.append(bandeau);
  }
  const cards=$("div","cards");host.append(cards);
  const more=$("div","more");
  const again=bouton("b",mur?TX.nouveauMur:TX.nouvelleSerie);more.append(again);
  const plus=mur?bouton("b ghost",TX.ajouter):null;
  if(plus) more.append(plus);
  host.append(more);

  const compter=()=>{score.textContent=tx("score",{fait:serie.faits,total:serie.exercices.length,juste:serie.justes});};
  const poser=(it,numero)=>cards.append(creerCarte(it,{moteur,numero,id:"a"+num+"-"+numero,finir:(s,carte)=>{
    enregistrer(it,s,carte);
    const variante=serie.noter(it,s);
    if(variante) poser(variante,serie.exercices.length);
    compter();
    return !!variante;
  }}));
  const poserTous=l=>{const debut=serie.exercices.length-l.length;l.forEach((it,i)=>poser(it,debut+i+1));compter();};
  const recommencer=()=>{cards.innerHTML="";poserTous(serie.recommencer());
    if(!serie.exercices.length) cards.append($("div","why",TX.aucun));};
  again.addEventListener("click",()=>{recommencer();host.scrollIntoView({block:"start"});});
  if(!mur){recommencer();return {recommencer};}

  plus.addEventListener("click",()=>poserTous(serie.ajouter(serie.cible?12:20)));
  const annoncer=html=>{ // bandeau, avec le retour au mur complet
    bandeau.hidden=false;bandeau.innerHTML="<span>"+html+"</span>";
    const x=bouton("b quiet",TX.revenir);x.addEventListener("click",()=>cibler(null));bandeau.append(x);
  };
  function cibler(c){ // case de la carte de maîtrise « ligne|colonne », ou null : mur complet
    serie.cible=c;serie.revision=false;
    if(c){const [a,b]=c.split("|");annoncer(TX.ciblee+"<b>"+rb(nomCase(N.carte.lignes,a))+"</b>, "+rb(nomCase(N.carte.colonnes,b)));}
    else bandeau.hidden=true;
    recommencer();
  }
  function reviser(sk){ // « Réviser mes erreurs » (tableau de bord, touche r)
    serie.cible=null;serie.revision=true;
    annoncer(tx("revision",{n:sk.length,s:sk.length>1?"s":""}));
    recommencer();return serie.exercices.length;
  }
  const [sT,sM]=filtres.querySelectorAll(".seg");
  seg(sT,"all",v=>{serie.theme=v;cibler(null);});
  seg(sM,serie.mode,v=>{serie.mode=v;recommencer();});
  recommencer();
  return {recommencer,reviser,cibler,get revision(){return serie.revision;}};
}
