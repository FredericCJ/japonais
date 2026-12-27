// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Hasard et tirage : reproductible avec une graine, pondéré par la progression, ciblé, borné. */
import test from "node:test";
import assert from "node:assert/strict";
import {creerAlea,graine} from "../../src/moteur/alea.js";
import {creerMoteur} from "../../src/moteur/moteur.js";
import {creerSerie} from "../../src/moteur/serie.js";
import {vide,noter,REGLAGES} from "../../src/moteur/progression.js";
import {lecon} from "./outils/lecon.js";

const moteur=(n,etat=vide(REGLAGES))=>creerMoteur(lecon,{etat,alea:creerAlea(graine(n))});
const resume=l=>l.map(i=>[i.skill,i.q,i.answer,i.opts&&i.opts.map(o=>o.h)]);

test("graine : même suite, dans [0, 1[ ; graines différentes, suites différentes",()=>{
  const a=graine(1),b=graine(1),c=graine(2),l=Array.from({length:1000},()=>a());
  assert.deepEqual(l,Array.from({length:1000},()=>b()));assert.notEqual(l[0],c());
  assert.ok(l.every(x=>x>=0&&x<1));assert.ok(Math.abs(l.reduce((x,y)=>x+y)/1000-.5)<.05);
});
test("shuffle : permutation, sans toucher à l'original",()=>{
  const A=creerAlea(graine(3)),l=[1,2,3,4,5,6,7,8],m=A.shuffle(l);
  assert.deepEqual(l,[1,2,3,4,5,6,7,8]);assert.notDeepEqual(m,l);assert.deepEqual(m.slice().sort(),l);
});
test("pickW : proportionnel au poids, jamais un poids nul",()=>{
  const A=creerAlea(graine(4)),n=[0,0,0,0];for(let i=0;i<8000;i++) n[A.pickW([1,3,0,4],x=>x)]++;
  assert.equal(n[2],0);assert.ok(Math.abs(n[0]/1000-1)<.15&&Math.abs(n[1]/3000-1)<.1&&Math.abs(n[3]/4000-1)<.1,n.join());
});
test("série : même graine, mêmes exercices",()=>{
  assert.deepEqual(resume(moteur(5).build("all",12,"all")),resume(moteur(5).build("all",12,"all")));
  assert.notDeepEqual(resume(moteur(5).build("all",12,"all")),resume(moteur(6).build("all",12,"all")));
});
test("série : thème, type et longueur respectés",()=>{
  const m=moteur(8);
  assert.equal(m.build("all",12,"all").length,12);
  assert.ok(m.build("obl",8,"all").every(i=>i.t==="obl"));
  assert.ok(m.build("all",8,"ecrire").every(i=>i.cat==="ecrire"));
  assert.ok(m.build("all",8,"qcm").every(i=>i.render!=="field"));
});
test("série : n exercices quand les sources suffisent, dosage tenu",()=>{
  const gen=(id,cat,fabrique)=>({id,t:"a",cat,fabrique:fabrique||(()=>cat==="qcm"?{type:"qcm",q:id,o:["あ","い"]}:{type:"champ",q:id,rep:["あ"],e:"règle"})});
  const essai=plus=>creerMoteur({page:{id:"essai"},themes:[["a","A",1]],...plus},{alea:creerAlea(graine(21))});
  const qcm=n=>Array.from({length:n},(_,i)=>["q"+i,"a","Question "+i,["あ","い"],"règle"]);
  const deux=essai({generateurs:[gen("x","ecrire"),gen("y","qcm")],dosage:{all:{ecrire:.5,qcm:.5}}});
  for(const n of [1,2,7,8,12,20,40,120]){const l=deux.build("a",n,"all");assert.equal(l.length,n);if(n%2===0) assert.equal(l.filter(i=>i.cat==="qcm").length,n/2,"moitié de QCM sur "+n);}
  const seul=essai({generateurs:[gen("x","ecrire")]});for(let n=1;n<=60;n++) assert.equal(seul.build("a",n,"ecrire").length,n,"un seul générateur, "+n);
  // un générateur qui ne donne rien trois fois sur quatre
  let k=0;const avare=essai({generateurs:[gen("x","ecrire",()=>k++%4?null:{type:"champ",q:"x",rep:["あ"],e:"règle"})]});assert.equal(avare.build("a",30,"ecrire").length,30);
  // les exercices à écrire sont épuisés : des QCM générés complètent
  const mixte=essai({champs:[["c1","a","Écris","","",["あ"],"règle"]],generateurs:[gen("y","qcm")]});assert.equal(mixte.build("a",20,"all").length,20);
  for(const l of [essai({qcm:qcm(30)}).build("a",25,"qcm"),essai({qcm:qcm(25)}).build("a",25,"qcm")]) assert.equal(new Set(l.map(i=>i.skill)).size,25,"QCM rédigés, chacun une fois");
});
test("série : pas assez de sources, tout ce qui existe et pas de boucle sans fin",()=>{
  const essai=plus=>creerMoteur({page:{id:"essai"},themes:[["a","A",1],["b","B",2]],...plus},{alea:creerAlea(graine(22))});
  const trois=essai({qcm:["q1","q2","q3"].map(id=>[id,"a",id,["あ","い"],"règle"])});
  for(const mode of ["all","qcm"]) assert.deepEqual(trois.build("a",40,mode).map(i=>i.skill).sort(),["q1","q2","q3"]);
  assert.deepEqual(trois.build("b",40,"all"),[]);assert.deepEqual(trois.build("a",40,"ecrire"),[]);
  let appels=0;const vide=essai({generateurs:[{id:"x",t:"a",cat:"ecrire",fabrique:()=>{appels++;return null;}}]});
  assert.deepEqual(vide.build("a",40,"all"),[]);assert.ok(appels>0&&appels<2000,appels+" appels");
});
test("série ciblée : seulement la case « ligne|colonne »",()=>{
  const l=moteur(9).build("all",12,"all","obl|kuru");
  assert.ok(l.length>=3);assert.ok(l.every(i=>i.cell==="obl|kuru"));
});
test("une compétence ratée revient plus souvent, une compétence sue moins",()=>{
  const compte=prepare=>{const S=vide(REGLAGES);prepare(S);const m=moteur(10,S);let n=0;for(let i=0;i<300;i++) n+=m.build("perm",1,"ecrire").filter(x=>x.skill==="perm-p").length;return n;};
  const neutre=compte(()=>{}),ratee=compte(S=>noter(S,["perm-p"],0)),sue=compte(S=>{for(let i=0;i<5;i++) noter(S,["perm-p"],1);});
  assert.ok(ratee>neutre*1.2&&sue<neutre*.4,[ratee,neutre,sue].join());
});
test("révision : seulement les compétences demandées",()=>{
  const m=moteur(11),l=m.buildRevision(["obl-p","q1"]);
  assert.deepEqual([...new Set(l.map(i=>i.skill))].sort(),["obl-p","q1"]);
  assert.equal(l.filter(i=>i.skill==="q1").length,1,"un QCM rédigé une seule fois");
  assert.deepEqual(m.buildRevision(["inconnue"]),[]);
});
test("créer un moteur ne modifie pas la leçon",()=>{
  const avant=JSON.stringify(lecon);moteur(1).build("all",20,"all");moteur(2);assert.equal(JSON.stringify(lecon),avant);
});

test("suivi d'une série : compte, variante après une erreur, plafond",()=>{
  const m=moteur(12),s=creerSerie(m,{theme:"perm",n:6,mode:"ecrire"});
  assert.equal(s.recommencer().length,6);
  assert.equal(s.noter(s.exercices[0],1),null);
  const v=s.noter(s.exercices[1],.5);
  assert.equal(v.skill,s.exercices[1].skill);assert.equal(s.exercices.at(-1),v);assert.deepEqual([s.faits,s.justes,s.exercices.length],[2,1,7]);
  for(let i=0;i<100;i++) s.noter(s.exercices[0],0);
  assert.equal(s.exercices.length,6+25);
  s.recommencer();assert.deepEqual([s.faits,s.justes,s.exercices.length],[0,0,6]);
});
test("suivi d'une série : révision puis série ciblée",()=>{
  const S=vide(REGLAGES);noter(S,["obl-f"],0);const s=creerSerie(moteur(13,S),{n:10});
  s.revision=true;s.recommencer();assert.ok(s.exercices.length>0&&s.exercices.every(i=>i.skill==="obl-f"));
  s.revision=false;s.cible="perm|iku";s.recommencer();assert.ok(s.exercices.every(i=>i.cell==="perm|iku"));
});
