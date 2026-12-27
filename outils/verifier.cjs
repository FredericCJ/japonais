#!/usr/bin/env node
// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Vérifie une page d'entraînement (moteur commun) avant publication.
   Usage : node outils/verifier.cjs <id>   (lit src/pages/<id>.astro et src/lecons/<id>/donnees.js)
   Contrôle : section nuances dans chaque thème, réponses acceptées par leur
   propre correcteur (en kana et en kanji), QCM bien formés, volume d'exercices
   par thème, et 300 tirages de séries sans erreur. Sort avec le code 1 en cas d'erreur.
   Importe les vrais modules du site : la leçon (donnees.js) et le moteur (src/moteur/moteur.js). */
"use strict";
const fs=require("fs"),path=require("path"),{pathToFileURL}=require("url");
const RACINE=path.join(__dirname,"..");
const id=path.basename(process.argv[2]||"").replace(/\.astro$/,"");
if(!id) {console.error("Usage : node outils/verifier.cjs <id de la page>");process.exit(1);}
const importer=f=>import(pathToFileURL(path.join(RACINE,f)).href);
(async()=>{
const lecon=fs.readFileSync(path.join(RACINE,"src/pages",id+".astro"),"utf8");
const donnees=(await importer("src/lecons/"+id+"/donnees.js")).default;
const {creerMoteur}=await importer("src/moteur/moteur.js");
const {formes,fill}=await importer("src/moteur/conjugaison.js"),{kana,kanji}=await importer("src/moteur/texte.js");
const E=creerMoteur(donnees),N=E.N;
const errors=[],warns=[],err=m=>errors.push(m),warn=m=>warns.push(m);

/* 1. leçon : une section par thème, avec sa section nuances */
const MIN_NUANCES=400; // caractères de texte minimum dans un encadré nuances
// Sections encore à écrire dans deux leçons plus anciennes que cette règle : elles restent publiées telles quelles, avec un
// avertissement. Tout autre thème sans nuances est une erreur. Retirer un thème d'ici dès que sa section existe (vérifié).
const NUANCES_A_ECRIRE={"conjugaison-n5":["gd","fx","na","te","pa"],"modalites-n5":["fo","ob","in","pe","co","de"]}[id]||[];
for(const t of N.themes){
  const m=lecon.match(new RegExp('<section[^>]*data-t="'+t.id+'"[^>]*>([\\s\\S]*?)</section>'));
  if(!m){err("Thème "+t.id+" : aucune <section data-t=\""+t.id+"\"> dans src/pages/"+id+".astro");continue;}
  const sec=m[1];
  if(t.nuances===false) continue;
  const i=sec.indexOf('class="nuances"');
  if(i<0&&NUANCES_A_ECRIRE.includes(t.id)){warn("Thème "+t.id+" : section « Nuances et cas d'usage » encore à écrire");continue;}
  if(i>=0&&NUANCES_A_ECRIRE.includes(t.id)) err("Thème "+t.id+" : la section nuances existe, retire-le de NUANCES_A_ECRIRE (outils/verifier.cjs)");
  if(i<0){err("Thème "+t.id+" : section « Nuances et cas d'usage » absente (<div class=\"nuances\">)");continue;}
  const txt=sec.slice(i).replace(/<[^>]+>/g,"").replace(/\s+/g," ");
  if(txt.length<MIN_NUANCES) warn("Thème "+t.id+" : section nuances courte ("+txt.length+" caractères). Comparer les formes, registres, situations, pièges.");
  const comps=["<table","class=\"paire\"","class=\"situations\"","class=\"echelle\"","piege"].filter(c=>sec.slice(i).includes(c));
  if(comps.length<2) warn("Thème "+t.id+" : la section nuances utilise peu de blocs ("+comps.join(", ")+"). Vise au moins un tableau comparatif et des situations ou paires.");
  if(!/class="drill"[^>]*data-topic="[^"]*"/.test(sec)) warn("Thème "+t.id+" : pas de série d'exercices dans la section.");
}
if(!/\btitre=/.test(lecon)) err(id+".astro : propriété titre manquante");
if(!/\bdescription=/.test(lecon)) err(id+".astro : propriété description manquante");
if(!/id="([^"]+)"/.test(lecon)||lecon.match(/<PageEntrainement[\s\S]*?id="([^"]+)"/)[1]!==id) err(id+".astro : la propriété id doit valoir \""+id+"\"");
if(N.page.id!==id) err("donnees.js : page.id doit valoir \""+id+"\" (clé de sauvegarde = nom de la page)");
if(!new RegExp('id:\\s*"'+id+'"').test(fs.readFileSync(path.join(RACINE,"src/catalogue.js"),"utf8"))) err("src/catalogue.js : la page "+id+" n'est pas au catalogue");

/* 2. gabarits : chaque mot compatible donne une réponse acceptée, en kana et en kanji */
const ids=new Set();
const dup=id=>{if(ids.has(id)) err("Identifiant en double : "+id);ids.add(id);};
for(const g of N.gabarits){
  dup(g.id);
  if(!N.THEME[g.t]) err("Gabarit "+g.id+" : thème inconnu "+g.t);
  if(g.fn&&!N.fonctions[g.fn]) warn("Gabarit "+g.id+" : fonction "+g.fn+" absente de fonctions (rappels moins clairs)");
  const ws=E.MOTS[g.id];
  if(!ws.length){err("Gabarit "+g.id+" : aucun mot du lexique ne convient");continue;}
  for(const W of ws){
    const F=formes(W);
    for(const strict of [true,false]){
      const acc=E.accepted(g,F,strict),re=E.matcher(acc,W.avant,"");
      const ans=fill(g.tpl,F);
      for(const v of [kanji(ans),kana(ans),kanji(W.avant+ans),kana(W.avant+ans)]) if(!re.test(E.norm(v))) err("Gabarit "+g.id+" / "+kanji(W.mot)+" : la réponse « "+kanji(v)+" » est refusée");
    }
  }
}
for(const k in N.variantes) if(!N.gabarits.some(g=>g.cls===k)) warn("variantes."+k+" : aucune fonction-registre de ce nom");
/* 3. exercices rédigés */
for(const h of N.qcm){
  dup(h.id);if(!N.THEME[h.t]) err("QCM "+h.id+" : thème inconnu "+h.t);
  const o=h.o.map(x=>Array.isArray(x)?x[0]:x);
  if(o.length<3) err("QCM "+h.id+" : au moins 3 options");
  if(new Set(o).size!==o.length) err("QCM "+h.id+" : options en double");
  if(!h.e) warn("QCM "+h.id+" : pas de rappel");
}
for(const c of N.champs){
  dup(c.id);if(!N.THEME[c.t]) err("Champ "+c.id+" : thème inconnu "+c.t);
  const re=E.matcher(c.rep,c.avant||"",c.apres||"");
  for(const r of c.rep) for(const v of [kana(r),kanji(r),kanji((c.avant||"")+r+(c.apres||""))]) if(!re.test(E.norm(v))) err("Champ "+c.id+" : la réponse « "+v+" » est refusée");
  for(const p of c.pieges||[]) for(const r of c.rep) if(new RegExp(p[0]).test(E.norm(kanji(r)))||new RegExp(p[0]).test(E.norm(kana(r)))) err("Champ "+c.id+" : le piège /"+p[0]+"/ attrape une bonne réponse");
}
for(const r of N.ordre){dup(r.id);if(r.ch.length<3) err("Ordre "+r.id+" : au moins 3 morceaux");if(!N.THEME[r.t]) err("Ordre "+r.id+" : thème inconnu");}
for(const p of N.pieges) for(const g of N.gabarits) for(const W of E.MOTS[g.id]) if(p.re.test(E.norm(kanji(fill(g.tpl,formes(W)))))||p.re.test(E.norm(kana(fill(g.tpl,formes(W)))))) {err("Piège /"+p.re.source+"/ attrape la bonne réponse de "+g.id+" ("+kanji(W.mot)+")");break;}
for(const s of N.situations){
  dup(s.id);
  if(!N.gabarits.some(g=>g.fn===s.fn&&s.ok.includes(g.reg))) err("Situation "+s.id+" : aucun gabarit de fonction "+s.fn+" au registre "+s.ok.join("/"));
}

/* 4. volume et variété par thème (sur 300 tirages) */
const cnt={};N.themes.forEach(t=>cnt[t.id]={ecrire:0,qcm:0,nuance:0,ordre:0,total:0});
const fact=E.factories();
fact.forEach(f=>{if(cnt[f.t]){cnt[f.t][f.cat]++;cnt[f.t].total++;}});
let built=0;
try{
  for(let i=0;i<100;i++){
    for(const t of ["all"].concat(N.themes.map(t=>t.id))) for(const m of ["all","ecrire","qcm","nuance"]){
      const items=E.build(t,t==="all"?40:12,m);built+=items.length;
      for(const it of items){
        if(it.render==="choice"){if(it.opts.filter(o=>o.ok).length!==1) err("Exercice "+it.skill+" : "+it.opts.filter(o=>o.ok).length+" bonnes réponses");if(new Set(it.opts.map(o=>o.h)).size!==it.opts.length) err("Exercice "+it.skill+" : options identiques");}
        if(it.render==="field"&&!(it.acc.test(E.norm(kanji(it.answer)))&&it.acc.test(E.norm(kana(it.answer))))) err("Exercice "+it.skill+" : sa propre réponse est refusée ("+it.answer+")");
      }
    }
  }
}catch(e){err("Tirage : "+e.stack);}

console.log("Thème        écrire  qcm  nuance  ordre   (fabriques d'exercices)");
for(const t of N.themes){
  const c=cnt[t.id];console.log((t.id+" "+t.nom).slice(0,12).padEnd(12)+String(c.ecrire).padStart(8)+String(c.qcm).padStart(5)+String(c.nuance).padStart(8)+String(c.ordre).padStart(7));
  if(c.nuance<6) warn("Thème "+t.id+" : seulement "+c.nuance+" sources d'exercices de nuance (vise 6 ou plus : QCM nuance, situations, champs nuance).");
  if(c.qcm+c.nuance<10) warn("Thème "+t.id+" : peu de QCM ("+(c.qcm+c.nuance)+"), vise 10 ou plus.");
  if(c.ecrire<4) warn("Thème "+t.id+" : peu d'exercices à écrire ("+c.ecrire+").");
  if(c.ordre<2) warn("Thème "+t.id+" : moins de 2 phrases à remettre en ordre.");
}
console.log("Mots du lexique : "+N.lexique.length+" · gabarits : "+N.gabarits.length+" · QCM : "+N.qcm.length+" · champs : "+N.champs.length+" · situations : "+N.situations.length+" · ordre : "+N.ordre.length);
console.log("Tirages testés : "+built+" exercices");
warns.forEach(w=>console.log("ATTENTION  "+w));
[...new Set(errors)].slice(0,40).forEach(e=>console.log("ERREUR     "+e));
if(errors.length){console.log(errors.length+" erreur(s).");process.exit(1);}
console.log("OK");
})();
