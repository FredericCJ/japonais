// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* modalites-n5, passée de son propre moteur au moteur commun : rien de l'ancienne page n'a disparu ni changé de sens.
   tests/donnees/modalites-n5.json : inventaire relevé sur l'ancienne page le 27 décembre 2026 (ne pas le refaire à
   partir de la nouvelle). Ajouter des exercices est permis, en retirer ou en renommer non. */
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {creerMoteur} from "../../src/moteur/moteur.js";
import {creerCorrection} from "../../src/moteur/correction.js";
import {creerAlea,graine} from "../../src/moteur/alea.js";
import {vide,propre,partMaitrisee,REGLAGES} from "../../src/moteur/progression.js";
import {kana,kanji} from "../../src/moteur/texte.js";
import lecon from "../../src/lecons/modalites-n5/donnees.js";

const lire=f=>JSON.parse(readFileSync(new URL("../donnees/"+f,import.meta.url)));
const avant=lire("modalites-n5.json"),sauvegarde=lire("progression-site.json").pages["modalites-n5"];
const moteur=(set={},n=1)=>creerMoteur(lecon,{etat:vide({...REGLAGES,...set}),alea:creerAlea(graine(n))});
const M=moteur(),{N}=M,par=l=>Object.fromEntries(l.map(x=>[x.id,x]));
const jeton=s=>s.replaceAll("{N}","{A}"); // l'ancien moteur appelait {N} la forme ない sans ない
const faire=(m,skill,verbe)=>{for(let i=0;i<4000;i++) for(const f of m.fabriques().filter(f=>f.skill===skill)){const it=f.make(new Set());if(!verbe||kana((it.pre||"")+it.answer).includes(verbe)) return it;}throw new Error(skill+" "+verbe);};

test("chaque compétence de l'ancienne page a toujours ses exercices",()=>{
  assert.equal(avant.competences.length,171);
  for(const k of avant.competences){const l=M.buildRevision([k]);assert.ok(l.length&&l.every(it=>it.skill===k),k);}
  for(const k of Object.keys(sauvegarde.sk)) assert.ok(avant.competences.includes(k),k);
});
test("mêmes formes, contractions, QCM et phrases à remettre en ordre",()=>{
  const g=par(N.gabarits),k=par(N.transformations),q=par(N.qcm),r=par(N.ordre);
  for(const [id,t,fn,reg,tpl] of avant.patrons) assert.deepEqual([g[id].t,g[id].fn,g[id].reg,g[id].tpl],[t,fn,reg,jeton(tpl)],id);
  for(const c of avant.contractions) assert.deepEqual([k[c.id].t,k[c.id].de,k[c.id].vers,k[c.id].how],[c.t,jeton(c.from),jeton(c.to),c.how],c.id);
  for(const [id,question,options] of avant.qcm) assert.deepEqual([q[id].q,q[id].o.map(o=>Array.isArray(o)?o[0]:o)],[question,options],id);
  for(const o of avant.ordre) assert.deepEqual([r[o.id].t,r[o.id].fr,r[o.id].ch],[o.t,o.fr,o.ch],o.id);
  assert.ok(N.lexique.length>=avant.phrases);
  for(const [id] of avant.patrons) assert.ok(M.MOTS[id].length>=avant.phrases,id+" s'applique à tous les verbes");
});
test("sens, expression et registre comptent pour la même compétence « s: »",()=>{
  const genres=new Set();for(let i=0;i<60;i++) M.buildRevision(["s:o5"]).forEach(it=>{assert.equal(it.skill,"s:o5");genres.add(it.chips[0]);});
  assert.deepEqual([...genres].sort(),["expression","registre","sens"]);
});
test("les trois formes : échauffement seulement, forme nommée même en mode masqué",()=>{
  for(const hint of [1,0]){
    const m=moteur({hint});
    assert.ok(m.build("all",200,"all").every(it=>it.t!=="fo"),"absentes du mur");
    const l=m.build("fo",12,"all");assert.equal(l.length,12);assert.ok(l.every(it=>it.render==="field"&&it.t==="fo"));
    const it=faire(m,"f1","のまない");assert.match(it.q,/^Mets le verbe à la forme ない : .*prendre le médicament|boire/);
    assert.ok(it.acc.test("飲まない")&&!it.acc.test("飲んで"));
  }
});
test("forme masquée : toutes les formes justes du registre ; forme affichée : une seule",()=>{
  const juste=(m,k,v,r)=>faire(m,k,v).acc.test(m.norm(r)),masque=moteur({hint:0});
  for(const r of ["行かなきゃ","いかなくちゃだめ","学校に行かないと","行かなきゃいけない"]) assert.ok(juste(masque,"o9","いかなきゃ",r),r);
  assert.ok(!juste(masque,"o9","いかなきゃ","行かなければなりません"));
  assert.ok(juste(M,"o9","いかなきゃ","行かなきゃ")&&!juste(M,"o9","いかなきゃ","行かないと"));
});
test("rappels ciblés, dans les mots de la page (groupe 1, groupe 2)",()=>{
  const rappel=(k,v,r)=>creerCorrection(faire(M,k,v),M).ecrire(r).rappel;
  assert.equal(rappel("p2","かえって","帰てもいいです"),"La fin est bonne. C'est la forme て du mot qui cloche. 帰る est du groupe 1. Verbes en る : る → らない, って, った. Il te faut la forme て.");
  assert.match(rappel("c4","のまない","飲まなかったほうがいい"),/jamais なかったほうがいい/);
  assert.match(rappel("d2","のまない","飲まなくてください"),/なくてください n'existe pas/);
  assert.match(rappel("p2","かえって","帰ってもいい"),/pas le registre/);
  assert.match(rappel("i2","かえって","帰ってもいいです"),/une permission donnée. Ici on veut une interdiction/);
  assert.match(faire(M,"k3","のんじゃ").hint,/では devient じゃ\. 飲む est du groupe 1/);
});
test("carte de maîtrise : chaque exercice a sa case, chaque case donne une série",()=>{
  const cases=new Set();
  for(const f of M.fabriques().filter(f=>avant.competences.includes(f.skill))){assert.ok(f.cells&&f.cells.size===1,f.skill);const [c]=f.cells,[fn,reg]=c.split("|");assert.ok(N.fonctions[fn]&&["f","n","p","pp"].includes(reg),c);cases.add(c);}
  for(const c of cases){const l=M.build("all",12,"all",c);assert.ok(l.length&&l.every(it=>it.cell===c),c);}
});
test("progression enregistrée par l'ancienne page : gardée, réglage des furigana compris",()=>{
  const S=propre(sauvegarde,REGLAGES);
  assert.equal(sauvegarde.set.furi,"n4");assert.equal(S.set.furi,"connu");assert.deepEqual(S.sk,sauvegarde.sk);assert.equal(S.err.length,sauvegarde.err.length);
});
test("maîtrise : mêmes pourcentages que l'ancienne page, en tout et par thème, quelle que soit la sauvegarde",()=>{
  // ancienne formule : somme des niveaux des formes à écrire (patrons), divisée par 5 fois leur nombre
  const ancienne=(S,t)=>{const l=avant.patrons.filter(p=>!t||p[1]===t);return l.reduce((a,p)=>a+(S.sk[p[0]]?S.sk[p[0]][0]:0),0)/(l.length*5);};
  const themes=["fo","ob","in","pe","co","de"],vus=new Set();
  assert.equal(avant.patrons.length,39);assert.equal(M.comptees().length,39);
  assert.deepEqual(N.themes.map(t=>t.id).filter(t=>M.comptees(t).length),themes,"pas de barre « Mélange »");
  const compare=(S,nom)=>{
    assert.equal(partMaitrisee(S,M.comptees()),ancienne(S),nom);vus.add(Math.round(ancienne(S)*100));
    for(const t of themes) assert.equal(partMaitrisee(S,M.comptees(t)),ancienne(S,t),nom+" "+t);
  };
  compare(sauvegarde,"sauvegarde du site");
  for(let n=1;n<=60;n++){ // les 171 compétences à des niveaux variés, et des cases de la carte
    const alea=graine(n),S=vide(REGLAGES),biais=n/60;
    for(const k of [...avant.competences,"@ob|f","@pa|p"]){const v=Math.min(5,Math.floor(alea()*6*(.4+1.2*biais)));S.sk[k]=[v,v+1,v,"2026-12-01",0,0];}
    compare(S,"tirage "+n);
  }
  assert.ok(vus.size>20,"sauvegardes variées");
  const S=vide(REGLAGES);for(const k of avant.competences) S.sk[k]=[avant.patrons.some(p=>p[0]===k)?0:5,5,5,"2026-12-01",0,0];
  assert.equal(partMaitrisee(S,M.comptees()),0,"sens, contractions, QCM et ordre ne comptent pas");
});
test("dosage : contractions et registre aussi fréquents que dans l'ancienne page",()=>{
  const part=(theme,n,ok)=>{let t=0,k=0;for(let i=0;i<400;i++) for(const it of M.build(theme,n,"all")){t++;if(ok(it)) k++;}return 100*k/t;};
  const contraction=it=>avant.contractions.some(c=>c.id===it.skill),registre=it=>it.chips&&it.chips[0]==="registre";
  for(const [theme,n,voulu] of [["all",40,7.5],["ob",14,7.1],["in",12,8.3]]){const p=part(theme,n,contraction);assert.ok(Math.abs(p-voulu)<2,"contractions, "+theme+" : "+p);}
  for(const [theme,n,voulu] of [["all",40,2],["ob",14,1.4],["in",12,1.7],["pe",12,1.7],["co",12,1.7],["de",14,1.4]]){const p=part(theme,n,registre);assert.ok(Math.abs(p-voulu)<1.2,"registre, "+theme+" : "+p);}
});
test("toute réponse affichée est acceptée, en kana et en kanji",()=>{
  for(const hint of [1,0]){const m=moteur({hint},hint+5);for(const it of m.build("all",300,"ecrire")) for(const r of [kana(it.answer),kanji(it.pre+it.answer)]) assert.ok(it.acc.test(m.norm(r)),it.skill+" "+r);}
});
