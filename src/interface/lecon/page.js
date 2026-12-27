// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Page de leçon (layout PageEntrainement avec l'option `refonte`) : trois vues (Leçon, S'entraîner, Progression), un thème
   à la fois, un exercice à la fois. Ce fichier charge la progression, crée le moteur et relie les morceaux :
     vues.js          adresses, historique, titre, focus
     themes.js        entrées de la leçon, rail, sélecteur, maîtrise
     tableaux.js      largeur des colonnes des tableaux de la leçon
     panneau.js       séries du thème, à côté du texte ou dedans
     entrainement.js  S'entraîner : filtres, série ciblée, révision
     serie.js, carte.js   une série, un exercice
     clavier.js       raccourcis de cette page (site/clavier.js les branche)
   Les règles (tirage, score, essais, maîtrise) restent dans src/moteur, la sauvegarde dans src/site/memoire.js. */
import {creerMoteur} from "../../moteur/moteur.js";
import {REGLAGES} from "../../moteur/progression.js";
import * as Memoire from "../../site/memoire.js";
import {Barre} from "../../site/barre.js";
import {PiedEtat} from "../../site/pied.js";
import {seg} from "../dom.js";
import {couleursThemes,preparerSections} from "../themes.js";
import {convertirFurigana,afficherFurigana} from "../furigana.js";
import {creerMaitrise} from "../maitrise.js";
import {rendreTableau} from "../tableau.js";
import {creerTextes} from "./libelles.js";
import {creerThemes} from "./themes.js";
import {preparerTableaux,ajusterTableaux} from "./tableaux.js";
import {creerVueSerie} from "./serie.js";
import {creerPanneau} from "./panneau.js";
import {creerEntrainement} from "./entrainement.js";
import {creerVues} from "./vues.js";
import {creerClavier} from "./clavier.js";

export function demarrerLecon(lecon){
  const D=document,$=id=>D.getElementById(id),R=D.documentElement;
  const S=Memoire.charger(lecon.page.id,REGLAGES);
  const moteur=creerMoteur(lecon,{etat:S}),{N,rb,tx,jp}=moteur;
  const maitrise=creerMaitrise(moteur),textes=creerTextes(moteur),{T,t}=textes;
  const precedente=S.meta.pos||null; // où la lecture s'était arrêtée, avant cette visite
  const main=$("lesson"),texte=$("texte"),pageLecon=$("vue-lecon"),h1=main.querySelector("h1"),tete=$("lecon-tete");

  // texte de la leçon
  couleursThemes(N);
  afficherFurigana(S.set.furi);
  convertirFurigana(main,rb);
  preparerSections(texte,moteur);
  preparerTableaux(texte);
  h1.tabIndex=-1;

  const sauver=()=>Memoire.ecrire(N.page.id,S);
  // réglages mémorisés de l'affichage des séries, à part pour les thèmes et pour S'entraîner
  const reglage=(cle,appliquer)=>({lire:()=>S.set[cle]==="grille"?"grille":"un",choisir(v){S.set[cle]=v;sauver();appliquer();}});
  const enregistrer=(it,score,carte)=>{ // 1 = juste du premier coup, 0.5 = avec aide, 0 = faux
    Memoire.noter(S,moteur.competences(it),score);
    if(score<1) Memoire.erreur(S,it.skill,carte);
    tableau();
    sauver();
  };
  const aRevoir=()=>Memoire.aRevoir(S);

  /* ---------- zone utile : sous ce qui colle en haut, au-dessus du pied ---------- */
  const colle=el=>{if(!el||!el.checkVisibility()||getComputedStyle(el).position!=="sticky") return 0;return el.offsetHeight;};
  /* tableaux du thème ouvert (aucun tant que la leçon n'a pas été ouverte). Une vue d'ensemble sans exercices dont un tableau
     ne tient pas à côté du panneau prend toute la largeur (data-large) ; l'invitation à s'entraîner passe dessous. */
  function tableaux(){
    const e=themes.courante;if(!e) return;
    pageLecon.removeAttribute("data-large");
    if(ajusterTableaux(e.el)!=="fiches"||panneau.place!=="panneau"||panneau.series(e).length) return;
    pageLecon.setAttribute("data-large","");
    if(ajusterTableaux(e.el)==="fiches"){pageLecon.removeAttribute("data-large");ajusterTableaux(e.el);}
  }
  const haut=()=>colle($("barre"))+(vues&&vues.courante&&vues.courante.vue==="lecon"?colle($("sel-theme")):0);
  const bas=()=>innerHeight-PiedEtat.hauteur();
  // pour lecon.css : data-barre-haute (barre sur deux rangées), data-bas (moins de 46 rem de haut), --haut (scroll-padding-top)
  function publierHaut(){
    const rem=parseFloat(getComputedStyle(R).fontSize);
    R.toggleAttribute("data-barre-haute",$("barre").offsetHeight>4*rem);
    R.toggleAttribute("data-bas",innerHeight<46*rem);
    R.style.setProperty("--haut",haut()+"px");
  }
  /* amène un élément dans la zone utile. debut : la carte vient d'être ouverte, elle se place en haut si elle n'aurait pas la
     place de sa correction ; sinon, le plus petit défilement qui la montre en entier. */
  function placer(el,{debut=false}={}){
    const exo=$("exo");
    if(exo.contains(el)){ // panneau : il défile seul, et seulement si la fenêtre est très basse
      const r=el.getBoundingClientRect(),c=exo.getBoundingClientRect();
      if(debut) exo.scrollTop=0;
      else if(r.bottom>c.bottom) exo.scrollTop+=Math.min(r.bottom-c.bottom+8,r.top-c.top-8);
      else if(r.top<c.top) exo.scrollTop+=r.top-c.top-8;
      return;
    }
    const r=el.getBoundingClientRect(),h=haut()+8,b=bas()-8,rem=parseFloat(getComputedStyle(R).fontSize);
    let dy=0;
    if(debut&&(r.top<h||r.top+Math.max(r.height,24*rem)>b)) dy=r.top-h;
    else if(!debut&&r.top<h) dy=r.top-h;
    else if(!debut&&r.bottom>b) dy=Math.min(r.bottom-b,r.top-h);
    if(Math.abs(dy)>1) scrollBy({top:dy,behavior:"instant"});
  }

  /* ---------- séries ---------- */
  let clavier=null; // outils de site/clavier.js, donnés par creerClavier une fois branché
  const ecrireDirect=()=>!(clavier&&clavier.actif()&&!clavier.souris());
  let vues=null;
  const fabrique=(reglage)=>(serie,o)=>creerVueSerie({serie,moteur,textes,reglage,enregistrer,placer,ecrireDirect,change:()=>{},...o});
  // un seul chemin vers la révision : le bouton de Progression, que la mémoire clique aussi à l'ouverture de <page>/#reviser
  const reviser=()=>$("btn-reviser").click();
  const action=(texte,action,principale=false)=>({texte,action,principale});

  const themes=creerThemes({moteur,textes,texte,rail:$("rail"),selecteur:$("sel-theme"),suite:$("theme-suite"),
    ouvrir:e=>{if(vues) vues.suivre({vue:"lecon",entree:e,adresse:e.id});}});
  const reglageThemes=reglage("vueThemes",()=>{
    const v=panneau.active&&panneau.active.vue;panneau.poser();
    if(v){const c=v.courante;if(c) placer(c.el,{debut:true});const b=v.el.querySelector('.choix [aria-pressed="true"]');if(b) b.focus({preventScroll:true});}
  });
  const premier=()=>themes.entrees.find(e=>e.t&&panneau.series(e).length);
  function suitesTheme(e,mode){
    const L=[],fautes=aRevoir().length,nuances=mode!=="nuance"&&panneau.series(e).find(s=>s.mode==="nuance"),v=themes.entrees[themes.entrees.indexOf(e)+1];
    const vers=nuances?action(T.versNuances,()=>ouvrirSerie(nuances),!fautes):v?action(t("versTheme",{nom:v.nom}),()=>vues.aller("#"+v.id),!fautes):null;
    if(fautes) L.push(action(T.reviser,reviser,true));
    const s=panneau.series(e).find(x=>x.mode===mode);
    L.push(action(T.nouvelle,()=>s.vue.nouvelle(),!fautes&&!vers));
    if(vers) L.push(vers);
    return L;
  }
  function ouvrirSerie(s){ // texte et panneau vont ensemble à cette partie
    const bloc=s.hote.closest(".cours,.nuances")||s.hote;
    if(panneau.place==="panneau"){panneau.montrer(s);scrollBy({top:bloc.getBoundingClientRect().top-haut()-8,behavior:"instant"});}
    else panneau.retenir(s.vue);
    s.vue.aller(s.vue.auBilan?s.vue.total:s.vue.index);
  }
  const panneau=creerPanneau({moteur,textes,page:pageLecon,exo:$("exo"),themes,reglage:reglageThemes,haut,creerVue:fabrique(reglageThemes),
    suitesDe:suitesTheme,
    invitation(e){
      const p=premier(),avantPremier=p&&themes.entrees.indexOf(e)<themes.entrees.indexOf(p);
      return avantPremier?{texte:T.inviteTheme,bouton:t("commencer",{nom:p.nom}),action:()=>vues.aller("#"+p.id)}
        :{texte:T.inviteTout,bouton:T.entrainement,action:()=>vues.aller("#entrainement")};
    }});

  const reglageTout=reglage("vueTout",()=>{const v=entrainement.vueActive;if(!v) return;v.rendre();const c=v.courante;if(c) placer(c.el,{debut:true});
    const b=v.el.querySelector('.choix [aria-pressed="true"]');if(b) b.focus({preventScroll:true});});
  const entrainement=creerEntrainement({moteur,textes,racine:$("vue-entrainement"),titre:$("vue-entrainement").dataset.serie,nomCase:maitrise.nomCase,
    nombre:{lire:()=>S.set.nombre||N.page.mur||40,choisir(n){S.set.nombre=n;sauver();}},creerVue:fabrique(reglageTout),
    suitesDe(vue,sorte){
      const fautes=aRevoir().length,L=[];
      if(fautes) L.push(action(T.reviser,reviser,true));
      if(sorte!=="revision") L.push(action(T.nouvelle,()=>vue.nouvelle(),!fautes),action(sorte==="cible"?T.ajouterCible:T.ajouter,()=>vue.ajouter(sorte==="cible"?12:20)));
      if(sorte!=="libre") L.push(action(T.revenir,()=>entrainement.revenir({focus:true}),!fautes&&sorte==="revision"));
      return L;
    }});

  /* ---------- tableau de bord ---------- */
  function tableau(){
    rendreTableau(moteur,maitrise);
    themes.rendreMaitrise();
    Barre.revoir(aRevoir().length,{href:"#reviser",action:reviser});
  }

  /* ---------- vues ---------- */
  const debut=themes.entrees[0];
  const reprise=()=>precedente&&themes.entrees.find(e=>e.id===precedente.id)||debut;
  const message=$("message-revision");
  vues=creerVues({themes,vues:{lecon:pageLecon,entrainement:$("vue-entrainement"),progression:$("vue-progression")},parDefaut:reprise,
    avant(){noterPosition();},
    afficher(r,{pret}){
      Barre.courant(r.vue==="lecon"?"#lecon":"#"+r.vue);
      PiedEtat.commande("");
      if(r.vue==="lecon"){
        const ici=r.entree===debut;
        tete.hidden=!ici;(ici?tete:main).prepend(h1);h1.classList.toggle("sr-only",!ici);
        if(themes.courante!==r.entree){themes.montrer(r.entree);panneau.entrer();}else panneau.verifierPlace();
        tableaux();
      }else{
        main.prepend(h1);h1.classList.add("sr-only");
        if(r.vue==="entrainement"){
          const l=r.reviser?aRevoir():[];
          message.hidden=!r.reviser||l.length>0;
          if(l.length&&pret) entrainement.reviser(l,{focus:false});
          else entrainement.entrer();
        }
      }
      publierHaut();
    },
    titre:r=>r.vue==="lecon"?r.entree===debut?"":r.entree.nom:r.reviser?T.reviser:T[r.vue],
    foyer(r){
      if(r.vue==="lecon") return r.entree===debut?h1:r.entree.titre||r.entree.el;
      if(r.vue==="entrainement"&&(r.reviser&&message.hidden)){const v=entrainement.vueActive,c=v&&v.courante;if(c) return ecrireDirect()&&c.champ&&!c.champ.disabled?c.champ:c.el;}
      return $("vue-"+r.vue).querySelector("h2");
    }});
  const cibler=c=>{vues.aller("#entrainement",{focus:false,y:0});entrainement.cibler(c);};

  /* ---------- position de lecture (même forme que memoire.js : {id, nom, f, d}) ---------- */
  let lu=false,tPos=0;
  function noterPosition(){
    clearTimeout(tPos);const c=vues&&vues.courante;
    if(!lu||!c||c.vue!=="lecon") return;
    const r=c.entree.el.getBoundingClientRect();
    S.meta.pos={id:c.entree.id,nom:c.entree.nom,f:Math.max(0,Math.min(1,(haut()-r.top)/Math.max(1,r.height))),d:Date.now()};
    Memoire.sauver();
  }
  const allerPosition=(e,f)=>{const r=e.el.getBoundingClientRect();scrollTo({top:Math.max(0,r.top+scrollY+f*r.height-haut()),behavior:"instant"});};
  addEventListener("scroll",()=>{if(vues.courante.vue!=="lecon") return;lu=true;clearTimeout(tPos);tPos=setTimeout(noterPosition,700);panneau.suivre();},{passive:true});
  addEventListener("pagehide",()=>{noterPosition();});
  D.addEventListener("visibilitychange",()=>{if(D.visibilityState==="hidden") noterPosition();});
  function reprendre(){ // touche p : là où la lecture s'était arrêtée
    const p=vues.courante.vue==="lecon"?precedente:S.meta.pos,e=p&&themes.entrees.find(x=>x.id===p.id);
    if(!e) return null;
    vues.aller("#"+e.id);allerPosition(e,p.f);return e;
  }

  /* ---------- mémoire et réglages ---------- */
  Memoire.brancher({id:N.page.id,S,reviser(){vues.aller("#reviser");return entrainement.vueActive.total;},rafraichir:tableau,
    reinitialiser(){panneau.vider();entrainement.vider();if(vues.courante.vue==="entrainement") entrainement.entrer();}});
  tableau();
  maitrise.brancher(cibler);
  $("sel-theme").querySelector("select").addEventListener("change",e=>vues.aller("#"+e.target.value,{focus:false}));
  $("sel-theme").querySelectorAll("button").forEach((b,i)=>b.addEventListener("click",()=>{const v=themes.voisine(i?1:-1);if(v) vues.aller("#"+v.id,{focus:false});}));
  const segFuri=$("seg-furi");
  $("lab-forme").textContent=N.page.libelleForme;
  segFuri.querySelector('[data-v="connu"]').textContent=tx("auDela",{niveau:N.page.niveau});
  seg(segFuri,S.set.furi,v=>{S.set.furi=v;afficherFurigana(v);sauver();panneau.verifierPlace();tableaux();});
  seg($("seg-hint"),S.set.hint?1:0,v=>{S.set.hint=+v;sauver();panneau.vues().concat(entrainement.vues()).forEach(x=>x.refaireNonCommences());});

  /* ---------- premier affichage ---------- */
  vues.demarrer(r=>{if(precedente&&precedente.id===r.entree.id&&precedente.f>.05) allerPosition(r.entree,precedente.f);});
  lu=vues.courante.vue==="lecon"&&!precedente; // une première visite compte dès l'ouverture
  main.classList.add("pret");
  addEventListener("resize",publierHaut,{passive:true});
  if(window.ResizeObserver) new ResizeObserver(()=>{publierHaut();panneau.verifierPlace();tableaux();entrainement.vues().forEach(v=>v.ajuster());}).observe(pageLecon.parentNode);
  // au clic ou au toucher dans un champ : la carte se place pour que sa correction tienne à l'écran
  D.addEventListener("focusin",e=>{
    const c=e.target.closest&&e.target.closest(".card");
    if(!c) return;
    const v=vueDe(c);if(v&&vues.courante.vue==="lecon") panneau.retenir(v);
    if(e.target.matches("input.ans")) placer(c,{debut:true});
  });
  const vueDe=c=>[...panneau.vues(),...entrainement.vues()].find(v=>v.carteDe(c))||null;

  const app={N,T,t,themes,panneau,entrainement,vues,haut,bas,placer,jp,reviser,reprendre,vueDe,aRevoir,ouvrirSerie,
    get serie(){return vues.courante.vue==="lecon"?panneau.vueActive:vues.courante.vue==="entrainement"?entrainement.vueActive:null;}};
  const c=creerClavier(app);
  return {clavier:{aide:c.aide,brancher(outils){clavier=outils;c.brancher(outils);}}};
}
