// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Comportement du style atelier : thème courant dans la barre (aria-current) et barre de progression de lecture.
   À charger après le moteur de la page (qui peut fabriquer la barre de navigation). */
(function(){
  "use strict";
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
})();
