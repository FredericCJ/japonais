// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Outils communs aux leçons d'usage d'un verbe ou d'un mot (suru-yaru, usages-suru, usages-yaru, ouvrir-aku-hiraku,
   usages-kekkou) : leurs générateurs partent de tables (nom + verbe + français) et fabriquent des exercices variés.
   Un verbe de table s'écrit [mot, classe] : ["[開|あ]ける","i"], classes du moteur (g godan, i ichidan, s する, k 来る).
   Furigana : [漢字|かな]. Format des exercices : GUIDE.md. */
import {analyse,formes,fill} from "../moteur/conjugaison.js";

/* ---------- verbes ---------- */
export const SURU=["する","s"],YARU=["やる","g"];
const CONJ=new Map();
export function conj([mot,cl]){
  const k=cl+mot;
  if(!CONJ.has(k)) CONJ.set(k,formes(analyse({mot,cl,avant:"",tags:""})));
  return CONJ.get(k);
}
export const met=(v,tpl)=>fill(tpl,conj(v)); // met(["[開|あ]ける","i"],"{TE}いる") → [開|あ]けている

/* ---------- tirage ---------- */
export const pick=(O,a)=>a[O.rnd(a.length)];
// tire une ligne pas encore vue dans la série (deja), puis n'importe laquelle
export function tire(O,a,deja){const l=a.filter(x=>!deja||!deja.has(x)),x=pick(O,l.length?l:a);if(deja) deja.add(x);return x;}
const nu=s=>String(Array.isArray(s)?s[0]:s).replace(/[\s。、！？!?「」]/g,"");
export const uniq=l=>{const vu=new Set();return l.filter(x=>{const t=nu(x);if(vu.has(t)) return false;vu.add(t);return true;});};
// QCM : la bonne réponse, puis au plus n fausses, sans doublon ; une fausse = "texte" ou ["texte","pourquoi"]
export const choix=(O,bonne,fausses,n=3)=>[bonne].concat(O.shuffle(uniq([bonne].concat(fausses)).slice(1)).slice(0,n));

/* ---------- mise en forme ---------- */
export const jpS=s=>'<span class="jp">'+s+"</span>";
export const frS=s=>'<span class="fr">« '+s+" »</span>";
export const bulle=(qui,s)=>'<span class="fr">'+qui+" :</span> "+jpS("「"+s+"」");
export const de=s=>(/^[aeiouyéèêâîôh]/i.test(s)?"d'":"de ")+s;
export const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
// expression régulière qui accepte kana ou kanji pour chaque [漢字|かな] (pour les pièges)
export const reJ=s=>String(s).replace(/\[([^|\]]+)\|([^\]]+)\]|([.*+?^${}()|\\[\]])/g,(m,b,r,x)=>x?"\\"+x:"(?:"+b+"|"+r+")");
const sansFin=s=>s.replace(/[。！？!?\s]+$/,"").replace(/(よね|よ|ね)$/,""); // la correction ignore よ et ね en fin de réponse

// graphies qu'un clavier japonais propose aussi : 下さい, 3時
const CHIFFRES={一:1,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10,十一:11,十二:12};
export const graphies=s=>[s,s.replace(/ください/g,"[下|くだ]さい")].flatMap(x=>[x,x.replace(/\[(十[一二]?|[一二三四五六七八九])([時年月日分度回人番位])\|[^\]]+\]/g,(m,n,c)=>CHIFFRES[n]+c)]);

/* ---------- champ à trou ----------
   debut + [réponse] + fin. Réglage « Aide » masqué : ni début ni fin, la phrase entière est à écrire. */
export function trou(O,{q,debut="",rep,fin="",e,indice,pieges,chips}){
  const libre=O.masque();
  return {type:"champ",q,avant:libre?"":debut,apres:libre?"":fin,rep:libre?[...new Set(rep.flatMap(r=>graphies(sansFin(debut+r+fin))))]:rep,e,indice,pieges,chips};
}

/* ---------- patrons : la même action dans dix phrases ----------
   j : forme demandée ; fin : suite de la phrase ; fr(infinitif français) ; aide : nom de la forme */
export const PATRONS={
  te:{j:"{TE}",fin:"ください。",fr:f=>"Merci "+de(f)+".",aide:"forme て"},
  tai:{j:"{I}",fin:"たいです。",fr:f=>"Je voudrais "+f+".",aide:"radical en i (forme ます)"},
  perm:{j:"{TE}",fin:"もいいですか。",fr:f=>"Est-ce que je peux "+f+" ?",aide:"forme て"},
  obl:{j:"{A}",fin:"なければなりません。",fr:f=>"Il faut "+f+".",aide:"forme ない sans ない"},
  int:{j:"{A}",fin:"ないでください。",fr:f=>"Merci de ne pas "+f+".",aide:"forme ない sans ない"},
  oub:{j:"{DIC}",fin:"のを[忘|わす]れました。",fr:f=>"J'ai oublié "+de(f)+".",aide:"forme du dictionnaire"},
  tsu:{j:"{DIC}",fin:"つもりです。",fr:f=>"J'ai l'intention "+de(f)+".",aide:"forme du dictionnaire"},
  hou:{j:"{TA}",fin:"ほうがいいです。",fr:f=>"Tu ferais mieux "+de(f)+".",aide:"forme た"},
  koto:{j:"{TA}",fin:"ことがあります。",fr:f=>"Il m'est déjà arrivé "+de(f)+".",aide:"forme た"},
  dek:{j:"{DIC}",fin:"ことができます。",fr:f=>"On peut "+f+".",aide:"forme du dictionnaire"}
};
/* une ligne de table : {o:"[窓|まど]を", v:[mot,classe], fr:"ouvrir la fenêtre", e:"…", faux:[[verbe,"pourquoi"]…], pat:"te tai…"} */
export function patron(O,L){const l=(L.pat||Object.keys(PATRONS).join(" ")).split(" ");return PATRONS[pick(O,l)];}
// un verbe faux se cherche juste après la particule, ou en tête si la réponse ne reprend pas le début affiché :
// sans cela, « し » se trouverait dans しゃしん
const bord=(O,o)=>{const p=/[をがにでと]$/.test(o)?o.slice(-1):"";return O.masque()?p:"(?:^"+(p&&"(?!"+reJ(o.slice(0,-1))+")|"+p)+")";};
// écrire le verbe juste, à la bonne forme
export function champVerbe(O,L,{chips}={}){
  const P=patron(O,L),aussi=(L.aussi||[]).map(v=>met(v,P.j));
  return trou(O,{q:"Traduis : "+frS(P.fr(L.fr)),debut:L.o,rep:[met(L.v,P.j)].concat(aussi),fin:P.fin,e:L.e,
    indice:L.e+" Il faut la "+P.aide+".",pieges:(L.faux||[]).map(([v,msg])=>[bord(O,L.o)+reJ(met(v,P.j)),msg]),chips});
}
// choisir la phrase dont le verbe convient
export function choixVerbe(O,L){
  const P=patron(O,L),s=v=>L.o+met(v,P.j)+P.fin;
  return {type:"qcm",q:"Quelle phrase dit : "+frS(P.fr(L.fr))+" ?",o:choix(O,s(L.v),(L.faux||[]).map(([v,msg])=>[s(v),msg])),e:L.e};
}
