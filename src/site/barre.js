// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Barre du haut des pages en refonte (HTML : src/components/Barre.astro). demarrerBarre() est appelé par le socle : sans
   barre (page à l'ancien style), il ne fait rien. Les menus sont des popover natifs, sans script.
   La page s'en sert par Barre : revoir(n, {href, action}) pour « N à revoir », courant(href) pour l'onglet courant. */
import {suivreJaponais,copieOrdinaire} from "./japonais.js";

const $=id=>document.getElementById(id);

export const Barre={
  // n exercices à revoir ; 0 : le lien disparaît. href : où il mène ; action : appelée au clic à la place du lien
  revoir(n,{href,action}={}){
    const a=$("barre-revoir");if(!a) return;
    a.hidden=!n;a.querySelector("b").textContent=String(n);
    if(href) a.setAttribute("href",href);
    a.onclick=action?e=>{e.preventDefault();action();}:null;
  },
  courant(href){
    document.querySelectorAll("#barre .onglets a").forEach(a=>{
      if(a.getAttribute("href")===href) a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");
    });
  }
};

// un tableau qui défile dans son cadre (.tw) doit pouvoir prendre le focus, pour défiler au clavier
function cadresDefilants(){
  if(!window.ResizeObserver) return;
  const suivi=new ResizeObserver(es=>es.forEach(({target:c})=>{
    if(c.scrollWidth>c.clientWidth+1) c.tabIndex=0;else c.removeAttribute("tabindex");
  }));
  document.querySelectorAll(".tw").forEach(c=>suivi.observe(c));
}

export function demarrerBarre(){
  if(!$("barre")) return;
  suivreJaponais(document.body);
  copieOrdinaire();
  cadresDefilants();
}
