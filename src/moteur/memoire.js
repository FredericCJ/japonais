// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Mémoire du site : progression, statistiques, erreurs à revoir et reprise, gardées dans le navigateur
   (localStorage, propre à chaque navigateur et à chaque appareil, sans synchronisation).
   Chargé dans <head> par Base.astro sur toutes les pages, avant les moteurs. Expose window.Memoire.

   Une clé par page (cle(id)) : { v:1, sk, days, set, err, meta }
     sk[compétence] = [niveau 0-5, réponses, justes du premier coup, dernier jour, heure de la dernière erreur, réussites depuis]
     days["AAAA-MM-JJ"] = [réponses, justes du premier coup, secondes d'activité]
     set = réglages de la page (furigana, forme affichée…)
     err = dernières erreurs [{k compétence, t thème, tn nom du thème, q question, r ta réponse, s bonne réponse, d heure}]
     meta = { vu: dernière visite, pos: {id, nom, f, d} position de lecture, m: maîtrise en % }
   Une compétence ratée est « à revoir » jusqu'à deux réussites du premier coup (REUSSITES).

   Moteur d'une page : S = Memoire.charger(id, réglages par défaut) ; Memoire.noter(S, [compétences], score) ;
   Memoire.erreur(S, compétence, carte) ; Memoire.du(S, compétence) pour le tirage ; Memoire.brancher({…}) une fois
   la page construite ; Memoire.tableau() dans renderDash ; Memoire.effacer(S) pour le bouton d'effacement.
   Accueil : Memoire.accueil(). Données : Memoire.exporter(), Memoire.importer(fichier). */
(function(){
  "use strict";
  const SITE=window.SITE||{pages:[]};
  const ANCIENNES={"conjugaison-n5":"n5-conjugaison-v1","modalites-n5":"n5-modalites-v1"}; // clés d'avant le site
  const cle=id=>ANCIENNES[id]||"gram-"+id+"-v1";
  const idDeCle=k=>{for(const i in ANCIENNES) if(ANCIENNES[i]===k) return i;const m=/^gram-(.+)-v1$/.exec(k);return m?m[1]:null;};
  const MAX_ERR=150,REUSSITES=2,SEMAINES_PAGE=18,SEMAINES_ACCUEIL=26,PAS=15; // PAS : secondes du chronomètre
  const FORMAT="japonais-progression";

  const pad=n=>String(n).padStart(2,"0");
  const jour=d=>{d=d||new Date();return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());};
  const dateDe=s=>{const p=s.split("-").map(Number);return new Date(p[0],p[1]-1,p[2]);};
  const decale=(d,n)=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);return x;};
  const MOIS=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
  const JOURS=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"];
  const dateTexte=s=>{const d=dateDe(s);return JOURS[d.getDay()]+" "+d.getDate()+" "+MOIS[d.getMonth()];};
  const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  // texte gardé avec ses furigana [漢字|かな] (|c = kanji du niveau, furigana masqués selon le réglage)
  const ruby=s=>esc(s).replace(/\[([^|\]]+)\|([^|\]]*)(\|c)?\]/g,(m,b,r,c)=>"<ruby"+(c?' class="connu"':"")+">"+b+"<rt>"+r+"</rt></ruby>");
  const pct=(a,b)=>b?Math.round(100*a/b)+" %":"–";
  /* Textes du tableau de bord d'une page : window.TEXTES_PAGE (posé par PageEntrainement quand la page a des libellés
     propres, page de démonstration en japonais) remplace ces quelques phrases, pour cette page seulement. */
  const TP=k=>typeof window!=="undefined"&&window.TEXTES_PAGE&&window.TEXTES_PAGE[k]!=null?window.TEXTES_PAGE[k]:null;
  const tp=(k,def,v)=>{const m=TP(k);return String(m==null?def:m).replace(/\{(\w+)\}/g,(x,y)=>v&&v[y]!=null?v[y]:x);}; // {record}, {jours}… remplacés aussi dans le texte français par défaut
  function duree(sec){
    const m=Math.round((sec||0)/60);
    if(m<60) return m+" min";
    return Math.floor(m/60)+" h "+pad(m%60);
  }
  function ilya(ts){
    if(!ts) return "";
    const j=Math.round((dateDe(jour()).getTime()-dateDe(jour(new Date(ts))).getTime())/864e5);
    return j<=0?"aujourd'hui":j===1?"hier":"il y a "+j+" jours";
  }

  /* ---------- stockage ---------- */
  let dispo=true;
  try{const t="__japonais_test";localStorage.setItem(t,"1");localStorage.removeItem(t);}catch(e){dispo=false;}
  let ecritureRatee=false;

  function vide(set){return {v:1,sk:{},days:{},set:Object.assign({},set||{}),err:[],meta:{}};}
  function propre(r,set){ // état lu ou importé → état sûr et complet (rien d'autre n'est gardé)
    const S=vide(set);
    if(!r||typeof r!=="object"||r.v!==1) return S;
    if(r.sk&&typeof r.sk==="object") for(const k in r.sk){
      const s=r.sk[k];
      if(Array.isArray(s)&&typeof s[0]==="number") S.sk[k]=[Math.max(0,Math.min(5,s[0]|0)),+s[1]||0,+s[2]||0,String(s[3]||""),+s[4]||0,+s[5]||0];
    }
    if(r.days&&typeof r.days==="object") for(const d in r.days){
      const x=r.days[d];
      if(/^\d{4}-\d\d-\d\d$/.test(d)&&Array.isArray(x)) S.days[d]=[+x[0]||0,+x[1]||0,+x[2]||0];
    }
    if(r.set&&typeof r.set==="object") for(const k in r.set){const v=r.set[k];if(typeof v==="string"||typeof v==="number") S.set[k]=v;}
    if(Array.isArray(r.err)) S.err=r.err.filter(e=>e&&typeof e==="object"&&typeof e.k==="string").map(e=>({
      k:e.k.slice(0,200),t:String(e.t||"").slice(0,40),tn:String(e.tn||"").slice(0,80),q:String(e.q||"").slice(0,500),
      r:String(e.r||"").slice(0,200),s:String(e.s||"").slice(0,300),d:+e.d||0})).slice(-MAX_ERR);
    const m=r.meta;
    if(m&&typeof m==="object"){
      if(+m.vu) S.meta.vu=+m.vu;
      if(+m.raz) S.meta.raz=+m.raz;
      if(typeof m.m==="number") S.meta.m=Math.max(0,Math.min(100,Math.round(m.m)));
      if(m.pos&&typeof m.pos.id==="string") S.meta.pos={id:m.pos.id.slice(0,80),nom:String(m.pos.nom||"").slice(0,120),f:Math.max(0,Math.min(1,+m.pos.f||0)),d:+m.pos.d||0};
    }
    return S;
  }
  function lire(id){
    if(!dispo) return null;
    try{return JSON.parse(localStorage.getItem(cle(id)));}catch(e){return null;}
  }
  function ecrire(id,S){
    if(!dispo) return false;
    try{localStorage.setItem(cle(id),JSON.stringify(S));ecritureRatee=false;return true;}
    catch(e){ // mémoire pleine : on raccourcit l'historique des erreurs et on réessaie
      try{S.err=S.err.slice(-40);localStorage.setItem(cle(id),JSON.stringify(S));return true;}catch(e2){ecritureRatee=true;etatSauvegarde();return false;}
    }
  }
  const charger=(id,set)=>propre(lire(id),set);

  /* ---------- fusion (deux onglets, import) ---------- */
  function fusionner(S,R){ // R (déjà propre) entre dans S, sans rien perdre
    // R a été effacé après la dernière mise à jour de S (autre onglet, accueil) : S repart de zéro, puis reçoit R
    if((R.meta.raz||0)>(S.meta.raz||0)&&(R.meta.raz||0)>Math.max(S.meta.vu||0,S.meta.pos?S.meta.pos.d:0,...S.err.map(e=>e.d),0)) effacer(S,R.meta.raz);
    for(const k in R.sk){const a=S.sk[k],b=R.sk[k];
      if(!a||b[1]>a[1]||(b[1]===a[1]&&b[3]>a[3])) S.sk[k]=b.slice();}
    for(const d in R.days){const a=S.days[d]||[0,0,0],b=R.days[d];S.days[d]=[Math.max(a[0],b[0]),Math.max(a[1],b[1]),Math.max(a[2]||0,b[2]||0)];}
    const vu=new Set(S.err.map(e=>e.d+"|"+e.k));
    R.err.forEach(e=>{if(!vu.has(e.d+"|"+e.k)) S.err.push(e);});
    S.err.sort((a,b)=>a.d-b.d);S.err=S.err.slice(-MAX_ERR);
    const m=S.meta,n=R.meta;
    if((n.vu||0)>(m.vu||0)){m.vu=n.vu;if(typeof n.m==="number") m.m=n.m;}
    if((n.raz||0)>(m.raz||0)) m.raz=n.raz;
    if(n.pos&&(!m.pos||n.pos.d>m.pos.d)) m.pos=n.pos;
    for(const k in R.set) if(!(k in S.set)) S.set[k]=R.set[k];
    return S;
  }

  /* ---------- réponses et erreurs ---------- */
  function noter(S,ids,score){ // score : 1 = juste du premier coup, 0.5 = avec aide ou au 2e essai, 0 = faux
    const j=jour();
    ids.filter(Boolean).forEach(id=>{
      const s=S.sk[id]||[0,0,0,"",0,0];
      while(s.length<6) s.push(0);
      s[1]++;
      if(score===1){s[0]=Math.min(5,s[0]+1);s[2]++;if(s[4]) s[5]++;}
      else{if(score===0) s[0]=Math.max(0,s[0]-2);s[4]=Date.now();s[5]=0;}
      s[3]=j;S.sk[id]=s;
    });
    const d=S.days[j]||[0,0,0];d[0]++;if(score===1) d[1]++;S.days[j]=d;
  }
  const du=(S,id)=>{const s=S&&S.sk[id];return !!(s&&s[4]&&(s[5]||0)<REUSSITES);};
  const aRevoir=S=>Object.keys(S.sk).filter(k=>k[0]!=="@"&&du(S,k)).sort((a,b)=>S.sk[b][4]-S.sk[a][4]);

  function texte(el){ // texte d'un nœud du DOM, furigana gardés en [漢字|かな]
    if(!el) return "";
    const c=el.cloneNode(true);
    c.querySelectorAll("ruby").forEach(r=>{
      const rt=r.querySelector("rt"),y=rt?rt.textContent:"";if(rt) rt.remove();
      r.replaceWith(y?"["+r.textContent+"|"+y+(r.classList.contains("connu")?"|c":"")+"]":r.textContent);
    });
    c.querySelectorAll("rp").forEach(x=>x.remove());
    c.querySelectorAll("br").forEach(x=>x.replaceWith(" "));
    c.querySelectorAll("div,p,li").forEach(x=>x.after(" "));
    return c.textContent.replace(/\s+/g," ").trim();
  }
  function erreur(S,k,carte){ // lit la carte d'exercice corrigée (DOM commun à tous les moteurs)
    if(!carte||!k) return;
    const fb=carte.querySelector(".fb"),q=carte.querySelector(".q"),inp=carte.querySelector("input.ans");
    const faux=carte.querySelector(".opts .wrong"),juste=carte.querySelector(".opts .right"),ligne=carte.querySelector(".tiles.line");
    let r=inp?inp.value.trim():faux?texte(faux):ligne?[...ligne.children].map(texte).join(" "):"";
    let s=juste?texte(juste):"";
    if(!s&&fb){const r2=fb.querySelector("[data-reponse] .jp");if(r2) s=texte(r2);} // moteur commun, libellé « Réponse : » traduit ou non
    if(!s&&fb){const d=[...fb.querySelectorAll("div")].find(x=>/^\s*Réponse\s*:/.test(x.textContent));if(d) s=texte(d).replace(/^Réponse\s*:\s*/,"");}
    if(!r) r="(réponse affichée)";
    const ctx=[...carte.querySelectorAll(".row .ctx")].map(texte);
    const chip=carte.querySelector(".chip.t"),m=/--t-([\w-]+)/.exec(carte.getAttribute("style")||"");
    S.err.push({k,t:m?m[1]:"",tn:chip?chip.textContent.trim():"",q:texte(q)+(ctx.length&&inp?" — "+ctx.join(" … "):""),r,s,d:Date.now()});
    if(S.err.length>MAX_ERR) S.err=S.err.slice(-MAX_ERR);
  }
  function effacer(S,quand){const t=quand||Date.now();S.sk={};S.days={};S.err=[];S.meta={vu:t,raz:t};} // garde les réglages

  /* ---------- statistiques ---------- */
  const actif=x=>!!x&&(x[0]>0||(x[2]||0)>=300); // une réponse, ou 5 minutes de lecture
  function stats(etats){
    const J={};
    etats.forEach(S=>{for(const d in S.days){const a=J[d]||(J[d]=[0,0,0]),b=S.days[d];a[0]+=b[0];a[1]+=b[1];a[2]+=b[2]||0;}});
    const auj=J[jour()]||[0,0,0],tot=[0,0,0];
    const jours=Object.keys(J).filter(d=>actif(J[d])).sort();
    Object.values(J).forEach(x=>{tot[0]+=x[0];tot[1]+=x[1];tot[2]+=x[2];});
    let serie=0,d=new Date();
    if(!actif(J[jour(d)])) d=decale(d,-1);
    while(actif(J[jour(d)])){serie++;d=decale(d,-1);}
    let record=0,cours=0,prec=null;
    jours.forEach(x=>{const t=dateDe(x);cours=prec&&jour(decale(prec,1))===x?cours+1:1;record=Math.max(record,cours);prec=t;});
    let meilleur=null;for(const x in J) if(!meilleur||J[x][0]>J[meilleur][0]) meilleur=x;
    return {J,auj,tot,jours:jours.length,serie,record,meilleur:meilleur&&J[meilleur][0]?meilleur:null};
  }

  /* ---------- calendrier d'activité (une case par jour, une colonne par semaine) ---------- */
  function calendrier(el,J,semaines){
    if(!el) return;
    const fin=new Date(),lundi=decale(fin,-((fin.getDay()+6)%7)),debut=decale(lundi,-7*(semaines-1));
    const vals=Object.values(J).map(x=>x[0]).filter(x=>x>0).sort((a,b)=>a-b);
    const q=p=>vals.length?vals[Math.min(vals.length-1,Math.floor(p*vals.length))]:1;
    const seuils=[q(.25),q(.5),q(.75)];
    const niveau=x=>{if(!x||(!x[0]&&!actif(x))) return 0;const n=x[0];return n<=seuils[0]?1:n<=seuils[1]?2:n<=seuils[2]?3:4;};
    let h="",actifs=0;
    for(let w=0;w<semaines;w++){
      const lun=decale(debut,7*w);
      if(lun.getDate()<=7) h+='<span class="cal-mois" style="grid-column:'+(w+2)+'">'+MOIS[lun.getMonth()]+"</span>";
      for(let i=0;i<7;i++){
        const d=decale(debut,7*w+i),k=jour(d);
        if(d>fin) continue;
        const x=J[k],n=niveau(x);if(n) actifs++;
        const lab=dateTexte(k)+" : "+(x&&x[0]?x[0]+" réponse"+(x[0]>1?"s":"")+", "+pct(x[1],x[0])+" justes":"aucune réponse")+(x&&x[2]>=60?", "+duree(x[2]):"");
        h+='<i class="cal-j" data-n="'+n+'" style="grid-column:'+(w+2)+";grid-row:"+(i+2)+'" title="'+esc(lab)+'"'+(k===jour()?' data-auj="1"':"")+"></i>";
      }
    }
    ["lun.","","mer.","","ven.","",""].forEach((j,i)=>{if(j) h+='<span class="cal-jour" style="grid-row:'+(i+2)+'">'+j+"</span>";});
    el.innerHTML=h;
    el.style.setProperty("--semaines",semaines);
    el.setAttribute("aria-label","Calendrier d'activité des "+semaines+" dernières semaines : "+actifs+" jour"+(actifs>1?"s":"")+" d'entraînement. Survole une case pour le détail du jour.");
  }
  const legendeCal='<span>moins</span><i class="cal-j" data-n="0"></i><i class="cal-j" data-n="1"></i><i class="cal-j" data-n="2"></i><i class="cal-j" data-n="3"></i><i class="cal-j" data-n="4"></i><span>plus</span>';

  /* ---------- sauvegarde : export, import ---------- */
  function idsConnus(){
    const ids=new Set(SITE.pages.map(p=>p.id));
    if(dispo) for(let i=0;i<localStorage.length;i++){const id=idDeCle(localStorage.key(i));if(id) ids.add(id);}
    return [...ids];
  }
  function exporter(ids){ // ids : pages à exporter (par défaut : tout le site, dans ce navigateur)
    if(PAGE) sauverPage();
    const pages={};
    (ids||idsConnus()).forEach(id=>{const r=lire(id);if(r&&r.v===1) pages[id]=propre(r);});
    if(!Object.keys(pages).length) return 0;
    const data={format:FORMAT,version:1,exporte:new Date().toISOString(),portee:ids&&ids.length===1?"page":"site",pages};
    const a=document.createElement("a");
    a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,1)],{type:"application/json"}));
    a.download="japonais-progression-"+(ids&&ids.length===1?ids[0]:"site")+"-"+jour()+".json";
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
    return Object.keys(pages).length;
  }
  async function importer(fichier){ // fusionne : rien n'est perdu de part et d'autre
    const brut=JSON.parse(await fichier.text());
    if(!brut||brut.format!==FORMAT||!brut.pages||typeof brut.pages!=="object") throw new Error("Ce fichier n'est pas une sauvegarde de progression de ce site.");
    const faits=[];
    for(const id in brut.pages){
      if(!/^[a-z0-9-]{1,60}$/.test(id)) continue;
      const R=propre(brut.pages[id]);
      if(PAGE&&PAGE.id===id){fusionner(PAGE.S,R);sauverPage();PAGE.rafraichir&&PAGE.rafraichir();}
      else{const S=fusionner(charger(id),R);if(!ecrire(id,S)) throw new Error("Le navigateur a refusé l'enregistrement (mémoire pleine ou bloquée).");}
      faits.push(id);
    }
    return faits;
  }
  function effacerPage(id){ // garde les réglages ; les autres onglets suivent (meta.raz)
    if(PAGE&&PAGE.id===id){effacer(PAGE.S);sauverPage();if(PAGE.reinitialiser) PAGE.reinitialiser();tableau();return;}
    const S=charger(id);if(!lire(id)) return;effacer(S);ecrire(id,S);
  }
  function effacerTout(){idsConnus().forEach(effacerPage);}
  const titreDe=id=>{const p=SITE.pages.find(x=>x.id===id);return p?p.sujet:id;};
  /* boutons de sauvegarde (page et accueil), dans racine :
     [data-exporter="site"] ou [data-exporter="<id>"], [data-effacer="site"] ou [data-effacer="<id>"] (deux clics),
     input[type=file] (import, fusion) ; .donnees-msg = zone de message (role="status") */
  function brancherDonnees(racine,apres){
    if(!racine) return;
    const msg=racine.querySelector(".donnees-msg"),dire=t=>{if(msg) msg.textContent=t;};
    const fi=racine.querySelector("input[type=file]");
    if(!dispo){racine.querySelectorAll("button,input").forEach(b=>b.disabled=true);dire("Ce navigateur refuse l'enregistrement local : rien à exporter, importer ni effacer.");return;}
    racine.querySelectorAll("[data-exporter]").forEach(b=>b.addEventListener("click",()=>{
      const v=b.dataset.exporter,n=exporter(v==="site"?null:[v]);
      dire(!n?"Rien à exporter pour l'instant.":v==="site"?"Fichier exporté : "+n+" page"+(n>1?"s":"")+". Importe-le dans l'autre navigateur pour tout retrouver."
        :"Fichier exporté : la page « "+titreDe(v)+" » seule. Importe-le dans l'autre navigateur pour la retrouver.");
    }));
    racine.querySelectorAll("[data-effacer]").forEach(b=>{
      const v=b.dataset.effacer;
      confirmer(b,b.textContent,()=>{
        if(v==="site") effacerTout();else effacerPage(v);
        dire(v==="site"?"Toute la progression de ce navigateur est effacée (réglages gardés).":"Progression de la page « "+titreDe(v)+" » effacée (réglages gardés).");
        if(apres) apres();
      },msg);
    });
    if(fi) fi.addEventListener("change",async()=>{
      const f=fi.files&&fi.files[0];if(!f) return;
      try{const ids=await importer(f);dire(ids.length?"Progression importée et fusionnée : "+ids.map(titreDe).join(", ")+".":"Le fichier ne contient aucune page.");if(apres) apres();}
      catch(e){dire("Import impossible : "+(e instanceof SyntaxError?"le fichier n'est pas du JSON valide.":e.message));}
      fi.value="";
    });
  }
  function confirmer(bouton,libelle,action,msg){ // deux clics, sans fenêtre de confirmation
    let arme=false,t=null;
    bouton.addEventListener("click",()=>{
      if(!arme){arme=true;bouton.textContent=tp("confirmer","Confirmer l'effacement");if(msg) msg.textContent=tp("confirmerMsg","Clique encore une fois pour confirmer.");
        t=setTimeout(()=>{arme=false;bouton.textContent=libelle;if(msg) msg.textContent="";},6000);return;}
      clearTimeout(t);arme=false;bouton.textContent=libelle;action();
    });
  }

  function etatSauvegarde(){
    const el=document.getElementById("sync");if(!el) return;
    el.classList.toggle("alerte-sauvegarde",!dispo||ecritureRatee);
    el.textContent=!dispo?"Ce navigateur refuse l'enregistrement local (navigation privée ou fichier bloqué) : ta progression sera perdue en fermant la page."
      :ecritureRatee?"Enregistrement impossible pour l'instant (mémoire du navigateur pleine). Exporte ta progression pour ne rien perdre."
      :PAGE?tp("sync","Progression enregistrée dans ce navigateur, sur cet appareil. Pour la retrouver ailleurs : Statistiques, erreurs et sauvegarde → Exporter, puis Importer de l'autre côté.")
      :"Progression enregistrée dans ce navigateur, sur cet appareil.";
  }

  /* ---------- page d'entraînement ---------- */
  let PAGE=null,minuteur=null;
  function sauverPage(){if(PAGE) ecrire(PAGE.id,PAGE.S);}
  const $=id=>document.getElementById(id);
  const ecrireTexte=(id,t)=>{const e=$(id);if(e) e.textContent=t;};

  /* o = {id, S, reviser(compétences) → nombre d'exercices, rafraichir() (tableau de bord après import ou autre onglet),
         reinitialiser() (séries à refaire après un effacement)} */
  function brancher(o){
    PAGE=o;const S=o.S;
    const precedente=S.meta.pos||null;
    S.meta.vu=Date.now();sauverPage();
    etatSauvegarde();

    // chronomètre : temps d'activité (page visible et action dans les deux dernières minutes)
    let derniere=Date.now();
    const bouge=()=>{derniere=Date.now();};
    ["keydown","pointerdown","input","scroll","wheel"].forEach(ev=>addEventListener(ev,bouge,{passive:true,capture:true}));
    clearInterval(minuteur);
    minuteur=setInterval(()=>{
      if(document.visibilityState!=="visible"||Date.now()-derniere>120000||document.documentElement.classList.contains("verrou")) return; // verrou : barrière d'accès
      const j=jour(),d=S.days[j]||[0,0,0];d[2]=(d[2]||0)+PAS;S.days[j]=d;sauverPage();
      if(d[2]%60===0) tableau();
    },PAS*1000);
    addEventListener("pagehide",sauverPage);
    // un autre onglet a écrit (même page, import depuis l'accueil) : on fusionne ; il a tout effacé : on efface aussi
    addEventListener("storage",e=>{
      if(e.key!==null&&e.key!==cle(o.id)) return;
      try{
        const avant=S.meta.raz||0;
        if(e.key===null||e.newValue===null) effacer(S);else fusionner(S,propre(JSON.parse(e.newValue)));
        if((S.meta.raz||0)>avant&&o.reinitialiser) o.reinitialiser();
        if(o.rafraichir) o.rafraichir();else tableau();
      }catch(x){}
    });

    // position de lecture
    const lecon=$("lesson");
    const sections=lecon?[...lecon.querySelectorAll(":scope > section[id]")]:[];
    const nomDe=sec=>{const a=document.querySelector('nav.bar a[href="#'+sec.id+'"]');return a?a.textContent.trim():texte(sec.querySelector("h2")).replace(/\[([^|\]]+)\|[^\]]*\]/g,"$1");};
    const hautNav=()=>{const n=document.querySelector("nav.bar");return n?n.offsetHeight:0;};
    let tPos=null,bouge2=false;
    const noterPosition=()=>{
      clearTimeout(tPos);if(!bouge2) return;
      const y=scrollY+hautNav()+innerHeight*.25;
      const sec=sections.filter(s=>s.offsetTop<=y).pop();
      if(!sec) return;
      S.meta.pos={id:sec.id,nom:nomDe(sec),f:Math.max(0,Math.min(1,(scrollY+hautNav()-sec.offsetTop)/Math.max(1,sec.offsetHeight))),d:Date.now()};
      sauverPage();
    };
    addEventListener("scroll",()=>{bouge2=true;clearTimeout(tPos);tPos=setTimeout(noterPosition,700);},{passive:true});
    addEventListener("pagehide",noterPosition);
    document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden") noterPosition();});
    const rep=$("reprendre");
    if(rep&&precedente&&sections.length){
      const sec=document.getElementById(precedente.id);
      const utile=sec&&(sec!==sections[0]||precedente.f>.15);
      if(utile){
        rep.hidden=false;rep.href="#"+sec.id;
        rep.innerHTML=tp("reprendre","Reprendre : ")+esc(nomDe(sec));
        rep.title="Revenir où tu t'étais arrêté ("+ilya(precedente.d)+")";
        rep.addEventListener("click",e=>{
          e.preventDefault();
          scrollTo({top:Math.max(0,sec.offsetTop+precedente.f*sec.offsetHeight-hautNav()-8)});
          history.replaceState(null,"","#"+sec.id);
        });
      }
    }

    // révision des erreurs
    const rev=$("btn-reviser");
    if(rev) rev.addEventListener("click",()=>{
      const l=aRevoir(S);if(!l.length) return;
      const n=o.reviser(l);
      if(n){const m=$("mur");if(m) m.scrollIntoView({block:"start"});}
    });

    // sauvegarde : panneau du tableau de bord et bouton du pied de page (cette page)
    brancherDonnees($("donnees-page"),()=>{if(o.rafraichir) o.rafraichir();else tableau();});
    const pied=$("reset");
    if(pied) confirmer(pied,pied.textContent,()=>{effacerPage(o.id);if(o.rafraichir) o.rafraichir();const m=$("reset-msg");if(m) m.textContent=tp("efface","Progression de cette page effacée.");},$("reset-msg"));
  }

  function tableau(){
    if(!PAGE) return;
    const S=PAGE.S,st=stats([S]);
    ecrireTexte("n-today",st.auj[0]);
    ecrireTexte("n-today-sub",st.auj[0]||st.auj[2]>=60?tp("justes","{pct} justes · {duree}",{pct:pct(st.auj[1],st.auj[0]),duree:duree(st.auj[2])}):tp("rienAujourdhui","rien encore aujourd'hui"));
    ecrireTexte("n-acc",pct(st.auj[1],st.auj[0]));
    ecrireTexte("n-serie",st.serie);
    ecrireTexte("n-serie-sub",tp("record","record {record} · {jours} jour{s} en tout",{record:st.record,jours:st.jours,s:st.jours>1?"s":""}));
    ecrireTexte("n-days",st.jours);
    ecrireTexte("n-total",st.tot[0]);
    ecrireTexte("n-total-sub",st.tot[0]||st.tot[2]>=60?tp("justes","{pct} justes · {duree}",{pct:pct(st.tot[1],st.tot[0]),duree:duree(st.tot[2])}):tp("pasCommence","pas encore commencé"));
    const l=aRevoir(S);
    ecrireTexte("n-revoir",l.length);
    const rev=$("btn-reviser");if(rev) rev.disabled=!l.length;
    ecrireTexte("stats-resume",tp("statsResume","{jours} jour{s} d'activité · {duree} · {err} erreur{se} en mémoire",{jours:st.jours,s:st.jours>1?"s":"",duree:duree(st.tot[2]),err:S.err.length,se:S.err.length>1?"s":""}));
    calendrier($("calendrier"),st.J,SEMAINES_PAGE);
    const ch=$("chiffres");
    if(ch) ch.innerHTML=[
      ["Jours d'activité",st.jours],["Série actuelle",st.serie+" jour"+(st.serie>1?"s":"")],["Record",st.record+" jour"+(st.record>1?"s":"")],
      ["Temps total",duree(st.tot[2])],["Réussite globale",pct(st.tot[1],st.tot[0])],
      ["Meilleure journée",st.meilleur?st.J[st.meilleur][0]+" réponses, "+dateTexte(st.meilleur):"–"],
      ["Compétences vues",Object.keys(S.sk).filter(k=>k[0]!=="@").length]
    ].map(x=>"<div><dt>"+x[0]+"</dt><dd>"+esc(x[1])+"</dd></div>").join("");
    const le=$("liste-erreurs");
    if(le){
      const der=S.err.slice(-12).reverse();
      le.innerHTML=der.length?der.map(e=>'<li class="'+(du(S,e.k)?"due":"vue")+'">'+
        '<div class="err-meta">'+(e.tn?'<span class="chip t" style="--c:'+(/^[\w-]+$/.test(e.t)?"var(--t-"+e.t+",var(--ink))":"var(--ink)")+'">'+esc(e.tn)+"</span>":"")+"<span>"+esc(ilya(e.d))+"</span>"+
        (du(S,e.k)?'<span class="etat">à revoir</span>':'<span class="etat ok">✓ revu</span>')+"</div>"+
        '<div class="err-q">'+ruby(e.q)+"</div>"+
        '<div class="err-r"><span>Ta réponse</span> <span class="jp">'+ruby(e.r)+"</span></div>"+
        '<div class="err-s"><span>Réponse</span> <span class="jp">'+ruby(e.s)+"</span></div></li>").join("")
        :'<li class="aucune">Aucune erreur en mémoire pour l\'instant. Chaque exercice raté s\'ajoute ici et revient dans « Réviser mes erreurs » jusqu\'à deux réussites du premier coup.</li>';
    }
  }
  function maitrise(S,m){if(S&&S.meta) S.meta.m=Math.round(Math.max(0,Math.min(1,m))*100);}

  /* ---------- accueil ---------- */
  function accueil(){
    const etats=SITE.pages.map(p=>({p,S:charger(p.id)}));
    const st=stats(etats.map(x=>x.S));
    const due=etats.reduce((a,x)=>a+aRevoir(x.S).length,0);
    ecrireTexte("g-today",st.auj[0]);
    ecrireTexte("g-today-sub",st.auj[0]||st.auj[2]>=60?pct(st.auj[1],st.auj[0])+" justes · "+duree(st.auj[2]):"rien encore aujourd'hui");
    ecrireTexte("g-serie",st.serie);
    ecrireTexte("g-serie-sub","record "+st.record+" · "+st.jours+" jour"+(st.jours>1?"s":"")+" en tout");
    ecrireTexte("g-total",st.tot[0]);
    ecrireTexte("g-total-sub",st.tot[0]||st.tot[2]>=60?pct(st.tot[1],st.tot[0])+" justes · "+duree(st.tot[2]):"pas encore commencé");
    ecrireTexte("g-revoir",due);
    ecrireTexte("g-revoir-sub",due?"exercices ratés, sur "+etats.filter(x=>aRevoir(x.S).length).length+" page(s)":"rien à revoir");
    calendrier($("calendrier"),st.J,SEMAINES_ACCUEIL);
    // reprise : la dernière page ouverte, à l'endroit où tu t'étais arrêté
    const der=etats.filter(x=>x.S.meta.vu).sort((a,b)=>Math.max(b.S.meta.vu,(b.S.meta.pos||{}).d||0)-Math.max(a.S.meta.vu,(a.S.meta.pos||{}).d||0))[0];
    const rep=$("reprendre");
    if(rep&&der){
      const pos=der.S.meta.pos;
      rep.hidden=false;rep.href=SITE.base+der.p.id+"/"+(pos?"#"+pos.id:"");
      rep.innerHTML="Reprendre : "+esc(der.p.sujet)+(pos&&pos.nom?" · "+esc(pos.nom):"");
    }
    // suivi par fiche
    etats.forEach(({p,S})=>{
      const el=document.querySelector('.fiche[data-id="'+p.id+'"] .suivi');if(!el) return;
      const s=stats([S]),n=aRevoir(S).length,m=typeof S.meta.m==="number"?S.meta.m:null;
      if(!s.tot[0]){el.innerHTML='<span class="suivi-texte">'+(S.meta.vu?"Ouverte "+ilya(S.meta.vu)+", aucun exercice fait":"Pas encore commencée")+"</span>";return;}
      el.innerHTML=(m!==null?'<span class="suivi-barre" aria-hidden="true"><span style="width:'+m+'%"></span></span>':"")+
        '<span class="suivi-texte">'+(m!==null?"<b>Maîtrise "+m+" %</b> · ":"")+s.tot[0]+" réponse"+(s.tot[0]>1?"s":"")+" · "+pct(s.tot[1],s.tot[0])+" justes"+
        (n?" · <b>"+n+" à revoir</b>":"")+(S.meta.vu?" · vue "+ilya(S.meta.vu):"")+"</span>";
    });
    // tableau « page par page »
    etats.forEach(({p,S})=>{
      const el=document.querySelector('#sauvegarde tr[data-id="'+p.id+'"] .sauv-etat');if(!el) return;
      const s=stats([S]),n=aRevoir(S).length;
      el.textContent=!lire(p.id)?"rien d'enregistré":!s.tot[0]&&!S.err.length?"aucun exercice fait"+(S.meta.vu?" · vue "+ilya(S.meta.vu):""):s.tot[0]+" réponse"+(s.tot[0]>1?"s":"")+" · "+s.jours+" jour"+(s.jours>1?"s":"")+" · "+n+" à revoir"+(S.meta.vu?" · vue "+ilya(S.meta.vu):"");
    });
    etatSauvegarde();
    const recharger=()=>setTimeout(()=>location.reload(),1500);
    brancherDonnees($("donnees-site"),recharger);
    brancherDonnees($("sauvegarde"),recharger);
  }

  window.Memoire={cle,charger,lire,ecrire,propre,fusionner,noter,du,aRevoir,erreur,effacer,stats,maitrise,
    brancher,tableau,sauver:sauverPage,accueil,exporter,importer,disponible:()=>dispo,jour,REUSSITES};
})();
