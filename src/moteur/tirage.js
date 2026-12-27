// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Tirage des séries : ce qui est raté revient plus souvent (poids), les catégories suivent le dosage de la leçon,
   une fabrique déjà tirée devient moins probable. */
export function creerTirage({N,alea,poids,factories}){
  const {rnd,shuffle,pickW}=alea;
  let liste=null;
  const FACT=()=>liste||(liste=factories()); // les fabriques de la page, faites une seule fois
  // poids d'une fabrique dans les séries d'un thème ("all" : le mur), 0 = jamais. Par défaut : son thème et le mur ;
  // un générateur peut le fixer lui-même (series:{all:1,na:1,gd:2}), par exemple pour servir plusieurs thèmes
  const part=(f,theme)=>f.series?f.series[theme]||0:theme==="all"?((N.THEME[f.t]||{mur:true}).mur!==false?1:0):f.t===theme?1:0;
  function build(topic,n,mode,focus){
    const used=new Set(),shares=N.dosage[mode]||N.dosage.all;
    let pool=focus?FACT().filter(f=>f.cells&&f.cells.has(focus)) // série ciblée : tous thèmes confondus
      :FACT().filter(f=>part(f,topic)>0);
    const theme=focus||topic==="all"?null:topic;
    const mult=new Map(),items=[];
    const drawFrom=(P,k)=>{
      let vains=0; // tirages sans exercice, à la suite : une fabrique peut n'avoir rien à donner
      while(k>0&&P.length&&vains<6*P.length+100){
        const i=pickW(P,f=>poids(f.skill)*f.poids*(focus?1:part(f,topic))*(mult.get(f)||1)),f=P[i];
        const it=f.make(used,focus,theme);
        if(!f.gen) P.splice(i,1); else mult.set(f,(mult.get(f)||1)*.35);
        if(it){it.make=f;items.push(it);k--;vains=0;} else vains++;
      }
    };
    const cats=Object.keys(shares);
    cats.forEach(c=>drawFrom(pool.filter(f=>f.cat===c),Math.round(n*shares[c])));
    // compléter avec ce qui existe : d'abord des exercices à écrire et ceux qui n'ont pas encore servi, puis tout le reste
    const reste=()=>pool.filter(f=>cats.includes(f.cat)&&(f.gen||!items.some(it=>it.make===f)));
    if(items.length<n){const l=reste();if(l.some(f=>f.cat==="ecrire")) drawFrom(l.filter(f=>f.cat==="ecrire"||!f.gen),n-items.length);}
    if(items.length<n) drawFrom(reste(),n-items.length);
    return shuffle(items).slice(0,n);
  }
  // révision : les compétences ratées, chacune une fois (deux fois s'il y en a peu : les générées changent de mots)
  function buildRevision(skills){
    const used=new Set(),items=[],per=skills.length<=6?2:1;
    skills.slice(0,24).forEach(sk=>{
      const fs=FACT().filter(f=>f.skill===sk);if(!fs.length) return;
      for(let i=0;i<per;i++){
        const f=fs[rnd(fs.length)];if(i>0&&!f.gen) break;
        const it=f.make(used,null);if(it){it.make=f;items.push(it);}
      }
    });
    return shuffle(items);
  }

  return {fabriques:FACT,part,build,buildRevision};
}
