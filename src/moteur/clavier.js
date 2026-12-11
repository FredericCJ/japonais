// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Navigation au clavier façon vim, commune à toutes les pages du site (chargée par Base.astro, en dernier).
   Demande de Fred (10 déc. 2026) : se rapprocher des mouvements de vim, adaptés au site.
   - Mode normal : j/k exercices, h/l thèmes (la barre des thèmes est horizontale), gg/G haut de page et mur,
     d/u demi-écran, n/N exercice non fait suivant/précédent, 0/$ début/fin de la série, zz centrer.
   - Mode insertion : i, a, gi ou Entrée entrent dans le champ de l'exercice, Échap (ou Ctrl+[) en ressort.
     Les mouvements ne passent jamais en mode insertion (bug signalé par Fred : j après Échap s'écrivait dans le champ suivant).
   - Les chiffres 1 à 9 répondent (QCM, morceaux) : pas de compteur devant un mouvement.
   - Préfixes g et z : la touche suivante complète la commande (gg, gl, gh, gi, zz), annulée après 1,5 s ou par Échap.
   Ne dépend d'aucun moteur : agit sur le DOM que fabriquent moteur.js et les moteurs historiques
   (.drill, .card, .opts, .tiles, button.b = Vérifier, button.b.ghost = Indice, button.b.quiet = Voir la réponse,
   .more = Nouvelle série, nav.bar = thèmes, #mur, #carte-maitrise, #stats-memoire, #seg-furi, #reprendre,
   #btn-reviser), et sur les fiches de l'accueil.
   Saisie japonaise : aucun raccourci pendant la composition IME (isComposing, keyCode 229), dans un champ
   (sauf Échap et Ctrl+[, qui en ressortent), ni avec Ctrl, Alt ou Cmd (les raccourcis du navigateur restent libres).
   Barrière d'accès (barriere.js) : tant que <html class="verrou">, aucun raccourci (la clé s'écrit librement).
   Pied d'état (pied.js, chargé avant) : le mode (NORMAL ou INSERTION) et la commande en attente y sont affichés,
   avec le bouton d'aide « ? ». Il occupe le bas de la fenêtre : les mouvements visent la hauteur utile (basUtile()).
   Interrupteur « Raccourcis : oui / non » dans le pied d'état (demande de Fred, 11 déc. 2026) : DÉSACTIVÉ par défaut,
   on l'active soi-même (opt-in). Choix gardé dans ce navigateur (localStorage « japonais-clavier » = "oui" quand c'est
   activé, suivi par les autres onglets). Coupé : aucun raccourci, pas même « ? » (le bouton d'aide reste cliquable),
   mode DÉSACTIVÉ dans le pied.
   Pour ajouter un raccourci : une ligne dans AIDE (aide affichée par « ? ») et un cas dans agir() ou SUITES. */
(function(){
  "use strict";
  const D=document,R=D.documentElement;
  const P=window.PiedEtat||{mode(){},commande(){},hauteur(){return 0;}};
  // bas de la zone utile : la fenêtre moins le pied d'état collant
  const basUtile=()=>innerHeight-P.hauteur();
  // interrupteur des raccourcis : coupés par défaut, activés seulement si ce navigateur l'a choisi (opt-in)
  const CLE_CLAVIER="japonais-clavier";
  const lireChoix=()=>{try{return localStorage.getItem(CLE_CLAVIER)==="oui";}catch(e){return false;}};
  let actifClavier=lireChoix();
  const entrainement=!!D.querySelector(".drill");
  const accueil=!entrainement&&!!D.querySelector(".fiches");
  if(!entrainement&&!accueil) return;

  /* ---------- aide des raccourcis ---------- */
  const AIDE=entrainement?[
    ["D'un exercice à l'autre",[
      [["j"],"exercice suivant"],[["k"],"exercice précédent"],
      [["n"],"exercice suivant pas encore fait"],[["Maj","N"],"exercice précédent pas encore fait"],
      [["0"],"premier exercice de la série"],[["$"],"dernier exercice de la série"],
      [["z","z"],"centrer l'exercice en cours"]]],
    ["Dans la page",[
      [["l"],"thème suivant"],[["h"],"thème précédent, ou début du thème en cours"],
      [["g","g"],"haut de page et tableau de bord"],[["Maj","G"],"le mur d'exercices, en bas"],
      [["d"],"descendre d'un demi-écran"],[["u"],"remonter d'un demi-écran"],
      [["g","l"],"début de la leçon"],[["g","h"],"accueil du site (toutes les pages)"],
      [["p"],"reprendre où tu t'étais arrêté"]]],
    ["Répondre",[
      [["i"],"écrire dans le champ (mode insertion) ; aussi a"],
      [["g","i"],"prochain champ pas encore rempli"],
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
  ]:[
    ["Accueil",[
      [["j"],"page suivante ; aussi l"],[["k"],"page précédente ; aussi h"],
      [["g","g"],"première page"],[["Maj","G"],"dernière page"],
      [["Entrée"],"ouvrir la page sélectionnée"],
      [["1","…","9"],"ouvrir directement la page n"],[["p"],"reprendre la dernière page, où tu t'étais arrêté"],
      [["?"],"afficher ou fermer cette aide"]]]
  ];
  const touches=t=>t.map(k=>k==="…"?"…":"<kbd>"+k+"</kbd>").join(" ");
  const aide=D.createElement("dialog");
  aide.className="aide-clavier";aide.id="aide-clavier";aide.setAttribute("aria-labelledby","aide-clavier-titre");
  aide.innerHTML='<div class="aide-tete"><h2 id="aide-clavier-titre">Raccourcis clavier, façon vim</h2>'+
    '<span class="aide-mesure" title="Zone d\'affichage de cette fenêtre, en px CSS (cible du site : au moins 943 × 900)">Fenêtre <b data-mesure></b></span>'+
    '<button type="button" class="b quiet" data-fermer>Fermer <kbd>Échap</kbd></button></div>'+
    '<p class="aide-intro"><b>Mode normal</b> : chaque touche est une commande. <b>Mode insertion</b> (<kbd>i</kbd>) : '+
    'on écrit dans le champ, même au clavier japonais ; <kbd>Échap</kbd> en ressort. Le mode est écrit en bas à gauche, '+
    'et l\'interrupteur « Raccourcis » en bas à droite les coupe ou les remet. '+
    'Les chiffres répondent : pas de compteur devant un mouvement.</p>'+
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
  inter.innerHTML='<span class="case" aria-hidden="true"></span><span class="etiquette">Raccourcis :</span> <b></b>';
  inter.setAttribute("aria-label","Navigation au clavier façon vim");
  function montrerChoix(){
    inter.setAttribute("aria-checked",String(actifClavier));
    inter.querySelector("b").textContent=actifClavier?"oui":"non";
    inter.title=actifClavier?"Navigation au clavier activée : clique pour la couper":"Navigation au clavier coupée : clique pour la réactiver";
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
    if(garder) dire(on?"Navigation au clavier activée":"Navigation au clavier désactivée");
  }
  inter.addEventListener("click",()=>choisirClavier(!actifClavier));
  addEventListener("storage",e=>{if(e.key===CLE_CLAVIER||e.key===null){const v=lireChoix();if(v!==actifClavier) choisirClavier(v,{garder:false});}});
  if(zoneAide){
    montrerChoix();zoneAide.append(inter);
    const b=D.createElement("button");
    b.type="button";b.className="pied-aide";b.setAttribute("aria-keyshortcuts","Shift+?");b.setAttribute("aria-haspopup","dialog");
    b.innerHTML="<kbd>?</kbd> Aide";b.title="Raccourcis clavier";b.setAttribute("aria-label","Raccourcis clavier (touche ?)");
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
  const insertion=()=>{const a=D.activeElement;return !!a&&saisie(a)&&!!a.closest(".card");};
  function etat(){
    P.mode(!actifClavier?"desactive":insertion()?"insertion":"normal");
    P.commande(actifClavier?attente:"");
  }
  D.addEventListener("focusin",()=>setTimeout(etat));D.addEventListener("focusout",()=>setTimeout(etat));
  function attendre(k){attente=k;clearTimeout(minuteur);minuteur=setTimeout(()=>{attente="";etat();},1500);etat();}
  function finAttente(){const a=attente;attente="";clearTimeout(minuteur);etat();return a;}

  function touche(e){
    if(e.defaultPrevented||e.isComposing||e.keyCode===229||e.ctrlKey||e.metaKey||e.altKey) return null;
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
      if(k==="j"||k==="l"){e.preventDefault();aller(i+1);}
      else if(k==="k"||k==="h"){e.preventDefault();aller(i<0?0:i-1);}
      else if(k==="G"){e.preventDefault();aller(liens.length-1);}
      else if(/^[1-9]$/.test(k)&&liens[+k-1]){e.preventDefault();location.href=liens[+k-1].href;}
      else if(k==="p"){const r=D.getElementById("reprendre");if(r&&!r.hidden){e.preventDefault();location.href=r.href;}}
    });
    return;
  }

  /* ---------- pages d'entraînement ---------- */
  let actif=null,depart=null;
  const fini=c=>c.classList.contains("ok")||c.classList.contains("bad");
  const visible=el=>el.getClientRects().length>0;
  const cartes=()=>[...D.querySelectorAll(".drill .card")].filter(visible);
  const nav=D.querySelector("nav.bar");
  const hautUtile=()=>{const r=nav&&nav.getBoundingClientRect();return r&&getComputedStyle(nav).position==="sticky"&&r.top<=1?r.bottom:0;};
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
    if(!dansVue(c)||c.getBoundingClientRect().bottom>basUtile()) c.scrollIntoView({block:"center"});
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
    // thème courant : le dernier dont le haut a passé le premier quart de l'écran (comme atelier.js)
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
    if(k==="g"||k==="z"){e.preventDefault();modeClavier(true);attendre(k);return;}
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
    zz(){const x=actif||courante();if(x){activer(x,{focus:false});x.scrollIntoView({block:"center"});}}
  };

  function agir(k){
    const c=()=>{const x=courante();if(x&&x!==actif) activer(x,{focus:false});return x;};
    switch(k){
      case "?":basculerAide();return;
      case "j":activer(voisine(1));return;
      case "k":activer(voisine(-1));return;
      case "n":{const x=nonFaite(1);if(x) activer(x);else dire("Plus aucun exercice à faire plus bas");return;}
      case "N":{const x=nonFaite(-1);if(x) activer(x);else dire("Plus aucun exercice à faire plus haut");return;}
      case "l":theme(1);return;
      case "h":theme(-1);return;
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
})();
