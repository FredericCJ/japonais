// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Mémoire du site : progression, statistiques, erreurs à revoir et reprise, gardées dans le navigateur
   (localStorage, propre à chaque navigateur et à chaque appareil, sans synchronisation).
   Ici : le stockage, l'export et l'import, le tableau de bord et ses boutons. Le format de l'état et les calculs
   (score, à revoir, fusion, statistiques) sont dans src/moteur/progression.js, sans DOM.

   Une clé par page (cle(id)) : état décrit dans progression.js.
   Moteur d'une page : S = charger(id, réglages par défaut) ; noter(S, [compétences], score) ;
   erreur(S, compétence, carte) ; du(S, compétence) pour le tirage ; brancher({…}) une fois la page construite ;
   tableau() à chaque rafraîchissement du tableau de bord.
   Accueil : accueil(). Données : exporter(), importer(fichier).
   window.SITE (liste des pages du catalogue) et window.TEXTES_PAGE sont écrits dans la page au build.
   Importable sous Node : rien ne touche au DOM avant l'appel d'une fonction, et sans localStorage rien n'est gardé. */
import {jour,dateDe,decale,propre,effacer,fusionner,ajouterErreur,du,aRevoir,actif,stats} from "../moteur/progression.js";

const SITE=globalThis.SITE||{pages:[]};
const ANCIENNES={"conjugaison-n5":"n5-conjugaison-v1","modalites-n5":"n5-modalites-v1"}; // clés d'avant le site
const cle=id=>ANCIENNES[id]||"gram-"+id+"-v1";
const idDeCle=k=>{for(const i in ANCIENNES) if(ANCIENNES[i]===k) return i;const m=/^gram-(.+)-v1$/.exec(k);return m?m[1]:null;};
const SEMAINES_PAGE=18,SEMAINES_ACCUEIL=26,PAS=15; // PAS : secondes du chronomètre
const FORMAT="japonais-progression";

const pad=n=>String(n).padStart(2,"0");
const MOIS=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
const JOURS=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"];
const liste=(k,def,sep=" ")=>{const t=TP(k);return t==null?def:t.split(sep);};
const dateTexte=s=>{const d=dateDe(s),semaine=liste("jours",JOURS)[d.getDay()],mois=liste("mois",MOIS)[d.getMonth()];
  return tp("date","{semaine} {jour} {mois}",{semaine,jour:d.getDate(),mois});};
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
// texte gardé avec ses furigana [漢字|かな] (|c = kanji du niveau, furigana masqués selon le réglage)
const ruby=s=>esc(s).replace(/\[([^|\]]+)\|([^|\]]*)(\|c)?\]/g,(m,b,r,c)=>"<ruby"+(c?' class="connu"':"")+">"+b+"<rt>"+r+"</rt></ruby>");
const pct=(a,b)=>b?tp("pct","{n} %",{n:Math.round(100*a/b)}):"–";
/* Textes du tableau de bord d'une page : window.TEXTES_PAGE (posé par PageEntrainement quand la page a des libellés
   propres, page de démonstration en japonais) remplace ces quelques phrases, pour cette page seulement ; window.TEXTES_SITE
   (textes-ja.js) traduit le reste de la progression sur cette page. */
const TP=k=>{const P=globalThis.TEXTES_PAGE,T=globalThis.TEXTES_SITE;return P&&P[k]!=null?P[k]:T&&T[k]!=null?T[k]:null;};
const tp=(k,def,v)=>{const m=TP(k);return String(m==null?def:m).replace(/\{(\w+)\}/g,(x,y)=>v&&v[y]!=null?v[y]:x);}; // {record}, {jours}… remplacés aussi dans le texte français par défaut
function duree(sec){
  const m=Math.round((sec||0)/60);
  if(m<60) return tp("duree","{m} min",{m});
  return tp("dureeH","{h} h {m}",{h:Math.floor(m/60),m:pad(m%60)});
}
function ilya(ts){
  if(!ts) return "";
  const j=Math.round((dateDe(jour()).getTime()-dateDe(jour(new Date(ts))).getTime())/864e5);
  return j<=0?tp("aujourdhui","aujourd'hui"):j===1?tp("hier","hier"):tp("ilYa","il y a {j} jours",{j});
}

/* ---------- stockage ---------- */
let dispo=true;
try{const t="__japonais_test";localStorage.setItem(t,"1");localStorage.removeItem(t);}catch(e){dispo=false;}
let ecritureRatee=false;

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

/* ---------- erreurs ---------- */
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
  if(!r) r=tp("repAffichee","(réponse affichée)");
  const ctx=[...carte.querySelectorAll(".row .ctx")].map(texte);
  const chip=carte.querySelector(".chip.t"),m=/--t-([\w-]+)/.exec(carte.getAttribute("style")||"");
  ajouterErreur(S,{k,t:m?m[1]:"",tn:chip?chip.textContent.trim():"",q:texte(q)+(ctx.length&&inp?" — "+ctx.join(" … "):""),r,s});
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
    if(lun.getDate()<=7) h+='<span class="cal-mois" style="grid-column:'+(w+2)+'">'+liste("mois",MOIS)[lun.getMonth()]+"</span>";
    for(let i=0;i<7;i++){
      const d=decale(debut,7*w+i),k=jour(d);
      if(d>fin) continue;
      const x=J[k],n=niveau(x);if(n) actifs++;
      const rep=x&&x[0]?tp("jourReponses","{n} réponse{s}, {pct} justes",{n:x[0],s:x[0]>1?"s":"",pct:pct(x[1],x[0])}):tp("aucuneReponse","aucune réponse");
      const lab=tp("jourCalendrier","{date} : {rep}",{date:dateTexte(k),rep})+(x&&x[2]>=60?", "+duree(x[2]):"");
      h+='<i class="cal-j" data-n="'+n+'" style="grid-column:'+(w+2)+";grid-row:"+(i+2)+'" title="'+esc(lab)+'"'+(k===jour()?' data-auj="1"':"")+"></i>";
    }
  }
  liste("joursCourts",["lun.","","mer.","","ven.","",""],",").forEach((j,i)=>{if(j) h+='<span class="cal-jour" style="grid-row:'+(i+2)+'">'+j+"</span>";});
  el.innerHTML=h;
  el.style.setProperty("--semaines",semaines);
  el.setAttribute("aria-label",tp("calendrier","Calendrier d'activité des {semaines} dernières semaines : {actifs} jour{s} d'entraînement. Survole une case pour le détail du jour.",{semaines,actifs,s:actifs>1?"s":""}));
}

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
  if(!brut||brut.format!==FORMAT||!brut.pages||typeof brut.pages!=="object") throw new Error(tp("pasSauvegarde","Ce fichier n'est pas une sauvegarde de progression de ce site."));
  const faits=[];
  for(const id in brut.pages){
    if(!/^[a-z0-9-]{1,60}$/.test(id)) continue;
    const R=propre(brut.pages[id]);
    if(PAGE&&PAGE.id===id){fusionner(PAGE.S,R);sauverPage();PAGE.rafraichir&&PAGE.rafraichir();}
    else{const S=fusionner(charger(id),R);if(!ecrire(id,S)) throw new Error(tp("refusEcriture","Le navigateur a refusé l'enregistrement (mémoire pleine ou bloquée)."));}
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
  if(!dispo){racine.querySelectorAll("button,input").forEach(b=>b.disabled=true);dire(tp("stockageRefuse","Ce navigateur refuse l'enregistrement local : rien à exporter, importer ni effacer."));return;}
  racine.querySelectorAll("[data-exporter]").forEach(b=>b.addEventListener("click",()=>{
    const v=b.dataset.exporter,n=exporter(v==="site"?null:[v]);
    dire(!n?tp("exportRien","Rien à exporter pour l'instant."):v==="site"?tp("exportSite","Fichier exporté : {n} page{s}. Importe-le dans l'autre navigateur pour tout retrouver.",{n,s:n>1?"s":""})
      :tp("exportPage","Fichier exporté : la page « {titre} » seule. Importe-le dans l'autre navigateur pour la retrouver.",{titre:titreDe(v)}));
  }));
  racine.querySelectorAll("[data-effacer]").forEach(b=>{
    const v=b.dataset.effacer;
    confirmer(b,b.textContent,()=>{
      if(v==="site") effacerTout();else effacerPage(v);
      dire(v==="site"?tp("effaceSite","Toute la progression de ce navigateur est effacée (réglages gardés)."):tp("effacePage","Progression de la page « {titre} » effacée (réglages gardés).",{titre:titreDe(v)}));
      if(apres) apres();
    },msg);
  });
  if(fi) fi.addEventListener("change",async()=>{
    const f=fi.files&&fi.files[0];if(!f) return;
    try{const ids=await importer(f);dire(ids.length?tp("importe","Progression importée et fusionnée : {pages}.",{n:ids.length,pages:ids.map(titreDe).join(", ")}):tp("importeVide","Le fichier ne contient aucune page."));if(apres) apres();}
    catch(e){dire(tp("importImpossible","Import impossible : {erreur}",{erreur:e instanceof SyntaxError?tp("jsonInvalide","le fichier n'est pas du JSON valide."):e.message}));}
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
  el.textContent=!dispo?tp("syncRefus","Ce navigateur refuse l'enregistrement local (navigation privée ou fichier bloqué) : ta progression sera perdue en fermant la page.")
    :ecritureRatee?tp("syncRate","Enregistrement impossible pour l'instant (mémoire du navigateur pleine). Exporte ta progression pour ne rien perdre.")
    :PAGE?tp("sync","Progression enregistrée dans ce navigateur, sur cet appareil. Pour la retrouver ailleurs : Statistiques, erreurs et sauvegarde → Exporter, puis Importer de l'autre côté.")
    :"Progression enregistrée dans ce navigateur, sur cet appareil.";
}

/* ---------- page d'entraînement ---------- */
let PAGE=null,minuteur=null;
function sauverPage(){if(PAGE) ecrire(PAGE.id,PAGE.S);}
const $=id=>document.getElementById(id);
const ecrireTexte=(id,t)=>{const e=$(id);if(e) e.textContent=t;};
const pl=(n,un,plusieurs=un+"s")=>n>1?plusieurs:un; // 0 et 1 au singulier
const chiffre=(id,n,lib)=>{ecrireTexte(id,n);ecrireTexte(id+"-lib",lib);}; // un compteur et son libellé accordé (#<id>-lib, s'il existe)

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

  // <page>/#reviser (lien « N à revoir » de l'accueil) : ouvrir directement la révision. Ici, pour tous les moteurs ;
  // après le chargement et les polices, puis une seconde visée : sur une longue page, la mise en page bouge encore
  if(location.hash==="#reviser") addEventListener("load",()=>document.fonts.ready.then(()=>{
    const b=$("btn-reviser");if(!b||b.disabled) return;
    b.click();
    const viser=()=>{const c=document.querySelector("#mur .drill")||$("mur");if(c) c.scrollIntoView({block:"start",behavior:"instant"});};
    viser();setTimeout(viser,400);
  }));

  // sauvegarde : panneau du tableau de bord et bouton du pied de page (cette page)
  brancherDonnees($("donnees-page"),()=>{if(o.rafraichir) o.rafraichir();else tableau();});
  const pied=$("reset");
  if(pied) confirmer(pied,pied.textContent,()=>{effacerPage(o.id);if(o.rafraichir) o.rafraichir();const m=$("reset-msg");if(m) m.textContent=tp("efface","Progression de cette page effacée.");},$("reset-msg"));
}

function tableau(){
  if(!PAGE) return;
  const S=PAGE.S,st=stats([S]);
  chiffre("n-today",st.auj[0],pl(st.auj[0],"réponse")+" aujourd'hui");
  ecrireTexte("n-today-sub",st.auj[0]||st.auj[2]>=60?tp("justes","{pct} justes · {duree}",{pct:pct(st.auj[1],st.auj[0]),duree:duree(st.auj[2])}):tp("rienAujourdhui","rien encore aujourd'hui"));
  ecrireTexte("n-acc",pct(st.auj[1],st.auj[0]));
  chiffre("n-serie",st.serie,pl(st.serie,"jour")+" de suite");
  ecrireTexte("n-serie-sub",tp("record","record {record} · {jours} jour{s} en tout",{record:st.record,jours:st.jours,s:st.jours>1?"s":""}));
  ecrireTexte("n-days",st.jours);
  chiffre("n-total",st.tot[0],pl(st.tot[0],"réponse")+" au total");
  ecrireTexte("n-total-sub",st.tot[0]||st.tot[2]>=60?tp("justes","{pct} justes · {duree}",{pct:pct(st.tot[1],st.tot[0]),duree:duree(st.tot[2])}):tp("pasCommence","pas encore commencé"));
  const l=aRevoir(S);
  chiffre("n-revoir",l.length,pl(l.length,"exercice")+" à revoir");
  const rev=$("btn-reviser");if(rev) rev.disabled=!l.length;
  ecrireTexte("stats-resume",tp("statsResume","{jours} jour{s} d'activité · {duree} · {err} erreur{se} en mémoire",{jours:st.jours,s:st.jours>1?"s":"",duree:duree(st.tot[2]),err:S.err.length,se:S.err.length>1?"s":""}));
  calendrier($("calendrier"),st.J,SEMAINES_PAGE);
  const ch=$("chiffres");
  const jours=n=>tp("nbJours","{n} jour{s}",{n,s:n>1?"s":""});
  if(ch) ch.innerHTML=[
    [tp("chJours","Jours d'activité"),st.jours],[tp("chSerie","Série actuelle"),jours(st.serie)],[tp("chRecord","Record"),jours(st.record)],
    [tp("chTemps","Temps total"),duree(st.tot[2])],[tp("chReussite","Réussite globale"),pct(st.tot[1],st.tot[0])],
    [tp("chMeilleur","Meilleure journée"),st.meilleur?tp("meilleur","{n} réponse{s}, {date}",{n:st.J[st.meilleur][0],s:st.J[st.meilleur][0]>1?"s":"",date:dateTexte(st.meilleur)}):"–"],
    [tp("chCompetences","Compétences vues"),Object.keys(S.sk).filter(k=>k[0]!=="@").length]
  ].map(x=>"<div><dt>"+x[0]+"</dt><dd>"+esc(x[1])+"</dd></div>").join("");
  const le=$("liste-erreurs");
  if(le){
    const der=S.err.slice(-12).reverse();
    le.innerHTML=der.length?der.map(e=>'<li class="'+(du(S,e.k)?"due":"vue")+'">'+
      '<div class="err-meta">'+(e.tn?'<span class="chip t" style="--c:'+(/^[\w-]+$/.test(e.t)?"var(--t-"+e.t+",var(--ink))":"var(--ink)")+'">'+esc(e.tn)+"</span>":"")+"<span>"+esc(ilya(e.d))+"</span>"+
      '<span class="etat'+(du(S,e.k)?'">'+tp("aRevoirEtat","à revoir"):' ok">'+tp("revu","✓ revu"))+"</span></div>"+
      '<div class="err-q">'+ruby(e.q)+"</div>"+
      '<div class="err-r"><span>'+tp("taReponse","Ta réponse")+'</span> <span class="jp">'+ruby(e.r)+"</span></div>"+
      '<div class="err-s"><span>'+tp("reponse","Réponse")+'</span> <span class="jp">'+ruby(e.s)+"</span></div></li>").join("")
      :'<li class="aucune">'+tp("aucuneErreur","Aucune erreur en mémoire pour l'instant. Chaque exercice raté s'ajoute ici et revient dans « Réviser mes erreurs » jusqu'à deux réussites du premier coup.")+'</li>';
  }
}

/* ---------- accueil ---------- */
// remplit l'accueil ; rend {due : exercices à revoir sur tout le site, pire : id de la page qui en a le plus}
function accueil(){
  const etats=SITE.pages.map(p=>({p,S:charger(p.id)}));
  const st=stats(etats.map(x=>x.S));
  const aFaire=etats.map(x=>({id:x.p.id,n:aRevoir(x.S).length})).filter(x=>x.n).sort((a,b)=>b.n-a.n);
  const due=aFaire.reduce((a,x)=>a+x.n,0);
  chiffre("g-today",st.auj[0],pl(st.auj[0],"réponse")+" aujourd'hui");
  ecrireTexte("g-today-sub",st.auj[0]||st.auj[2]>=60?pct(st.auj[1],st.auj[0])+" justes · "+duree(st.auj[2]):"rien encore aujourd'hui");
  chiffre("g-serie",st.serie,pl(st.serie,"jour")+" de suite");
  ecrireTexte("g-serie-sub","record "+st.record+" · "+st.jours+" "+pl(st.jours,"jour")+" en tout");
  chiffre("g-total",st.tot[0],pl(st.tot[0],"réponse")+" au total");
  ecrireTexte("g-total-sub",st.tot[0]||st.tot[2]>=60?pct(st.tot[1],st.tot[0])+" justes · "+duree(st.tot[2]):"pas encore commencé");
  chiffre("g-revoir",due,pl(due,"exercice")+" à revoir");
  ecrireTexte("g-revoir-sub",due?pl(due,"exercice raté","exercices ratés")+", sur "+aFaire.length+" "+pl(aFaire.length,"page"):"rien à revoir");
  calendrier($("calendrier"),st.J,SEMAINES_ACCUEIL);
  // ni chiffres à zéro ni calendrier vide : le bloc n'apparaît qu'une fois qu'il y a quelque chose à montrer
  const bloc=$("dash");if(bloc) bloc.hidden=!(st.tot[0]||st.jours||due);
  // reprise : la dernière page ouverte, à l'endroit où tu t'étais arrêté ; sinon, une invitation à commencer
  const quand=S=>Math.max(S.meta.vu||0,(S.meta.pos||{}).d||0);
  const der=etats.filter(x=>x.S.meta.vu).sort((a,b)=>quand(b.S)-quand(a.S))[0];
  const rep=$("reprendre");
  if(rep){
    $("reprise").hidden=!der;$("invitation").hidden=!!der||st.tot[0]>0;
    if(der){
      const pos=der.S.meta.pos,page=$("reprise-page");
      rep.hidden=false;rep.href=SITE.base+der.p.id+"/"+(pos?"#"+pos.id:"");
      page.textContent=der.p.titre;
      if(der.p.demo) page.lang="ja";
      ecrireTexte("reprise-detail",(pos&&pos.nom?pos.nom+". ":"")+"Dernière visite "+ilya(quand(der.S))+".");
    }
  }
  const premiere=!der&&!st.tot[0]; // première visite : inutile de répéter « pas encore commencée » sur chaque ligne
  // suivi par leçon : maîtrise et jauge, détail, « N à revoir » qui mène droit à la révision de la page
  etats.forEach(({p,S})=>{
    const el=document.querySelector('.fiche[data-id="'+p.id+'"] .suivi');if(!el) return;
    const s=stats([S]),n=aRevoir(S).length,m=typeof S.meta.m==="number"?S.meta.m:null;
    if(!s.tot[0]){el.innerHTML=premiere?"":'<span class="suivi-detail">'+(S.meta.vu?"Ouverte "+ilya(S.meta.vu)+", aucun exercice fait":"Pas encore commencée")+"</span>";return;}
    el.innerHTML=(m!==null?'<span class="suivi-maitrise"><span>Maîtrise '+m+' %</span><span class="jauge" style="--v:'+m+'%" aria-hidden="true"></span></span>':"")+
      '<span class="suivi-detail">'+s.tot[0]+" "+pl(s.tot[0],"réponse")+" · "+pct(s.tot[1],s.tot[0])+" justes"+(S.meta.vu?" · vue "+ilya(S.meta.vu):"")+"</span>"+
      (n?'<a class="suivi-revoir" href="'+esc(SITE.base+p.id)+'/#reviser">'+n+" à revoir</a>":'<span class="suivi-ajour">à jour</span>');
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
  return {due,pire:aFaire.length?aFaire[0].id:null};
}

export const disponible=()=>dispo;
export {cle,charger,lire,ecrire,erreur,brancher,tableau,sauverPage as sauver,accueil,exporter,importer};
export {propre,fusionner,noter,ajouterErreur,du,aRevoir,effacer,stats,maitrise,jour,REUSSITES} from "../moteur/progression.js";
