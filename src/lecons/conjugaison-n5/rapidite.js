// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Entraînement de rapidité de la page conjugaison-n5 (page conjugaison-n5-rapidite), demande de Fred du 23 déc. 2026.
   Un verbe à la forme du dictionnaire au centre de l'écran, une consigne (« conjugue au passé poli »), un champ réponse
   en hiragana ou en Hepburn (romaji, converti en kana).
   - Entrée valide. Réponse fausse : texte en rouge, secousse, on reste sur le verbe ; la touche suivante efface le champ
     (le texte faux est sélectionné, la frappe le remplace, saisie japonaise comprise).
   - Entrée sur un champ vide : erreur de saisie (secousse, rien n'est compté). Deux fois de suite (moins de DOUBLE ms) :
     « je ne sais pas », la réponse s'affiche et le verbe suivant arrive. Après une erreur, Entrée sur le texte faux
     inchangé vaut une Entrée sur un champ vide : Entrée Entrée passe aussi.
   - La touche 0 termine l'entraînement (bilan). Rien d'autre ne l'arrête, sauf une durée ou un nombre de verbes choisi.
   Langue (verbes, formes, conjugaison, diagnostic) : langue.js.
   Mémoire du site (site/memoire.js) : une compétence par case famille × forme (« forme:famille », comme la carte de la page
   conjugaison-n5), temps moyen par case et historique des séries dans les réglages de la page (S.set.vit, S.set.series),
   donc dans l'export et l'import.
   demarrerRapidite() monte la page ; enKana et lire (Hepburn → kana) sont sans DOM. */
import {VERBS,FORMS,FORM,HEADS,CLS,CL,CW,conjV,alts,matcher,diagConj,howTo,rb} from "./langue.js";
import * as MEM from "../../site/memoire.js";
import {PiedEtat} from "../../site/pied.js";
import {Barre} from "../../site/barre.js";

/* ---------- Hepburn (et Kunrei) → hiragana ---------- */
const SYL={a:"あ",i:"い",u:"う",e:"え",o:"お","-":"ー"};
(function(){
  const lignes={k:"かきくけこ",g:"がぎぐげご",s:"さしすせそ",z:"ざじずぜぞ",t:"たちつてと",d:"だぢづでど",n:"なにぬねの",
    h:"はひふへほ",b:"ばびぶべぼ",p:"ぱぴぷぺぽ",m:"まみむめも",r:"らりるれろ"};
  for(const c in lignes) [..."aiueo"].forEach((v,i)=>{SYL[c+v]=lignes[c][i];});
  Object.assign(SYL,{ya:"や",yu:"ゆ",yo:"よ",wa:"わ",wo:"を",wi:"うぃ",we:"うぇ",
    shi:"し",chi:"ち",tsu:"つ",fu:"ふ",ji:"じ",dzu:"づ",
    xa:"ぁ",xi:"ぃ",xu:"ぅ",xe:"ぇ",xo:"ぉ",la:"ぁ",li:"ぃ",lu:"ぅ",le:"ぇ",lo:"ぉ",xtu:"っ",ltu:"っ",xtsu:"っ",ltsu:"っ",
    xya:"ゃ",xyu:"ゅ",xyo:"ょ",lya:"ゃ",lyu:"ゅ",lyo:"ょ",
    fa:"ふぁ",fi:"ふぃ",fe:"ふぇ",fo:"ふぉ",je:"じぇ",she:"しぇ",che:"ちぇ",vu:"ゔ"});
  const yo={ky:"き",gy:"ぎ",sh:"し",sy:"し",j:"じ",jy:"じ",zy:"じ",ch:"ち",ty:"ち",cy:"ち",dy:"ぢ",ny:"に",hy:"ひ",by:"び",py:"ぴ",my:"み",ry:"り"};
  for(const c in yo) [["a","ゃ"],["u","ゅ"],["o","ょ"]].forEach(([v,k])=>{SYL[c+v]=yo[c]+k;});
})();
const VOY=/[aiueoy]/;
export function enKana(s){
  s=s.toLowerCase().replace(/[āâ]/g,"aa").replace(/[īî]/g,"ii").replace(/[ūû]/g,"uu").replace(/[ēê]/g,"ee").replace(/[ōô]/g,"ou");
  let out="",i=0;
  while(i<s.length){
    const c=s[i];
    if(!/[a-z'\-]/.test(c)){out+=c;i++;continue;}
    if(c==="'"){i++;continue;}                                  // n' : séparateur
    if(c==="n"){
      const d=s[i+1];
      if(d===undefined||d==="'"){out+="ん";i+=d?2:1;continue;}   // n final, n'
      if(d==="n"){out+="ん";i+=s[i+2]&&VOY.test(s[i+2])?1:2;continue;} // nn → ん ; konna → こんな
      if(!VOY.test(d)){out+="ん";i++;continue;}                 // n devant une consonne : yonde → よんで
    }
    if(c!=="n"&&/[bcdfghjkmpqrstvwxz]/.test(c)&&s[i+1]===c){out+="っ";i++;continue;} // consonne double : katta → かった
    if(c==="t"&&s[i+1]==="c"&&s[i+2]==="h"){out+="っ";i++;continue;} // matchi → まっち
    let lu=false;
    for(let L=4;L>=1;L--){const k=s.substr(i,L);if(SYL[k]){out+=SYL[k];i+=L;lu=true;break;}}
    if(!lu){out+=c;i++;}
  }
  return out;
}
const hira=s=>s.replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60)); // katakana → hiragana
export function lire(brut){ // réponse tapée → kana (ou kanji), sans espaces ni ponctuation
  return hira(enKana(brut.normalize("NFKC").replace(/[\s。、．.,!！?？〜~「」＿_・]/g,"")));
}
const latin=s=>/[a-z]/i.test(s);

/* ---------- page ---------- */
export function demarrerRapidite(){
const ID="conjugaison-n5-rapidite";
const D=document,$=id=>D.getElementById(id);
const el=(t,c,h)=>{const e=D.createElement(t);if(c) e.className=c;if(h!=null) e.innerHTML=h;return e;};
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const jp=s=>'<span class="jp">'+rb(s)+"</span>";
const rnd=n=>Math.floor(Math.random()*n);
const DOUBLE=1200;          // ms : deux Entrée sur un champ vide à moins de DOUBLE ms = « je ne sais pas »
const MAX_TEMPS=60000;      // ms : un temps de réponse plus long (pause, distraction) compte pour MAX_TEMPS
const SERIES_GARDEES=60;    // séries gardées dans l'historique

/* ---------- familles, formes, cases ---------- */
const GROUPES=[
  {id:"godan",nom:"Godan",cls:["u","tsu","ru","mu","bu","nu","ku","gu","su","iku","aru"],c:"var(--c1)"},
  {id:"faux",nom:"Faux ichidan",cls:["r2"],c:"var(--c4)"},
  {id:"ichidan",nom:"Ichidan",cls:["ichi"],c:"var(--c3)"},
  {id:"irr",nom:"する et 来る",cls:["suru","kuru"],c:"var(--c5)"}
];
const DUREES=[["0","sans fin"],["t60","1 min"],["t180","3 min"],["n20","20 verbes"],["n50","50 verbes"]];
const POLI=new Set(["masu","masen","mashita","masendeshita"]);
const consigne=F=>F.id==="te"?"à la forme て":F.to;
const cellId=(f,cls)=>f+":"+cls;

/* ---------- mémoire ---------- */
const DEFAUT={furi:"n4",hint:1,formes:FORMS.map(f=>f.id).join(","),familles:GROUPES.map(g=>g.id).join(","),duree:"0",vit:"{}",series:"[]"};
const S=MEM.charger(ID,DEFAUT);
const json=(t,def)=>{try{const v=JSON.parse(t);return v&&typeof v==="object"?v:def;}catch(e){return def;}};
let VIT={};      // case → [réponses justes du premier coup chronométrées, temps moyen glissant en ms]
let SERIES=[];   // séries passées, la plus récente à la fin
function sauver(){
  S.set.vit=JSON.stringify(VIT);S.set.vitT=Date.now();S.set.series=JSON.stringify(SERIES.slice(-SERIES_GARDEES));
  MEM.ecrire(ID,S);
}
// Les réglages survivent à « Effacer cette page » (memoire.js), pas les temps ni les séries : ce qui est plus ancien que
// le dernier effacement (meta.raz, posé aussi quand on efface depuis l'accueil ou un autre onglet) est oublié.
function relireReglages(){
  VIT=json(S.set.vit,{});SERIES=json(S.set.series,[]);if(!Array.isArray(SERIES)) SERIES=[];
  const raz=S.meta.raz||0;
  if(raz){SERIES=SERIES.filter(s=>s&&s.d>raz);if((+S.set.vitT||0)<raz) VIT={};}
}
relireReglages();
const niveau=id=>S.sk[id]?S.sk[id][0]:0;
const du=id=>MEM.du(S,id);
const choix=k=>String(S.set[k]||"").split(",").filter(Boolean);

/* ---------- temps visible (un onglet caché ne compte pas) ---------- */
let cache=0,cacheDepuis=null;
D.addEventListener("visibilitychange",()=>{
  if(D.visibilityState==="hidden") cacheDepuis=performance.now();
  else if(cacheDepuis!=null){cache+=performance.now()-cacheDepuis;cacheDepuis=null;}
});
const maintenant=()=>(cacheDepuis!=null?cacheDepuis:performance.now())-cache;
const sec=ms=>(ms/1000).toLocaleString("fr-FR",{minimumFractionDigits:1,maximumFractionDigits:1});
const horloge=ms=>{const s=Math.max(0,Math.round(ms/1000));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0");};
const pct=(a,b)=>b?Math.round(100*a/b)+" %":"–";

/* ---------- tirage ---------- */
function moyenneGlobale(){
  const v=Object.values(VIT).filter(x=>x[0]>=2);
  return v.length?v.reduce((a,x)=>a+x[1],0)/v.length:0;
}
function poids(c){
  const s=S.sk[c.id];let w=(6-niveau(c.id))**2+(s?0:6)+(du(c.id)?30:0);
  const v=VIT[c.id],m=moyenneGlobale();
  if(v&&v[0]>=2&&m) w*=Math.min(2.5,Math.max(.6,v[1]/m)); // les cases lentes reviennent plus souvent
  return w*(CW[c.cls]||1);
}
function tirer(liste,pf){
  let tot=0;const w=liste.map(x=>{const v=Math.max(0,pf(x));tot+=v;return v;});
  let r=Math.random()*tot;for(let i=0;i<liste.length;i++){r-=w[i];if(r<=0) return liste[i];}
  return liste[liste.length-1];
}
function casesDe(formes,familles){
  const out=[];
  formes.forEach(f=>familles.forEach(cls=>{if(VERBS.some(V=>V.cls===cls)) out.push({id:cellId(f,cls),f,cls});}));
  return out;
}

/* ---------- état de la page ---------- */
let ses=null;          // série en cours
let derniere=null;     // dernière série terminée (pour « Revoir mes erreurs »)
const vue=v=>{
  D.documentElement.dataset.rapidite=v;      // reglages | course | bilan (le style montre ce qui convient)
  ["reglages","course","bilan"].forEach(x=>{const e=$("vue-"+x);if(e) e.hidden=x!==v;});
};

/* ---------- onglets : S'entraîner (réglages, série, bilan) et Progression (séries, records, tableau de bord) ---------- */
const surProgression=()=>location.hash==="#progression";
function onglet(){
  const p=surProgression()&&!(ses&&!ses.fini); // pendant une série, elle seule est à l'écran
  $("piste").hidden=p;$("series").hidden=!p;$("vue-progression").hidden=!p;
  Barre.courant(p?"#progression":"#entrainement");
}
addEventListener("hashchange",()=>{onglet();scrollTo({top:0,behavior:"instant"});});

/* ---------- réglages ---------- */
function puces(id,liste,cle,lab){
  const box=$(id);if(!box) return;
  box.innerHTML="";
  liste.forEach(x=>{
    const b=el("button","puce",lab(x));b.type="button";b.dataset.v=x.id;
    if(x.c) b.style.setProperty("--c",x.c);
    box.append(b);
  });
  const maj=()=>{const on=new Set(choix(cle));box.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(on.has(b.dataset.v))));verifierReglages();};
  box.addEventListener("click",e=>{
    const b=e.target.closest("button");if(!b) return;
    const on=new Set(choix(cle));
    if(on.has(b.dataset.v)) on.delete(b.dataset.v);else on.add(b.dataset.v);
    const ordre=liste.map(x=>x.id).filter(v=>on.has(v));
    S.set[cle]=ordre.join(",");sauver();maj();
  });
  maj();
  return maj;
}
function verifierReglages(){
  const ok=choix("formes").length&&choix("familles").length;
  const b=$("commencer"),m=$("reglages-msg");
  if(b) b.disabled=!ok;
  const h=$("commencer-haut");if(h) h.disabled=!ok;
  if(m) m.textContent=ok?"":"Choisis au moins une forme et une famille de verbes.";
  const n=$("reglages-resume");
  if(n&&ok){
    const nb=casesDe(choix("formes"),GROUPES.filter(g=>choix("familles").includes(g.id)).flatMap(g=>g.cls)).length;
    const verbes=VERBS.filter(V=>GROUPES.some(g=>choix("familles").includes(g.id)&&g.cls.includes(V.cls))).length;
    n.textContent=choix("formes").length+" forme"+(choix("formes").length>1?"s":"")+" × "+verbes+" verbes, "+nb+" cases de la carte";
  }
}
let majFormes,majFamilles;
function reglages(){
  majFormes=puces("choix-formes",FORMS.map(F=>({id:F.id})),"formes",x=>{const F=FORM[x.id];return '<span class="puce-jp" lang="ja">'+F.lab+"</span><span>"+F.fr+"</span>";});
  majFamilles=puces("choix-familles",GROUPES,"familles",g=>"<span>"+g.nom+"</span>");
  D.querySelectorAll("[data-formes]").forEach(b=>b.addEventListener("click",()=>{
    const v=b.dataset.formes;
    S.set.formes=FORMS.map(f=>f.id).filter(f=>v==="tout"||(v==="poli")===POLI.has(f)).join(",");sauver();majFormes();
  }));
  const d=$("choix-duree");
  if(d){
    d.innerHTML=DUREES.map(([v,l])=>'<button type="button" data-v="'+v+'">'+l+"</button>").join("");
    const maj=()=>d.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.v===String(S.set.duree||"0"))));
    d.addEventListener("click",e=>{const b=e.target.closest("button");if(!b) return;S.set.duree=b.dataset.v;sauver();maj();});
    maj();
  }
  $("commencer").addEventListener("click",()=>commencer());
  const haut=$("commencer-haut");if(haut) haut.addEventListener("click",()=>commencer());
}

/* ---------- série ---------- */
const inp=()=>$("reponse");
function commencer(cible){
  // cible : liste de cases (révision des erreurs, case de la carte), sinon les réglages
  let cases=cible&&cible.length?cible:casesDe(choix("formes"),GROUPES.filter(g=>choix("familles").includes(g.id)).flatMap(g=>g.cls));
  if(!cases.length) return 0;
  const duree=cible?"0":String(S.set.duree||"0");
  ses={cases,cible:!!cible,duree,limiteT:/^t\d+$/.test(duree)?+duree.slice(1)*1000:0,limiteN:/^n\d+$/.test(duree)?+duree.slice(1):0,
    debut:maintenant(),faits:[],rappels:[],recents:[],cur:null,serie:0,meilleure:0,fini:false};
  derniereVide=0;
  if(surProgression()) history.replaceState(null,"","#entrainement"); // série lancée depuis la carte ou les erreurs
  onglet();
  vue("course");
  scrollTo({top:0,behavior:"instant"}); // seule la série est affichée : elle remplit la fenêtre
  suivant();
  clearInterval(tic);tic=setInterval(majHud,250);
  return cases.length;
}
let tic=null;
function verbePour(cls){
  const c=VERBS.filter(V=>V.cls===cls);
  const libres=c.filter(V=>!ses.recents.includes(V.v));
  return tirer(libres.length?libres:c,V=>V.w);
}
function suivant(){
  if(ses.limiteN&&ses.faits.length>=ses.limiteN){terminer();return;}
  ses.rappels.forEach(r=>r.dans--);
  const i=ses.rappels.findIndex(r=>r.dans<=0&&!(ses.cur&&ses.cur.V===r.V&&ses.cur.f===r.f));
  let it;
  if(i>=0){const r=ses.rappels.splice(i,1)[0];it={V:r.V,f:r.f,cell:r.cell,rappel:true};}
  else{
    let c,V,essai=0;
    do{c=tirer(ses.cases,poids);V=verbePour(c.cls);essai++;}
    while(essai<6&&ses.cur&&ses.cur.V===V&&ses.cur.f===c.f);
    it={V,f:c.f,cell:c};
  }
  it.essais=[];it.t0=maintenant();
  ses.cur=it;ses.recents=[it.V.v].concat(ses.recents).slice(0,10);
  afficher(it);
}
function afficher(it){
  const F=FORM[it.f];
  $("verbe").innerHTML=jp(it.V.v);
  $("verbe-sens").textContent=it.V.fr;
  $("consigne-forme").textContent=consigne(F);
  const t=$("consigne-terminaison");
  t.innerHTML=S.set.hint?jp(F.lab):"";t.hidden=!S.set.hint;
  $("famille").textContent=it.rappel?"à revoir":"";
  const e=inp();e.value="";e.classList.remove("faux","juste");faux=false;dernierFaux="";
  message("");apercu();
  e.focus({preventScroll:true});
  e.scrollIntoView({block:"nearest",behavior:"instant"}); // sans effet s'il est visible ; texte très agrandi : on l'amène à l'écran
  majHud();
}
function acceptees(it){return [conjV(it.V,it.f)].concat(S.set.hint?[]:alts(it.V,it.f));}

/* ---------- saisie ---------- */
let faux=false,dernierFaux="",derniereVide=0,saisieDepuis=false;
function message(h,cls){const m=$("message");m.innerHTML=h;m.className="message"+(cls?" "+cls:"");}
function apercu(){
  const v=inp().value,a=$("apercu");
  if(latin(v)){const k=lire(v);a.innerHTML='<span class="fleche" aria-hidden="true">→</span> <span lang="ja">'+esc(k)+"</span>";a.hidden=false;}
  else{a.textContent="";a.hidden=true;}
}
function secouer(){
  const z=$("zone-reponse");
  z.classList.remove("secoue");void z.offsetWidth;z.classList.add("secoue");
}
function valider(){
  const e=inp(),brut=e.value;
  if(!brut.trim()){entreeVide();return;}
  if(faux&&brut===dernierFaux){e.value="";apercu();entreeVide();return;} // texte faux inchangé : comme un champ vide
  const n=lire(brut);
  if(latin(n)){ // lettres que le Hepburn ne lit pas : erreur de saisie, pas une réponse
    secouer();message("Je ne lis pas «&nbsp;"+esc(n.replace(/[^a-z']/gi,"").slice(0,12))+"&nbsp;». Écris en hiragana ou en Hepburn : <i>tabemasen</i>, <i>nonda</i>, <i>shinanai</i>.","saisie");
    return;
  }
  const it=ses.cur;
  if(matcher(acceptees(it),"","").test(n)) juste(it);else rate(it,brut,n);
}
function entreeVide(){
  const t=performance.now();
  if(derniereVide&&t-derniereVide<DOUBLE&&!saisieDepuis){derniereVide=0;passer(ses.cur);return;}
  derniereVide=t;saisieDepuis=false;
  secouer();
  message("Champ vide. <b>Entrée</b> encore une fois : je ne sais pas, verbe suivant.","attente");
}
function rate(it,brut,n){
  it.essais.push(n);
  faux=true;dernierFaux=brut;derniereVide=0;
  const e=inp();e.classList.add("faux");
  secouer();
  e.select(); // la frappe suivante remplace la réponse fausse (saisie japonaise comprise)
  let d="";
  try{d=diagConj({V:it.V,f:it.f,pre:"",post:""},n);}catch(x){d="";}
  message('<span class="verdict">✗ Pas tout à fait.</span> '+rb(d)+' <span class="aide-touche">Réessaie, ou <b>Entrée</b> <b>Entrée</b> pour passer.</span>',"faux");
}
function noterItem(it,score,temps){
  MEM.noter(S,[it.cell.id],score);
  if(score<1){
    MEM.ajouterErreur(S,{k:it.cell.id,t:"rp",tn:"Rapidité · "+FORM[it.f].fr,q:it.V.v+" ("+it.V.fr+") → "+consigne(FORM[it.f]),
      r:it.essais.length?it.essais.join(" / "):"(je ne sais pas)",s:conjV(it.V,it.f)});
  }
  if(score===1&&temps!=null){
    const v=VIT[it.cell.id]||[0,0],t=Math.min(MAX_TEMPS,temps);
    v[1]=v[0]?Math.round(v[1]*.7+t*.3):Math.round(t);v[0]++;VIT[it.cell.id]=v; // moyenne glissante : les derniers essais comptent plus
  }
  sauver();
}
function fin(it,score){
  it.temps=Math.min(MAX_TEMPS,maintenant()-it.t0);it.score=score;
  ses.faits.push(it);
  if(score===1){ses.serie++;ses.meilleure=Math.max(ses.meilleure,ses.serie);}else ses.serie=0;
  if(score<1&&!ses.cible) ses.rappels.push({V:it.V,f:it.f,cell:it.cell,dans:4+rnd(3)}); // revient quelques verbes plus loin
  if(score<1&&ses.cible) ses.rappels.push({V:it.V,f:it.f,cell:it.cell,dans:3+rnd(2)});
  noterItem(it,score,it.temps);
  precedent(it);
  renderDash();
}
function juste(it){
  fin(it,it.essais.length?0.5:1);
  if(finAtteinte()) return;
  suivant();
}
function passer(it){
  fin(it,0);
  if(finAtteinte()) return;
  suivant();
}
function finAtteinte(){
  if(ses.limiteT&&maintenant()-ses.debut>=ses.limiteT){terminer();return true;}
  if(ses.limiteN&&ses.faits.length>=ses.limiteN){terminer();return true;}
  return false;
}
function precedent(it){
  const p=$("precedent"),F=FORM[it.f],rep=conjV(it.V,it.f);
  const etat=it.score===1?"juste":it.score===0.5?"corrige":"passe";
  const verdict=it.score===1?"✓ Juste":it.score===0.5?"✓ Juste après "+it.essais.length+" erreur"+(it.essais.length>1?"s":""):"✗ Passé";
  p.className="precedent "+etat;
  p.innerHTML='<span class="p-verdict">'+verdict+'</span><span class="p-q">'+jp(it.V.v)+" <span class=\"p-forme\">"+F.fr+"</span></span>"+
    '<span class="p-r">'+jp(rep)+"</span>"+(it.score===1?'<span class="p-t">'+sec(it.temps)+" s</span>":"")+
    (it.score<1?'<span class="p-regle">'+rb(howTo(it.V,it.f))+"</span>":"");
  p.hidden=false;
  p.classList.remove("eclat");void p.offsetWidth;p.classList.add("eclat");
}
let textePied="";
function majHud(){
  if(!ses||ses.fini) return;
  const f=ses.faits,j1=f.filter(x=>x.score===1),t=maintenant()-ses.debut;
  const moy=j1.length?j1.reduce((a,x)=>a+x.temps,0)/j1.length:0;
  $("hud-n").textContent=f.length+(ses.limiteN?" / "+ses.limiteN:"");
  $("hud-n-nom").textContent=(ses.limiteN||f.length)>1?"verbes":"verbe";
  $("hud-j").textContent=pct(j1.length,f.length);
  $("hud-moy").textContent=moy?sec(moy)+" s":"–";
  $("hud-serie").textContent=ses.serie;
  const h=$("hud-temps");
  h.textContent=ses.limiteT?horloge(ses.limiteT-t):horloge(t);
  const barre=$("hud-barre");
  if(ses.limiteT||ses.limiteN){barre.hidden=false;barre.style.setProperty("--p",Math.min(1,ses.limiteT?t/ses.limiteT:f.length/ses.limiteN));}
  else barre.hidden=true;
  if(ses.limiteT&&t>=ses.limiteT) terminer();
  const txt=f.length+" verbe"+(f.length>1?"s":"")+" · "+pct(j1.length,f.length)+" · "+(moy?sec(moy)+" s":"–");
  if(PiedEtat.pret&&txt!==textePied){textePied=txt;PiedEtat.ajouter("rapidite",txt,"centre");}
}

/* ---------- bilan ---------- */
function mediane(a){if(!a.length) return 0;const s=a.slice().sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2;}
function terminer(){
  if(!ses||ses.fini) return;
  ses.fini=true;clearInterval(tic);
  PiedEtat.retirer("rapidite");
  textePied="";
  const f=ses.faits,j1=f.filter(x=>x.score===1),apres=f.filter(x=>x.score===0.5),passes=f.filter(x=>x.score===0);
  const temps=j1.map(x=>x.temps),moy=temps.length?temps.reduce((a,b)=>a+b,0)/temps.length:0;
  const res={d:Date.now(),n:f.length,j1:j1.length,j:apres.length,p:passes.length,moy:Math.round(moy),med:Math.round(mediane(temps)),
    serie:ses.meilleure,dur:Math.round(Math.min(maintenant()-ses.debut,ses.limiteT||Infinity)),mode:ses.cible?"cible":ses.duree};
  const avant=records();
  if(f.length){SERIES.push(res);SERIES=SERIES.slice(-SERIES_GARDEES);sauver();}
  derniere={ses,res};
  bilan(res,avant);
  vue("bilan");
  renderDash();renderHistorique();
  $("piste").scrollIntoView({block:"start",behavior:"instant"});
  const r=$("recommencer");if(r) r.focus({preventScroll:true});
}
function records(){
  const ok=SERIES.filter(s=>s.j1>=10&&s.moy>0);
  return {
    moy:ok.length?Math.min(...ok.map(s=>s.moy)):0,
    serie:SERIES.length?Math.max(...SERIES.map(s=>s.serie||0)):0,
    minute:Math.max(0,...SERIES.filter(s=>s.mode==="t60").map(s=>s.j1))
  };
}
function bilan(r,avant){
  const box=$("bilan-contenu"),f=derniere.ses.faits;
  if(!f.length){
    box.innerHTML='<p class="bilan-titre">Série arrêtée avant la première réponse.</p><p>Rien n\'a été compté. Appuie sur <b>Entrée</b> pour recommencer.</p>';
    $("revoir").hidden=true;return;
  }
  const nouveaux=[];
  if(r.j1>=10&&r.moy&&(!avant.moy||r.moy<avant.moy)) nouveaux.push("meilleur temps moyen");
  if(r.serie>avant.serie&&r.serie>=5) nouveaux.push("plus longue suite sans faute");
  if(r.mode==="t60"&&r.j1>avant.minute) nouveaux.push("record en une minute");
  let h='<p class="bilan-titre">'+r.n+" verbe"+(r.n>1?"s":"")+" en "+horloge(r.dur)+" : "+r.j1+" juste"+(r.j1>1?"s":"")+" du premier coup ("+pct(r.j1,r.n)+")"+
    (r.moy?", "+sec(r.moy)+" s en moyenne":"")+".</p>";
  if(nouveaux.length) h+='<p class="record">★ Nouveau record : '+nouveaux.join(", ")+".</p>";
  h+='<dl class="tuiles">'+[
    ["Verbes",r.n],["Du premier coup",r.j1+" · "+pct(r.j1,r.n)],["Après une erreur",r.j],["Passés",r.p],
    ["Temps moyen",r.moy?sec(r.moy)+" s":"–"],["Temps médian",r.med?sec(r.med)+" s":"–"],["Suite sans faute",r.serie]
  ].map(x=>"<div><dt>"+x[0]+"</dt><dd>"+x[1]+"</dd></div>").join("")+"</dl>";
  // par forme
  const lignes=FORMS.filter(F=>f.some(x=>x.f===F.id)).map(F=>{
    const l=f.filter(x=>x.f===F.id),j=l.filter(x=>x.score===1),t=j.map(x=>x.temps);
    return "<tr><td><span class=\"jp\">"+HEADS[F.id]+"</span> "+F.fr+"</td><td>"+l.length+"</td><td>"+pct(j.length,l.length)+"</td><td>"+(t.length?sec(t.reduce((a,b)=>a+b,0)/t.length)+" s":"–")+"</td></tr>";
  });
  h+='<div class="bilan-colonnes"><div><h3>Par forme</h3><div class="tw" tabindex="0" role="region" aria-label="Résultats par forme"><table><thead><tr><th>Forme</th><th>Verbes</th><th>Du premier coup</th><th>Temps moyen</th></tr></thead><tbody>'+lignes.join("")+"</tbody></table></div></div>";
  // erreurs
  const rates=f.filter(x=>x.score<1);
  h+="<div><h3>"+(rates.length?"À retravailler ("+rates.length+")":"Aucune erreur")+"</h3>";
  if(rates.length) h+='<ol class="bilan-erreurs">'+rates.map(x=>'<li><div class="be-q">'+jp(x.V.v)+" → "+consigne(FORM[x.f])+'</div><div class="be-r">'+
    (x.essais.length?'<span class="lab">Tes réponses</span> <s lang="ja">'+x.essais.map(esc).join("</s>, <s lang=\"ja\">")+"</s>":'<span class="lab">Ta réponse</span> je ne sais pas')+
    '</div><div class="be-s"><span class="lab">Réponse</span> '+jp(conjV(x.V,x.f))+'</div><div class="be-regle">'+rb(howTo(x.V,x.f))+"</div></li>").join("")+"</ol>";
  else h+="<p>Tout juste du premier coup. Passe à une durée plus courte ou masque la terminaison pour corser.</p>";
  // plus lents
  const lents=f.filter(x=>x.score===1).sort((a,b)=>b.temps-a.temps).slice(0,5).filter(x=>x.temps>(r.moy||0));
  if(lents.length) h+="<h3>Les plus lents</h3><ol class=\"bilan-lents\">"+lents.map(x=>"<li>"+jp(x.V.v)+" → "+jp(conjV(x.V,x.f))+" <span class=\"t\">"+sec(x.temps)+" s</span></li>").join("")+"</ol>";
  h+="</div></div>";
  box.innerHTML=h;
  $("revoir").hidden=!rates.length;
}

/* ---------- historique ---------- */
const MODES={"0":"sans fin",t60:"1 min",t180:"3 min",n20:"20 verbes",n50:"50 verbes",cible:"ciblée"};
function renderHistorique(){
  const box=$("historique");if(!box) return;
  const R=records(),der=SERIES.slice(-10).reverse();
  const quand=d=>{const x=new Date(d);return x.toLocaleDateString("fr-FR",{weekday:"short",day:"numeric",month:"short"})+" "+x.toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"});};
  $("records").innerHTML=[
    ["Meilleur temps moyen",R.moy?sec(R.moy)+" s":"–","séries d'au moins 10 réponses justes"],
    ["Plus longue suite sans faute",R.serie||"–",""],
    ["Record en une minute",R.minute?R.minute+" justes":"–","durée « 1 min »"],
    ["Séries faites",SERIES.length,SERIES.length>=SERIES_GARDEES?"les "+SERIES_GARDEES+" dernières gardées":""]
  ].map(x=>"<div><dt>"+x[0]+"</dt><dd>"+x[1]+(x[2]?"<small>"+x[2]+"</small>":"")+"</dd></div>").join("");
  box.innerHTML=der.length?"<thead><tr><th>Quand</th><th>Durée</th><th>Verbes</th><th>Du premier coup</th><th>Temps moyen</th><th>Suite</th></tr></thead><tbody>"+
    der.map(s=>"<tr><td>"+quand(s.d)+"</td><td>"+(MODES[s.mode]||s.mode)+", "+horloge(s.dur)+"</td><td>"+s.n+"</td><td>"+s.j1+" · "+pct(s.j1,s.n)+"</td><td>"+(s.moy?sec(s.moy)+" s":"–")+"</td><td>"+(s.serie||0)+"</td></tr>").join("")+"</tbody>"
    :'<tbody><tr><td class="vide">Aucune série pour l\'instant. Ta première apparaîtra ici, avec tes records.</td></tr></tbody>';
}

/* ---------- tableau de bord (compteurs, barres, carte) ---------- */
function renderDash(){
  const toutes=CLS.flatMap(c=>FORMS.map(F=>cellId(F.id,c.id)));
  MEM.maitrise(S,toutes.reduce((a,id)=>a+niveau(id),0)/(toutes.length*5));MEM.tableau();
  Barre.revoir(MEM.aRevoir(S).length,{href:"#reviser",action:()=>$("btn-reviser").click()});
  const bars=$("bars");
  if(bars){
    bars.innerHTML="";
    GROUPES.forEach(g=>{
      const ids=g.cls.flatMap(c=>FORMS.map(F=>cellId(F.id,c))),m=ids.reduce((a,id)=>a+niveau(id),0)/(ids.length*5);
      const r=el("div","barrow");r.style.setProperty("--c",g.c);
      r.append(el("span","",esc(g.nom)));
      const tr=el("div","track"),fl=el("div","fill");fl.style.width=Math.round(m*100)+"%";tr.append(fl);r.append(tr);
      r.append(el("span","",Math.round(m*100)+" %"));bars.append(r);
    });
  }
  const H=$("heat");
  if(H){
    let h="<thead><tr><th></th>"+FORMS.map(F=>"<th>"+HEADS[F.id]+"</th>").join("")+"</tr></thead><tbody>";
    CLS.forEach(c=>{
      h+="<tr><td>"+c.short+"</td>"+FORMS.map(F=>{
        const id=cellId(F.id,c.id),s=S.sk[id],v=VIT[id],l=s?String(s[0]):"n";
        const lab=c.long+", "+F.fr+(s?" : niveau "+s[0]+" sur 5, "+s[1]+" réponse"+(s[1]>1?"s":"")+(v?", "+sec(v[1])+" s en moyenne":""):" : pas encore vu");
        return '<td><button type="button" class="cell" data-c="'+c.id+'" data-f="'+F.id+'" data-l="'+l+'" title="'+lab+'" aria-label="'+lab+'">'+(v?sec(v[1]):l==="n"?"":l)+"</button></td>";
      }).join("")+"</tr>";
    });
    H.innerHTML=h+"</tbody>";
  }
}

/* ---------- clavier ---------- */
function brancherClavier(){
  const e=inp();
  e.addEventListener("input",()=>{
    saisieDepuis=true;derniereVide=0;
    if(/[0０]/.test(e.value)&&ses&&!ses.fini){e.value=e.value.replace(/[0０]/g,"");terminer();return;} // 0 tapé en saisie japonaise
    if(faux&&e.value!==dernierFaux){faux=false;e.classList.remove("faux");}
    if(D.querySelector("#message.attente")) message("");
    apercu();
  });
  // réponse fausse sélectionnée : la frappe la remplace ; un clic dans le champ ne doit pas la désélectionner
  e.addEventListener("mousedown",ev=>{if(faux&&e.value===dernierFaux){ev.preventDefault();e.focus();e.select();}});
  e.addEventListener("compositionstart",()=>{if(faux&&e.value===dernierFaux) e.select();});
  e.addEventListener("keydown",ev=>{
    if(!ses||ses.fini) return;
    const compose=ev.isComposing||ev.keyCode===229;
    if(!compose&&!ev.ctrlKey&&!ev.altKey&&!ev.metaKey&&(ev.key==="0"||ev.code==="Digit0"||ev.code==="Numpad0")){ev.preventDefault();terminer();return;}
    if(compose) return; // Entrée qui valide une conversion japonaise : pas une réponse
    if(ev.key==="Enter"){ev.preventDefault();valider();return;}
    if(faux&&e.value===dernierFaux&&!ev.ctrlKey&&!ev.metaKey&&(ev.key.length===1||ev.key==="Backspace"||ev.key==="Delete")){
      e.value="";faux=false;e.classList.remove("faux");apercu(); // la touche s'écrit ensuite dans le champ vide
      if(ev.key!=="Backspace"&&ev.key!=="Delete") return;
      ev.preventDefault();
    }
  });
  // hors du champ pendant une série : une lettre ou Entrée y ramène (avant la navigation au clavier du site) ; 0 termine
  addEventListener("keydown",ev=>{
    if(D.documentElement.classList.contains("verrou")) return;
    if(ev.ctrlKey||ev.altKey||ev.metaKey) return;
    const etat=D.documentElement.dataset.rapidite,t=ev.target;
    if(etat==="course"&&t!==e){
      if(t.closest&&t.closest("dialog,[role=dialog],.pied-etat")) return;
      if(ev.key==="0"||ev.code==="Digit0"||ev.code==="Numpad0"){ev.preventDefault();ev.stopImmediatePropagation();terminer();return;}
      if(ev.key==="Enter"&&/^(BUTTON|A|SUMMARY)$/.test(t.tagName)) return;
      if(ev.key==="Enter"||(ev.key.length===1&&ev.key!==" "&&ev.key!=="?")){ev.stopImmediatePropagation();e.focus({preventScroll:true});if(ev.key==="Enter") ev.preventDefault();}
      return;
    }
    if((etat==="bilan"||etat==="reglages")&&ev.key==="Enter"){
      if(/^(BUTTON|A|SUMMARY|INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return; // Entrée garde son rôle sur un contrôle
      const b=$(etat==="bilan"?"recommencer":"commencer");
      if(b&&!b.disabled){ev.preventDefault();ev.stopImmediatePropagation();b.click();}
    }
    if(etat==="bilan"&&(ev.key==="r"||ev.key==="R")&&!/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)){
      const b=$("revoir");if(b&&!b.hidden){ev.preventDefault();ev.stopImmediatePropagation();b.click();}
    }
  },true);
}

/* ---------- mise en route ---------- */
function seg(id,cur,on){
  const box=$(id);if(!box) return;
  const maj=v=>box.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.v===String(v))));
  maj(cur);
  box.addEventListener("click",e=>{const b=e.target.closest("button");if(!b) return;maj(b.dataset.v);on(b.dataset.v);});
}
function demarrer(){
  D.body.classList.remove("furi-n4","furi-all","furi-none");D.body.classList.add("furi-"+S.set.furi);
  reglages();
  brancherClavier();
  $("arreter").addEventListener("click",()=>terminer());
  $("recommencer").addEventListener("click",()=>commencer(derniere&&derniere.ses.cible?derniere.ses.cases:null));
  $("revoir").addEventListener("click",()=>{
    if(!derniere) return;
    const vus=new Set(),cases=[];
    derniere.ses.faits.filter(x=>x.score<1).forEach(x=>{if(!vus.has(x.cell.id)){vus.add(x.cell.id);cases.push(x.cell);}});
    commencer(cases);
  });
  $("changer").addEventListener("click",()=>{vue("reglages");$("piste").scrollIntoView({block:"start",behavior:"instant"});$("commencer").focus({preventScroll:true});});
  seg("seg-furi",S.set.furi,v=>{S.set.furi=v;D.body.classList.remove("furi-n4","furi-all","furi-none");D.body.classList.add("furi-"+v);sauver();});
  seg("seg-hint",S.set.hint?1:0,v=>{S.set.hint=+v;sauver();if(ses&&!ses.fini&&ses.cur) afficher(ses.cur);});
  $("heat").addEventListener("click",e=>{
    const b=e.target.closest(".cell");if(!b) return;
    commencer([{id:cellId(b.dataset.f,b.dataset.c),f:b.dataset.f,cls:b.dataset.c}]);
  });
  MEM.brancher({id:ID,S,
    reviser:ids=>{
      const cases=ids.map(id=>{const m=/^([a-z]+):([a-z0-9]+)$/.exec(id);return m&&FORM[m[1]]&&CL[m[2]]?{id,f:m[1],cls:m[2]}:null;}).filter(Boolean);
      return commencer(cases);
    },
    rafraichir:()=>{relireReglages();renderDash();renderHistorique();if(majFormes) majFormes();if(majFamilles) majFamilles();},
    reinitialiser:()=>{relireReglages();sauver();if(ses&&!ses.fini){ses.fini=true;clearInterval(tic);PiedEtat.retirer("rapidite");textePied="";}vue("reglages");renderDash();renderHistorique();}});
  vue("reglages");
  onglet();
  verifierReglages();
  renderDash();renderHistorique();
  $("carte-resume").textContent="temps moyen en secondes · clic : série ciblée";
}
demarrer();
}
