// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Générateurs des leçons : séries de plusieurs thèmes, étiquettes et rappel calculés par la leçon, QCM à ordre fixe. */
import test from "node:test";
import assert from "node:assert/strict";
import {creerMoteur} from "../../src/moteur/moteur.js";
import {creerCorrection} from "../../src/moteur/correction.js";
import {creerAlea,graine} from "../../src/moteur/alea.js";
import {vide,noter,REGLAGES} from "../../src/moteur/progression.js";

const champ=(id,t,plus={})=>({id,t,fabrique:()=>({type:"champ",q:id,rep:["あ"],e:"règle"}),...plus});
const moteur=(generateurs,{set={},n=1,themes=[["a","A",1],["b","B",2]],...lecon}={})=>
  creerMoteur({page:{id:"essai"},themes,generateurs,...lecon},{etat:vide({...REGLAGES,...set}),alea:creerAlea(graine(n))});
const compte=(l,k)=>l.reduce((o,x)=>{const v=x[k];o[v]=(o[v]||0)+1;return o;},{});

test("sans series : le thème du générateur et le mur",()=>{
  const m=moteur([champ("x","a"),champ("y","b")]);
  assert.deepEqual(Object.keys(compte(m.build("a",10,"all"),"skill")),["x"]);assert.deepEqual(Object.keys(compte(m.build("all",40,"all"),"skill")).sort(),["x","y"]);
});
test("series : un générateur sert plusieurs thèmes, prend le thème de la série, et ses variantes aussi",()=>{
  const m=moteur([champ("x","a",{series:{all:1,a:1,b:1}}),champ("y","b"),champ("z","b",{series:{b:1}})]);
  const l=m.build("b",40,"all");
  assert.deepEqual(Object.keys(compte(l,"skill")).sort(),["x","y","z"]);assert.deepEqual(Object.keys(compte(l,"t")),["b"]);
  assert.equal(l.find(i=>i.skill==="x").remake(new Set()).t,"b");
  const mur=m.build("all",40,"all");
  assert.deepEqual(Object.keys(compte(mur,"skill")).sort(),["x","y"],"z ne sort que dans sa série");assert.equal(mur.find(i=>i.skill==="x").t,"a");
});
test("series : le poids est celui de la série",()=>{
  const m=moteur([champ("x","a",{series:{a:9,all:1}}),champ("y","a",{series:{a:1,all:9}})]);
  const part=t=>{let n=0;for(let i=0;i<400;i++) n+=m.build(t,1,"all")[0].skill==="x"?1:0;return n/400;};
  assert.ok(Math.abs(part("a")-.9)<.06);assert.ok(Math.abs(part("all")-.1)<.06);
});
test("champ : étiquettes, forme cachée par le réglage, rappel calculé puis rappel par défaut",()=>{
  const g=[{id:"x",t:"a",fabrique:()=>({type:"champ",q:"?",rep:["あ"],e:"règle",chips:["passé"],forme:"〜た",diag:n=>n==="い"?"C'est い.":null})}];
  const it=moteur(g).build("a",1,"all")[0];
  assert.deepEqual(it.chips,["passé",{jp:"〜た"}]);assert.deepEqual(moteur(g,{set:{hint:0}}).build("a",1,"all")[0].chips,["passé"]);
  const M=moteur(g);
  assert.equal(creerCorrection(it,M).ecrire("い").rappel,"C'est い.");assert.equal(creerCorrection(it,M).ecrire("う").rappel,"Rappel : règle");
});
test("QCM à ordre fixe : la bonne réponse peut être à n'importe quel rang",()=>{
  const qcm=(plus)=>moteur([{id:"x",t:"a",cat:"qcm",fabrique:()=>({type:"qcm",q:"?",o:["un","deux","trois"],e:"",...plus})}]).build("a",1,"qcm")[0].opts.map(o=>[o.h.replace(/<[^>]+>/g,""),o.ok]);
  assert.deepEqual(qcm({ordreFixe:true,juste:1}),[["un",0],["deux",1],["trois",0]]);
  assert.deepEqual(qcm({ordreFixe:true}),[["un",1],["deux",0],["trois",0]]);
  assert.deepEqual(qcm({juste:2}).find(o=>o[1]),["trois",1]);
});

// carte de maîtrise : cases à part (« @ligne|colonne »), ou nommées par la leçon (ce sont alors ses compétences)
const cases=(carte)=>{
  const etat=vide(REGLAGES);
  const m=creerMoteur({page:{id:"essai"},themes:[["a","A",1],["b","B",2]],carte:{lignes:"fn",colonnes:"reg",...carte},
    qcm:[["q","a","?",["un","deux","trois"],""]],
    generateurs:[champ("te:ku","a",{cells:["ku|te"],series:{all:1,a:1,b:1}}),champ("ta:ku","a",{cells:["ku|ta"]})]},{etat,alea:creerAlea(graine(1))});
  return {m,etat,ex:m.build("a",20,"ecrire").find(i=>i.skill==="te:ku")};
};
test("carte par défaut : la case est comptée à côté de l'exercice, la maîtrise compte toutes les compétences",()=>{
  const {m,ex}=cases();
  assert.deepEqual(m.competences(ex),["te:ku","@ku|te"]);assert.deepEqual(m.competences({skill:"q"}),["q"]);
  assert.deepEqual(m.comptees().sort(),["q","ta:ku","te:ku"]);assert.deepEqual(m.comptees("b"),["te:ku"]);
});
test("carte.competence : la case est une compétence de la leçon, comptée une seule fois ; la maîtrise est celle de la carte",()=>{
  const {m,etat,ex}=cases({competence:(l,c)=>c+":"+l});
  assert.deepEqual(m.competences(ex),["te:ku"]);noter(etat,m.competences(ex),1);
  assert.equal(etat.sk["te:ku"][0],1);assert.equal(m.N.competenceCase("ku|te"),"te:ku");
  assert.deepEqual(m.comptees().sort(),["ta:ku","te:ku"]);assert.deepEqual(m.comptees("b"),["te:ku"]);
});
