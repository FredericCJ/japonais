// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Vue d'une série d'exercices (celle d'un thème, ou celle de « S'entraîner ») : un exercice à la fois, ou tous en grille.
   En-tête et compte, piste cliquable (ou simple barre de progression si elle dépassait deux lignes), carte, navigation,
   puis bilan. Ce qui est tiré et compté : moteur/serie.js.
   Une vue garde ses cartes tant que la page est ouverte : la quitter et y revenir ne perd rien. */
import {$,bouton} from "../dom.js";
import {creerCarte} from "./carte.js";

const ECART=3; // px entre deux segments de la piste (composants.css)
let uid=0;

/* serie : creerSerie(moteur,…) ; titre : HTML ; reglage : {lire() → "un" ou "grille", choisir(valeur)}, mémorisé par la page ;
   enregistrer(it,score,carte) : note la réponse ; suites() : actions du bilan [{texte, action, principale}] ;
   placer(element,{debut}) : amène une carte dans la zone utile ; ecrireDirect() : vrai si le curseur doit aller dans le
   champ après « Suivant » (faux quand les raccourcis sont actifs : un mouvement reste en mode normal) ;
   change() : l'état de la série a changé. */
export function creerVueSerie({serie,titre,annonce="",moteur,textes,reglage,enregistrer,suites,placer,ecrireDirect,change=()=>{}}){
  const {TX}=moteur,{T,t}=textes,num=++uid,s=n=>n>1?"s":"";
  let cartes=[],resultats=[],index=0,rang=0; // resultats[i] : 1, 0.5, 0 ou rien ; rang : segment de la piste atteint par Tab

  const el=$("div","serie");el.setAttribute("role","group");
  const tete=$("div","serie-tete"),h=$("h3","",titre),compte=$("span","compte");tete.append(h,compte);
  h.id="serie-"+num;el.setAttribute("aria-labelledby",h.id);
  const bandeau=$("div","focus");bandeau.hidden=true;
  const piste=$("div","piste");piste.setAttribute("role","toolbar");piste.setAttribute("aria-label",T.piste);
  const barre=$("div","avancee");barre.setAttribute("role","progressbar");barre.setAttribute("aria-label",T.faits);barre.setAttribute("aria-valuemin","0");barre.hidden=true;
  const zone=$("div","cartes"),bilan=$("div","bilan");bilan.hidden=true;
  const nav=$("div","serie-nav");
  const prec=bouton("prec","<span aria-hidden=\"true\">◂</span> "+T.precedent),suiv=bouton("suiv",T.suivant+" <span aria-hidden=\"true\">▸</span>");
  prec.setAttribute("aria-label",T.exercicePrecedent);suiv.setAttribute("aria-label",T.exerciceSuivant);
  const milieu=$("span","milieu"),un=bouton("",T.unParUn),gr=bouton("",T.grille),neuve=bouton("neuve",T.nouvelle);
  const choix=$("span","choix");choix.setAttribute("role","group");choix.setAttribute("aria-label",T.affichage);choix.append(un,gr);
  neuve.setAttribute("aria-keyshortcuts","Shift+O");
  milieu.append(choix,neuve);nav.append(prec,milieu,suiv);
  if(annonce){bandeau.hidden=false;bandeau.innerHTML="<span>"+annonce+"</span>";}
  el.append(tete,bandeau,piste,barre,zone,bilan,nav);

  const total=()=>serie.exercices.length,grille=()=>reglage.lire()==="grille";
  const finie=i=>resultats[i]!=null,toutFait=()=>total()>0&&serie.faits>=total();
  const suivanteAFaire=(i,dir=1)=>{for(let j=i+dir;j>=0&&j<total();j+=dir) if(!finie(j)) return j;return -1;};

  function carte(i,libre=false){
    if(cartes[i]&&!libre) return cartes[i];
    const it=serie.exercices[i];
    const c=creerCarte(it,{moteur,textes,numero:i+1,id:"e"+num+"-"+(i+1)+(libre?"b":""),libre,
      finir:libre?()=>false:(score,carteEl)=>{
        resultats[i]=score;
        enregistrer(it,score,carteEl);
        const variante=serie.noter(it,score);
        if(variante&&grille()) zone.append(carte(total()-1).el);
        rendrePiste(false);compter();change();
        return !!variante;
      },
      suite:()=>suite(i),
      refaire:()=>{const n=carte(i,true);focaliser(n,true);}});
    c.el.dataset.rang=i;
    if(cartes[i]) cartes[i].el.replaceWith(c.el);
    cartes[i]=c;
    return c;
  }

  /* ---------- affichage ---------- */
  const etatDe=i=>finie(i)?({1:"juste",.5:"aide",0:"faux"})[resultats[i]]:"afaire";
  // grandir : faux pendant une correction (une rangée de plus déplacerait la carte sous les yeux)
  function rendrePiste(grandir=true){
    while(piste.children.length>total()) piste.lastElementChild.remove();
    while(grandir&&piste.children.length<total()){const i=piste.children.length,b=bouton("");b.addEventListener("click",()=>aller(i,{focus:grille(),debut:true}));piste.append(b);}
    const vu=!bilan.hidden&&!grille()?-1:index;
    rang=Math.min(Math.max(0,index),Math.max(0,total()-1));
    [...piste.children].forEach((b,i)=>{
      const e=etatDe(i),courant=i===vu;
      b.dataset.etat=e==="afaire"&&courant?"courant":e;
      if(courant) b.setAttribute("aria-current","step");else b.removeAttribute("aria-current");
      b.tabIndex=i===rang?0:-1;
      b.title=t("exercice",{n:i+1})+", "+T.etats[e];
      b.setAttribute("aria-label",b.title);
    });
    // la même chose en une barre : un trait par exercice, sans bouton
    while(barre.children.length>total()) barre.lastElementChild.remove();
    while(barre.children.length<total()) barre.append($("i"));
    [...barre.children].forEach((x,i)=>{x.dataset.etat=i===vu&&!finie(i)?"courant":etatDe(i);x.classList.toggle("ici",i===vu);});
    barre.setAttribute("aria-valuemax",total());barre.setAttribute("aria-valuenow",serie.faits);
    barre.setAttribute("aria-valuetext",t("exercicesFaits",{fait:serie.faits,total:total(),sf:s(serie.faits)}));
    if(grandir) formerPiste(true);
  }
  // piste de boutons, ou barre quand elle dépasserait deux lignes ; revu si la largeur ou la taille du texte change
  let mesure="";
  function formerPiste(force=false){
    const l=el.clientWidth,rem=parseFloat(getComputedStyle(document.documentElement).fontSize);
    if(!l||(!force&&mesure===l+"/"+rem)) return;
    mesure=l+"/"+rem;
    const parLigne=Math.floor((l+ECART)/(Math.max(24,1.5*rem)+ECART)),enBarre=total()>2*parLigne;
    piste.hidden=!total()||enBarre;barre.hidden=!enBarre;
  }
  function compter(){
    const v={total:total(),juste:serie.justes,s:s(serie.justes),fait:serie.faits,sf:s(serie.faits),n:Math.min(index+1,total())};
    compte.textContent=total()?t(grille()||!bilan.hidden?"compteGrille":"compteUn",v):"";
  }
  function rendreNav(){
    const g=grille();
    un.setAttribute("aria-pressed",String(!g));gr.setAttribute("aria-pressed",String(g));
    prec.hidden=suiv.hidden=g;
    prec.disabled=index<=0;suiv.disabled=index>=total()||(index===total()-1&&!toutFait());
  }
  function rendreBilan(){
    const aide=resultats.filter(x=>x===.5).length,faux=resultats.filter(x=>x===0).length;
    bilan.innerHTML="";
    const titreBilan=$("h4","",T.bilan);titreBilan.tabIndex=-1;
    const score=$("p","bilan-score",t("bilanScore",{juste:serie.justes,total:total()})+" <small>"+t("bilanPremier",{s:s(serie.justes)})+"</small>");
    const detail=$("p","",[aide&&t("bilanAide",{n:aide}),faux&&t("bilanFaux",{n:faux})].filter(Boolean).join(", ")+(aide||faux?".":T.bilanParfait));
    const actions=$("div","actions");
    suites().forEach(({texte,action,principale})=>{const b=bouton("b"+(principale?"":" ghost"),texte);b.addEventListener("click",action);actions.append(b);});
    bilan.append(titreBilan,score,detail,actions);
    const rates=resultats.map((x,i)=>i).filter(i=>resultats[i]<1);
    if(rates.length){
      const l=$("ul","bilan-fautes");l.setAttribute("aria-label",T.reprendre);
      rates.forEach(i=>{
        const it=serie.exercices[i],li=$("li",resultats[i]===0?"":"aide");
        const b=bouton("b quiet",t("exercice",{n:i+1}));b.addEventListener("click",()=>aller(i,{focus:true,debut:true}));
        const juste=it.render==="field"?moteur.jp((it.pre||"")+it.answer+(it.post||"")):it.render==="choice"?it.opts.find(o=>o.ok).h:moteur.jp(it.r.ch.join(it.r.joint||""));
        li.append(b,$("span","bilan-juste",juste));l.append(li);
      });
      bilan.append($("h4","reprendre",T.reprendre),l);
    }
  }
  // affiche l'exercice i (un par un), ou toutes les cartes (grille) ; i = total : le bilan
  function rendre(){
    const g=grille(),fin=toutFait()&&(g||index>=total());
    el.dataset.vue=g?"grille":"un";
    zone.className=g?"cartes grille-exos":"cartes";
    index=Math.max(0,Math.min(index,fin&&!g?total():total()-1));
    bilan.hidden=!fin;if(fin) rendreBilan();
    if(!total()){zone.replaceChildren($("p","why",TX.aucun));}
    else if(g) serie.exercices.forEach((_,i)=>{const c=carte(i).el;c.hidden=false;if(zone.children[i]!==c) zone.insertBefore(c,zone.children[i]||null);});
    else{
      zone.hidden=fin;
      cartes.forEach((c,i)=>{if(c&&i!==index) c.el.remove();});
      zone.querySelectorAll(":scope>.why").forEach(x=>x.remove());
      if(!fin){const c=carte(index);c.el.hidden=false;if(!c.el.isConnected||c.el.parentNode!==zone) zone.replaceChildren(c.el);nommerSuite(c,index);}
    }
    if(g){zone.hidden=false;cartes.forEach((c,i)=>c&&nommerSuite(c,i));}
    rendrePiste();compter();rendreNav();ajuster();
  }
  const nommerSuite=(c,i)=>c.nommerSuite(toutFait()?T.voirBilan:T.suivant);
  const ajuster=()=>{formerPiste();cartes.forEach(c=>{if(c&&c.el.isConnected) c.ajuster();});};

  /* ---------- déplacements ---------- */
  function focaliser(c,champ=ecrireDirect()){
    placer(c.el,{debut:!grille()});
    const cible=champ&&c.champ&&!c.champ.disabled?c.champ:c.finie?c.principal:c.el;
    cible.focus({preventScroll:true});
  }
  function aller(i,{focus=true,champ,debut=false}={}){
    index=i;rendre();
    if(i>=total()&&!bilan.hidden){
      placer(bilan,{debut:true});if(focus) bilan.querySelector("h4").focus({preventScroll:true});
    }else{const c=cartes[index];if(focus&&c) focaliser(c,champ);else if(debut&&c) placer(c.el,{debut:true});}
    change();
  }
  // « Suivant » d'une carte finie : le prochain exercice à faire, le premier oublié, puis le bilan
  function suite(i){
    const j=suivanteAFaire(i),k=j>=0?j:suivanteAFaire(-1);
    aller(k>=0?k:total());
  }
  prec.addEventListener("click",()=>{aller(bilan.hidden?index-1:total()-1,{focus:false});if(prec.disabled) suiv.focus();});
  suiv.addEventListener("click",()=>{aller(index+1,{focus:index+1>=total()});if(suiv.disabled&&document.activeElement===document.body) prec.focus();});
  neuve.addEventListener("click",()=>nouvelle());
  const choisirVue=v=>{if(reglage.lire()===v) return;reglage.choisir(v);};
  un.addEventListener("click",()=>choisirVue("un"));gr.addEventListener("click",()=>choisirVue("grille"));
  // piste : une seule étape de Tab, puis les flèches
  piste.addEventListener("keydown",e=>{
    const L=[...piste.children],i=L.indexOf(document.activeElement);if(i<0||e.ctrlKey||e.altKey||e.metaKey) return;
    const j={ArrowRight:i+1,ArrowLeft:i-1,ArrowDown:i+1,ArrowUp:i-1,Home:0,End:L.length-1}[e.key];
    if(j==null) return;
    e.preventDefault();if(!L[j]) return;
    L[i].tabIndex=-1;L[j].tabIndex=0;L[j].focus();
  });
  zone.addEventListener("cartefinie",e=>{
    const i=+e.target.dataset.rang;index=grille()?i:index;
    // la correction du dernier exercice reste affichée : le bilan vient avec « Voir le bilan »
    if(grille()){if(toutFait()){bilan.hidden=false;rendreBilan();}}
    cartes.forEach((c,j)=>c&&c.finie&&nommerSuite(c,j));
    rendrePiste(false);compter();rendreNav();
    placer(e.target,{});
  });
  zone.addEventListener("cartechange",e=>placer(e.target,{}));
  // en grille, l'exercice courant est celui où l'on travaille
  zone.addEventListener("focusin",e=>{const c=e.target.closest(".card");if(c&&grille()&&+c.dataset.rang!==index){index=+c.dataset.rang;rendrePiste();compter();}});

  function tirer(){cartes.forEach(c=>c&&c.el.remove());cartes=[];resultats=[];index=0;serie.recommencer();zone.replaceChildren();rendre();}
  function nouvelle({focus=true}={}){tirer();if(focus&&cartes[0]) focaliser(cartes[0]);change();}
  function ajouter(k){const i=total();serie.ajouter(k);aller(i);}

  tirer();
  return {
    el,serie,titreEl:h,bandeau,rendre,aller,suite,nouvelle,ajouter,ajuster,focaliser,
    get index(){return index;},get total(){return total();},get grille(){return grille();},
    get courante(){return cartes[index]&&cartes[index].el.isConnected?cartes[index]:null;},
    get cartes(){return cartes.filter(c=>c&&c.el.isConnected);},
    carteDe:x=>cartes.find(c=>c&&c.el===x)||null,
    get finie(){return toutFait();},get auBilan(){return !bilan.hidden&&!grille();},
    get commencee(){return serie.faits>0||cartes.some(c=>c&&c.entamee);},
    // une réponse est en cours, ou une correction est encore à lire : ne rien changer sous les yeux
    get enCours(){const c=cartes[index];return !!c&&bilan.hidden&&(c.entamee||(c.finie&&!toutFait()));},
    suivanteAFaire:(dir,i=index)=>suivanteAFaire(i,dir),
    choisirVue:v=>choisirVue(v||(grille()?"un":"grille")),
    // réglage d'aide changé : refabrique ce qui n'est pas commencé
    refaireNonCommences(){
      serie.exercices.forEach((_,i)=>{const c=cartes[i];if(finie(i)||(c&&c.entamee)) return;serie.refaire(i);if(c) c.el.remove();cartes[i]=undefined;});
      rendre();
    }
  };
}
