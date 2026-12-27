// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Thèmes de la page : couleurs, sections de la leçon, barre de navigation collante, puis thème courant et progression
   de lecture. */
import {$,tcol} from "./dom.js";

// --t-<thème> : couleur de la palette commune (--c1 à --c8) de chaque thème
export function couleursThemes(N){
  const R=document.documentElement;
  N.themes.forEach(t=>R.style.setProperty("--t-"+t.id,"var(--c"+((t.couleur-1)%8+1)+")"));
  R.style.setProperty("--t-mx","var(--c8)");
}

// couleur de chaque section, et alerte si sa section « Nuances et cas d'usage » (obligatoire) manque
export function preparerSections(lecon,{N,TX}){
  lecon.querySelectorAll("section[data-t]").forEach(sec=>{
    const t=N.THEME[sec.dataset.t];sec.style.setProperty("--c",tcol(sec.dataset.t));
    if(t&&t.nuances!==false&&!sec.querySelector(".nuances")){
      const a=$("div","alerte",TX.alerteNuances);
      (sec.querySelector("h2")||sec.firstChild).after(a);
      console.warn("Thème sans section nuances :",sec.dataset.t);
    }
  });
}

// un lien par <section data-t> ou <section data-nav> de la leçon
export function fabriquerBarre(lecon,N){
  const nav=document.querySelector("#nav .wrap");
  lecon.querySelectorAll("section[data-t],section[data-nav]").forEach(sec=>{
    if(!sec.id) return;
    const a=$("a","",sec.dataset.nav||(N.THEME[sec.dataset.t]||{}).nom||sec.id);a.href="#"+sec.id;
    a.style.setProperty("--c",sec.dataset.t?tcol(sec.dataset.t):sec.id==="mur"?"var(--accent)":"var(--c8)");nav.append(a);
  });
}

/* Thème courant dans la barre (aria-current) et barre de progression de lecture.
   À appeler une fois la page construite (les liens de la barre peuvent être fabriqués par la page). */
export function suivreLecture(){
  const nav=document.querySelector("nav.bar");
  const links=[...document.querySelectorAll("nav.bar a[href^='#']")];
  const sections=links.map(a=>document.querySelector(a.getAttribute("href"))).filter(Boolean);
  if(!nav||!links.length||!sections.length) return;

  function setCurrent(id){
    links.forEach(a=>{
      const current=a.getAttribute("href")==="#"+id;
      if(current) a.setAttribute("aria-current","location");
      else a.removeAttribute("aria-current");
    });
  }

  const observer=new IntersectionObserver(entries=>{
    const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top);
    if(visible.length) setCurrent(visible[0].target.id);
  },{rootMargin:"-18% 0px -68% 0px",threshold:[0,.01]});
  sections.forEach(s=>observer.observe(s));

  let ticking=false;
  function updateProgress(){
    const root=document.documentElement;
    const max=Math.max(1,root.scrollHeight-innerHeight);
    nav.style.setProperty("--page-progress",Math.min(100,Math.max(0,scrollY/max*100)).toFixed(2)+"%");
    root.style.setProperty("--nav-h",nav.offsetHeight+"px");
    ticking=false;
  }
  addEventListener("scroll",()=>{if(!ticking){requestAnimationFrame(updateProgress);ticking=true;}},{passive:true});
  addEventListener("resize",updateProgress,{passive:true});
  setCurrent((location.hash||links[0].getAttribute("href")).slice(1));
  updateProgress();
}
