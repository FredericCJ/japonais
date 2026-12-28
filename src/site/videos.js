// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Page « Vidéos pour l'écoute extensive » (src/pages/ecoute-extensive.astro).
   Données : window.VIDEOS (src/ressources/ecoute-extensive/videos.js, généré) :
     paliers [[id, libellé, description]], ch [noms de chaîne], tags [sujets], fmts [formats],
     v [[id YouTube, titre, n° chaîne, durée "m:ss", secondes, « il y a … », palier, [n° sujets], n° format, âge en jours, natif 0|1]]
     dans l'ordre de difficulté croissante (le rang affiché est la position dans ce tableau).
   Rendu : seules les vidéos retenues par les filtres sont mises dans la page, par tranches de 120 par palier
   (bouton « Afficher … de plus ») : 10 000 lignes d'un coup coûtaient plusieurs secondes de mise en page.
   Filtres combinables (paliers multiples, durée, sujet, format, public, publication, état, recherche) et vues préréglées.
   Mémoire : localStorage « japonais-ecoute-extensive-v1 » (vidéos écoutées, filtres), export et import JSON qui fusionnent. */
import {PiedEtat} from "./pied.js";

export function demarrerVideos(){
  const D=window.VIDEOS, CLE="japonais-ecoute-extensive-v1";
  const $=id=>document.getElementById(id);
  const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
  const heures=s=>{const m=Math.round(s/60),h=Math.floor(m/60);return h?h+" h "+String(m%60).padStart(2,"0"):m+" min";};
  const nb=n=>n.toLocaleString("fr-FR");
  const DEFAUT={pal:[],dur:"tout",sujet:"",fmt:"",pub:"tout",age:"tout",etat:"tout",q:"",vue:"tout"};
  let E=new Set(), F={...DEFAUT}, filtresOuverts=null;
  try{const s=JSON.parse(localStorage.getItem(CLE)||"{}");E=new Set(s.e||[]);Object.assign(F,s.f||{});F.q="";filtresOuverts=s.o??null;}catch(e){}
  const sauver=()=>{try{localStorage.setItem(CLE,JSON.stringify({e:[...E],f:{...F,q:""},o:filtresOuverts}));}catch(e){}};

  /* ---------- vues préréglées ---------- */
  const VUES=[
    ["tout","Tout","Toute la liste, de la plus facile à la plus difficile",{}],
    ["niveau","Mon niveau","Paliers 1 et 2, pas encore écoutées",{pal:["p1","p2"],etat:"non"}],
    ["courtes","Pause courte","Moins de 10 min, paliers 1 à 3",{pal:["p1","p2","p3"],dur:"10"}],
    ["longues","Longue écoute","Plus de 20 min, paliers 1 à 4",{pal:["p1","p2","p3","p4"],dur:"20+"}],
    ["podcasts","Podcasts","Podcasts pour apprenants, paliers 1 à 5",{pal:["p1","p2","p3","p4","p5"],fmt:"Podcast"}],
    ["histoires","Histoires et saynètes","Contes, histoires et petites scènes jouées",{fmt:"Conte|Saynète"}],
    ["vie","Vie au Japon","Vlogs et vie quotidienne, tous paliers",{fmt:"Vlog"}],
    ["natif","Bain natif","Vidéos faites pour des Japonais : paliers 7 et 8",{pal:["p7","p8"]}],
    ["recentes","Récentes","Publiées il y a moins de 3 mois",{age:"90"}],
  ];
  /* ---------- rendu : seules les vidéos retenues sont dans la page, par tranches de PAS par palier ---------- */
  const tagsNom=D.tags, fmts=D.fmts, PAS=120;
  const cle=D.v.map(v=>(v[1]+" "+D.ch[v[2]]+" "+v[7].map(x=>tagsNom[x]).join(" ")+" "+(v[8]>=0?fmts[v[8]]:"")).toLowerCase());
  let retenues={}, limite={};
  const ligne=k=>{const [id,t,c,d,s,p,l,tg,f]=D.v[k],n=D.ch[c],fm=f>=0?fmts[f]:"",e=E.has(id);
    return `<li data-i="${k}"${e?' class="ecoutee"':""}><span class="rang" aria-hidden="true">${k+1}</span><input type="checkbox"${e?" checked":""} aria-label="Écoutée : ${esc(t)}"><span class="titre"><a lang="ja" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">${esc(t)}</a><span class="sous"><span class="meta"><b lang="ja">${esc(n)}</b>${p?" · "+esc(p):""}</span>${tg.map(x=>`<span class="tg">${esc(tagsNom[x])}</span>`).join("")}${fm?`<span class="tg fmt">${esc(fm)}</span>`:""}</span></span><span class="duree">${d}</span></li>`;};
  function rendre(){
    let h="",vis=0;
    D.paliers.forEach(([k,lab,desc])=>{
      const r=retenues[k]||[];if(!r.length) return;vis+=r.length;
      const lim=Math.min(r.length,limite[k]||PAS),s=r.reduce((a,i)=>a+D.v[i][4],0);
      h+=`<section class="palier" data-pal="${k}" style="--lc:var(--l-${k})" aria-labelledby="t-${k}"><header><h2 id="t-${k}">${esc(lab)}</h2><p>${nb(r.length)} vidéo${r.length>1?"s":""}, ${heures(s)} · ${esc(desc)}</p></header><ol class="videos" data-brut>`;
      for(let j=0;j<lim;j++) h+=ligne(r[j]);
      h+="</ol>";
      if(lim<r.length) h+=`<p class="plus"><button type="button" class="b ghost" data-plus="${k}">Afficher ${nb(Math.min(PAS,r.length-lim))} vidéos de plus</button> <span>${nb(lim)} sur ${nb(r.length)} affichées dans ce palier</span></p>`;
      h+="</section>";
    });
    if(!vis) h='<p class="vide">Aucune vidéo ne correspond à ces filtres. <button type="button" class="b quiet" data-vue="tout">Tout afficher</button></p>';
    $("liste").innerHTML=h;
  }
  $("liste").addEventListener("change",e=>{const c=e.target.closest("input[type=checkbox]");if(!c) return;const li=c.closest("li"),id=D.v[+li.dataset.i][0];
    c.checked?E.add(id):E.delete(id);li.classList.toggle("ecoutee",c.checked);sauver();compter();});
  $("liste").addEventListener("click",e=>{const b=e.target.closest("[data-plus]");if(!b) return;const k=b.dataset.plus;limite[k]=(limite[k]||PAS)+PAS;
    rendre();const a=document.querySelector(`section[data-pal="${k}"] li:nth-child(${limite[k]-PAS+1}) a`);if(a) a.focus({preventScroll:true});});

  /* ---------- contrôles ---------- */
  $("seg-pal").innerHTML=D.paliers.map(([k,l])=>`<button type="button" data-v="${k}" title="${esc(l)}" aria-label="${esc(l)}">${k.slice(1)}</button>`).join("");
  $("seg-pal").querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{const k=b.dataset.v,s=new Set(F.pal);s.has(k)?s.delete(k):s.add(k);F.pal=D.paliers.map(p=>p[0]).filter(x=>s.has(x));F.vue="";maj();}));
  const remplir=(id,tous,liste,compte)=>{$(id).innerHTML=`<option value="">${tous}</option>`+liste.map(x=>`<option value="${esc(x)}">${esc(x)} (${nb(compte(x))})</option>`).join("");};
  const cntTag=x=>{const j=tagsNom.indexOf(x);return D.v.filter(v=>v[7].includes(j)).length;};
  const cntFmt=x=>{const j=fmts.indexOf(x);return D.v.filter(v=>v[8]===j).length;};
  remplir("f-sujet","tous les sujets",[...tagsNom].sort((a,b)=>a.localeCompare(b,"fr")),cntTag);
  remplir("f-fmt","tous les formats",[...fmts].sort((a,b)=>a.localeCompare(b,"fr")),cntFmt);
  const sel={"f-dur":"dur","f-sujet":"sujet","f-fmt":"fmt","f-pub":"pub","f-age":"age","f-etat":"etat"};
  Object.entries(sel).forEach(([id,k])=>$(id).addEventListener("change",e=>{F[k]=e.target.value;F.vue="";maj();}));
  $("q").addEventListener("input",e=>{F.q=e.target.value.trim().toLowerCase();filtrer();});
  $("vues").innerHTML=VUES.map(([k,l,t])=>`<button type="button" class="vue" data-vue="${k}" title="${esc(t)}">${esc(l)}</button>`).join("");
  document.addEventListener("click",e=>{const b=e.target.closest("[data-vue]");if(!b) return;const v=VUES.find(x=>x[0]===b.dataset.vue);F={...DEFAUT,...v[3],vue:v[0]};$("q").value="";maj();});
  $("raz").addEventListener("click",()=>{F={...DEFAUT};$("q").value="";maj();});
  const panneau=$("filtres"),bouton=$("bouton-filtres");
  const ouvrir=o=>{panneau.hidden=!o;bouton.setAttribute("aria-expanded",String(o));};
  bouton.addEventListener("click",()=>{filtresOuverts=panneau.hidden;ouvrir(filtresOuverts);sauver();if(filtresOuverts){panneau.scrollIntoView({block:"start"});panneau.querySelector("button,select,input").focus({preventScroll:true});}});
  ouvrir(filtresOuverts??true);

  /* ---------- filtrage ---------- */
  const okDur=s=>{switch(F.dur){case "10":return s<600;case "10-20":return s>=600&&s<1200;case "20-40":return s>=1200&&s<2400;case "40+":return s>=2400;case "20+":return s>=1200;default:return true;}};
  function maj(){sauver();filtrer();}
  function filtrer(){
    $("seg-pal").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(F.pal.includes(b.dataset.v))));
    if(F.fmt&&![...$("f-fmt").options].some(o=>o.value===F.fmt)){const o=document.createElement("option");o.value=F.fmt;o.textContent=F.fmt.split("|").join(" ou ");$("f-fmt").append(o);}
    Object.entries(sel).forEach(([id,k])=>{$(id).value=F[k];$(id).classList.toggle("actif",!!F[k]&&F[k]!=="tout");});
    document.querySelectorAll("#vues .vue").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.vue===F.vue)));
    const js=F.sujet?tagsNom.indexOf(F.sujet):-1, jf=F.fmt?F.fmt.split("|").map(x=>fmts.indexOf(x)):null;
    retenues={};limite={};
    D.v.forEach((v,k)=>{
      const e=E.has(v[0]);
      if((!F.pal.length||F.pal.includes(v[6]))&&okDur(v[4])&&(js<0||v[7].includes(js))&&(!jf||jf.includes(v[8]))&&(F.pub==="tout"||(F.pub==="natif")===!!v[10])
        &&(F.age==="tout"||(v[9]>=0&&v[9]<=+F.age))&&(F.etat==="tout"||(F.etat==="non")!==e)&&(!F.q||cle[k].includes(F.q)))
        (retenues[v[6]]=retenues[v[6]]||[]).push(k);
    });
    rendre();compter();
    const actifs=(F.pal.length?1:0)+Object.values(sel).filter(k=>F[k]&&F[k]!=="tout").length+(F.q?1:0);
    bouton.textContent="Filtres"+(actifs?` (${actifs})`:"");
  }
  function compter(){
    const vis=Object.values(retenues).reduce((a,r)=>a+r.length,0);
    const se=D.v.filter(v=>E.has(v[0])).reduce((a,v)=>a+v[4],0);
    $("compte").innerHTML=`<b>${nb(vis)}</b> retenue${vis>1?"s":""} sur ${nb(D.v.length)} · <b>${nb(E.size)}</b> écoutée${E.size>1?"s":""} (${heures(se)})`;
    if(PiedEtat.pret){if(!compter.pied){compter.pied=document.createElement("span");compter.pied.className="pied-ecoute";PiedEtat.ajouter("ecoute",compter.pied,"centre");}
      compter.pied.textContent=nb(E.size)+" écoutée"+(E.size>1?"s":"")+" · "+heures(se);}
  }
  /* ---------- prochaine vidéo, au hasard : parmi les retenues pas encore écoutées ---------- */
  function montrer(k){if(k===undefined) return;
    const pal=D.v[k][6],pos=retenues[pal].indexOf(k);
    if(pos>=(limite[pal]||PAS)){limite[pal]=Math.ceil((pos+1)/PAS)*PAS;rendre();}
    const li=document.querySelector(`li[data-i="${k}"]`);if(!li) return;
    document.querySelectorAll("li.tire").forEach(x=>x.classList.remove("tire"));
    li.classList.add("tire");li.scrollIntoView({block:"center"});li.querySelector("a").focus({preventScroll:true});}
  const restantes=()=>D.paliers.flatMap(([k])=>retenues[k]||[]).filter(k=>!E.has(D.v[k][0]));
  $("suivante").addEventListener("click",()=>montrer(restantes()[0]));
  $("hasard").addEventListener("click",()=>{const c=restantes();montrer(c[Math.floor(Math.random()*c.length)]);});
  /* ---------- export, import ---------- */
  const msg=t=>{$("ecoute-msg").textContent=t;};
  $("exporter").addEventListener("click",()=>{
    const b=new Blob([JSON.stringify({format:"japonais-ecoute-extensive",version:1,exporte:new Date().toISOString(),ecoutees:[...E]})],{type:"application/json"});
    const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="ecoute-extensive-"+new Date().toISOString().slice(0,10)+".json";a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);msg(nb(E.size)+" vidéos écoutées exportées.");});
  $("importer").addEventListener("change",e=>{const f=e.target.files[0];if(!f) return;f.text().then(t=>{
    try{const d=JSON.parse(t);if(d.format!=="japonais-ecoute-extensive") throw 0;const avant=E.size;(d.ecoutees||[]).forEach(x=>E.add(x));
      maj();msg((E.size-avant)+" vidéo(s) écoutée(s) ajoutée(s) par l'import.");}catch(err){msg("Ce fichier n'est pas un export de cette page.");}
    e.target.value="";});});
  filtrer();
}
