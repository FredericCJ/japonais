// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Correction d'un exercice : essais, aide, score, pièges et rappels ciblés. */
import test from "node:test";
import assert from "node:assert/strict";
import {creerMoteur} from "../../src/moteur/moteur.js";
import {creerCorrection} from "../../src/moteur/correction.js";
import {creerAlea,graine} from "../../src/moteur/alea.js";
import {vide,REGLAGES} from "../../src/moteur/progression.js";
import {kana} from "../../src/moteur/texte.js";
import {lecon} from "./outils/lecon.js";

const moteur=(set={})=>creerMoteur(lecon,{etat:vide({...REGLAGES,...set}),alea:creerAlea(graine(7))});
const M=moteur(),gabarit=(id,m=M)=>m.N.gabarits.find(g=>g.id===id);
// exercice de production d'un gabarit pour un verbe précis (tirages répétés jusqu'à lui)
function produire(id,verbe,m=M){for(let i=0;i<200;i++){const it=m.mkFill(gabarit(id,m),new Set());if(kana(it.answer).startsWith(verbe)) return it;}throw new Error(verbe);}
const essayer=(it,...reponses)=>{const c=creerCorrection(it,M);return reponses.map(r=>c.ecrire(r));};

test("champ : juste du premier coup, au deuxième essai, faux",()=>{
  const it=produire("perm-p","たべて");
  assert.deepEqual(essayer(it,"食べてもいいです"),[{etat:"juste",score:1}]);
  const [r1,r2]=essayer(it,"食べるもいいです","食べてもいいです");
  assert.equal(r1.etat,"encore");assert.equal(r1.score,undefined);assert.deepEqual(r2,{etat:"aide",score:.5});
  assert.deepEqual(essayer(it,"あ","い")[1],{etat:"faux",score:0});
});
test("champ : vide et lettres latines ne comptent pas comme un essai",()=>{
  const it=produire("perm-p","たべて");
  assert.deepEqual(essayer(it,""," 。","tabetemo iidesu","食べてもいいですyo","たべてもいいですよ").map(r=>[r.etat,r.score]),
    [["vide",undefined],["vide",undefined],["latin",undefined],["latin",undefined],["juste",1]]);
});
test("champ : l'indice vaut la moitié, voir la réponse vaut 0",()=>{
  const it=produire("perm-p","たべて"),c=creerCorrection(it,M);
  c.aider();assert.ok(!c.fini);assert.deepEqual(c.ecrire("食べてもいいです"),{etat:"aide",score:.5});assert.ok(c.fini);
  assert.deepEqual(creerCorrection(it,M).abandonner(),{etat:"affichee",score:0});
});
test("QCM : un seul essai",()=>{
  const q=M.fabriques().find(f=>f.skill==="q1").make(new Set());
  assert.equal(q.opts.filter(o=>o.ok).length,1);
  assert.deepEqual(creerCorrection(q,M).choisir(q.opts.find(o=>o.ok)),{etat:"juste",score:1});
  assert.deepEqual(creerCorrection(q,M).choisir(q.opts.find(o=>!o.ok)),{etat:"faux",score:0});
});
test("remise en ordre : deux essais",()=>{
  const o=M.fabriques().find(f=>f.skill==="o1").make(new Set()),bon=["食べ","なければ","なりません"],faux=["なければ","食べ","なりません"];
  const ordonner=(...l)=>{const c=creerCorrection(o,M);return l.map(x=>c.ordonner(x)).pop();};
  assert.deepEqual(ordonner(bon),{etat:"juste",score:1});assert.deepEqual(ordonner(faux),{etat:"encore"});
  assert.deepEqual(ordonner(faux,bon),{etat:"deuxieme",score:.5});assert.deepEqual(ordonner(faux,faux),{etat:"faux",score:0});
});
test("rappels ciblés : conjugaison, registre, autre fonction, piège",()=>{
  const rappel=(it,r)=>essayer(it,r)[0].rappel;
  assert.match(rappel(produire("perm-p","かえって"),"帰てもいいです"),/godan déguisé/);
  assert.match(rappel(produire("perm-p","いって"),"行いてもいいです"),/exception/);
  assert.match(rappel(produire("perm-p","たべて"),"食べてもいい"),/pas le registre/);
  assert.match(rappel(produire("perm-p","たべて"),"食べなければなりません"),/l'obligation/);
  assert.match(rappel(produire("perm-p","たべて"),"食べてもいだ"),/pas もいだ/);
  assert.match(rappel(produire("perm-p","たべて"),"さくら"),/^Rappel/);
});
test("aide masquée : les formes équivalentes de la même fonction sont acceptées",()=>{
  const m=moteur({hint:0});m.N.gabarits.push({...gabarit("perm-p",m),id:"perm-p2",lab:"〜て大丈夫です",tpl:"{TE}[大丈夫|だいじょうぶ]です"});
  const W=m.N.lexique[0],F={TE:"[食|た]べて"};
  assert.equal(m.accepted(m.N.gabarits[0],F,true).length,1);
  assert.ok(m.accepted(m.N.gabarits[0],F,false).includes("[食|た]べて[大丈夫|だいじょうぶ]です"));
  assert.ok(W);
});
test("champ rédigé : variantes acceptées, piège propre au champ",()=>{
  const it=M.fabriques().find(f=>f.skill==="c1").make(new Set());
  for(const r of ["入ってもいいです","はいっていいですか"]) assert.equal(essayer(it,r)[0].etat,"juste",r);
  assert.match(essayer(it,"はいりてもいいです")[0].rappel,/faux ichidan/);
});
