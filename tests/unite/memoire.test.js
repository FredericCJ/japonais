// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Mémoire du site sous Node, avec un localStorage simulé : clés historiques, import d'un fichier. */
import test from "node:test";
import assert from "node:assert/strict";

const S={};
globalThis.localStorage={getItem:k=>k in S?S[k]:null,setItem:(k,v)=>{S[k]=String(v);},removeItem:k=>{delete S[k];}};
const M=await import("../../src/site/memoire.js");
const fichier=x=>({text:async()=>typeof x==="string"?x:JSON.stringify(x)});
const page=(...sk)=>({v:1,sk:Object.fromEntries(sk.map(k=>[k,[2,3,1,"2026-12-01",5,0]])),days:{"2026-12-01":[3,1,40]},set:{furi:"all"},err:[{k:sk[0],q:"?",r:"x",s:"y",t:"",tn:"",d:5}],meta:{vu:9}});

test("clés de stockage : jamais renommées",()=>{
  assert.ok(M.disponible());
  assert.deepEqual(["conjugaison-n5","modalites-n5","indefinis-n5"].map(M.cle),["n5-conjugaison-v1","n5-modalites-v1","gram-indefinis-n5-v1"]);
});
test("écrire puis charger ; réglages par défaut si rien n'est gardé",()=>{
  assert.deepEqual(M.charger("vide",{hint:1}).set,{hint:1});
  const P=page("a");M.ecrire("aller-retour",P);assert.deepEqual(M.charger("aller-retour"),M.propre(P));
});
test("import : fusionne chaque page ; le même fichier une seconde fois ne change rien",async()=>{
  M.ecrire("indefinis-n5",page("deja"));
  const f={format:"japonais-progression",version:1,pages:{"indefinis-n5":page("neuve"),"conjugaison-n5":page("te:ku"),"../x":page("non")}};
  assert.deepEqual(await M.importer(fichier(f)),["indefinis-n5","conjugaison-n5"]);
  assert.deepEqual(Object.keys(M.charger("indefinis-n5").sk).sort(),["deja","neuve"]);assert.ok("n5-conjugaison-v1" in S);
  const avant=JSON.stringify(S);await M.importer(fichier(f));assert.equal(JSON.stringify(S),avant);
});
test("import : un autre fichier est refusé sans rien changer",async()=>{
  const avant=JSON.stringify(S);
  await assert.rejects(M.importer(fichier({format:"autre",pages:{}})),/pas une sauvegarde/);await assert.rejects(M.importer(fichier("pas du JSON")));
  assert.equal(JSON.stringify(S),avant);
});
