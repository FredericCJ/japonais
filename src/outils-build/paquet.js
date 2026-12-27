// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Paquets de scripts : chaque page construite est un seul fichier HTML, donc son script doit y être écrit en entier.
   Les <script> ordinaires d'Astro partagent des morceaux dans _astro/ ; ici, chaque entrée (src/entrees/) et tout ce
   qu'elle importe deviennent un seul script autonome (IIFE), à écrire tel quel :

     import script from "../entrees/accueil.js?paquet";
     import script from "../entrees/entrainement.js?lecon=<id>&paquet";     // « #lecon » = src/lecons/<id>/donnees.js
     <script is:inline set:html={script}></script>

   greffonPaquet() est le greffon Vite (astro.config.mjs) qui répond à ces imports. Il déclare à Vite les fichiers de
   chaque paquet : avec astro dev, modifier un module refait les paquets qui le contiennent et recharge la page. */
import {existsSync} from "node:fs";
import {stat} from "node:fs/promises";
import {dirname,join,relative} from "node:path";
import {fileURLToPath} from "node:url";
import {Script} from "node:vm";
import {rolldown} from "rolldown";

const LECONS=join(dirname(fileURLToPath(import.meta.url)),"../lecons");

function fichierLecon(id){
  const f=join(LECONS,id,"donnees.js");
  if(!/^[a-z0-9-]+$/.test(id)||!existsSync(f)) throw new Error("leçon inconnue « "+id+" » (src/lecons/"+id+"/donnees.js)");
  return f;
}

// un texte sûr dans <script>…</script> : rien n'y ferme la balise ni n'y ouvre un commentaire HTML
// (\x3c vaut < dans une chaîne, un gabarit ou une expression régulière, les seuls endroits où ces suites peuvent être)
const proteger=code=>code.replace(/<(?=\/script|!--)/gi,"\\x3c");

/* Empaquette une entrée (chemin absolu) → {code, fichiers}. Tout avertissement de rolldown est une erreur
   (import introuvable, nom absent d'un module…) ; l'erreur porte aussi la liste des fichiers lus (erreur.fichiers). */
export async function empaqueter(entree,{lecon=null,minifier=true}={}){
  const nom=relative(process.cwd(),entree)+(lecon?" ("+lecon+")":""),lus=new Set([entree]);
  let paquet;
  try{
    paquet=await rolldown({
      input:entree,platform:"browser",
      onLog(niveau,log){if(niveau==="warn") throw new Error(log.message);},
      plugins:[{name:"lecon",
        resolveId(id){
          if(id!=="#lecon") return null;
          if(!lecon) throw new Error("préciser la leçon (?lecon=<id>&paquet)");
          return fichierLecon(lecon);
        },
        load(id){if(existsSync(id)) lus.add(id);return null;}
      }]
    });
    const {output}=await paquet.generate({format:"iife",minify:minifier});
    if(output.length!==1) throw new Error("un seul fichier attendu, "+output.length+" produits");
    const code=proteger(output[0].code);
    new Script(code,{filename:entree}); // toujours du JavaScript valide après la protection
    return {code,fichiers:[...lus]};
  }catch(e){
    throw Object.assign(new Error("Paquet "+nom+" : "+e.message,{cause:e}),{fichiers:[...lus]});
  }finally{if(paquet) await paquet.close();}
}

/* Le même, avec un cache par entrée : refait seulement si un des fichiers du paquet a changé. */
const cache=new Map();
const dates=async fichiers=>(await Promise.all(fichiers.map(f=>stat(f).then(s=>s.mtimeMs,()=>0)))).join();
export async function paquetEnCache(entree,options={}){
  const cle=JSON.stringify([entree,options.lecon||null,options.minifier!==false]);
  const deja=cache.get(cle);
  if(deja&&deja.dates===await dates(deja.fichiers)) return deja;
  const p=await empaqueter(entree,options);
  p.dates=await dates(p.fichiers);
  cache.set(cle,p);
  return p;
}

export function greffonPaquet(){
  let build=true;
  return {
    name:"paquet",enforce:"pre",
    configResolved(config){build=config.command==="build";},
    async load(id){
      const [fichier,requete]=id.split("?"),q=new URLSearchParams(requete||"");
      if(!q.has("paquet")) return null;
      try{
        const {code,fichiers}=await paquetEnCache(fichier,{lecon:q.get("lecon"),minifier:build}); // lisible avec astro dev
        fichiers.forEach(f=>this.addWatchFile(f));
        return "export default "+JSON.stringify(code)+";";
      }catch(e){
        if(build||!e.fichiers) throw e;
        // astro dev : le module existe et signale l'erreur ; ses fichiers restent suivis, donc la corriger recharge la page
        e.fichiers.forEach(f=>this.addWatchFile(f));
        return "throw new Error("+JSON.stringify(e.message)+");";
      }
    }
  };
}
