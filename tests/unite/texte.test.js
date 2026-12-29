// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Texte : normalisation et correction des réponses, furigana, sens français. */
import test from "node:test";
import assert from "node:assert/strict";
import {creerTexte,kana,kanji,clean,same,frTpl} from "../../src/moteur/texte.js";

const N5=creerTexte({niveau:"N5"}),latin=creerTexte({niveau:"N5",saisie:"latin"});
const accepte=(T,liste,brut,avant="",apres="")=>T.matcher(liste,avant,apres).test(T.norm(brut));

test("[漢字|かな] : lecture et écriture",()=>{
  assert.equal(kana("[食|た]べて[下|くだ]さい"),"たべてください");
  assert.equal(kanji("[食|た]べて[下|くだ]さい"),"食べて下さい");
  assert.ok(same("[食|た]べる","たべる"));assert.ok(!same("[食|た]べる","のむ"));
});
test("kana, kanji ou mélange des deux",()=>{
  for(const r of ["食べてもいいです","たべてもいいです"]) assert.ok(accepte(N5,["[食|た]べてもいいです"],r),r);
  for(const r of ["勉強して下さい","べんきょうして下さい","勉強してください"]) assert.ok(accepte(N5,["[勉強|べんきょう]して[下|くだ]さい"],r),r);
  assert.ok(!accepte(N5,["[食|た]べてもいいです"],"食べていい"));
  assert.ok(!accepte(N5,["[食|た]べる"],"食たべる"));
});
test("espaces, ponctuation et よ, ね, よね de fin ignorés",()=>{
  for(const r of [" 食べて も いい。","食べてもいいよ","食べてもいいね。","食べてもいいよね！","「食べてもいい」"]) assert.ok(accepte(N5,["[食|た]べてもいい"],r),r);
  assert.equal(N5.norm("　たべる　よ。"),"たべる");
  assert.ok(!accepte(N5,["[食|た]べてもいい"],"食べてもいいか"));
});
test("contexte avant et après : facultatif",()=>{
  for(const r of ["行ってもいいです","学校へ行ってもいいです","がっこうへいってもいいですか"]) assert.ok(accepte(N5,["[行|い]ってもいいです"],r,"[学校|がっこう]へ","か。"),r);
  assert.ok(!accepte(N5,["[行|い]ってもいいです"],"駅へ行ってもいいです","[学校|がっこう]へ","か。"));
});
test("caractères spéciaux d'une réponse : pris tels quels",()=>{
  assert.ok(accepte(N5,["A+B"],"A+B"));assert.ok(!accepte(N5,["A+B"],"AAB"));
  assert.equal(clean("え、… 〜です！"),"えです");
});
test("saisie en lettres latines : majuscules et apostrophes, mais accents exigés",()=>{
  assert.ok(latin.latine&&!N5.latine);
  assert.ok(accepte(latin,["l'école"],"L’École"));assert.ok(!accepte(latin,["l'école"],"l'ecole"));
  assert.ok(accepte(latin,["été"],"e\u0301te\u0301"),"accents décomposés");
});
test("furigana : « connu » selon le niveau de la page",()=>{
  assert.match(N5.rb("[食|た]べる"),/<ruby class="connu">食<rt>た<\/rt><\/ruby>べる/);
  assert.doesNotMatch(N5.rb("[漢|かん]"),/connu/);
  assert.match(creerTexte({niveau:"N4"}).rb("[漢|かん]"),/connu/);
  assert.match(creerTexte({niveau:"N5",kanjiConnus:"漢"}).rb("[漢|かん]"),/connu/);
  // un kanji connu, mais une lecture à part : les furigana restent
  assert.match(N5.rb("[行|い]く"),/connu/);assert.doesNotMatch(N5.rb("[行|おこな]う"),/connu/);assert.doesNotMatch(N5.rb("[外|はず]す"),/connu/);
});
test("sens français : élision et verbe pronominal",()=>{
  assert.equal(frTpl("avoir le droit {de_fr}",{fr:"aller"}),"avoir le droit d'aller");
  assert.equal(frTpl("tu dois {fr_tu}",{fr:"se laver"}),"tu dois te laver");
  assert.equal(frTpl("je veux {fr_je}",{fr:"s'asseoir"}),"je veux m'asseoir");
});
