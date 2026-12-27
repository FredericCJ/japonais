// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Écart entre la réponse donnée et la bonne : ce qui est barré, ce qui manque, ce qui est nouveau. */
import test from "node:test";
import assert from "node:assert/strict";
import {ecart,nouveautes,ecartOrdre} from "../../src/moteur/ecart.js";
import {creerTexte} from "../../src/moteur/texte.js";

const T=creerTexte({niveau:"N5"}),latin=creerTexte({niveau:"N5",saisie:"latin"});
// « ~faux~ », « _ » = il manque quelque chose
const vue=(saisie,formes,avant="",apres="",t=T)=>{const e=ecart(saisie,t.matcher(formes,avant,apres),t);return (e.amorce?"(amorce) ":"")+e.morceaux.map(m=>m.manque?"_":m.faux?"~"+m.texte+"~":m.texte).join("");};

test("champ : la particule fausse est barrée, le reste non",()=>{
  assert.equal(vue("バスは便利です",["バスより[便利|べんり]です"]),"バス~は~便利です");
  assert.equal(vue("ばすはべんりです",["バスより[便利|べんり]です"]),"~ばすは~べんりです");
});
test("champ : kanji et kana se valent, ponctuation et よ final ne comptent pas",()=>{
  assert.equal(vue("バスより べんりだよ。",["バスより[便利|べんり]です"]),"バスよりべんり~だ~よ");
});
test("champ : un mot oublié est marqué là où il manque",()=>{
  assert.equal(vue("バス便利です",["バスより[便利|べんり]です"]),"バス_便利です");
  assert.equal(vue("バスより便利",["バスより[便利|べんり]です"]),"バスより便利_");
});
test("champ : l'écart se mesure à la forme juste la plus proche",()=>{
  assert.equal(vue("バスよりも便利だです",["バスより[便利|べんり]です","バスよりも[便利|べんり]です"]),"バスよりも便利~だ~です");
});
test("champ : l'amorce écrite devant le champ peut être reprise",()=>{
  assert.equal(vue("地下鉄はバスは便利です",["バスより[便利|べんり]です"],"[地下鉄|ちかてつ]は"),"(amorce) 地下鉄はバス~は~便利です");
});
test("champ : une réponse sans rapport est barrée en entier",()=>{
  assert.equal(vue("ねこがすき",["バスより[便利|べんり]です"]),"~ねこがすき~");
  assert.equal(vue("あ",["バスより[便利|べんり]です"]),"~あ~");
});
test("champ en lettres latines : l'accent oublié",()=>{
  assert.equal(vue("Forêt",["forest"],"","",latin),"for~ê~t");
});
test("une réponse juste n'a pas d'écart",()=>{
  for(const s of ["バスより便利です","バスよりべんりです"]) assert.equal(vue(s,["バスより[便利|べんり]です"]),s);
});
test("la bonne réponse montre ce qui manquait à la saisie",()=>{
  const v=(s,f)=>nouveautes(s,f,T).map(x=>x.neuf?"*"+x.texte+"*":x.texte).join("");
  assert.equal(v("バスは便利です","バスより[便利|べんり]です"),"バス*より*[便利|べんり]です");
  assert.equal(v("バスは高い","バスより[便利|べんり]です。"),"バス*より[便利|べんり]です。*");
  assert.equal(v("あ","バスより"),"バスより");
});
test("ordre : seuls les morceaux déplacés sont faux",()=>{
  const v=(p,a)=>ecartOrdre(p,a).map(x=>x.faux?"~"+x.texte+"~":x.texte).join(" ");
  assert.equal(v(["A","は","C","B"],["A","は","B","C"]).split("~").length-1,2);
  assert.equal(v(["A","B"],["A","B"]),"A B");
  assert.equal(v(["B","X"],["A","B"]),"B ~X~");
  assert.equal(ecartOrdre(["C","A","B"],["A","B","C"]).filter(x=>x.faux).length,1);
});
