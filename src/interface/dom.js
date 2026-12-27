// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Petits outils de DOM de l'interface. */
export const $=(t,c,h)=>{const e=document.createElement(t);if(c) e.className=c;if(h!=null) e.innerHTML=h;return e;};
export const bouton=(c,h)=>{const b=$("button",c,h);b.type="button";return b;};
export const tcol=t=>"var(--t-"+t+")"; // couleur d'un thème (themes.js)

// sélecteur à boutons (.seg) : un seul bouton pressé, on(valeur) au clic
export function seg(el,cur,on){
  const upd=v=>el.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.v===String(v))));
  upd(cur);
  el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b) return;upd(b.dataset.v);on(b.dataset.v);});
}
export function segHtml(opts){return '<span class="seg">'+opts.map(o=>'<button type="button" data-v="'+o[0]+'">'+o[1]+"</button>").join("")+"</span>";}
