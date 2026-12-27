// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Tirage des séries : ce qui est raté revient plus souvent (poids), les catégories suivent le dosage de la leçon,
   une fabrique déjà tirée devient moins probable. */
export function creerTirage({N,alea,poids,factories}){
  const {rnd,shuffle,pickW}=alea;
  let liste=null;
  const FACT=()=>liste||(liste=factories()); // les fabriques de la page, faites une seule fois
  function build(topic,n,mode,focus){
    const used=new Set(),shares=N.dosage[mode]||N.dosage.all;
    let pool=focus?FACT().filter(f=>f.cells&&f.cells.has(focus)) // série ciblée : tous thèmes confondus
      :FACT().filter(f=>topic==="all"?(N.THEME[f.t]||{mur:true}).mur!==false:f.t===topic);
    const mult=new Map(),items=[];
    const drawFrom=(P,k)=>{
      let tries=0;
      while(k>0&&P.length&&tries<k*6){
        tries++;
        const i=pickW(P,f=>poids(f.skill)*f.poids*(mult.get(f)||1)),f=P[i];
        const it=f.make(used,focus);
        if(!f.gen) P.splice(i,1); else mult.set(f,(mult.get(f)||1)*.35);
        if(it){it.make=f;items.push(it);k--;}
      }
    };
    const cats=Object.keys(shares);
    cats.forEach(c=>drawFrom(pool.filter(f=>f.cat===c),Math.round(n*shares[c])));
    if(items.length<n){ // compléter avec ce qui existe
      const left=pool.filter(f=>cats.includes(f.cat)&&(f.gen||!items.some(it=>it.make===f)));
      drawFrom(left.filter(f=>f.cat==="ecrire").length?left.filter(f=>f.cat==="ecrire"||!f.gen):left,n-items.length);
    }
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

  return {fabriques:FACT,build,buildRevision};
}
