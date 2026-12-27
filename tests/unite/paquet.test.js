// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Paquets de scripts : une page = un seul script autonome, sûr dans une balise <script>. */
import test from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,readdirSync,rmSync,writeFileSync,utimesSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
import {Script,runInNewContext} from "node:vm";
import {empaqueter,paquetEnCache} from "../../src/outils-build/paquet.js";

const ENTREES=fileURLToPath(new URL("../../src/entrees/",import.meta.url));
function dossier(t,fichiers){const d=mkdtempSync(join(tmpdir(),"paquet-"));t.after(()=>rmSync(d,{recursive:true}));for(const f in fichiers) writeFileSync(join(d,f),fichiers[f]);return d;}

test("toutes les entrées : un script valide, sans import restant",async()=>{
  for(const f of readdirSync(ENTREES)){
    const {code,fichiers}=await empaqueter(join(ENTREES,f),{lecon:"demo-combinaisons-lettres"});
    new Script(code);assert.ok(code.length>500&&fichiers.includes(join(ENTREES,f)),f);
    assert.doesNotMatch(code,/<\/script|<!--|\bimport\s*[({"]/i,f);
  }
});
test("« </script » et « <!-- » protégés sans changer les valeurs",async t=>{
  const d=dossier(t,{"a.js":'export const s="</script><!-- x --></SCRIPT>";export const re=/<\\/script>/;',"b.js":'import {s,re} from "./a.js";globalThis.lu=[s,re.test("</script>"),`${s.length}</script>`];'});
  for(const minifier of [true,false]){
    const {code}=await empaqueter(join(d,"b.js"),{minifier}),bac={};
    assert.doesNotMatch(code,/<\/script|<!--/i);bac.globalThis=bac;runInNewContext(code,bac);
    assert.deepEqual([...bac.lu],["</script><!-- x --></SCRIPT>",true,"28</script>"]);
  }
});
test("erreurs : import introuvable, nom absent, leçon oubliée ou inconnue",async t=>{
  const d=dossier(t,{"a.js":"export const x=1;","b.js":'import "./rien.js";',"c.js":'import {y} from "./a.js";console.log(y);'});
  await assert.rejects(empaqueter(join(d,"b.js")),/rien/);
  await assert.rejects(empaqueter(join(d,"c.js")),e=>/\by\b/.test(e.message)&&e.fichiers.some(f=>f.endsWith("a.js")));
  await assert.rejects(empaqueter(join(ENTREES,"entrainement.js")),/préciser la leçon/);
  await assert.rejects(empaqueter(join(ENTREES,"entrainement.js"),{lecon:"nulle-part"}),/leçon inconnue/);
});
test("cache : refait seulement si un module du paquet a changé",async t=>{
  const d=dossier(t,{"a.js":"export const x='avant';","b.js":'import {x} from "./a.js";console.log(x);'}),b=join(d,"b.js");
  const un=await paquetEnCache(b);assert.equal(await paquetEnCache(b),un);
  writeFileSync(join(d,"a.js"),"export const x='après';");utimesSync(join(d,"a.js"),new Date(),new Date(Date.now()+5000));
  assert.match((await paquetEnCache(b)).code,/après/);
});
