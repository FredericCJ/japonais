// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Outils communs aux leçons d'usage (src/lecons/outils-usages.js) : conjugaison des tables, tirage sans répétition,
   champ dont le début et la fin disparaissent quand l'aide est masquée. */
import test from "node:test";
import assert from "node:assert/strict";
import {creerMoteur} from "../../src/moteur/moteur.js";
import {creerAlea,graine} from "../../src/moteur/alea.js";
import {vide,REGLAGES} from "../../src/moteur/progression.js";
import {kana,kanji} from "../../src/moteur/texte.js";
import {SURU,YARU,met,tire,uniq,choix,reJ,trou,PATRONS,champVerbe,choixVerbe} from "../../src/lecons/outils-usages.js";

const AKERU=["[開|あ]ける","i"],HIRAKU=["[開|ひら]く","g"];
const LIGNE={o:"[窓|まど]を",v:AKERU,fr:"ouvrir la fenêtre",e:"Ouvrir quelque chose : あける.",faux:[[["[開|あ]く","g"],"あく ne prend pas を."],[["[閉|し]める","i"],"Fermer."]]};
// un exercice de table, tel que le moteur le donne
const exercice=(fabrique,hint=1,n=1)=>creerMoteur({page:{id:"essai"},themes:[["a","A",1]],generateurs:[{id:"x",t:"a",cat:"ecrire",fabrique}]},
  {etat:vide({...REGLAGES,hint}),alea:creerAlea(graine(n))}).build("a",1,"all")[0];

test("met : les verbes des tables se conjuguent, furigana gardés",()=>{
  assert.deepEqual(["{TE}","{A}ない","{I}ます","{VOL}","{BA}"].map(j=>met(YARU,j)),["やって","やらない","やります","やろう","やれば"]);
  assert.deepEqual(["{TE}","{A}ない","{I}ます","{VOL}","{BA}"].map(j=>met(SURU,j)),["して","しない","します","しよう","すれば"]);
  assert.equal(met(AKERU,"{TE}いる"),"[開|あ]けている");assert.equal(met(HIRAKU,"{TE}いる"),"[開|ひら]いている");
});
test("tire : toutes les lignes passent avant la première répétition",()=>{
  const l=[1,2,3,4,5],deja=new Set(),O=creerAlea(graine(3));
  assert.equal(new Set(l.map(()=>tire(O,l,deja))).size,5);assert.ok(l.includes(tire(O,l,deja)));
});
test("choix : la bonne réponse d'abord, jamais deux fois la même phrase",()=>{
  const O={shuffle:l=>[...l]};
  assert.deepEqual(choix(O,"する",["する。",["やる","non"],"やる","なる","くる","みる"]),["する",["やる","non"],"なる","くる"]);
  assert.deepEqual(uniq(["あ","あ。",["あ","x"],"い"]),["あ","い"]);
});
test("reJ : kana ou kanji, le reste pris à la lettre",()=>{
  const r=new RegExp("^"+reJ("[開|あ]けて(ね)?")+"$");
  assert.ok(r.test("開けて(ね)?")&&r.test("あけて(ね)?")&&!r.test("あけてね"));
});
test("trou : aide affichée, le début et la fin sont donnés ; masquée, la phrase entière est demandée",()=>{
  const f=O=>trou(O,{q:"?",debut:"[宿題|しゅくだい]を",rep:["やった"],fin:"よ。",e:"règle"});
  const avec=exercice(f,1),sans=exercice(f,0);
  assert.deepEqual([avec.pre,avec.answer,avec.post],["[宿題|しゅくだい]を","やった","よ。"]);
  assert.deepEqual([sans.pre,sans.answer,sans.post],["","[宿題|しゅくだい]をやった",""]);
  const m=creerMoteur({page:{id:"essai"},themes:[["a","A",1]]});
  for(const r of ["宿題をやった","しゅくだいをやったよ"]) assert.ok(sans.acc.test(m.norm(r)),r);
  assert.ok(!sans.acc.test(m.norm("やった")),"sans l'aide, le verbe seul ne suffit pas");
});
test("trou : aide masquée, 下さい et 3時 valent ください et 三時",()=>{
  const it=exercice(O=>trou(O,{q:"?",debut:"[三時|さんじ]に[窓|まど]を",rep:["[開|あ]けて"],fin:"ください。",e:"règle"}),0);
  const m=creerMoteur({page:{id:"essai"},themes:[["a","A",1]]});
  for(const r of ["三時に窓を開けてください","3時に窓を開けて下さい","さんじにまどをあけてください"]) assert.ok(it.acc.test(m.norm(r)),r);
  for(const r of ["4時に窓を開けてください","3時に窓を開けた"]) assert.ok(!it.acc.test(m.norm(r)),r);
  assert.equal(it.answer,"[三時|さんじ]に[窓|まど]を[開|あ]けてください");
});
test("patrons : pour chaque phrase, le bon verbe est accepté, les mauvais reçoivent leur rappel",()=>{
  const m=creerMoteur({page:{id:"essai"},themes:[["a","A",1]]});
  for(const [pat,P] of Object.entries(PATRONS)){
    const it=exercice(O=>champVerbe(O,{...LIGNE,pat}));
    for(const r of [kana(met(AKERU,P.j)),kanji(met(AKERU,P.j))]) assert.ok(it.acc.test(m.norm(r)),pat+" "+r);
    assert.equal(it.diag(m.norm(kana(met(["[閉|し]める","i"],P.j)))),"Fermer.",pat);
    const q=exercice(O=>choixVerbe(O,{...LIGNE,pat}));
    assert.equal(q.opts.filter(o=>o.ok).length,1,pat);assert.equal(q.opts.length,3,pat);
  }
});
test("champVerbe : un verbe faux d'une seule syllabe ne se trouve pas dans un autre mot",()=>{
  const m=creerMoteur({page:{id:"essai"},themes:[["a","A",1]]});
  const f=O=>champVerbe(O,{o:"[写真|しゃしん]を",v:["[撮|と]る","g"],fr:"faire une photo",e:"Une photo se « prend ».",faux:[[SURU,"する sonne faux."]],pat:"tai"});
  for(const hint of [1,0]){
    const it=exercice(f,hint);
    assert.equal(it.diag(m.norm("しゃしんをしたいです")),"する sonne faux.","aide "+hint);
    assert.notEqual(it.diag(m.norm("しゃしんをみたいです")),"する sonne faux.","aide "+hint);
  }
  assert.equal(exercice(f,1).diag(m.norm("し")),"する sonne faux.");
});
