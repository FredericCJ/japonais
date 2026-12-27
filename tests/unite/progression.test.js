// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Progression : score, compétences, statistiques, état lu dans un fichier, fusion à l'import. */
import test from "node:test";
import assert from "node:assert/strict";
import {vide,propre,noter,ajouterErreur,niveau,du,aRevoir,poids,partMaitrisee,maitrise,effacer,fusionner,stats,jour,decale,MAX_ERR} from "../../src/moteur/progression.js";

const MIDI=new Date(2026,11,20,12).getTime(),JOUR=864e5;
const horloge=(t,quand=MIDI)=>t.mock.timers.enable({apis:["Date"],now:quand});
const copie=x=>JSON.parse(JSON.stringify(x));

test("score : +1 niveau si juste du premier coup, -2 si faux, inchangé avec aide",t=>{
  horloge(t);const S=vide();
  noter(S,["a","@l|c",null],1);assert.deepEqual(S.sk,{a:[1,1,1,"2026-12-20",0,0],"@l|c":[1,1,1,"2026-12-20",0,0]});
  for(let i=0;i<9;i++) noter(S,["a"],1);assert.equal(niveau(S,"a"),5);
  noter(S,["a"],.5);assert.equal(niveau(S,"a"),5);noter(S,["a"],0);assert.equal(niveau(S,"a"),3);
  noter(S,["b"],0);assert.equal(niveau(S,"b"),0);assert.equal(niveau(S,"jamais vue"),0);
  assert.deepEqual(S.days,{"2026-12-20":[13,10,0]},"une réponse par exercice, même avec plusieurs compétences");
});
test("à revoir : jusqu'à deux réussites du premier coup de suite",t=>{
  horloge(t);const S=vide();
  noter(S,["a"],0);assert.ok(du(S,"a"));noter(S,["a"],1);assert.ok(du(S,"a"));noter(S,["a"],.5);noter(S,["a"],1);assert.ok(du(S,"a"),"une aide remet le compte à zéro");
  noter(S,["a"],1);assert.ok(!du(S,"a"));
  noter(S,["b","@l|c"],0);t.mock.timers.setTime(MIDI+1000);noter(S,["c"],0);
  assert.deepEqual(aRevoir(S),["c","b"],"la plus récente d'abord, sans les cases de la carte");
});
test("poids du tirage : à revoir > jamais vue > sue",t=>{
  horloge(t);const S=vide();noter(S,["ratee"],0);for(let i=0;i<5;i++) noter(S,["sue"],1);
  assert.deepEqual(["ratee","nouvelle","sue"].map(k=>poids(S,k)),[66,42,1]);
});
test("maîtrise : moyenne des niveaux, bornée",t=>{
  horloge(t);const S=vide();for(let i=0;i<5;i++) noter(S,["a"],1);
  assert.equal(partMaitrisee(S,["a","b"]),.5);assert.equal(partMaitrisee(S,[]),0);
  maitrise(S,.456);assert.equal(S.meta.m,46);maitrise(S,7);assert.equal(S.meta.m,100);
});
test("erreurs : les dernières seulement",t=>{
  horloge(t);const S=vide();for(let i=0;i<MAX_ERR+20;i++) ajouterErreur(S,{k:"k"+i,q:"?"});
  assert.equal(S.err.length,MAX_ERR);assert.equal(S.err.at(-1).k,"k"+(MAX_ERR+19));assert.equal(S.err[0].d,MIDI);
});
test("effacer : garde les réglages",t=>{
  horloge(t);const S=vide({furi:"all"});noter(S,["a"],1);effacer(S);
  assert.deepEqual(S,{v:1,sk:{},days:{},set:{furi:"all"},err:[],meta:{vu:MIDI,raz:MIDI}});
});
test("état lu : valeurs étranges écartées ou bornées",()=>{
  assert.deepEqual(propre(null,{hint:1}),vide({hint:1}));assert.deepEqual(propre({v:2,sk:{a:[1]}}),vide());
  const S=propre({v:1,sk:{a:[9,"3",1,"2026-01-01"],b:"x",c:[-4]},days:{"2026-01-01":[1,1],hier:[1]},set:{furi:"all",x:{}},err:[{k:"a",r:5},null,{}],meta:{vu:"12",m:250,pos:{id:"s",f:4}},autre:1});
  assert.deepEqual(S,{v:1,sk:{a:[5,3,1,"2026-01-01",0,0],c:[0,0,0,"",0,0]},days:{"2026-01-01":[1,1,0]},set:{furi:"all"},err:[{k:"a",t:"",tn:"",q:"",r:"5",s:"",d:0}],meta:{vu:12,m:100,pos:{id:"s",nom:"",f:1,d:0}}});
});
test("réglage des furigana d'avant le moteur commun : « n4 » devient « connu », seulement pour une page qui l'emploie",()=>{
  const lu=(furi,set)=>propre({v:1,set:{furi,hint:0}},set).set;
  assert.deepEqual(lu("n4",{furi:"connu",hint:1}),{furi:"connu",hint:0});assert.deepEqual(lu("all",{furi:"connu"}),{furi:"all",hint:0});
  assert.equal(lu("n4",{furi:"n4"}).furi,"n4","page de rapidité");assert.equal(lu("n4").furi,"n4","accueil, export et import");
});
test("statistiques : jours de suite, record, totaux de plusieurs pages",t=>{
  horloge(t);const auj=new Date(),j=n=>jour(decale(auj,-n));
  const A={days:{[j(1)]:[5,4,60],[j(2)]:[3,3,0],[j(3)]:[0,0,20]}},B={days:{[j(2)]:[1,0,0],[j(6)]:[1,1,0],[j(7)]:[0,0,400],[j(8)]:[2,1,0]}};
  const s=stats([A,B]);
  assert.equal(s.serie,2,"hier et avant-hier : la série tient tant que la journée n'est pas finie");
  assert.equal(s.record,3);assert.equal(s.jours,5);assert.deepEqual(s.tot,[12,9,480]);assert.equal(s.meilleur,j(1));assert.deepEqual(s.auj,[0,0,0]);
});

// deux navigateurs : quelques jours communs, des erreurs des deux côtés
function deux(t){
  horloge(t,MIDI-3*JOUR);const A=vide({furi:"connu"});noter(A,["a","@l|c"],1);noter(A,["b"],0);ajouterErreur(A,{k:"b",q:"?",r:"x",s:"y",t:"",tn:""});A.meta.vu=Date.now();A.meta.m=10;
  const B=copie(A);
  t.mock.timers.setTime(MIDI);noter(B,["a"],1);noter(B,["d"],0);ajouterErreur(B,{k:"d",q:"?",r:"x",s:"y",t:"",tn:""});B.meta={vu:Date.now(),m:20,pos:{id:"s",nom:"S",f:.5,d:Date.now()}};B.set.hint=0;
  t.mock.timers.setTime(MIDI+1000);noter(A,["c"],1);
  return [A,B];
}
test("fusion : rien n'est perdu, la plus avancée des deux est gardée",t=>{
  const [A,B]=deux(t),F=fusionner(copie(A),propre(B));
  assert.deepEqual(Object.keys(F.sk).sort(),["@l|c","a","b","c","d"]);assert.deepEqual(F.sk.a,B.sk.a);assert.deepEqual(F.sk.c,A.sk.c);
  assert.deepEqual(F.err.map(e=>e.k),["b","d"]);assert.equal(F.meta.m,20);assert.equal(F.meta.pos.id,"s");assert.deepEqual(F.set,{furi:"connu",hint:0});
});
test("fusion : importer deux fois ne change rien",t=>{
  const [A,B]=deux(t),une=fusionner(copie(A),propre(B)),deuxFois=fusionner(copie(une),propre(B));
  assert.deepEqual(deuxFois,une);assert.deepEqual(fusionner(copie(une),propre(copie(une))),une,"avec soi-même non plus");
});
test("fusion : un effacement plus récent l'emporte, puis un état d'avant l'effacement ne l'annule pas à tort",t=>{
  const [A,B]=deux(t);t.mock.timers.setTime(MIDI+JOUR);effacer(B);
  const F=fusionner(copie(A),propre(B));assert.deepEqual(F.sk,{});assert.equal(F.meta.raz,MIDI+JOUR);assert.equal(F.set.furi,"connu");
});
