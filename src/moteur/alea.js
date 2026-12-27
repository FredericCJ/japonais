// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Hasard du moteur. Tout tirage passe par l'objet créé ici : une page utilise Math.random, un test donne une graine
   (creerAlea(graine(42))) et retrouve toujours les mêmes exercices. */

// source() renvoie un nombre de [0, 1[
export function creerAlea(source=()=>Math.random()){
  const rnd=n=>Math.floor(source()*n);
  function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
  // indice tiré dans pool, proportionnellement au poids wf(x)
  function pickW(pool,wf){
    let tot=0;const w=pool.map(x=>{const v=wf(x);tot+=v;return v;});
    let r=source()*tot;for(let i=0;i<pool.length;i++){r-=w[i];if(r<=0) return i;}return pool.length-1;
  }
  return {rnd,shuffle,pickW};
}

// générateur reproductible (mulberry32) : même graine, même suite
export function graine(n){
  let a=n>>>0;
  return ()=>{
    a=(a+0x6d2b79f5)>>>0;
    let t=a;
    t=Math.imul(t^(t>>>15),t|1);
    t^=t+Math.imul(t^(t>>>7),t|61);
    return ((t^(t>>>14))>>>0)/4294967296;
  };
}
