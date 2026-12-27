// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Vues et adresses de la page de leçon.
     #<thème>, ou l'identifiant de n'importe quel élément de la leçon   Leçon, à ce thème (puis à cet élément)
     #lecon, ou rien                                                   Leçon, là où on s'était arrêté
     #entrainement (et #mur, ancienne adresse)                          S'entraîner
     #reviser                                                          S'entraîner, révision des erreurs ; au chargement,
                                                                       c'est la mémoire (brancher) qui la lance
     #progression (et tout identifiant de cette vue : #carte-maitrise…) Progression
   Chaque changement est une étape de l'historique ; la position de défilement y est gardée, pour Précédent, Suivant et
   le rechargement. Les liens « # » de la page passent par ici : ni saut du navigateur, ni rechargement. */
import {cacher} from "./themes.js";

const ALIAS={mur:"entrainement"}; // anciennes adresses

/* vues : {lecon, entrainement, progression} (éléments) ; route(hash) complété par la page : afficher(r) reçoit
   {vue, entree, cible, reviser} et montre la bonne entrée ; titre(r) : début du titre du document, ou "" ;
   foyer(r) : élément qui reçoit le focus. */
export function creerVues({vues,themes,parDefaut,avant,afficher,titre,foyer}){
  const D=document,base=D.title,positions={}; // dernière position de chaque vue, quand on y revient par un onglet
  let courante=null,pret=false; // pret : premier affichage passé
  const instantane=y=>scrollTo({top:y,behavior:"instant"});

  function lire(hash){
    let h=(hash||"").replace(/^#/,"");try{h=decodeURIComponent(h);}catch(e){}
    if(h==="reviser") return {vue:"entrainement",adresse:"reviser",reviser:true};
    h=ALIAS[h]||h;
    if(h==="entrainement"||h==="progression") return {vue:h,adresse:h};
    const el=h&&h!=="lecon"?D.getElementById(h):null;
    for(const v of ["entrainement","progression"]) if(el&&vues[v].contains(el)) return {vue:v,adresse:v,cible:el};
    const entree=el&&themes.entreeDe(el);
    if(entree) return {vue:"lecon",entree,adresse:entree.id,cible:el===entree.el?null:el};
    const e=themes.courante||parDefaut();
    return {vue:"lecon",entree:e,adresse:e.id,reprise:true};
  }
  const cle=r=>r.vue==="lecon"?"lecon:"+r.entree.id:r.vue;

  // garde la position dans l'étape courante de l'historique, sans la remplacer trop souvent
  let minuteur=0;
  const noter=()=>{clearTimeout(minuteur);minuteur=0;if(!courante) return;positions[cle(courante)]=scrollY;
    try{history.replaceState({...history.state,y:Math.round(scrollY)},"");}catch(e){}};
  addEventListener("scroll",()=>{if(!minuteur) minuteur=setTimeout(noter,350);},{passive:true});
  addEventListener("pagehide",noter);

  /* y : position à rétablir ; focus : faux au chargement ; defiler : faux quand la recherche du navigateur défile elle-même */
  function montrer(r,{y=null,focus=true,defiler=true}={}){
    courante=r;
    Object.entries(vues).forEach(([v,el])=>{if(v==="lecon") cacher(el,v!==r.vue);else el.hidden=v!==r.vue;});
    D.documentElement.dataset.vue=r.vue;
    afficher(r,{pret});
    const t=titre(r);D.title=t?t+" – "+base:base;
    if(defiler){
      if(y!=null) instantane(y);
      else if(r.cible){instantane(0);r.cible.closest("details:not([open])")?.setAttribute("open","");r.cible.scrollIntoView({block:"start",behavior:"instant"});}
      else instantane(0);
    }
    if(focus) donnerFoyer(r);
  }
  function donnerFoyer(r){
    const f=foyer(r);
    if(f){if(!f.matches("a,button,input,select,summary,[tabindex]")) f.tabIndex=-1;f.focus({preventScroll:true});}
  }
  /* adresse : "#…" ; remplacer : sans étape de plus dans l'historique */
  function aller(adresse,{remplacer=false,y=null,...options}={}){
    const r=lire(adresse);
    if(avant) avant(r);
    noter();
    const meme=courante&&cle(courante)===cle(r)&&"#"+r.adresse===location.hash;
    if(y==null&&!r.cible&&(r.reprise||(courante&&courante.vue!==r.vue&&r.vue!=="lecon"))) y=positions[cle(r)]??null;
    history[remplacer||meme?"replaceState":"pushState"]({y:0},"","#"+(r.cible&&r.cible.id?r.cible.id:r.adresse));
    montrer(r,{y,...options});
    noter();
    return r;
  }
  addEventListener("popstate",e=>{
    const r=lire(location.hash);if(avant) avant(r);
    clearTimeout(minuteur);minuteur=0;
    montrer(r,{y:e.state?e.state.y:null}); // state absent : adresse écrite à la main
  });
  // adresse écrite à la main : le navigateur retire le focus juste après popstate
  addEventListener("hashchange",()=>{if(D.activeElement===D.body) donnerFoyer(courante);});
  D.addEventListener("click",e=>{
    const a=e.target.closest&&e.target.closest('a[href^="#"]');
    if(!a||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey) return;
    e.preventDefault();
    if(a.getAttribute("href")==="#lesson"){const f=foyer(courante);if(f){f.focus({preventScroll:true});f.scrollIntoView({block:"start"});}return;} // lien d'évitement
    aller(a.getAttribute("href"));
  });

  return {aller,lire,montrer,
    /* premier affichage : l'adresse, sinon la reprise ; après un rechargement, l'étape de l'historique redonne la position.
       Le navigateur saute lui-même à l'ancre une fois la page chargée (sous les barres collantes) : la position est donc
       reposée à ce moment-là, sauf si la lecture a déjà commencé. */
    demarrer(positionReprise){
      try{history.scrollRestoration="manual";}catch(e){}
      const sansAdresse=!location.hash,r=lire(location.hash),y=!sansAdresse&&history.state&&typeof history.state.y==="number"?history.state.y:null;
      if(sansAdresse) history.replaceState({y:0},"","#"+r.adresse);
      const placer=focus=>{montrer(r,{y,focus});if(y==null&&r.reprise) positionReprise(r);};
      placer(false);pret=true;
      if(D.readyState==="complete") return;
      let touche=false;const gestes=["wheel","pointerdown","keydown","touchstart","focusin"],toucher=()=>{touche=true;};
      gestes.forEach(g=>addEventListener(g,toucher,{once:true,capture:true,passive:true}));
      addEventListener("load",()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
        gestes.forEach(g=>removeEventListener(g,toucher,{capture:true}));
        if(!touche&&courante===r&&!r.reviser) placer(false);
      })),{once:true});
    },
    // la recherche du navigateur vient d'ouvrir cette entrée : suivre, sans toucher ni au défilement ni au focus
    suivre(r){history.replaceState({y:null},"","#"+r.adresse);montrer(r,{focus:false,defiler:false});},
    get courante(){return courante;}};
}
