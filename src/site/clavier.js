// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Navigation au clavier façon vim, commune à toutes les pages du site (demarrerClavier(), appelé en dernier par chaque entrée).
   Demande de Fred (10 déc. 2026) : se rapprocher des mouvements de vim, adaptés au site.
   - Mode normal, refonte du 11 déc. 2026 (demande de Fred) : hjkl ne bougent qu'entre PETITS éléments, selon la
     disposition réelle à l'écran : h/l carte à gauche/à droite dans la même rangée (rien s'il n'y a qu'une carte
     par rangée, arrêt au bord comme vim), j/k carte en dessous/au-dessus (la plus proche en colonne, d'une série à
     l'autre). w/b carte suivante/précédente dans l'ordre de lecture, H/M/L carte en haut/au milieu/en bas de l'écran.
     Les blocs et sections ont les mouvements de paragraphe et de section de vim : } / { bloc suivant/précédent
     (mode d'emploi, cours, nuances, série, synthèse), ]] / [[ thème suivant/précédent, ]s / [s série suivante/
     précédente. gg/G haut de page et mur, d/u demi-écran, n/N exercice non fait, 0/$ début/fin de la série, zz centrer.
   - Mode insertion : i, a, gi ou Entrée entrent dans le champ de l'exercice, Échap (ou Ctrl+[) en ressort.
     Les mouvements ne passent jamais en mode insertion (bug signalé par Fred : j après Échap s'écrivait dans le champ suivant).
   - Les chiffres 1 à 9 répondent (QCM, morceaux) : pas de compteur devant un mouvement.
   - Préfixes g, z, [ et ] : la touche suivante complète la commande (gg, gl, gh, gi, zz, ]], [[, ]s, [s), annulée
     après 1,5 s ou par Échap. { } [ ] sont acceptés avec AltGr (AZERTY), que le navigateur voit comme Ctrl + Alt.
   Ne dépend d'aucun moteur : agit sur le DOM que fabriquent l'interface commune (src/interface/) et les moteurs historiques
   (.drill, .card, .opts, .tiles, button.b = Vérifier, button.b.ghost = Indice, button.b.quiet = Voir la réponse,
   .more = Nouvelle série, nav.bar = thèmes, #mur, #carte-maitrise, #stats-memoire, #seg-furi, #reprendre,
   #btn-reviser), et sur les fiches de l'accueil.
   Saisie japonaise : aucun raccourci pendant la composition IME (isComposing, keyCode 229), dans un champ
   (sauf Échap et Ctrl+[, qui en ressortent), ni avec Ctrl, Alt ou Cmd (les raccourcis du navigateur restent libres).
   Barrière d'accès (barriere.js) : tant que <html class="verrou">, aucun raccourci (la clé s'écrit librement).
   Pied d'état (pied.js, démarré avant) : le mode (NORMAL ou INSERTION) et la commande en attente y sont affichés,
   avec le bouton d'aide « ? ». Il occupe le bas de la fenêtre : les mouvements visent la hauteur utile (basUtile()).
   Interrupteur « Raccourcis : oui / non » dans le pied d'état (demande de Fred, 11 déc. 2026) : DÉSACTIVÉ par défaut,
   on l'active soi-même (opt-in). Choix gardé dans ce navigateur (localStorage « japonais-clavier » = "oui" quand c'est
   activé, suivi par les autres onglets). Coupé : aucun raccourci, pas même « ? » (le bouton d'aide reste cliquable),
   mode DÉSACTIVÉ dans le pied.
   Pour ajouter un raccourci : une ligne dans AIDE (aide affichée par « ? ») et un cas dans agir() ou SUITES.
   Page de leçon en refonte : ses touches sont dans src/interface/lecon/clavier.js, données ici par la page
   (demarrerClavier({aide, brancher})) ; restent communs la lecture des touches, l'interrupteur, le mode et l'aide. */
import {PiedEtat as P} from "./pied.js";

export function demarrerClavier(page=null){
  const D=document,R=D.documentElement;
  const X=(k,def)=>globalThis.TEXTES_SITE?.[k]??def; // page en japonais : textes-ja.js
  // bas de la zone utile : la fenêtre moins le pied d'état collant
  const basUtile=()=>innerHeight-P.hauteur();
  // interrupteur des raccourcis : coupés par défaut, activés seulement si ce navigateur l'a choisi (opt-in)
  const CLE_CLAVIER="japonais-clavier";
  const lireChoix=()=>{try{return localStorage.getItem(CLE_CLAVIER)==="oui";}catch(e){return false;}};
  let actifClavier=lireChoix();
  const entrainement=!page&&!!D.querySelector(".drill");
  const accueil=!page&&!entrainement&&!!D.querySelector(".fiches");
  const liste=!page&&!entrainement&&!accueil&&!!D.getElementById("liste"); // page de ressource : liste de vidéos (ecoute-extensive)
  // entraînement de rapidité (conjugaison-n5-rapidite) : ses touches (Entrée, 0, R) sont à la page, actives même
  // raccourcis coupés ; ici seulement le mode du pied, l'interrupteur, l'aide et quelques mouvements hors série
  const rapidite=!page&&!entrainement&&!accueil&&!liste&&!!D.getElementById("vue-course");
  if(!page&&!entrainement&&!accueil&&!liste&&!rapidite) return;

  /* ---------- aide des raccourcis ---------- */
  const AIDE=page?page.aide:entrainement?[
    ["D'un exercice à l'autre",[
      [["h j k l"],"exercice à gauche, en dessous, au-dessus, à droite"],
      [["w"],"suivant dans l'ordre de lecture ; <kbd>b</kbd> : précédent"],
      [["n"],"suivant pas encore fait ; <kbd>Maj</kbd> <kbd>N</kbd> : précédent"],
      [["0"],"premier de la série ; <kbd>$</kbd> : dernier"],
      [["Maj","H"],"en haut de l'écran ; <kbd>M</kbd> : au milieu ; <kbd>L</kbd> : en bas"],
      [["zz"],"centrer l'exercice en cours"]]],
    ["Dans la page",[
      [["}"],"bloc suivant (cours, nuances, série) ; <kbd>{</kbd> : précédent"],
      [["]]"],"thème suivant ; <kbd>[[</kbd> : précédent ou début du thème"],
      [["]s"],"série suivante ; <kbd>[s</kbd> : précédente"],
      [["gg"],"haut de page ; <kbd>Maj</kbd> <kbd>G</kbd> : le mur, en bas"],
      [["d"],"demi-écran plus bas ; <kbd>u</kbd> : plus haut"],
      [["gl"],"début de la leçon ; <kbd>gh</kbd> : accueil du site"],
      [["p"],"reprendre où tu t'étais arrêté"]]],
    ["Répondre",[
      [["i"],"écrire dans le champ (mode insertion) ; aussi a"],
      [["gi"],"prochain champ pas encore rempli"],
      [["Échap"],"sortir du champ ; aussi Ctrl + [ (deux fois si un mot japonais est en cours de saisie)"],
      [["1","…","9"],"réponse n d'un QCM, ou morceau n d'une phrase à remettre en ordre"],
      [["x"],"reprendre le dernier morceau posé ; aussi Retour arrière"],
      [["Entrée"],"écrire (champ), vérifier (ordre) ; exercice fini : le suivant pas encore fait"]]],
    ["Aide et révision",[
      [["Maj","K"],"indice (K : l'aide sur le mot, dans vim)"],
      [["Maj","R"],"voir la réponse (compte comme une erreur)"],
      [["Maj","O"],"nouvelle série, ou nouveau mur"],
      [["r"],"réviser mes erreurs (le mur ne garde que les ratés)"]]],
    ["Réglages",[
      [["f"],"furigana : au-delà du niveau, partout, aucun"],[["c"],"carte de maîtrise (ouvrir, fermer)"],
      [["s"],"statistiques, dernières erreurs, sauvegarde"],
      [["?"],"afficher ou fermer cette aide"]]]
  ]:rapidite?[
    ["Pendant une série",[
      [["Entrée"],"valider ta réponse"],
      [["Entrée","Entrée"],"sur un champ vide : je ne sais pas, verbe suivant"],
      [["0"],"terminer la série et voir le bilan"],
      [["Échap"],"sortir du champ ; une lettre ou <kbd>i</kbd> y ramène"]]],
    ["Hors série",[
      [["Entrée"],"commencer, ou recommencer après le bilan"],
      [["r"],"bilan : revoir mes erreurs"],
      [["gg"],"haut de page ; <kbd>Maj</kbd> <kbd>G</kbd> : bas"],
      [["d"],"demi-écran plus bas ; <kbd>u</kbd> : plus haut"],
      [["?"],"afficher ou fermer cette aide"]]]
  ]:liste?[
    ["Dans la liste",[
      [["h j k l"],"vidéo à gauche, en dessous, au-dessus, à droite"],
      [["w"],"vidéo suivante, dans l'ordre ; <kbd>b</kbd> : précédente"],
      [["n"],"prochaine vidéo pas encore écoutée ; <kbd>r</kbd> : une au hasard"],
      [["gg"],"première vidéo ; <kbd>Maj</kbd> <kbd>G</kbd> : dernière affichée"],
      [["d"],"demi-écran plus bas ; <kbd>u</kbd> : plus haut"]]],
    ["Agir",[
      [["Entrée"],"ouvrir la vidéo sélectionnée (nouvel onglet) ; aussi o"],
      [["x"],"cocher ou décocher « écoutée »"],
      [["1","…","9"],"vue préréglée n (1 : tout)"],
      [["/"],"chercher (mode insertion) ; <kbd>Échap</kbd> en ressort"],
      [["f"],"afficher ou cacher les filtres"],
      [["?"],"afficher ou fermer cette aide"]]]
  ]:[
    ["Accueil",[
      [["h j k l"],"fiche à gauche, en dessous, au-dessus, à droite"],
      [["w"],"fiche suivante, dans l'ordre ; <kbd>b</kbd> : précédente"],
      [["gg"],"première page ; <kbd>Maj</kbd> <kbd>G</kbd> : dernière"],
      [["Entrée"],"ouvrir la page sélectionnée"],
      [["1","…","9"],"ouvrir directement la page n"],[["p"],"reprendre la dernière page, où tu t'étais arrêté"],
      [["?"],"afficher ou fermer cette aide"]]]
  ];
  const touches=t=>t.map(k=>k==="…"?"…":"<kbd>"+k+"</kbd>").join(" ");
  const aide=D.createElement("dialog");
  aide.className="aide-clavier";aide.id="aide-clavier";if(D.documentElement.lang!=="fr"&&!globalThis.TEXTES_SITE) aide.lang="fr";aide.setAttribute("aria-labelledby","aide-clavier-titre");
  aide.innerHTML='<div class="aide-tete"><h2 id="aide-clavier-titre">'+X("aideTitre","Raccourcis clavier, façon vim")+'</h2>'+
    '<span class="aide-mesure" title="'+X("fenetreTitre","Zone d\'affichage de cette fenêtre, en px CSS (cible du site : au moins 943 × 900)")+'">'+X("fenetre","Fenêtre")+' <b data-mesure></b></span>'+
    '<button type="button" class="b quiet" data-fermer>'+X("fermer","Fermer")+' <kbd>'+X("echap","Échap")+'</kbd></button></div>'+
    '<p class="aide-intro">'+X("aideIntro",'<b>Mode normal</b> : chaque touche est une commande. <b>Mode insertion</b> (<kbd>i</kbd>) : on écrit, '+
    'même au clavier japonais ; <kbd>Échap</kbd> en ressort. Mode affiché en bas à gauche, interrupteur « Raccourcis » '+
    'en bas à droite. Les chiffres répondent : pas de compteur.')+'</p>'+
    '<div class="aide-groupes">'+AIDE.map(g=>'<div class="aide-groupe"><h3>'+g[0]+'</h3><dl>'+
      g[1].map(l=>"<dt>"+touches(l[0])+"</dt><dd>"+l[1]+"</dd>").join("")+"</dl></div>").join("")+"</div>";
  D.body.append(aide);
  aide.querySelector("[data-fermer]").addEventListener("click",()=>aide.close());
  aide.addEventListener("click",e=>{if(e.target===aide) aide.close();}); // clic sur le fond
  const mesure=aide.querySelector("[data-mesure]");
  const ouvrirAide=()=>{mesure.textContent=innerWidth+" × "+innerHeight;aide.showModal();};
  const basculerAide=()=>{if(aide.open) aide.close();else ouvrirAide();};
  // dans l'aide : ? ferme, j/k/d/u/G font défiler (petits écrans)
  function defilerAide(e){
    const k=touche(e);if(!k) return;
    const pas={j:60,k:-60,d:aide.clientHeight/2,u:-aide.clientHeight/2,G:1e6}[k];
    if(k==="?"){e.preventDefault();aide.close();}
    else if(pas){e.preventDefault();aide.scrollBy({top:pas});}
  }

  // à droite du pied d'état (toujours visibles) : interrupteur des raccourcis, puis bouton d'aide
  const zoneAide=D.querySelector('#pied-etat [data-zone="droite"]');
  const inter=D.createElement("button");
  inter.type="button";inter.className="pied-clavier";inter.setAttribute("role","switch");
  inter.innerHTML='<span class="case" aria-hidden="true"></span><span class="etiquette">'+X("raccourcis","Raccourcis :")+'</span> <b></b>';
  inter.setAttribute("aria-label",X("raccourcisNom","Navigation au clavier façon vim"));
  function montrerChoix(){
    inter.setAttribute("aria-checked",String(actifClavier));
    inter.querySelector("b").textContent=actifClavier?X("oui","oui"):X("non","non");
    inter.title=actifClavier?X("couperTitre","Navigation au clavier activée : clique pour la couper"):X("activerTitre","Navigation au clavier coupée : clique pour la réactiver");
  }
  function choisirClavier(on,{garder=true}={}){
    actifClavier=on;
    if(garder){try{if(on) localStorage.setItem(CLE_CLAVIER,"oui");else localStorage.removeItem(CLE_CLAVIER);}catch(e){}}
    if(!on){
      attente="";clearTimeout(minuteur);
      R.classList.remove("clavier");
      D.querySelectorAll(".card.actif").forEach(c=>c.classList.remove("actif"));
    }
    montrerChoix();etat();
    if(garder) dire(on?X("active","Navigation au clavier activée"):X("desactivee","Navigation au clavier désactivée"));
  }
  inter.addEventListener("click",()=>choisirClavier(!actifClavier));
  addEventListener("storage",e=>{if(e.key===CLE_CLAVIER||e.key===null){const v=lireChoix();if(v!==actifClavier) choisirClavier(v,{garder:false});}});
  if(zoneAide){
    montrerChoix();zoneAide.append(inter);
    const b=D.createElement("button");
    b.type="button";b.className="pied-aide";b.setAttribute("aria-keyshortcuts","Shift+?");b.setAttribute("aria-haspopup","dialog");
    b.innerHTML="<kbd>?</kbd> "+X("aide","Aide");b.title=X("aideBouton","Raccourcis clavier");b.setAttribute("aria-label",X("aideNom","Raccourcis clavier (touche ?)"));
    b.addEventListener("click",ouvrirAide);zoneAide.append(b);
  }

  // annonces pour les lecteurs d'écran
  const voix=D.createElement("div");
  voix.className="sr-only";voix.setAttribute("aria-live","polite");D.body.append(voix);
  const dire=t=>{voix.textContent="";setTimeout(()=>{voix.textContent=t;},30);};

  // mode clavier : surlignage de l'exercice actif et numéros des réponses, seulement après une touche
  const modeClavier=on=>{R.classList.toggle("clavier",on);etat();};
  D.addEventListener("pointerdown",()=>modeClavier(false),{passive:true});

  // pied d'état, comme la ligne d'état de vim : INSERTION dans un champ de réponse (même ouvert à la souris),
  // NORMAL ailleurs ; préfixe en attente (g, z) à droite, comme « showcmd »
  let attente="",minuteur=0;
  const insertion=()=>{const a=D.activeElement;return !!a&&saisie(a)&&!!a.closest(".card,[data-insertion]");}; // [data-insertion] : champ hors carte (entraînement de rapidité)
  function etat(){
    P.mode(!actifClavier?"desactive":insertion()?"insertion":"normal");
    P.commande(actifClavier?attente:"");
  }
  D.addEventListener("focusin",()=>setTimeout(etat));D.addEventListener("focusout",()=>setTimeout(etat));
  function attendre(k){attente=k;clearTimeout(minuteur);minuteur=setTimeout(()=>{attente="";etat();},1500);etat();}
  function finAttente(){const a=attente;attente="";clearTimeout(minuteur);etat();return a;}

  function touche(e){
    if(e.defaultPrevented||e.isComposing||e.keyCode===229||e.metaKey) return null;
    // { } [ ] : mouvements de bloc et de section. En AZERTY ils demandent AltGr, que le navigateur voit comme Ctrl + Alt :
    // acceptés pour ces quatre signes seulement, avant la lecture des chiffres par position (AltGr + 4 = { en AZERTY)
    if("{}[]".includes(e.key)&&e.key.length===1&&(!(e.ctrlKey||e.altKey)||(e.ctrlKey&&e.altKey))) return e.key;
    if(e.ctrlKey||e.altKey) return null;
    if(e.key==="$") return "$"; // Maj + 4 en QWERTY et JIS : pas le chiffre 4
    // chiffres par position (claviers AZERTY : 1 demande Maj), lettres et signes par caractère
    const m=/^(?:Digit|Numpad)([0-9])$/.exec(e.code||"");
    if(m&&e.key&&e.key.length===1) return m[1];
    return e.key&&e.key.length===1?(e.shiftKey&&/[a-z]/i.test(e.key)?e.key.toUpperCase():e.key.toLowerCase()):e.key;
  }
  const verrou=()=>R.classList.contains("verrou"); // barrière d'accès : clé pas encore donnée
  const saisie=t=>t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  // Ctrl+[ = Échap dans vim (position de la touche, pour AZERTY et JIS)
  const echap=e=>e.key==="Escape"||(e.ctrlKey&&!e.altKey&&!e.metaKey&&(e.key==="["||e.code==="BracketLeft"));
  etat(); // mode affiché dès le chargement (DÉSACTIVÉ tant que les raccourcis ne sont pas activés)

  /* ---------- mouvements spatiaux (h j k l) ----------
     Selon la disposition RÉELLE à l'écran (une, deux colonnes ou plus selon l'affichage) : une rangée = les éléments
     dont le haut est à moins de 8 px l'un de l'autre. j/k : rangée suivante/précédente, élément le plus proche en
     colonne ; h/l : élément voisin dans la même rangée, rien au bord (comme vim, pas de retour à la ligne). */
  const centre=r=>(r.left+r.right)/2;
  function spatial(L,x,dir){
    const r=x.getBoundingClientRect(),cx=centre(r),T=8;
    const autres=L.filter(c=>c!==x).map(c=>[c,c.getBoundingClientRect()]);
    if(dir==="h"||dir==="l"){
      const meme=autres.filter(([,q])=>Math.abs(q.top-r.top)<T&&(dir==="l"?centre(q)>cx+1:centre(q)<cx-1));
      meme.sort((a,b)=>Math.abs(centre(a[1])-cx)-Math.abs(centre(b[1])-cx));
      return meme.length?meme[0][0]:null;
    }
    const cand=autres.filter(([,q])=>dir==="j"?q.top>r.top+T:q.top<r.top-T);
    if(!cand.length) return null;
    const bord=dir==="j"?Math.min(...cand.map(([,q])=>q.top)):Math.max(...cand.map(([,q])=>q.top));
    const rangee=cand.filter(([,q])=>Math.abs(q.top-bord)<T);
    rangee.sort((a,b)=>Math.abs(centre(a[1])-cx)-Math.abs(centre(b[1])-cx));
    return rangee[0][0];
  }
  const BORD={h:X("gauche","Rien à gauche"),l:X("droite","Rien à droite"),j:X("dessous","Rien en dessous"),k:X("dessus","Rien au-dessus")};

  /* ---------- page qui apporte ses touches (leçon en refonte) ---------- */
  if(page){
    let souris=false; // dernier geste : souris ou clavier
    D.addEventListener("pointerdown",()=>{souris=true;},{capture:true,passive:true});
    D.addEventListener("keydown",()=>{souris=false;},{capture:true});
    page.brancher({touche,saisie,echap,verrou,dire,modeClavier,spatial,BORD,attendre,finAttente,attente:()=>attente,
      basculerAide,defilerAide,aideOuverte:()=>aide.open,actif:()=>actifClavier,souris:()=>souris});
    return;
  }

  /* ---------- accueil ---------- */
  if(accueil){
    const liens=[...D.querySelectorAll(".fiche h3 a")];
    liens.forEach((a,i)=>{if(i<9) a.setAttribute("aria-keyshortcuts",String(i+1));});
    const aller=n=>{n=liens[Math.max(0,Math.min(liens.length-1,n))];modeClavier(true);n.focus();n.closest(".fiche").scrollIntoView({block:"nearest"});};
    D.addEventListener("keydown",e=>{
      if(!actifClavier||e.isComposing||e.keyCode===229||verrou()) return;
      if(echap(e)&&attente){e.preventDefault();finAttente();return;}
      const k=touche(e);if(!k) return;
      if(aide.open){defilerAide(e);return;}
      if(k==="?"){e.preventDefault();basculerAide();return;}
      if(saisie(e.target)) return;
      const i=liens.indexOf(D.activeElement);
      if(attente){e.preventDefault();if(finAttente()+k==="gg") aller(0);return;}
      if(k==="g"){e.preventDefault();modeClavier(true);attendre("g");return;}
      if("hjkl".includes(k)&&k.length===1){e.preventDefault();
        if(i<0){aller(0);return;}
        const f=spatial(liens.map(a=>a.closest(".fiche")),liens[i].closest(".fiche"),k);
        if(f) aller(liens.indexOf(f.querySelector("h3 a")));else dire(BORD[k]);}
      else if(k==="w"){e.preventDefault();aller(i+1);}
      else if(k==="b"){e.preventDefault();aller(i<0?0:i-1);}
      else if(k==="G"){e.preventDefault();aller(liens.length-1);}
      else if(/^[1-9]$/.test(k)&&liens[+k-1]){e.preventDefault();location.href=liens[+k-1].href;}
      else if(k==="p"){const r=D.getElementById("reprendre");if(r&&!r.hidden){e.preventDefault();location.href=r.href;}}
    });
    return;
  }

  /* ---------- entraînement de rapidité ---------- */
  if(rapidite){
    const champ=D.getElementById("reponse");
    D.addEventListener("keydown",e=>{
      if(!actifClavier||e.isComposing||e.keyCode===229||verrou()) return;
      const t=e.target;
      if(aide.open){defilerAide(e);return;}
      if(echap(e)){if(attente){e.preventDefault();finAttente();return;}if(t===champ){e.preventDefault();champ.blur();modeClavier(true);}return;}
      if(saisie(t)) return;
      const k=touche(e);if(!k) return;
      if(attente){e.preventDefault();if(finAttente()+k==="gg"){scrollTo({top:0});dire("Haut de page");}return;}
      let fait=true;
      if(k==="?") basculerAide();
      else if(k==="g"){modeClavier(true);attendre("g");}
      else if(k==="G") scrollTo({top:R.scrollHeight});
      else if(k==="d"||k==="u") scrollBy({top:(k==="d"?1:-1)*innerHeight/2});
      else if((k==="i"||k==="a")&&R.dataset.rapidite==="course") champ.focus();
      else fait=false;
      if(fait) e.preventDefault();
    });
    return;
  }

  /* ---------- page de ressource : liste de vidéos ---------- */
  if(liste){
    const lignes=()=>[...D.querySelectorAll("#liste li")].filter(li=>li.getClientRects().length);
    const courante=()=>{const a=D.activeElement;return a&&a.closest?a.closest("#liste li"):null;};
    const aller=li=>{if(!li) return;modeClavier(true);const a=li.querySelector(".titre a");a.focus({preventScroll:true});li.scrollIntoView({block:"nearest"});};
    const cliquer=id=>{const b=D.getElementById(id);if(b) b.click();};
    D.addEventListener("keydown",e=>{
      if(!actifClavier||e.isComposing||e.keyCode===229||verrou()) return;
      const t=e.target;
      if(aide.open){defilerAide(e);return;}
      if(echap(e)){if(attente){e.preventDefault();finAttente();return;}if(saisie(t)&&t.closest("#filtres")){e.preventDefault();t.blur();modeClavier(true);}return;}
      if(saisie(t)) return;
      const k=touche(e);if(!k) return;
      if((k==="Enter"||k===" ")&&/^(BUTTON|A|SUMMARY)$/.test(t.tagName)) return; // Entrée ouvre le lien ou active le bouton
      if(attente){e.preventDefault();if(finAttente()+k==="gg"){const P=lignes()[0];if(P) aller(P);scrollTo({top:0});dire("Première vidéo");}return;}
      const L=lignes(),li=courante(),i=li?L.indexOf(li):-1;
      const vues=[...D.querySelectorAll("#vues .vue")];
      let fait=true;
      if(k==="?") basculerAide();
      else if(k==="g"){modeClavier(true);attendre("g");}
      else if(k==="G"){aller(L[L.length-1]);dire("Dernière vidéo affichée");}
      else if(k==="d"||k==="u") scrollBy({top:(k==="d"?1:-1)*innerHeight/2});
      else if("hjkl".includes(k)&&k.length===1){
        if(i<0){const v=L.find(x=>x.getBoundingClientRect().top>=0)||L[0];aller(v);}
        else{const v=spatial(L,li,k);if(v) aller(v);else dire(BORD[k]);}}
      else if(k==="w") aller(L[Math.min(L.length-1,i+1)]);
      else if(k==="b") aller(L[Math.max(0,i-1)]);
      else if(k==="n"){cliquer("suivante");modeClavier(true);}
      else if(k==="r"){cliquer("hasard");modeClavier(true);}
      else if(k==="o"&&li) li.querySelector(".titre a").click();
      else if(k==="x"&&li){li.querySelector("input").click();dire(li.querySelector("input").checked?"Écoutée":"Pas encore écoutée");}
      else if(/^[1-9]$/.test(k)&&vues[+k-1]){vues[+k-1].click();dire("Vue "+vues[+k-1].textContent.replace(/^✓\s*/,""));}
      else if(k==="/"){const q=D.getElementById("q");if(q){if(q.closest("[hidden]")) cliquer("bouton-filtres");q.focus();q.select();}}
      else if(k==="f") cliquer("bouton-filtres");
      else fait=false;
      if(fait) e.preventDefault();
    });
    return;
  }

  /* ---------- pages d'entraînement ---------- */
  let actif=null,depart=null;
  const fini=c=>c.classList.contains("ok")||c.classList.contains("bad");
  const visible=el=>el.getClientRects().length>0;
  const cartes=()=>[...D.querySelectorAll(".drill .card")].filter(visible);
  const nav=D.querySelector("nav.bar");
  // ce qui colle en haut : la barre des pages en refonte, puis la barre de thèmes, l'une sous l'autre
  const hautUtile=()=>[D.getElementById("barre"),nav].reduce((h,el)=>{
    if(!el||getComputedStyle(el).position!=="sticky") return h;
    const r=el.getBoundingClientRect();return r.top<=h+1?Math.max(h,r.bottom):h;},0);
  const dansVue=el=>{const r=el.getBoundingClientRect();return r.bottom>hautUtile()&&r.top<basUtile();};
  const pool=c=>{const t=c.querySelectorAll(".tiles");return t.length?[...t].find(x=>!x.classList.contains("line")):null;};
  const ligne=c=>c.querySelector(".tiles.line");
  const boutons=c=>({
    verifier:c.querySelector("button.b:not(.ghost):not(.quiet)"),
    indice:c.querySelector("button.b.ghost"),
    reponse:c.querySelector("button.b.quiet"),
    champ:c.querySelector("input.ans")
  });

  // numéros et aria-keyshortcuts sur les réponses de l'exercice actif
  function numeroter(c){
    const o=c.querySelector(".opts");
    if(o) [...o.querySelectorAll("button")].forEach((b,i)=>{if(i<9){b.dataset.touche=i+1;b.setAttribute("aria-keyshortcuts",String(i+1));}});
    const p=pool(c);
    if(p) [...p.querySelectorAll("button")].forEach((b,i)=>{if(i<9){b.dataset.touche=i+1;b.setAttribute("aria-keyshortcuts",String(i+1));}else{delete b.dataset.touche;b.removeAttribute("aria-keyshortcuts");}});
    const l=ligne(c);
    if(l) l.querySelectorAll("button").forEach(b=>{delete b.dataset.touche;b.removeAttribute("aria-keyshortcuts");});
  }
  // titres des boutons communs (survol et lecteurs d'écran)
  function decorer(c){
    if(c.dataset.clavier) return;c.dataset.clavier="1";
    c.tabIndex=-1;
    const B=boutons(c);
    if(B.verifier){B.verifier.title="Vérifier (Entrée)";B.verifier.setAttribute("aria-keyshortcuts","Enter");}
    if(B.indice){B.indice.title="Indice (Maj + K)";B.indice.setAttribute("aria-keyshortcuts","Shift+K");}
    if(B.reponse){B.reponse.title="Voir la réponse (Maj + R)";B.reponse.setAttribute("aria-keyshortcuts","Shift+R");}
  }
  D.querySelectorAll(".drill .card").forEach(decorer);
  D.querySelectorAll(".drill .more button").forEach(b=>{b.title=b.textContent+" (Maj + O)";b.setAttribute("aria-keyshortcuts","Shift+O");});

  // Mouvements (j, k, n, N, 0, $, Entrée sur un exercice fini…) : toujours en mode normal, focus sur l'exercice.
  // Seuls i, a, gi et Entrée sur un champ pas encore rempli passent en mode insertion (champ:true). Sinon,
  // un mouvement qui tombait sur un champ y mettait le curseur et la touche suivante (j, k…) s'y écrivait.
  function activer(c,{focus=true,champ=false}={}){
    if(!c) return;
    decorer(c);
    if(actif&&actif!==c) actif.classList.remove("actif");
    actif=c;c.classList.add("actif");numeroter(c);depart=null;
    if(!focus) return;
    const inp=champ&&!fini(c)?c.querySelector("input.ans:not(:disabled)"):null;
    (inp||c).focus({preventScroll:true});
    // pas entièrement dans la zone utile (sous la barre de thèmes, au-dessus du pied d'état) : on le centre
    const r=c.getBoundingClientRect();
    if(r.top<hautUtile()-1||r.bottom>basUtile()+1) c.scrollIntoView({block:"center"});
  }
  // l'exercice actif suit aussi la souris et la touche Tab
  D.addEventListener("focusin",e=>{const c=e.target.closest&&e.target.closest(".drill .card");if(c&&c!==actif) activer(c,{focus:false});});
  D.addEventListener("click",e=>{const c=e.target.closest&&e.target.closest(".drill .card");if(c&&c!==actif) activer(c,{focus:false});});
  addEventListener("wheel",()=>{depart=null;},{passive:true});

  // cartes ajoutées (nouvelle série, variante après une erreur) et exercice terminé
  new MutationObserver(ms=>{
    for(const m of ms){
      if(m.type==="childList"){
        m.addedNodes.forEach(n=>{if(n.nodeType!==1) return;if(n.matches(".card")) decorer(n);n.querySelectorAll&&n.querySelectorAll(".card").forEach(decorer);});
        if(actif&&m.target.closest&&m.target.closest(".tiles")&&actif.contains(m.target)) numeroter(actif);
        if(actif&&!actif.isConnected) actif=null;
      }else if(m.target===actif&&fini(actif)){
        // l'exercice actif vient d'être corrigé : le focus revient sur lui (le champ ou le bouton est désactivé)
        const a=D.activeElement;
        if(R.classList.contains("clavier")&&(!a||a===D.body||actif.contains(a))) actif.focus({preventScroll:true});
      }
    }
  }).observe(D.getElementById("lesson")||D.body,{childList:true,subtree:true,attributes:true,attributeFilter:["class"]});

  // exercice de départ quand aucun n'est actif (ou que l'actif est sorti de l'écran)
  function courante(){
    if(actif&&actif.isConnected&&dansVue(actif)) return actif;
    const L=cartes();
    return L.find(c=>{const r=c.getBoundingClientRect();return r.top>=hautUtile()-2&&r.top<basUtile();})||L.find(dansVue)||null;
  }
  function voisine(dir){
    const L=cartes();if(!L.length) return null;
    if(depart){const d=depart;return dir>0?L.find(c=>d.compareDocumentPosition(c)&Node.DOCUMENT_POSITION_FOLLOWING)||L[L.length-1]:[...L].reverse().find(c=>d.compareDocumentPosition(c)&Node.DOCUMENT_POSITION_PRECEDING)||L[0];}
    if(actif&&actif.isConnected&&dansVue(actif)){const i=L.indexOf(actif);return L[Math.max(0,Math.min(L.length-1,i+dir))];}
    const y=hautUtile();
    if(dir>0) return L.find(c=>c.getBoundingClientRect().top>=y-2)||L[L.length-1];
    return [...L].reverse().find(c=>c.getBoundingClientRect().top<y)||L[0];
  }
  // h j k l : voisine à l'écran. Sans exercice actif visible : après un saut de bloc ou de section (depart),
  // le premier exercice qui suit (j, l) ou qui précède (k, h) ; sinon le premier exercice visible à l'écran.
  function voisineSpatiale(k){
    const L=cartes();if(!L.length) return null;
    if(actif&&actif.isConnected&&dansVue(actif)) return spatial(L,actif,k)||(dire(BORD[k]),null);
    if(depart) return voisine("jl".includes(k)?1:-1);
    return courante()||voisine("jl".includes(k)?1:-1);
  }
  // H M L : exercice en haut, au milieu, en bas de la zone utile
  function ecran(k){
    const h=hautUtile(),b=basUtile(),V=cartes().filter(c=>{const r=c.getBoundingClientRect();return r.top>=h-2&&r.bottom<=b+2;});
    const P=V.length?V:cartes().filter(dansVue);if(!P.length) return null;
    if(k==="H") return P[0];
    if(k==="L") return P.reduce((a,c)=>c.getBoundingClientRect().top>a.getBoundingClientRect().top+8||(Math.abs(c.getBoundingClientRect().top-a.getBoundingClientRect().top)<8&&c.getBoundingClientRect().left<a.getBoundingClientRect().left)?c:a);
    const m=(h+b)/2,d=c=>{const r=c.getBoundingClientRect();return Math.abs((r.top+r.bottom)/2-m);};
    return P.reduce((a,c)=>d(c)<d(a)-1?c:a);
  }
  // blocs (mouvements de paragraphe } {) : mode d'emploi, cours, nuances, séries, sections sans cours (synthèse…),
  // dans l'ordre du document. Bloc courant : celui de l'exercice actif, sinon le dernier dont le haut a passé le haut
  // de la zone utile. En pleine largeur, cours et série sont côte à côte : } passe de l'un à l'autre sans défiler.
  function blocs(){
    // une section découpée en cours et nuances ne compte pas elle-même ; une section de texte (avec ou sans série), oui
    return [...new Set(D.querySelectorAll("#mode-emploi, #lesson section, .cours, .nuances, .drill"))].filter(visible)
      .filter(b=>!(b.matches("section")&&b.querySelector(".cours, .nuances")));
  }
  function blocCourant(B){
    if(actif&&actif.isConnected&&dansVue(actif)){const d=actif.closest(".drill");const i=B.indexOf(d);if(i>=0) return i;}
    if(depart&&B.includes(depart)) return B.indexOf(depart);
    const y=hautUtile()+8;let i=-1;B.forEach((b,j)=>{if(b.getBoundingClientRect().top<=y) i=j;});return i;
  }
  function bloc(dir){
    const B=blocs();if(!B.length) return;
    const i=blocCourant(B);let n=i+dir;
    if(dir<0&&i>=0&&B[i].getBoundingClientRect().top<hautUtile()-8&&!(actif&&B[i].contains(actif))) n=i; // au milieu d'un bloc : revenir à son début
    if(n<0||n>=B.length){dire(dir>0?"Dernier bloc de la page":"Premier bloc de la page");return;}
    const b=B[n],t=b.querySelector(":scope>.drill-head, :scope>h2, :scope>h3")||b;
    allerA(b,t);
    dire(b.matches(".drill")?"Série : "+(b.dataset.title||""):b.matches(".nuances")?"Nuances et cas d'usage":(t.textContent||"").trim().slice(0,80));
  }
  // ]s [s : série suivante ou précédente, son premier exercice actif
  function serieVoisine(dir){
    const S=[...D.querySelectorAll(".drill")].filter(visible);if(!S.length) return;
    let i;
    if(actif&&actif.isConnected&&dansVue(actif)) i=S.indexOf(actif.closest(".drill"));
    else{const y=hautUtile()+8;i=-1;S.forEach((d,j)=>{if(d.getBoundingClientRect().top<=y) i=j;});if(dir<0&&i>=0&&S[i].getBoundingClientRect().top<hautUtile()-8) i++;}
    const n=i+dir;
    if(n<0||n>=S.length){dire(dir>0?"Dernière série de la page":"Première série de la page");return;}
    S[n].scrollIntoView({block:"start"});
    const c=[...S[n].querySelectorAll(".card")].find(visible);
    if(c) activer(c);dire("Série : "+(S[n].dataset.title||""));
  }
  function suivanteNonFaite(){
    const L=cartes(),i=actif?L.indexOf(actif):-1;
    return L.slice(i+1).find(c=>!fini(c))||L[i+1]||null;
  }

  // sections : thèmes de la barre, mur, leçon, haut
  function allerA(el,cible){
    if(!el) return;
    if(actif){actif.classList.remove("actif");actif=null;}
    el.scrollIntoView({block:"start"});
    const f=cible||el.querySelector("h2")||el;
    if(!f.hasAttribute("tabindex")) f.tabIndex=-1;
    f.focus({preventScroll:true});
    depart=el;
    if(el.id) history.replaceState(null,"","#"+el.id);
  }
  function theme(dir){
    const liens=nav?[...nav.querySelectorAll("a[href^='#']")]:[];
    const secs=liens.map(a=>D.getElementById(a.getAttribute("href").slice(1)));
    if(!secs.length) return;
    // thème courant : le dernier dont le haut a passé le premier quart de l'écran (comme suivreLecture() de themes.js)
    const h=hautUtile(),y=h+innerHeight*.22;
    let i=-1;secs.forEach((s,j)=>{if(s&&s.getBoundingClientRect().top<=y) i=j;});
    let n=i+dir;
    if(dir<0&&i>=0&&secs[i].getBoundingClientRect().top<h-innerHeight*.1) n=i; // au milieu d'un thème : revenir à son début
    n=Math.max(0,Math.min(secs.length-1,n));
    allerA(secs[n]);dire("Thème : "+liens[n].textContent);
  }

  function choisir(c,n){
    const o=c.querySelector(".opts");
    if(o){const b=o.querySelectorAll("button")[n-1];if(b&&!b.disabled) b.click();return;}
    const p=pool(c);
    if(p){const b=p.querySelectorAll("button")[n-1];if(b&&!b.disabled){b.click();numeroter(c);}}
  }
  function valider(c){
    if(fini(c)){activer(suivanteNonFaite());return;}
    const B=boutons(c);
    if(B.champ&&!B.champ.disabled){B.champ.focus();return;}
    if(ligne(c)){if(B.verifier&&!B.verifier.disabled) B.verifier.click();else dire("Pose d'abord tous les morceaux, avec les touches 1 à 9.");return;}
    if(c.querySelector(".opts")) dire("Choisis une réponse avec les touches 1 à "+Math.min(9,c.querySelectorAll(".opts button").length)+".");
  }

  function serie(c){const d=c&&c.closest(".drill");return d?[...d.querySelectorAll(".card")].filter(visible):[];}
  function nonFaite(dir){
    const L=cartes();if(!L.length) return null;
    let i;
    if(actif&&actif.isConnected&&dansVue(actif)) i=L.indexOf(actif);
    else{const y=hautUtile();i=dir>0?L.findIndex(c=>c.getBoundingClientRect().top>=y-2)-1:L.findIndex(c=>c.getBoundingClientRect().top>=y-2);if(i<-1) i=dir>0?L.length-1:L.length;}
    const reste=dir>0?L.slice(i+1):L.slice(0,Math.max(0,i)).reverse();
    return reste.find(c=>!fini(c))||null;
  }
  const lacher=()=>{if(actif){actif.classList.remove("actif");actif=null;}};

  const activable=t=>t&&t!==actif&&/^(BUTTON|A|SUMMARY)$/.test(t.tagName);

  D.addEventListener("keydown",e=>{
    if(!actifClavier||e.isComposing||e.keyCode===229||verrou()) return; // raccourcis coupés par l'interrupteur, composition au clavier japonais (ou barrière d'accès) : jamais rien d'autre
    const t=e.target;
    if(aide.open){defilerAide(e);return;} // Échap : fermeture native
    if(echap(e)){
      if(attente){e.preventDefault();finAttente();return;}
      if(saisie(t)&&t.matches("input.ans")){const c=t.closest(".card");if(c){e.preventDefault();modeClavier(true);activer(c,{champ:false});}return;}
    }
    if(saisie(t)) return;
    const k=touche(e);if(!k) return;
    if(attente){
      const seq=finAttente()+k;e.preventDefault();
      if(SUITES[seq]){modeClavier(true);SUITES[seq]();}
      return;
    }
    if((k==="Enter"||k===" ")&&activable(t)) return; // Entrée et Espace gardent leur rôle sur un bouton ou un lien
    if(k==="g"||k==="z"||k==="["||k==="]"){e.preventDefault();modeClavier(true);attendre(k);return;}
    if(agir(k)!==false){e.preventDefault();if(k!=="?") modeClavier(true);}
  });

  // commandes en deux touches
  const SUITES={
    gg(){lacher();scrollTo({top:0});const h=D.querySelector("header.top h1");if(h){h.tabIndex=-1;h.focus({preventScroll:true});}depart=null;history.replaceState(null,"",location.pathname+location.search);dire("Haut de page");},
    gl(){const a=D.querySelector(".hero-action.secondary:not(.reprise)");allerA(a?D.querySelector(a.getAttribute("href")):D.querySelector("#lesson section"));dire("Début de la leçon");},
    gh(){const a=D.querySelector("a.retour");if(a) location.href=a.href;},
    gi(){
      const L=cartes(),x=courante(),i=x?L.indexOf(x):0;
      const ok=c=>!fini(c)&&c.querySelector("input.ans:not(:disabled)");
      const c=L.slice(Math.max(0,i)).find(ok)||L.find(ok);
      if(c) activer(c,{champ:true});else dire("Plus aucun exercice à écrire dans cette page");
    },
    zz(){const x=actif||courante();if(x){activer(x,{focus:false});x.scrollIntoView({block:"center"});}},
    "]]"(){theme(1);},"[["(){theme(-1);},
    "]s"(){serieVoisine(1);},"[s"(){serieVoisine(-1);}
  };

  function agir(k){
    const c=()=>{const x=courante();if(x&&x!==actif) activer(x,{focus:false});return x;};
    switch(k){
      case "?":basculerAide();return;
      case "h":case "j":case "k":case "l":{const x=voisineSpatiale(k);if(x) activer(x);return;}
      case "w":activer(voisine(1));return;
      case "b":activer(voisine(-1));return;
      case "H":case "M":case "L":{const x=ecran(k);if(x) activer(x);else dire("Aucun exercice à l'écran");return;}
      case "}":bloc(1);return;
      case "{":bloc(-1);return;
      case "n":{const x=nonFaite(1);if(x) activer(x);else dire("Plus aucun exercice à faire plus bas");return;}
      case "N":{const x=nonFaite(-1);if(x) activer(x);else dire("Plus aucun exercice à faire plus haut");return;}
      case "G":allerA(D.getElementById("mur"));dire("Le mur d'exercices");return;
      case "d":case "u":lacher();depart=null;scrollBy({top:(k==="d"?1:-1)*Math.round((basUtile()-hautUtile())/2)});return;
      case "c":{const d=D.getElementById("carte-maitrise");if(!d) return false;d.open=!d.open;const s=d.querySelector("summary");
        if(d.open) d.scrollIntoView({block:"nearest"});s.focus({preventScroll:true});dire(d.open?"Carte de maîtrise ouverte":"Carte de maîtrise fermée");return;}
      case "s":{const d=D.getElementById("stats-memoire");if(!d) return false;d.open=!d.open;const s=d.querySelector("summary");
        if(d.open) d.scrollIntoView({block:"nearest"});s.focus({preventScroll:true});dire(d.open?"Statistiques ouvertes":"Statistiques fermées");return;}
      case "p":{const r=D.getElementById("reprendre");if(!r||r.hidden){dire("Rien à reprendre : c'est ta première visite sur cette page");return;}
        lacher();r.click();depart=null;dire(r.textContent);return;}
      case "r":{const b=D.getElementById("btn-reviser");if(!b||b.disabled){dire("Aucune erreur à revoir pour l'instant");return;}
        b.click();const p=D.querySelector("#mur .card");if(p) activer(p);dire("Révision de tes erreurs");return;}
      case "f":{const s=D.getElementById("seg-furi");if(!s) return false;const b=[...s.querySelectorAll("button")];
        const i=b.findIndex(x=>x.getAttribute("aria-pressed")==="true");const n=b[(i+1)%b.length];n.click();dire("Furigana : "+n.textContent);return;}
      case "Escape":if(actif){actif.classList.remove("actif");actif.blur();actif=null;}return false;
    }
    const x=c();if(!x) return false;
    if(/^[1-9]$/.test(k)){choisir(x,+k);return;}
    const B=boutons(x);
    switch(k){
      case "0":case "$":{const L=serie(x);activer(k==="0"?L[0]:L[L.length-1]);return;}
      case "i":case "a":if(B.champ&&!B.champ.disabled&&!fini(x)){activer(x,{champ:true});}else dire(fini(x)?"Exercice déjà fait":"Pas de champ à écrire dans cet exercice");return;
      case "Enter":valider(x);return;
      case "x":case "Backspace":{const l=ligne(x);const b=l&&l.lastElementChild;if(b&&!b.disabled&&!fini(x)){b.click();numeroter(x);}return;}
      // l'indice du moteur remet le curseur dans le champ : on reste en mode normal (i pour écrire)
      case "K":if(B.indice&&!B.indice.disabled){B.indice.click();if(x.contains(D.activeElement)&&saisie(D.activeElement)) x.focus({preventScroll:true});}return;
      case "R":if(B.reponse&&!B.reponse.disabled) B.reponse.click();return;
      case "O":{const d=x.closest(".drill"),b=d&&d.querySelector(".more button");if(!b) return false;b.click();
        const p=d.querySelector(".card");if(p) activer(p);dire(b.textContent);return;}
    }
    return false;
  }
}
