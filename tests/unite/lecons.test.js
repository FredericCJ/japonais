// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Toutes les leçons du moteur commun (et le modèle) se chargent sans navigateur et donnent des séries correctes.
   Le contrôle complet d'une leçon reste node outils/verifier.cjs <id>. */
import test from "node:test";
import assert from "node:assert/strict";
import {existsSync,readdirSync} from "node:fs";
import {creerMoteur} from "../../src/moteur/moteur.js";
import {creerAlea,graine} from "../../src/moteur/alea.js";
import {vide,REGLAGES} from "../../src/moteur/progression.js";
import {kana,kanji} from "../../src/moteur/texte.js";
import {lire} from "../../src/lecons/conjugaison-n5/rapidite.js";

const LECONS=new URL("../../src/lecons/",import.meta.url);
const ids=readdirSync(LECONS).filter(id=>existsSync(new URL(id+"/donnees.js",LECONS)));
const sources=[...ids.map(id=>[id,new URL(id+"/donnees.js",LECONS)]),["modele",new URL("../../modele/donnees.js",import.meta.url)]];

for(const [id,url] of sources) test("leçon "+id,async()=>{
  const lecon=(await import(url)).default;
  if(id!=="modele") assert.equal(lecon.page.id,id,"page.id = nom du dossier (clé de sauvegarde)");
  for(const hint of [1,0]){
    const m=creerMoteur(lecon,{etat:vide({...REGLAGES,hint}),alea:creerAlea(graine(1))});
    for(const t of ["all",...m.N.themes.map(t=>t.id)]) for(const it of m.build(t,30,"all")){
      if(it.render==="field") for(const r of [kana(it.answer),kanji(it.answer)]) assert.ok(it.acc.test(m.norm(r)),it.skill+" refuse sa réponse "+r);
      if(it.render==="choice") assert.equal(it.opts.filter(o=>o.ok).length,1,it.skill);
    }
  }
});
test("rapidité : le Hepburn (et le Kunrei) devient des kana",()=>{
  for(const [r,k] of [["tabemasen","たべません"],["nonda","のんだ"],["shinanai","しなない"],["sinanai","しなない"],["itta","いった"],["matte","まって"],["kaerimashita","かえりました"],["benkyoushita","べんきょうした"],["タベル","たべる"],["食べない。","食べない"]])
    assert.equal(lire(r),k,r);
});
