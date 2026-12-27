// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Thèmes de la page : couleurs et sections de la leçon. */
import {$,tcol} from "./dom.js";

// --t-<thème> : couleur de la palette commune (--c1 à --c8) de chaque thème
export function couleursThemes(N){
  const R=document.documentElement;
  N.themes.forEach(t=>R.style.setProperty("--t-"+t.id,"var(--c"+((t.couleur-1)%8+1)+")"));
  R.style.setProperty("--t-mx","var(--c8)");
}

// l'alerte s'adresse à qui écrit la leçon : jamais sur le site publié, ni sur une page téléchargée
const enLocal=()=>["localhost","127.0.0.1","[::1]"].includes(location.hostname);

// couleur de chaque section, et alerte (en local) si sa section « Nuances et cas d'usage » (obligatoire) manque
export function preparerSections(lecon,{N,TX}){
  lecon.querySelectorAll("section[data-t]").forEach(sec=>{
    const t=N.THEME[sec.dataset.t];sec.style.setProperty("--c",tcol(sec.dataset.t));
    if(enLocal()&&t&&t.nuances!==false&&!sec.querySelector(".nuances")){
      const a=$("div","alerte",TX.alerteNuances);
      (sec.querySelector("h2")||sec.firstChild).after(a);
      console.warn("Thème sans section nuances :",sec.dataset.t);
    }
  });
}
