// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Réglages facultatifs d'une leçon (liste en tête de src/moteur/preparation.js) : sans eux, rien ne change. */
import test from "node:test";
import assert from "node:assert/strict";
import {creerMoteur} from "../../src/moteur/moteur.js";
import {creerCorrection} from "../../src/moteur/correction.js";
import {creerAlea,graine} from "../../src/moteur/alea.js";
import {vide,REGLAGES} from "../../src/moteur/progression.js";
import {kanji} from "../../src/moteur/texte.js";
import {lecon} from "./outils/lecon.js";

const moteur=(plus={},set={})=>creerMoteur({...lecon,...plus},{etat:vide({...REGLAGES,...set}),alea:creerAlea(graine(7))});
const faire=(m,skill,verbe="")=>{for(let i=0;i<400;i++) for(const f of m.fabriques().filter(f=>f.skill===skill)){const it=f.make(new Set());if((it.answer||"").includes(verbe)) return it;}throw new Error(skill+" "+verbe);};
const forme=o=>["b1","perm","base","","forme て","{TE}","Forme て.",void 0,o];

test("regle : la leçon explique la conjugaison avec ses mots, dans l'indice et les rappels",()=>{
  const regle=(W,jeton)=>"Règle de "+kanji(W.mot)+" pour "+jeton+".",m=moteur({regle});
  const it=faire(m,"perm-p","帰");assert.equal(it.hint,"Forme て, puis もいいです. Règle de 帰る pour TE.");
  assert.equal(creerCorrection(it,m).ecrire("帰てもいいです").rappel,"La fin est bonne. C'est la forme て du mot qui cloche. Règle de 帰る pour TE.");
  const sans=moteur();assert.match(creerCorrection(faire(sans,"perm-p","帰"),sans).ecrire("帰てもいいです").rappel,/godan déguisé/);
});
test("page.maitrise : seules les compétences des gabarits comptent dans la maîtrise affichée",()=>{
  const seuls=moteur({page:{...lecon.page,maitrise:"gabarits"}}),ids=t=>lecon.gabarits.map(g=>Array.isArray(g)?g:[g.id,g.t]).filter(g=>!t||g[1]===t).map(g=>g[0]).sort();
  assert.deepEqual(seuls.comptees().sort(),ids());for(const t of seuls.N.themes) assert.deepEqual(seuls.comptees(t.id).sort(),ids(t.id),t.id);
  const toutes=moteur();assert.deepEqual(toutes.comptees().sort(),[...new Set(toutes.fabriques().map(f=>f.skill))].sort());
});
test("page.registreAvecSens : QCM de registre comptés et tirés avec ceux de sens",()=>{
  const de=m=>m.fabriques().map(f=>[f,f.make(new Set())]).filter(([,it])=>it&&it.chips&&it.chips[0]==="registre").map(([f,it])=>[f.skill,it.skill,f.cat,it.cat]);
  assert.deepEqual(de(moteur())[0],["g:perm-p","g:perm-p","nuance","nuance"]);
  assert.deepEqual(de(moteur({page:{...lecon.page,registreAvecSens:true}}))[0],["s:perm-p","s:perm-p","qcm","qcm"]);
});
test("gabarit : case imposée, forme toujours nommée, consigne avec le mot et son sens",()=>{
  const gabarits=[...lecon.gabarits,forme({cell:"perm|ichi",affichee:true,consigne:"Forme て de {mot} ({fr})"})];
  for(const hint of [1,0]){
    const it=faire(moteur({gabarits},{hint}),"b1","帰");
    assert.equal(it.cell,"perm|ichi");assert.deepEqual(it.chips,[{jp:"forme て"}]);
    assert.equal(it.q.replace(/<rt>.*?<\/rt>|<[^>]+>/g,""),"Forme て de 帰る (rentrer)");
  }
  assert.deepEqual(faire(moteur({gabarits:[...lecon.gabarits,forme({})]},{hint:0}),"b1").chips,[]);
});
test("transformation : series, poids par thème et dans le mur",()=>{
  const part=(series,theme)=>{const m=moteur({transformations:[["k1","perm","{TE}もいいです","{TE}もいい","Sans です.",void 0,{series}]]});let n=0;for(let i=0;i<40;i++) n+=m.build(theme,8,"ecrire").filter(x=>x.skill==="k1").length;return n;};
  assert.ok(part({all:1,perm:9},"perm")>2*part({all:1,perm:.5},"perm"));
  assert.equal(part({perm:1},"all"),0);assert.ok(part({perm:1},"perm")>0);assert.ok(part({all:9},"all")>0);
});
test("transformation : règle d'un jeton ajoutée à l'indice",()=>{
  const k=o=>({transformations:[["k1","perm","{TE}もいいです","{TE}もいい","Sans です.",void 0,o]]});
  assert.equal(faire(moteur(k({})),"k1").hint,"Sans です.");
  const it=faire(moteur(k({regle:"TE"})),"k1","食");assert.match(it.hint,/^Sans です\. .*ichidan/);assert.equal(it.why2,it.hint);assert.equal(it.why,"Sans です.");
});
