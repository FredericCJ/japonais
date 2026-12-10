// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Navigation au clavier, commune à toutes les pages du site (chargée par Base.astro, en dernier).
   Ne dépend d'aucun moteur : agit sur le DOM que fabriquent moteur.js et les moteurs historiques
   (.drill, .card, .opts, .tiles, button.b = Vérifier, button.b.ghost = Indice, button.b.quiet = Voir la réponse,
   .more = Nouvelle série, nav.bar = thèmes, #mur, #carte-maitrise, #seg-furi), et sur les fiches de l'accueil.
   Saisie japonaise : aucun raccourci pendant la composition IME (isComposing, keyCode 229), dans un champ
   (sauf Échap, qui ressort du champ), ni avec Ctrl, Alt ou Cmd (les raccourcis du navigateur restent libres).
   Pour ajouter un raccourci : une ligne dans AIDE (aide affichée par « ? ») et un cas dans agir(). */
(function(){
  "use strict";
  const D=document,R=D.documentElement;
  const entrainement=!!D.querySelector(".drill");
  const accueil=!entrainement&&!!D.querySelector(".fiches");
  if(!entrainement&&!accueil) return;

  /* ---------- aide des raccourcis ---------- */
  const AIDE=entrainement?[
    ["Se déplacer",[
      [["t"],"thème suivant"],[["Maj","T"],"thème précédent"],
      [["m"],"aller au mur d'exercices"],[["l"],"début de la leçon"],[["h"],"haut de page et tableau de bord"],
      [["j"],"exercice suivant"],[["k"],"exercice précédent"],[["a"],"accueil du site (toutes les pages)"],
      [["p"],"reprendre où tu t'étais arrêté à ta dernière visite"]]],
    ["Répondre",[
      [["1","…","9"],"choisir la réponse n d'un QCM, ou poser le morceau n d'une phrase à remettre en ordre"],
      [["Entrée"],"dans un champ ou une phrase à remettre en ordre : vérifier. Exercice fini : passer au suivant non fait"],
      [["Retour arrière"],"phrase à remettre en ordre : reprendre le dernier morceau posé"],
      [["i"],"indice"],[["Maj","R"],"voir la réponse (compte comme une erreur)"],
      [["Échap"],"sortir du champ de réponse, pour utiliser les autres touches"],
      [["Maj","N"],"nouvelle série (ou nouveau mur) pour la série en cours"],
      [["r"],"réviser mes erreurs : le mur ne garde que les exercices ratés pas encore revus"]]],
    ["Réglages",[
      [["f"],"furigana : au-delà du niveau, partout, aucun"],[["c"],"ouvrir ou fermer la carte de maîtrise"],
      [["s"],"ouvrir ou fermer les statistiques, les dernières erreurs et la sauvegarde"],
      [["?"],"afficher ou fermer cette aide"]]]
  ]:[
    ["Accueil",[
      [["j"],"page suivante"],[["k"],"page précédente"],[["Entrée"],"ouvrir la page sélectionnée"],
      [["1","…","9"],"ouvrir directement la page n"],[["p"],"reprendre la dernière page, où tu t'étais arrêté"],
      [["?"],"afficher ou fermer cette aide"]]]
  ];
  const touches=t=>t.map(k=>k==="…"?"…":"<kbd>"+k+"</kbd>").join(" ");
  const aide=D.createElement("dialog");
  aide.className="aide-clavier";aide.id="aide-clavier";aide.setAttribute("aria-labelledby","aide-clavier-titre");
  aide.innerHTML='<div class="aide-tete"><h2 id="aide-clavier-titre">Raccourcis clavier</h2>'+
    '<button type="button" class="b quiet" data-fermer>Fermer <kbd>Échap</kbd></button></div>'+
    '<p class="aide-intro">Les touches ne font rien pendant que tu écris dans un champ ou avec le clavier japonais : '+
    'appuie sur <kbd>Échap</kbd> pour sortir du champ. <kbd>Tab</kbd> parcourt toujours les boutons un par un.</p>'+
    '<div class="aide-groupes">'+AIDE.map(g=>'<div class="aide-groupe"><h3>'+g[0]+'</h3><dl>'+
      g[1].map(l=>"<dt>"+touches(l[0])+"</dt><dd>"+l[1]+"</dd>").join("")+"</dl></div>").join("")+"</div>";
  D.body.append(aide);
  aide.querySelector("[data-fermer]").addEventListener("click",()=>aide.close());
  aide.addEventListener("click",e=>{if(e.target===aide) aide.close();}); // clic sur le fond
  const basculerAide=()=>{if(aide.open) aide.close();else aide.showModal();};

  // bouton visible dans le pied de page
  const pied=D.querySelector("footer");
  if(pied){
    const p=D.createElement("p"),b=D.createElement("button");
    b.type="button";b.className="b quiet";b.setAttribute("aria-keyshortcuts","Shift+?");
    b.innerHTML="Raccourcis clavier <kbd>?</kbd>";b.addEventListener("click",()=>aide.showModal());
    p.className="raccourcis";p.append(b);pied.append(p);
  }

  // annonces pour les lecteurs d'écran
  const voix=D.createElement("div");
  voix.className="sr-only";voix.setAttribute("aria-live","polite");D.body.append(voix);
  const dire=t=>{voix.textContent="";setTimeout(()=>{voix.textContent=t;},30);};

  // mode clavier : surlignage de l'exercice actif et numéros des réponses, seulement après une touche
  const modeClavier=on=>R.classList.toggle("clavier",on);
  D.addEventListener("pointerdown",()=>modeClavier(false),{passive:true});

  /* ---------- accueil ---------- */
  if(accueil){
    const liens=[...D.querySelectorAll(".fiche h3 a")];
    liens.forEach((a,i)=>{if(i<9) a.setAttribute("aria-keyshortcuts",String(i+1));});
    D.addEventListener("keydown",e=>{
      const k=touche(e);if(!k) return;
      if(k==="?"){e.preventDefault();basculerAide();return;}
      if(aide.open) return;
      const i=liens.indexOf(D.activeElement);
      if(k==="j"||k==="k"){
        e.preventDefault();modeClavier(true);
        const n=liens[k==="j"?Math.min(liens.length-1,i+1):Math.max(0,i<0?0:i-1)];
        n.focus();n.closest(".fiche").scrollIntoView({block:"nearest"});
      }else if(/^[1-9]$/.test(k)&&liens[+k-1]){e.preventDefault();location.href=liens[+k-1].href;}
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
  const dansVue=el=>{const r=el.getBoundingClientRect();return r.bottom>hautUtile()&&r.top<innerHeight;};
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
    if(B.indice){B.indice.title="Indice (touche i)";B.indice.setAttribute("aria-keyshortcuts","i");}
    if(B.reponse){B.reponse.title="Voir la réponse (Maj + R)";B.reponse.setAttribute("aria-keyshortcuts","Shift+R");}
  }
  D.querySelectorAll(".drill .card").forEach(decorer);
  D.querySelectorAll(".drill .more button").forEach(b=>{b.title=b.textContent+" (Maj + N)";});

  function activer(c,{focus=true,champ=true}={}){
    if(!c) return;
    decorer(c);
    if(actif&&actif!==c) actif.classList.remove("actif");
    actif=c;c.classList.add("actif");numeroter(c);depart=null;
    if(!focus) return;
    const inp=champ&&!fini(c)?c.querySelector("input.ans:not(:disabled)"):null;
    (inp||c).focus({preventScroll:true});
    if(!dansVue(c)||c.getBoundingClientRect().bottom>innerHeight) c.scrollIntoView({block:"center"});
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
    return L.find(c=>{const r=c.getBoundingClientRect();return r.top>=hautUtile()-2&&r.top<innerHeight;})||L.find(dansVue)||null;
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

  function touche(e){
    if(e.defaultPrevented||e.isComposing||e.keyCode===229||e.ctrlKey||e.metaKey||e.altKey) return null;
    // chiffres par position (claviers AZERTY : 1 demande Maj), lettres et signes par caractère
    const m=/^(?:Digit|Numpad)([1-9])$/.exec(e.code||"");
    if(m&&e.key&&e.key.length===1) return m[1];
    return e.key&&e.key.length===1?(e.shiftKey&&/[a-z]/i.test(e.key)?e.key.toUpperCase():e.key.toLowerCase()):e.key;
  }
  const saisie=t=>t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  const activable=t=>t&&t!==actif&&/^(BUTTON|A|SUMMARY)$/.test(t.tagName);

  D.addEventListener("keydown",e=>{
    const k=touche(e);if(!k) return;
    const t=e.target;
    if(aide.open){if(k==="?"){e.preventDefault();aide.close();}return;} // Échap : fermeture native
    if(saisie(t)){
      if(k==="Escape"&&t.matches("input.ans")){const c=t.closest(".card");if(c){e.preventDefault();modeClavier(true);activer(c,{champ:false});}}
      return;
    }
    if((k==="Enter"||k===" ")&&activable(t)) return; // Entrée et Espace gardent leur rôle sur un bouton ou un lien
    if(agir(k,e)!==false){e.preventDefault();if(k!=="?") modeClavier(true);}
  });

  function agir(k){
    const c=()=>{const x=courante();if(x&&x!==actif) activer(x,{focus:false});return x;};
    switch(k){
      case "?":basculerAide();return;
      case "j":activer(voisine(1));return;
      case "k":activer(voisine(-1));return;
      case "t":theme(1);return;
      case "T":theme(-1);return;
      case "m":allerA(D.getElementById("mur"));dire("Le mur d'exercices");return;
      case "l":{const a=D.querySelector(".hero-action.secondary");allerA(a?D.querySelector(a.getAttribute("href")):D.querySelector("#lesson section"));return;}
      case "h":{if(actif){actif.classList.remove("actif");actif=null;}scrollTo({top:0});const h=D.querySelector("header.top h1");if(h){h.tabIndex=-1;h.focus({preventScroll:true});}depart=null;history.replaceState(null,"",location.pathname+location.search);return;}
      case "a":{const a=D.querySelector("a.retour");if(a) location.href=a.href;else return false;return;}
      case "c":{const d=D.getElementById("carte-maitrise");if(!d) return false;d.open=!d.open;const s=d.querySelector("summary");
        if(d.open) d.scrollIntoView({block:"nearest"});s.focus({preventScroll:true});dire(d.open?"Carte de maîtrise ouverte":"Carte de maîtrise fermée");return;}
      case "s":{const d=D.getElementById("stats-memoire");if(!d) return false;d.open=!d.open;const s=d.querySelector("summary");
        if(d.open) d.scrollIntoView({block:"nearest"});s.focus({preventScroll:true});dire(d.open?"Statistiques ouvertes":"Statistiques fermées");return;}
      case "p":{const r=D.getElementById("reprendre");if(!r||r.hidden){dire("Rien à reprendre : c'est ta première visite sur cette page");return;}
        if(actif){actif.classList.remove("actif");actif=null;}r.click();depart=null;dire(r.textContent);return;}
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
      case "Enter":valider(x);return;
      case "Backspace":{const l=ligne(x);const b=l&&l.lastElementChild;if(b&&!b.disabled&&!fini(x)){b.click();numeroter(x);}return;}
      case "i":if(B.indice&&!B.indice.disabled) B.indice.click();return;
      case "R":if(B.reponse&&!B.reponse.disabled) B.reponse.click();return;
      case "N":{const d=x.closest(".drill"),b=d&&d.querySelector(".more button");if(!b) return false;b.click();
        const p=d.querySelector(".card");if(p) activer(p);dire(b.textContent);return;}
    }
    return false;
  }
})();
