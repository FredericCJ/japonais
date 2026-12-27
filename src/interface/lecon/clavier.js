// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Raccourcis façon vim de la page de leçon : mêmes touches et même sens que sur les autres pages, adaptés aux trois vues.
   La lecture des touches, l'interrupteur, le mode affiché dans le pied et la fenêtre d'aide restent dans
   src/site/clavier.js, qui appelle brancher(outils). Règles gardées : coupés par défaut ; jamais actifs dans un champ
   (sauf Échap) ni pendant la composition japonaise ; un mouvement reste en mode normal.
   Pour ajouter un raccourci : une ligne dans AIDE et un cas dans agir() ou SUITES. */
const AIDE=[
  ["D'un exercice à l'autre",[
    [["h j k l"],"grille : à gauche, en dessous, au-dessus, à droite ; un par un : <kbd>h</kbd> <kbd>k</kbd> précédent, <kbd>j</kbd> <kbd>l</kbd> suivant"],
    [["w"],"suivant ; <kbd>b</kbd> : précédent"],
    [["n"],"suivant pas encore fait ; <kbd>Maj</kbd> <kbd>N</kbd> : précédent"],
    [["0"],"premier de la série ; <kbd>$</kbd> : dernier"],
    [["Maj","H"],"grille : en haut de l'écran ; <kbd>M</kbd> : au milieu ; <kbd>L</kbd> : en bas"],
    [["zz"],"centrer l'exercice"]]],
  ["Répondre",[
    [["i"],"écrire dans le champ ; aussi a"],
    [["gi"],"écrire dans le prochain champ pas encore fait"],
    [["Échap"],"sortir du champ ; aussi Ctrl + ["],
    [["1","…","9"],"réponse n, ou morceau n à poser"],
    [["x"],"reprendre le dernier morceau posé"],
    [["Entrée"],"écrire, vérifier, puis passer au suivant"],
    [["Maj","K"],"indice ; <kbd>Maj</kbd> <kbd>R</kbd> : voir la réponse"]]],
  ["Dans la leçon",[
    [["]s"],"thème suivant, sur son exercice ; <kbd>[s</kbd> : précédent"],
    [["]]"],"thème suivant, sur son titre ; <kbd>[[</kbd> : précédent"],
    [["}"],"partie suivante (cours, nuances) ; <kbd>{</kbd> : précédente"],
    [["o"],"l'autre série du thème"],
    [["d"],"demi-écran plus bas ; <kbd>u</kbd> : plus haut"],
    [["gg"],"haut de page ; <kbd>p</kbd> : reprendre la lecture"]]],
  ["Vues et réglages",[
    [["gt"],"vue suivante ; <kbd>gT</kbd> : précédente"],
    [["gl"],"leçon ; <kbd>Maj</kbd> <kbd>G</kbd> : s'entraîner ; <kbd>gh</kbd> : accueil"],
    [["r"],"réviser mes erreurs ; <kbd>Maj</kbd> <kbd>O</kbd> : nouvelle série"],
    [["c"],"carte de maîtrise ; <kbd>s</kbd> : statistiques"],
    [["v"],"un par un, ou grille"],
    [["f"],"furigana : au-delà du niveau, partout, aucun"],
    [["?"],"afficher ou fermer cette aide"]]]
];
const VUES=["lecon","entrainement","progression"];

/* app : objet fabriqué par page.js (themes, panneau, entrainement, vues, serie, placer, haut, bas, reviser, reprendre…) */
export function creerClavier(app){
  const D=document,R=D.documentElement,{T,themes,panneau,entrainement,vues}=app;
  function brancher(K){
    const {dire,modeClavier,spatial,BORD}=K;
    let active=null; // exercice actif : celui où l'on travaille (surligné en mode clavier)
    const surligner=c=>{
      if(active&&active!==c) active.classList.remove("actif");
      active=c;if(c) c.classList.add("actif");
    };
    const lacher=()=>surligner(null);
    const vueActive=()=>{const v=active&&active.isConnected?app.vueDe(active):null;return v&&v.el.checkVisibility()?v:app.serie;};
    const dansVue=el=>{const r=el.getBoundingClientRect();return r.bottom>app.haut()&&r.top<app.bas();};
    // focus sur un exercice, en mode normal ; champ : passer en mode insertion
    function aller(v,i,champ=false){
      if(!v) return;
      if(vues.courante.vue==="lecon") panneau.retenir(v);
      v.aller(i,{champ});
      if(v.auBilan){lacher();dire(T.bilan);return;}
      surligner(v.courante&&v.courante.el);
    }
    // carte courante de la série ; en grille, hors de l'écran, la première visible
    function courante(){
      const v=vueActive();if(!v) return null;
      if(v.grille&&!(v.courante&&dansVue(v.courante.el))){const c=v.cartes.find(c=>dansVue(c.el));if(c) return {v,c};}
      return v.courante?{v,c:v.courante}:null;
    }
    const rang=(v,c)=>c?+c.el.dataset.rang:v.index;
    function pas(d){
      const v=vueActive();if(!v){dire(T.inviteTheme);return;}
      if(!active||!active.isConnected){const x=courante();aller(v,rang(v,x&&x.c));return;} // premier appui : l'exercice affiché
      const i=(v.auBilan?v.total:v.index)+d;
      if(i<0){dire("Premier exercice de la série");return;}
      if(i>v.total||(i===v.total&&(!v.finie||v.grille))){dire("Dernier exercice de la série");return;}
      aller(v,i);
    }
    function direction(k){
      const v=vueActive();
      if(!v||!v.grille||!active||!active.isConnected){pas("jl".includes(k)?1:-1);return;}
      const x=spatial(v.cartes.map(c=>c.el),active,k);
      if(x) aller(v,+x.dataset.rang);else dire(BORD[k]);
    }
    function aFaire(d){
      const v=vueActive();if(!v) return;
      const j=v.suivanteAFaire(d,active?v.index:d>0?-1:v.total);
      if(j<0) dire(d>0?"Plus aucun exercice à faire après celui-ci":"Plus aucun exercice à faire avant celui-ci");else aller(v,j);
    }
    function ecran(k){
      const v=vueActive();if(!v||!v.cartes.length) return;
      const h=app.haut(),b=app.bas(),r=c=>c.el.getBoundingClientRect();
      let L=v.cartes.filter(c=>r(c).top>=h-2&&r(c).bottom<=b+2);if(!L.length) L=v.cartes.filter(c=>dansVue(c.el));
      if(!L.length){dire("Aucun exercice à l'écran");return;}
      const m=(h+b)/2,d=c=>Math.abs((r(c).top+r(c).bottom)/2-m);
      const c=k==="H"?L[0]:k==="M"?L.reduce((a,x)=>d(x)<d(a)-1?x:a):L.reduce((a,x)=>r(x).top>r(a).top+8?x:a);
      aller(v,rang(v,c));
    }

    /* ---------- thèmes, parties, vues ---------- */
    function theme(d){ // ]] [[ : au titre du thème
      if(vues.courante.vue!=="lecon"){vues.aller("#lecon");dire(themes.courante.nom);return;}
      const debut=themes.courante.el.getBoundingClientRect().top<app.haut()-innerHeight*.1;
      const e=d<0&&debut?themes.courante:themes.voisine(d);
      if(!e){dire(d>0?"Dernier thème":"Début de la leçon");return;}
      lacher();vues.aller("#"+e.id);dire(e.nom);
    }
    function themeExercice(d){ // ]s [s : au thème voisin qui a des exercices, sur son exercice
      if(vues.courante.vue==="entrainement"){
        const nom=entrainement.filtrer(d);if(!nom){dire(d>0?"Dernier thème":"Premier thème");return;}
        const v=entrainement.vueActive;surligner(v.courante&&v.courante.el);dire(nom);return;
      }
      if(vues.courante.vue!=="lecon"){vues.aller("#lecon");return;}
      const L=themes.entrees;let i=L.indexOf(themes.courante)+d;
      while(L[i]&&!panneau.series(L[i]).length) i+=d;
      if(!L[i]){dire(d>0?"Dernier thème":"Premier thème");return;}
      lacher();vues.aller("#"+L[i].id,{focus:false});
      const s=panneau.series(L[i])[0];if(panneau.place==="panneau") panneau.montrer(s);
      const v=s.vue;aller(v,v.auBilan?v.total:v.index);dire(L[i].nom);
    }
    function partie(d){ // } { : cours, nuances, puis le thème voisin
      if(vues.courante.vue!=="lecon"){scrollBy({top:d*(app.bas()-app.haut())*.8});return;}
      const e=themes.courante,B=[e.el,...e.el.querySelectorAll(".nuances"),...e.el.querySelectorAll(":scope>h3, .cours>h3, .nuances h3")]
        .sort((a,b)=>a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1);
      const y=app.haut()+12;let i=-1;B.forEach((b,j)=>{if(b.getBoundingClientRect().top<=y) i=j;});
      if(d<0&&i>=0&&B[i].getBoundingClientRect().top<app.haut()-12) i++;
      const b=B[Math.max(0,i)+d];
      const bout=scrollY+innerHeight>=R.scrollHeight-2;
      if(!b||(d>0&&bout)){theme(d);return;}
      lacher();
      const h=b===e.el?e.titre||b:b.matches("h3")?b:b.querySelector("h3")||b;
      if(!h.hasAttribute("tabindex")) h.tabIndex=-1;
      if(b===e.el) scrollTo({top:0});else b.scrollIntoView({block:"start"});
      h.focus({preventScroll:true});dire(h.textContent.trim().slice(0,80));
    }
    function autreSerie(){
      if(vues.courante.vue!=="lecon") return;
      const L=panneau.series(themes.courante);if(L.length<2){dire("Pas d'autre série ici");return;}
      const v=vueActive(),s=L.find(x=>x.vue!==v);
      if(panneau.place==="panneau") app.ouvrirSerie(s);
      aller(s.vue,s.vue.auBilan?s.vue.total:s.vue.index);dire(s.mode==="nuance"?T.nuances:T.application);
    }
    const nomVue=()=>{const r=vues.courante;return r.vue==="lecon"?T.lecon:r.vue==="entrainement"?T.entrainement:T.progression;};
    function vue(d){const i=VUES.indexOf(vues.courante.vue);lacher();vues.aller("#"+VUES[(i+d+3)%3]);dire(nomVue());}
    // c, s : dans Progression ; la même touche ramène d'où l'on vient
    let retour=null;
    function progression(id){
      const el=D.getElementById(id);if(!el) return false;
      const ici=vues.courante.vue==="progression"&&retour&&retour.id===id;
      if(ici){const a=retour.adresse;retour=null;vues.aller(a);dire(nomVue());return;}
      if(vues.courante.vue!=="progression") retour={adresse:location.hash,id};else if(retour) retour.id=id;else retour={adresse:"#lecon",id};
      lacher();vues.aller("#"+id,{focus:false});
      const h=el.querySelector("h2,h3")||el;h.tabIndex=-1;h.focus({preventScroll:true});dire(h.textContent.trim());
    }

    const SUITES={
      gg(){lacher();scrollTo({top:0});dire("Haut de page");
        const r=vues.courante,h=r.vue==="lecon"?r.entree.titre:D.querySelector("#vue-"+r.vue+" h2");if(h) h.focus({preventScroll:true});},
      gl(){lacher();vues.aller("#lecon");dire(T.lecon);},
      gh(){const a=D.querySelector("a.retour");if(a) location.href=a.href;},
      gt(){vue(1);},gT(){vue(-1);},
      gi(){
        const v=vueActive();if(!v) return;
        const ok=j=>v.serie.exercices[j].render==="field",n=v.total,d=v.index;
        // champ courant d'abord, puis les suivants pas encore faits, puis ceux d'avant
        const libre=j=>j===d?!!(v.courante&&!v.courante.finie):v.suivanteAFaire(1,j-1)===j;
        for(let x=0;x<n;x++){const j=(d+x)%n;if(ok(j)&&libre(j)){aller(v,j,true);return;}}
        dire("Plus aucun exercice à écrire dans cette série");
      },
      zz(){const x=courante();if(!x) return;surligner(x.c.el);if(!D.getElementById("exo").contains(x.c.el)) x.c.el.scrollIntoView({block:"center"});},
      "]]"(){theme(1);},"[["(){theme(-1);},"]s"(){themeExercice(1);},"[s"(){themeExercice(-1);}
    };

    function agir(k){
      switch(k){
        case "?":K.basculerAide();return;
        case "h":case "j":case "k":case "l":direction(k);return;
        case "w":pas(1);return;
        case "b":pas(-1);return;
        case "n":aFaire(1);return;
        case "N":aFaire(-1);return;
        case "0":{const v=vueActive();if(v) aller(v,0);return;}
        case "$":{const v=vueActive();if(v) aller(v,v.total-1);return;}
        case "H":case "M":case "L":ecran(k);return;
        case "}":partie(1);return;
        case "{":partie(-1);return;
        case "o":autreSerie();return;
        case "G":lacher();vues.aller("#entrainement");dire(T.entrainement);return;
        case "d":case "u":lacher();scrollBy({top:(k==="d"?1:-1)*Math.round((app.bas()-app.haut())/2)});return;
        case "p":{const e=app.reprendre();lacher();dire(e?"Reprendre : "+e.nom:"Rien à reprendre : c'est ta première visite sur cette page");return;}
        case "c":return progression("carte-maitrise");
        case "s":return progression("stats-memoire");
        case "r":{if(!app.aRevoir().length){dire(T.rienARevoir);return;}
          app.reviser();const v=entrainement.vueActive;surligner(v&&v.courante&&v.courante.el);dire(T.reviser);return;}
        case "v":{const v=vueActive();if(!v) return;v.choisirVue();const c=v.courante;if(c) aller(v,v.index);dire(v.grille?T.grille:T.unParUn);return;}
        case "f":{const b=[...D.querySelectorAll("#seg-furi button")],i=b.findIndex(x=>x.getAttribute("aria-pressed")==="true"),n=b[(i+1)%b.length];
          n.click();dire("Furigana : "+n.textContent);return;}
        case "O":{const v=vueActive();if(!v) return;v.nouvelle();surligner(v.courante&&v.courante.el);dire(T.nouvelle);return;}
        case "Escape":if(active){lacher();D.activeElement.blur();}return false;
      }
      const x=courante();if(!x) return false;
      const {v,c}=x;
      if(/^[1-9]$/.test(k)){surligner(c.el);c.choisir(+k);if(!c.finie&&!c.el.contains(D.activeElement)) c.el.focus({preventScroll:true});return;}
      switch(k){
        case "i":case "a":if(c.champ&&!c.finie) aller(v,rang(v,c),true);else dire(c.finie?"Exercice déjà fait":"Pas de champ à écrire dans cet exercice");return;
        case "Enter":
          surligner(c.el);
          if(c.finie){v.suite(rang(v,c));surligner(v.auBilan?null:v.courante&&v.courante.el);}
          else if(c.champ) aller(v,rang(v,c),true);
          else if(c.choix) dire("Choisis une réponse avec les touches 1 à "+Math.min(9,c.choix)+".");
          else if(c.principal.hidden) dire("Pose d'abord les morceaux, avec les touches 1 à 9.");
          else c.valider();
          return;
        case "x":case "Backspace":c.retirer();return;
        // l'indice remet le curseur dans le champ : on reste en mode normal (i pour écrire)
        case "K":if(c.champ&&!c.finie){surligner(c.el);c.indice();c.el.focus({preventScroll:true});}return;
        case "R":if(c.champ&&!c.finie){surligner(c.el);c.voir();c.principal.focus({preventScroll:true});}return;
      }
      return false;
    }

    // l'exercice actif suit aussi la souris et la touche Tab
    D.addEventListener("focusin",e=>{const c=e.target.closest&&e.target.closest(".card");if(c) surligner(c);});
    const activable=t=>t&&/^(BUTTON|A|SUMMARY)$/.test(t.tagName);
    D.addEventListener("keydown",e=>{
      if(!K.actif()||e.isComposing||e.keyCode===229||K.verrou()) return;
      const t=e.target;
      if(K.aideOuverte()){K.defilerAide(e);return;} // Échap : fermeture native
      if(K.echap(e)){
        if(K.attente()){e.preventDefault();K.finAttente();return;}
        const c=K.saisie(t)&&t.closest(".card");
        if(c){e.preventDefault();modeClavier(true);surligner(c);c.focus({preventScroll:true});return;}
        if(K.saisie(t)&&!t.closest("[popover]")){t.blur();return;}
      }
      if(K.saisie(t)||t.closest("[popover]")) return;
      const k=K.touche(e);if(!k) return;
      if(K.attente()){
        const seq=K.finAttente()+k;e.preventDefault();
        if(SUITES[seq]){modeClavier(true);SUITES[seq]();}
        return;
      }
      if((k==="Enter"||k===" ")&&activable(t)) return; // Entrée et Espace gardent leur rôle sur un bouton ou un lien
      if(/^Arrow|^(Home|End|PageUp|PageDown|Tab)$/.test(k)) return;
      if("gz[]".includes(k)&&k.length===1){e.preventDefault();modeClavier(true);K.attendre(k);return;}
      if(agir(k)!==false){e.preventDefault();if(k!=="?") modeClavier(true);}
    });
  }
  return {aide:AIDE,brancher};
}
