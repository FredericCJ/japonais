// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Conjugaison du moteur commun et de la page conjugaison-n5 : les verbes et adjectifs qui piègent. */
import test from "node:test";
import assert from "node:assert/strict";
import {analyse,formes,fill,fillAll,fausses,regle} from "../../src/moteur/conjugaison.js";
import {kana,kanji} from "../../src/moteur/texte.js";
import {VERBS,FORMS,conjV} from "../../src/lecons/conjugaison-n5/langue.js";

const mot=(m,cl)=>analyse({mot:m,cl,fr:"",avant:"",tags:""});
const ecrit=(W,...gabarits)=>gabarits.map(g=>{const s=fill(g,formes(W));return s===null?null:kana(s);});
const TOUTES=["{A}ない","{I}ます","{TE}","{TA}","{BA}","{POT}","{VOL}"];

test("godan : une ligne par terminaison",()=>{
  for(const [m,te,ta,nai,masu] of [["[買|か]う","かって","かった","かわない","かいます"],["[待|ま]つ","まって","まった","またない","まちます"],["[乗|の]る","のって","のった","のらない","のります"],
    ["[飲|の]む","のんで","のんだ","のまない","のみます"],["[遊|あそ]ぶ","あそんで","あそんだ","あそばない","あそびます"],["[死|し]ぬ","しんで","しんだ","しなない","しにます"],
    ["[書|か]く","かいて","かいた","かかない","かきます"],["[泳|およ]ぐ","およいで","およいだ","およがない","およぎます"],["[話|はな]す","はなして","はなした","はなさない","はなします"]])
    assert.deepEqual(ecrit(mot(m,"g"),"{TE}","{TA}","{A}ない","{I}ます"),[te,ta,nai,masu],kanji(m));
});
test("ichidan",()=>{
  assert.deepEqual(ecrit(mot("[食|た]べる","i"),...TOUTES),["たべない","たべます","たべて","たべた","たべれば","たべられる","たべよう"]);
});
test("faux ichidan : godan malgré -iru, -eru",()=>{
  for(const [m,te,nai] of [["[帰|かえ]る","かえって","かえらない"],["[入|はい]る","はいって","はいらない"],["[走|はし]る","はしって","はしらない"],["[切|き]る","きって","きらない"],["[知|し]る","しって","しらない"]]){
    const W=mot(m,"g");assert.equal(W.fam,"g-r2",m);assert.deepEqual(ecrit(W,"{TE}","{A}ない"),[te,nai]);
  }
  assert.equal(mot("[乗|の]る","g").fam,"g-る");
  assert.match(regle(mot("[帰|かえ]る","g"),"TE"),/godan déguisé/);
});
test("行く : って, pas いて",()=>{
  assert.deepEqual(ecrit(mot("[行|い]く","g"),...TOUTES),["いかない","いきます","いって","いった","いけば","いける","いこう"]);
  assert.match(regle(mot("[行|い]く","g"),"TE"),/exception/);
});
test("する et ses composés",()=>{
  assert.deepEqual(ecrit(mot("する","s"),...TOUTES),["しない","します","して","した","すれば","できる","しよう"]);
  assert.deepEqual(ecrit(mot("[勉強|べんきょう]する","s"),"{TE}","{A}ない"),["べんきょうして","べんきょうしない"]);
});
test("来る : la lecture du kanji change",()=>{
  const W=mot("[来|く]る","k");
  assert.deepEqual(ecrit(W,...TOUTES),["こない","きます","きて","きた","くれば","こられる","こよう"]);
  assert.equal(fill("{A}ない",formes(W)),"[来|こ]ない");
});
test("ある : ない, et pas de potentiel",()=>{
  assert.deepEqual(ecrit(mot("ある","g"),"{A}ない","{I}ます","{TE}","{TA}","{POT}"),["ない","あります","あって","あった",null]);
});
test("いい : se conjugue sur よい ; les autres adjectifs en い, non",()=>{
  assert.deepEqual(ecrit(mot("いい","ai"),"{DIC}","{A}ない","{TE}","{TA}","{BA}"),["いい","よくない","よくて","よかった","よければ"]);
  assert.deepEqual(ecrit(mot("[高|たか]い","ai"),"{A}ない","{TE}","{TA}"),["たかくない","たかくて","たかかった"]);
});
test("adjectif en な et nom",()=>{
  assert.deepEqual(ecrit(mot("[静|しず]か","ana"),"{ATTR}","{TA}","{ADV}"),["しずかな","しずかだった","しずかに"]);
  assert.deepEqual(ecrit(mot("[学生|がくせい]","n"),"{ATTR}","{TA}","{ADV}"),["がくせいの","がくせいだった",null]);
  assert.deepEqual(fillAll("{A}ない",formes(mot("[学生|がくせい]","n"))).map(kana),["がくせいでない","がくせいじゃない","がくせいではない"]);
});
test("formes fautives : jamais la bonne, toujours expliquées",()=>{
  for(const [m,cl] of [["[食|た]べる","i"],["[帰|かえ]る","g"],["[行|い]く","g"],["する","s"],["[来|く]る","k"],["[飲|の]む","g"],["[高|たか]い","ai"]])
    for(const g of ["{TE}もいい","{A}ない"]){
      const W=mot(m,cl),juste=kana(fill(g,formes(W))),l=fausses(W,g);
      assert.ok(l.length,m+" "+g);
      for(const f of l){assert.notEqual(kana(f.txt),juste);assert.ok(f.msg.length>10);}
    }
});
test("formes fautives attendues : いいて, faux ichidan, 来る",()=>{
  const l=(m,cl,g)=>fausses(mot(m,cl),g).map(f=>kana(f.txt));
  assert.ok(l("[行|い]く","g","{TE}").includes("いいて"));
  assert.ok(l("[帰|かえ]る","g","{A}ない").includes("かえない"));
  assert.ok(l("[食|た]べる","i","{A}ない").includes("たべらない"));
  assert.deepEqual(l("くる","k","{TE}"),["こて","くって","きって"]);
});
// Lacunes d'origine (d'avant les modules), laissées telles quelles : à décider avec le contenu des leçons.
const fautives=(m,cl,g)=>fausses(mot(m,cl),g).map(f=>kana(f.txt));
test("いい : formes fautives typiques (いくない, いかった)",{todo:"fausses() ne connaît pas la famille ii : aucun rappel ciblé, aucun QCM « forme correcte »"},()=>{
  assert.ok(fautives("いい","ai","{A}ない").includes("いくない"));assert.ok(fautives("いい","ai","{TA}").includes("いかった"));
});
test("[来|く]る en kanji : autant de formes fautives qu'en kana",{todo:"こて et きて s'écrivent tous deux 来て : same() les confond, il n'en reste qu'une (un QCM en demande deux)"},()=>{
  assert.deepEqual(fautives("[来|く]る","k","{TE}"),["こて","くって","きって"]);
});
test("page conjugaison-n5 : les huit formes des verbes à pièges",()=>{
  const c=v=>{const V=VERBS.find(x=>kanji(x.v)===v);assert.ok(V,v);return Object.fromEntries(FORMS.map(f=>[f.id,kana(conjV(V,f.id))]));};
  assert.deepEqual(c("行く"),{te:"いって",ta:"いった",nai:"いかない",nakatta:"いかなかった",masu:"いきます",masen:"いきません",mashita:"いきました",masendeshita:"いきませんでした"});
  assert.equal(c("帰る").nai,"かえらない");assert.equal(c("食べる").nai,"たべない");assert.equal(c("来る").nakatta,"こなかった");assert.equal(c("ある").nai,"ない");
});
