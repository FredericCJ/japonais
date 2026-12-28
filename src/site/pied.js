// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Pied d'état collant, comme la ligne d'état de vim (demande de Fred, 11 déc. 2026), sur toutes les pages.
   Le HTML est écrit par Base.astro (#pied-etat) ; demarrerPied(), appelé avant demarrerClavier(), le fait vivre :
   - à gauche, le mode de saisie (NORMAL ou INSERTION), que clavier.js met à jour, puis le nom de la page ;
   - à droite, la commande en attente (g, z…, comme « showcmd »), la position dans la page (Haut, Bas, Tout ou %),
     l'interrupteur « Raccourcis : oui / non » et le bouton d'aide « ? » (ajoutés par clavier.js quand la page a une aide) ;
   - la hauteur du pied est publiée dans --pied-h : le corps a autant de marge en bas, et le défilement
     (scroll-padding-bottom, mouvements de clavier.js) en tient compte, pour que rien ne soit caché dessous.
   Extensible : PiedEtat.ajouter(nom, élément, "gauche"|"centre"|"droite") pose un élément dans une zone
   (placé avant la position et l'aide), PiedEtat.retirer(nom) l'enlève. Avant demarrerPied(), ou sans pied dans la page,
   ces fonctions ne font rien (PiedEtat.pret est faux). Rien n'y est écrit tant que la barrière
   d'accès est fermée : barriere.css cache tout le corps, pied compris. */
let pied=null,mode=null,cmd=null;
const noms={};
const T=(k,def)=>globalThis.TEXTES_SITE?.[k]??def; // page en japonais : textes-ja.js
const zone=z=>pied.querySelector('[data-zone="'+z+'"]')||pied.querySelector('[data-zone="droite"]');

export function demarrerPied(){
  const R=document.documentElement;
  pied=document.getElementById("pied-etat");
  if(!pied) return;
  mode=pied.querySelector(".pied-mode");cmd=pied.querySelector(".pied-cmd");
  const pos=pied.querySelector(".pied-pos");

  // hauteur publiée (le pied peut passer sur deux lignes avec un zoom fort)
  const publier=()=>R.style.setProperty("--pied-h",pied.offsetHeight+"px");
  if(window.ResizeObserver) new ResizeObserver(publier).observe(pied);
  publier();

  // position dans la page, comme vim : Haut, Bas, Tout, ou pourcentage
  let prevu=false;
  function position(){
    prevu=false;
    const max=R.scrollHeight-innerHeight;
    pos.textContent=max<=2?T("tout","Tout"):scrollY<=2?T("haut","Haut"):scrollY>=max-2?T("bas","Bas"):T("pct","{n} %").replace("{n}",Math.round(scrollY/max*100));
  }
  const plus=()=>{if(!prevu){prevu=true;requestAnimationFrame(position);}};
  addEventListener("scroll",plus,{passive:true});
  addEventListener("resize",plus,{passive:true});
  if(window.ResizeObserver) new ResizeObserver(plus).observe(document.body);
  position();
}

export const PiedEtat={
  get pret(){return !!pied;},
  // "normal", "insertion" ou "desactive" (navigation au clavier coupée par l'interrupteur du pied)
  mode(m){
    m=m==="insertion"||m==="desactive"?m:"normal";
    if(!pied||pied.dataset.mode===m) return;
    pied.dataset.mode=m;
    mode.textContent=T(m,{normal:"NORMAL",insertion:"INSERTION",desactive:"DÉSACTIVÉ"}[m]);
    mode.title=m==="desactive"?T("desactiveTitre","Navigation au clavier désactivée (interrupteur « Raccourcis » à droite)"):"";
  },
  // commande en attente (préfixe g ou z), vide pour l'effacer
  commande(t){if(!pied) return;cmd.textContent=t||"";cmd.hidden=!t;},
  // hauteur du pied en px (pour les calculs de défilement)
  hauteur(){return pied?pied.getBoundingClientRect().height:0;},
  ajouter(nom,el,z){
    if(!pied) return null;
    this.retirer(nom);
    const n=el.nodeType?el:Object.assign(document.createElement("span"),{textContent:String(el)});
    n.classList.add("pied-item");n.dataset.pied=nom;noms[nom]=n;
    const zz=zone(z||"droite");
    if(zz.dataset.zone==="droite") zz.insertBefore(n,cmd);else zz.append(n);
    return n;
  },
  retirer(nom){if(noms[nom]){noms[nom].remove();delete noms[nom];}}
};
