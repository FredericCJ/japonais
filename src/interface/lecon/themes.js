// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Entrées de la leçon : mode d'emploi, principe, thèmes, vue d'ensemble. Une seule est visible ; les autres restent dans
   la page en hidden="until-found" : la recherche du navigateur (Ctrl+F) les trouve et les ouvre (événement beforematch).
   Fabrique le rail (grands écrans), le sélecteur (les autres) et les liens « thème précédent, thème suivant ». */
import {$} from "../dom.js";
import {partMaitrisee} from "../../moteur/progression.js";

const TROUVABLE="onbeforematch" in HTMLElement.prototype; // sinon : caché pour de bon, la recherche ne voit que l'entrée ouverte
export function cacher(el,oui){if(!oui) el.removeAttribute("hidden");else el.setAttribute("hidden",TROUVABLE?"until-found":"");}
export const cache=el=>el.hasAttribute("hidden");

/* texte : bloc qui contient les <section id> ; ouvrir(entree) : appelé quand la recherche du navigateur en révèle une.
   Renvoie {entrees, courante, montrer(entree), entreeDe(element), rendreMaitrise(), voisine(dir)}. */
export function creerThemes({moteur,textes,texte,rail,selecteur,suite,ouvrir}){
  const {N}=moteur,{T}=textes,etat=moteur.etat;
  // nom : data-nav de la section, sinon celui du thème dans donnees.js ; numéro : celui du surtitre (« Thème 3 »), pour que
  // le rail et le texte disent la même chose
  const numeroDe=el=>{const k=el.querySelector(".kicker"),m=k&&/\d+/.exec(k.textContent);return m?m[0]:"";};
  const entrees=[...texte.querySelectorAll(":scope>section[id]")].map(el=>{
    const t=el.dataset.t,th=t&&el.querySelector(".drill")?N.THEME[t]:null,h=el.querySelector("h2");
    if(h) h.tabIndex=-1;
    return {el,id:el.id,t:th?t:null,titre:h, // une vue d'ensemble sans exercices n'est pas un thème
      numero:th?numeroDe(el):"",nom:el.dataset.nav||(th?th.nom:el.id==="mode-emploi"?T.modeEmploi:h?h.textContent.trim():el.id)};
  });
  let courante=null;
  entrees.forEach(e=>e.el.addEventListener("beforematch",()=>ouvrir(e)));

  const ol=$("ol"),select=selecteur.querySelector("select"),[avant,apres]=selecteur.querySelectorAll("button");
  entrees.forEach(e=>{
    const li=$("li"),a=$("a");a.href="#"+e.id;
    a.append($("span","",e.numero),$("span","",e.nom));
    if(e.t){e.pct=$("small");e.jauge=$("span","jauge");e.jauge.setAttribute("aria-hidden","true");a.append(e.pct,e.jauge);}
    e.lien=a;li.append(a);ol.append(li);
    e.option=$("option");e.option.value=e.id;select.append(e.option);
  });
  rail.append(ol);
  const liens=[-1,1].map(d=>{const a=$("a",d<0?"avant":"apres");a.rel=d<0?"prev":"next";suite.append(a);return a;});

  const voisine=d=>entrees[entrees.indexOf(courante)+d]||null;
  function rendreMaitrise(){
    entrees.forEach(e=>{
      let p="";
      if(e.t){const v=Math.round(partMaitrisee(etat,moteur.comptees(e.t))*100);p=v+" %";e.pct.textContent=p;e.jauge.style.setProperty("--v",v+"%");}
      e.option.textContent=(e.numero?e.numero+". ":"")+e.nom+(p?" ("+p+")":"");
    });
  }
  function montrer(e){
    courante=e;
    entrees.forEach(x=>{
      const ici=x===e;
      if(cache(x.el)===ici) cacher(x.el,!ici);
      if(ici) x.lien.setAttribute("aria-current","true");else x.lien.removeAttribute("aria-current");
    });
    select.value=e.id;
    avant.disabled=!voisine(-1);apres.disabled=!voisine(1);
    liens.forEach((a,i)=>{const v=voisine(i?1:-1);a.hidden=!v;if(!v) return;a.href="#"+v.id;
      a.innerHTML="<small>"+(v.t?T[i?"themeSuivant":"themePrecedent"]:T[i?"suivant":"precedent"])+"</small><span>"+v.nom+"</span>";});
    // l'entrée courante reste visible dans un rail qui défile
    if(e.lien.checkVisibility&&e.lien.checkVisibility()&&rail.scrollHeight>rail.clientHeight) rail.scrollTop=Math.max(0,e.lien.offsetTop-rail.clientHeight/2);
  }
  rendreMaitrise();
  return {entrees,montrer,voisine,rendreMaitrise,
    get courante(){return courante;},
    entreeDe:el=>entrees.find(e=>e.el===el||e.el.contains(el))||null};
}
