// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Page conjugaison-n5 depuis son passage au moteur commun : rien de ce qu'une sauvegarde contient ne doit changer de sens.
   tests/donnees/conjugaison-n5.json vient de l'ancien moteur de la page (compétences, cases, formes de tous les verbes). */
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {creerMoteur} from "../../src/moteur/moteur.js";
import {creerAlea,graine} from "../../src/moteur/alea.js";
import {vide,propre,niveau,partMaitrisee,REGLAGES} from "../../src/moteur/progression.js";
import {VERBS,FORMS,conjV} from "../../src/lecons/conjugaison-n5/langue.js";
import lecon from "../../src/lecons/conjugaison-n5/donnees.js";

const lire=f=>JSON.parse(readFileSync(new URL("../donnees/"+f,import.meta.url),"utf8"));
const origine=lire("conjugaison-n5.json"),sauvegarde=lire("progression-site.json").pages["conjugaison-n5"];
const moteur=(etat,g=1)=>creerMoteur(lecon,{etat:etat||vide(REGLAGES),alea:creerAlea(graine(g))});
const trie=l=>[...l].sort();

test("mêmes compétences que l'ancien moteur, ni plus ni moins",()=>{
  assert.deepEqual(trie(new Set(moteur().fabriques().map(f=>f.skill))),trie([...origine.cases,...origine.autres]));
  assert.equal(origine.cases.length+origine.autres.length,217);
});
test("chaque compétence se retravaille seule (« à revoir »)",()=>{
  const m=moteur();
  for(const c of [...origine.cases,...origine.autres]){const l=m.buildRevision([c]);assert.ok(l.length&&l.every(it=>it.skill===c),c);}
});
test("carte : une case par « forme:famille », sous ce nom dans la sauvegarde",()=>{
  const m=moteur();
  assert.deepEqual(trie(m.comptees()),trie(origine.cases));
  for(const c of origine.cases){
    const [f,cls]=c.split(":"),l=m.build("all",12,"all",cls+"|"+f);
    assert.equal(l.length,12,c);
    for(const it of l) assert.deepEqual([it.skill,m.competences(it)],[c,[c]]);
  }
});
test("une réponse ne note que sa compétence, comme avant (aucune compétence « @case »)",()=>{
  const m=moteur();
  for(const it of m.build("all",400,"all")) assert.deepEqual(m.competences(it),[it.skill]);
});
test("121 verbes : les huit formes de l'ancien moteur",()=>{
  assert.deepEqual(FORMS.map(f=>f.id),origine.formes);
  assert.deepEqual(VERBS.map(V=>[V.v,V.fr,V.cls,...FORMS.map(F=>conjV(V,F.id))]),origine.verbes);
});
test("maîtrise : moyenne des cases, pour la page et pour chaque thème",()=>{
  // cases d'un thème, écrites ici sans passer par la leçon
  const HORS_GODAN=["r2","ichi","suru","kuru"],dans={
    gd:(f,cls)=>!HORS_GODAN.includes(cls),fx:(f,cls)=>cls==="r2"||cls==="ichi",na:f=>f==="nai"||f==="masen",
    te:f=>f==="te",pa:f=>["ta","nakatta","mashita","masendeshita"].includes(f)};
  const rempli=vide(REGLAGES);origine.cases.forEach((c,i)=>{if(i%7) rempli.sk[c]=[i%6,3,1,"2026-12-27",0,0];});
  origine.autres.forEach(c=>{rempli.sk[c]=[5,3,3,"2026-12-27",0,0];}); // ne comptent pas dans la maîtrise
  for(const S of [rempli,propre(sauvegarde,REGLAGES)]){
    const m=moteur(S),part=l=>l.reduce((a,c)=>a+niveau(S,c),0)/(l.length*5);
    assert.equal(partMaitrisee(S,m.comptees()),part(origine.cases));
    for(const t in dans) assert.equal(partMaitrisee(S,m.comptees(t)).toFixed(9),part(origine.cases.filter(c=>dans[t](...c.split(":")))).toFixed(9),t);
  }
});
test("sauvegarde réelle : barres et réglages d'avant",()=>{
  const S=propre(sauvegarde,REGLAGES),m=moteur(S);
  assert.deepEqual(m.N.themes.map(t=>[t.id,Math.round(partMaitrisee(S,m.comptees(t.id))*100)]),[["gd",0],["fx",0],["na",0],["te",1],["pa",0]]);
  assert.equal(S.set.furi,"connu");
  assert.deepEqual(Object.keys(S.sk).filter(c=>!origine.cases.includes(c)&&!origine.autres.includes(c)),[]);
});
test("les séries proposent tous les types d'exercices",()=>{
  const m=moteur(),vus={};
  for(const t of ["gd","fx","na","te","pa"]) for(const it of m.build(t,200,"all")){(vus[t]||=new Set()).add(it.cat);assert.equal(it.t,t);}
  for(const t in vus) for(const c of ["ecrire","retour","forme","qcm","ordre"]) assert.ok(vus[t].has(c),t+" "+c);
  assert.ok(vus.gd.has("famille")&&vus.fx.has("faux"));
});
