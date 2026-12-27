// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Écart entre la réponse donnée et la réponse juste la plus proche, pour montrer dans la correction ce qui est faux
   (barré) et où il manque quelque chose. Aucun affichage ici.

     ecart(saisie, acc, {norm})    champ : acc = expression régulière de matcher() (texte.js), qui porte la liste des
                                   formes justes ; rend {morceaux:[{texte}|{texte,faux:true}|{manque:true}], amorce}
                                   (amorce : la saisie reprenait elle-même le contexte écrit devant le champ), ou
                                   {morceaux:[{texte}], entiere:true} si les deux n'ont presque rien en commun
     nouveautes(saisie, forme, {norm})   la forme juste, découpée en {texte, neuf} : neuf = absent de la saisie (rien de
                                   neuf si les deux n'ont presque rien en commun)
     ecartOrdre(pieces, attendu)   phrase à remettre en ordre : [{texte, faux}], faux = morceau pas à sa place

   Les formes justes s'écrivent [漢字|かな] : kanji et kana se valent. */
import {clean} from "./texte.js";

// « [高|たか]い » → [["高","たか"],["い"]] : à chaque rang, les écritures possibles
function unites(forme){
  const L=[];
  for(const m of clean(forme).matchAll(/\[([^|\]]+)\|([^\]]+)\]|[\s\S]/g)) L.push(m[1]?[m[1],m[2]]:[m[0]]);
  return L;
}

/* Alignement le moins coûteux de la saisie g sur les unités U (retirer un caractère : 1, en ajouter un : 1).
   Rend {cout, gardes: rangs de g qui sont justes, trous: rangs de g devant lesquels il manque quelque chose,
   manquantes: rangs des unités absentes de g, en tout ou en partie}. */
function aligner(g,U){
  const n=g.length;
  let rang=Array.from({length:n+1},(_,j)=>({c:j,avant:null,op:"x"}));
  for(let j=1;j<=n;j++) rang[j].avant=rang[j-1];
  U.forEach((ecritures,u)=>{
    let meilleur=null;
    ecritures.forEach(mot=>{
      let r=rang;
      [...mot].forEach(ch=>{
        const s=[{c:r[0].c+1,avant:r[0],op:"+",u}];
        for(let j=1;j<=n;j++){
          let x={c:r[j].c+1,avant:r[j],op:"+",u};
          if(s[j-1].c+1<x.c) x={c:s[j-1].c+1,avant:s[j-1],op:"x"};
          if(g[j-1]===ch&&r[j-1].c<=x.c) x={c:r[j-1].c,avant:r[j-1],op:"=",u,j:j-1};
          s.push(x);
        }
        r=s;
      });
      meilleur=meilleur?meilleur.map((x,j)=>r[j].c<x.c?r[j]:x):r;
    });
    rang=meilleur;
  });
  const gardes=new Set(),trous=new Set(),manquantes=new Set();
  let j=n;
  for(let x=rang[n];x;x=x.avant){
    if(x.op==="="){gardes.add(x.j);j=x.j;}
    else if(x.op==="+"){trous.add(j);manquantes.add(x.u);}
    else if(x.avant) j--;
  }
  return {cout:rang[n].c,gardes,trous,manquantes};
}

// un caractère juste isolé entre deux passages faux est un hasard : tout le passage est faux
function lisser(faux){
  for(let j=1;j<faux.length-1;j++) if(!faux[j]&&faux[j-1]&&faux[j+1]) faux[j]=true;
  return faux;
}

/* L'écart n'instruit que si la saisie ressemble à la forme : la moitié de la forme y est, ou deux caractères justes de suite
   et deux cinquièmes de la saisie. Sinon les caractères communs sont un hasard (« たかい » pour « タクシーを待つより… »). */
function instruit({trous,manquantes},faux,U){
  if((U.length-manquantes.size)*2>=U.length) return true;
  const deSuite=faux.some((f,j)=>j&&!f&&!faux[j-1]&&!trous.has(j));
  return deSuite&&faux.filter(f=>!f).length*5>=faux.length*2;
}

export function ecart(saisie,acc,{norm}){
  const brut=clean(String(saisie).normalize("NFKC")),g=norm(saisie),fin=brut.slice(g.length); // よ, ね en fin : jamais faux
  if(!g) return {morceaux:[],amorce:false};
  let choix=null;
  const essayer=(forme,amorce)=>{const U=unites(forme),a=aligner(g,U);if(!choix||a.cout<choix.cout) choix={...a,amorce,U};};
  (acc.formes||[]).slice(0,400).forEach(f=>{
    essayer(f,false);
    if(acc.avant) essayer(acc.avant+f,true);
    if(acc.apres) essayer(f+acc.apres,false);
  });
  const faux=choix?lisser([...g].map((_,j)=>!choix.gardes.has(j))):[],morceaux=[];
  if(!choix||!instruit(choix,faux,choix.U)) return {morceaux:[{texte:brut}],amorce:false,entiere:true};
  const poser=(texte,f)=>{const d=morceaux[morceaux.length-1];if(d&&d.texte!=null&&!!d.faux===f) d.texte+=texte;else morceaux.push(f?{texte,faux:true}:{texte});};
  for(let j=0;j<=g.length;j++){
    // un manque collé à un passage barré ne dit rien de plus : ce passage est à remplacer
    if(choix.trous.has(j)&&!faux[j]&&!faux[j-1]) morceaux.push({manque:true});
    if(j<g.length) poser(g[j],faux[j]);
  }
  if(fin&&brut.startsWith(g)) poser(fin,false);
  return {morceaux,amorce:choix.amorce};
}

export function nouveautes(saisie,forme,{norm}){
  const g=norm(saisie),V=unites(forme),a=aligner(g,V),{manquantes}=a,L=[];
  if(!instruit(a,lisser([...g].map((_,j)=>!a.gardes.has(j))),V)) return [{texte:String(forme),neuf:false}];
  const U=String(forme).match(/\[[^|\]]+\|[^\]]+\]|[\s\S]/g)||[];
  let u=0; // les signes de ponctuation de la forme n'ont pas d'unité
  U.forEach(x=>{
    const neuf=clean(x)?manquantes.has(u++):!!(L.length&&L[L.length-1].neuf),d=L[L.length-1];
    if(d&&d.neuf===neuf) d.texte+=x;else L.push({texte:x,neuf});
  });
  return L;
}

// plus longue suite de morceaux déjà dans le bon ordre ; les autres ne sont pas à leur place
export function ecartOrdre(pieces,attendu){
  const n=pieces.length,m=attendu.length,T=Array.from({length:n+1},()=>new Array(m+1).fill(0));
  for(let i=n-1;i>=0;i--) for(let j=m-1;j>=0;j--) T[i][j]=pieces[i]===attendu[j]?T[i+1][j+1]+1:Math.max(T[i+1][j],T[i][j+1]);
  const L=[];let i=0,j=0;
  while(i<n){
    if(j<m&&pieces[i]===attendu[j]&&T[i][j]===T[i+1][j+1]+1){L.push({texte:pieces[i],faux:false});i++;j++;}
    else if(j<m&&T[i][j+1]>=T[i+1][j]) j++;
    else{L.push({texte:pieces[i],faux:true});i++;}
  }
  return L;
}
