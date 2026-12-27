// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Progression d'une page : l'état gardé par la mémoire du site, et tout ce qui se calcule dessus (score, compétences,
   poids du tirage, fusion, statistiques). Aucun DOM, aucun stockage : le navigateur est l'affaire de src/site/memoire.js.

   État d'une page : { v:1, sk, days, set, err, meta }
     sk[compétence] = [niveau 0-5, réponses, justes du premier coup, dernier jour, heure de la dernière erreur, réussites depuis]
       (les cases de la carte de maîtrise sont des compétences « @ligne|colonne »)
     days["AAAA-MM-JJ"] = [réponses, justes du premier coup, secondes d'activité]
     set = réglages de la page (furigana, forme affichée…)
     err = dernières erreurs [{k compétence, t thème, tn nom du thème, q question, r ta réponse, s bonne réponse, d heure}]
     meta = { vu: dernière visite, pos: {id, nom, f, d} position de lecture, m: maîtrise en %, raz: dernier effacement }
   Une compétence ratée est « à revoir » jusqu'à deux réussites du premier coup (REUSSITES). */

export const MAX_ERR=150,REUSSITES=2;
export const REGLAGES={furi:"connu",hint:1}; // réglages par défaut d'une page au moteur commun

/* ---------- dates ---------- */
const pad=n=>String(n).padStart(2,"0");
export const jour=d=>{d=d||new Date();return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());};
export const dateDe=s=>{const p=s.split("-").map(Number);return new Date(p[0],p[1]-1,p[2]);};
export const decale=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);

/* ---------- état ---------- */
export function vide(set){return {v:1,sk:{},days:{},set:Object.assign({},set||{}),err:[],meta:{}};}
export function propre(r,set){ // état lu ou importé → état sûr et complet (rien d'autre n'est gardé)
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
  if(S.set.furi==="n4"&&set&&set.furi==="connu") S.set.furi="connu"; // nom de ce réglage dans les anciennes pages à moteur propre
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
export function effacer(S,quand){const t=quand||Date.now();S.sk={};S.days={};S.err=[];S.meta={vu:t,raz:t};} // garde les réglages

/* ---------- fusion (deux onglets, import) ---------- */
export function fusionner(S,R){ // R (déjà propre) entre dans S, sans rien perdre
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
export function noter(S,ids,score){ // score : 1 = juste du premier coup, 0.5 = avec aide ou au 2e essai, 0 = faux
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
export function ajouterErreur(S,e){ // e = {k, t, tn, q, r, s} ; l'heure est ajoutée
  S.err.push(Object.assign({},e,{d:Date.now()}));
  if(S.err.length>MAX_ERR) S.err=S.err.slice(-MAX_ERR);
}

/* ---------- compétences ---------- */
export const niveau=(S,id)=>S.sk[id]?S.sk[id][0]:0; // 0 à 5
export const du=(S,id)=>{const s=S&&S.sk[id];return !!(s&&s[4]&&(s[5]||0)<REUSSITES);}; // raté et pas encore revu deux fois
export const aRevoir=S=>Object.keys(S.sk).filter(k=>k[0]!=="@"&&du(S,k)).sort((a,b)=>S.sk[b][4]-S.sk[a][4]);
// poids dans le tirage : plus fort quand le niveau est bas, un peu plus si jamais vu, beaucoup plus si à revoir
export const poids=(S,id)=>{const b=niveau(S,id);return (6-b)*(6-b)+(S.sk[id]?0:6)+(du(S,id)?30:0);};
// part de maîtrise (0 à 1) d'un ensemble de compétences
export const partMaitrisee=(S,ids)=>ids.length?ids.reduce((a,id)=>a+niveau(S,id),0)/(ids.length*5):0;
export function maitrise(S,m){if(S&&S.meta) S.meta.m=Math.round(Math.max(0,Math.min(1,m))*100);}

/* ---------- statistiques ---------- */
export const actif=x=>!!x&&(x[0]>0||(x[2]||0)>=300); // une réponse, ou 5 minutes de lecture
export function stats(etats){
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
