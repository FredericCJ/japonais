// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Séries d'un thème : une par <div class="drill"> de sa section (application, nuances), créées à la demande et gardées.
   Deux dispositions, choisies par la feuille de style (--place, requête de conteneur) et par l'affichage en grille :
   - « panneau » : la série de la partie lue, dans le panneau collant à droite du texte ;
   - « texte » (écran étroit, ou grille) : chaque série à sa place, à la fin de la partie de cours qui la concerne. */
import {$,bouton} from "../dom.js";
import {creerSerie} from "../../moteur/serie.js";

/* creerVue(serie, {titre, suites}) : fabrique la vue (serie.js) ; page : .lecon-page ; exo : <aside class="exo"> ;
   haut() : bas des éléments collés en haut (px) ; invitation() : {texte, bouton, action} pour une entrée sans exercices ;
   suitesDe(entree, mode) : actions du bilan. */
export function creerPanneau({moteur,textes,page,exo,themes,reglage,haut,creerVue,invitation,suitesDe}){
  const {T}=textes;
  const parEntree=new Map(); // entrée → [{mode, hote, vue}]
  let active=null,manuel=false,place="";
  const choix=$("div","exo-choix seg");choix.setAttribute("role","group");choix.setAttribute("aria-label",moteur.TX.exercices);
  const accueil=$("div","exo-accueil");

  function series(e){
    if(!e) return [];
    if(!parEntree.has(e)) parEntree.set(e,[...e.el.querySelectorAll(".drill")].map(hote=>({mode:hote.dataset.mode||"all",hote,vue:null})));
    return parEntree.get(e);
  }
  function vue(s){
    if(s.vue) return s.vue;
    const d=s.hote.dataset,e=themes.courante,titre=d.title||moteur.TX.exercices,m=/^([^:]+?)\s*:\s*(.+)$/.exec(titre);
    s.vue=creerVue(creerSerie(moteur,{theme:d.topic||"all",n:+d.n||12,mode:s.mode}),
      {titre:m?'<span class="prefixe">'+m[1]+" : </span>"+m[2]:titre,suites:()=>suitesDe(e,s.mode)});
    return s.vue;
  }
  const lirePlace=()=>reglage.lire()==="grille"||getComputedStyle(page).getPropertyValue("--place").trim()!=="panneau"?"texte":"panneau";
  // partie lue : la dernière dont le haut a passé le milieu de la zone utile
  function partieLue(L){
    const y=(haut()+innerHeight)/2;
    return [...L].reverse().find(s=>{const b=s.hote.closest(".cours,.nuances")||s.hote;return b.getBoundingClientRect().top<=y;})||L[0];
  }
  // range les séries de l'entrée courante à leur place ; le champ en cours garde le focus
  function poser(){
    const e=themes.courante,L=series(e),foyer=document.activeElement;
    place=lirePlace();
    page.dataset.place=place;page.dataset.serie=L.length?"oui":"non";
    if(!L.includes(active)) active=L[0]||null;
    if(place==="texte"){
      L.forEach(s=>{const v=vue(s);if(v.el.parentNode!==s.hote){s.hote.append(v.el);}s.hote.hidden=false;v.rendre();});
      exo.hidden=true;exo.replaceChildren();choix.remove();
    }else{
      L.forEach(s=>{s.hote.hidden=true;});
      exo.hidden=false;
      if(active){
        const v=vue(active);
        choix.replaceChildren(...L.map(s=>{
          const b=bouton("",s.mode==="nuance"?T.nuances:T.application);b.setAttribute("aria-pressed",String(s===active));
          b.addEventListener("click",()=>{manuel=true;montrer(s);});return b;}));
        choix.hidden=L.length<2;
        v.el.querySelector(".serie-tete").prepend(choix);
        if(exo.firstElementChild!==v.el||exo.children.length>1) exo.replaceChildren(v.el);
        v.rendre();
      }else{
        const i=invitation(e),b=bouton("b",i.bouton);b.addEventListener("click",i.action);
        accueil.replaceChildren($("p","",i.texte),b);exo.replaceChildren(accueil);
      }
    }
    if(foyer&&foyer!==document.activeElement&&foyer.isConnected&&page.contains(foyer)) foyer.focus({preventScroll:true});
  }
  function montrer(s,{focus=false}={}){
    if(s!==active){const dedans=exo.contains(document.activeElement);active=s;if(place==="panneau") poser();if(dedans&&place==="panneau"&&!focus) [...choix.children][series(themes.courante).indexOf(s)]?.focus();}
    if(focus){const v=vue(s);v.aller(v.auBilan?v.total:v.index);}
  }
  function suivre(){ // au défilement : le panneau suit la partie lue, sauf réponse en cours ou choix fait à la main
    const L=series(themes.courante);if(place!=="panneau"||L.length<2) return;
    const s=partieLue(L);
    if(s===active){manuel=false;return;}
    if(manuel||(active&&vue(active).enCours)) return;
    const dedans=active&&vue(active).el.contains(document.activeElement);
    active=s;poser();
    if(dedans){const c=vue(s).courante;if(c) (c.champ&&!c.champ.disabled&&!document.documentElement.classList.contains("clavier")?c.champ:c.el).focus({preventScroll:true});}
  }
  return {poser,suivre,montrer,series,
    entrer(){manuel=false;active=null;poser();}, // changement de thème
    get place(){return place;},
    get active(){return active;},
    // la série où l'on travaille : celle du panneau, ou, dans le texte, celle qui a le focus, sinon celle de la partie lue
    get vueActive(){
      const L=series(themes.courante);if(!L.length) return null;
      if(place==="texte") return vue(L.find(s=>s.vue&&s.vue.el.contains(document.activeElement))||(L.includes(active)&&active.vue&&active.touchee?active:partieLue(L)));
      return active?vue(active):null;
    },
    retenir(v){const s=series(themes.courante).find(x=>x.vue===v);if(s&&place==="texte"){series(themes.courante).forEach(x=>{x.touchee=x===s;});active=s;}},
    lacher(){series(themes.courante).forEach(x=>{x.touchee=false;});},
    serieDe:v=>series(themes.courante).find(s=>s.vue===v)||null,
    verifierPlace(){if(lirePlace()!==place) poser();else this.vues().forEach(v=>v.ajuster());},
    vues:()=>[...parEntree.values()].flat().map(s=>s.vue).filter(Boolean),
    vider(){[...parEntree.values()].flat().forEach(s=>{if(s.vue) s.vue.el.remove();s.vue=null;});poser();}
  };
}
