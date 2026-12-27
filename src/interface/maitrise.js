// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Carte de maîtrise (#heat) : lignes et colonnes de la leçon (N.carte), niveau 0 à 5 écrit dans chaque case,
   un clic lance une série ciblée sur la case « ligne|colonne ». */
import {famCourt,FAM_ORDER} from "../moteur/conjugaison.js";
import {kanji} from "../moteur/texte.js";

export function creerMaitrise(moteur){
  const {N,TX,tx,rb,etat:S}=moteur,C=N.carte;
  // nom affiché d'une ligne ou d'une colonne
  function nomCase(axis,k){
    if(axis==="fn") return (N.fonctions[k]||{}).nom||k;
    if(axis==="reg") return N.REG[k]||k;
    if(axis==="t") return (N.THEME[k]||{}).nom||k;
    if(axis==="famille") return famCourt(k);
    if(axis==="gabarit"){const g=N.gabarits.find(x=>x.id===k);return g?g.lab:k;}
    return k;
  }
  // valeurs d'un axe présentes dans les cases, dans l'ordre de la leçon
  function axisKeys(axis,cells,pos){
    const seen=[...new Set([...cells].map(c=>c.split("|")[pos]))];
    const order=axis==="fn"?Object.keys(N.fonctions):axis==="reg"?Object.keys(N.REG).map(r=>N.REGEQ[r]||r):axis==="t"?N.themes.map(t=>t.id):axis==="famille"?FAM_ORDER:axis==="gabarit"?N.gabarits.map(g=>g.id):[];
    return [...new Set(order)].filter(k=>seen.includes(k)).concat(seen.filter(k=>!order.includes(k)));
  }
  function rendre(){
    if(!C){const bloc=document.getElementById("carte-maitrise");if(bloc) bloc.hidden=true;return;}
    const cells=new Set();moteur.fabriques().forEach(f=>f.cells&&f.cells.forEach(c=>c&&cells.add(c)));
    const rows=axisKeys(C.lignes,cells,0),cols=axisKeys(C.colonnes,cells,1);
    const resume=document.getElementById("carte-resume");
    if(resume){const AX=TX.carteAxes;
      resume.textContent=rows.length+" "+(AX[C.lignes]||TX.carteLignes)+" × "+cols.length+" "+(AX[C.colonnes]||TX.carteColonnes)+" · "+TX.carteClic;}
    let h="<thead><tr><th></th>"+cols.map(c=>'<th>'+rb(nomCase(C.colonnes,c))+"</th>").join("")+"</tr></thead><tbody>";
    rows.forEach(r=>{
      h+="<tr><td>"+rb(nomCase(C.lignes,r))+"</td>"+cols.map(c=>{
        const id=r+"|"+c;if(!cells.has(id)) return "<td></td>";
        const s=S.sk[N.competenceCase(id)],l=s?String(s[0]):"n";
        const lab=kanji(nomCase(C.lignes,r))+", "+kanji(nomCase(C.colonnes,c))+(s?tx("niveau",{n:s[0],r:s[1],s:s[1]>1?"s":""}):TX.pasVu);
        return '<td><button type="button" class="cell" data-cell="'+id+'" data-l="'+l+'" title="'+lab+'" aria-label="'+lab+'">'+(s?s[0]:"")+'</button></td>';
      }).join("")+"</tr>";
    });
    document.getElementById("heat").innerHTML=h+"</tbody>";
  }
  // cibler("ligne|colonne") au clic sur une case
  function brancher(cibler){
    const heat=document.getElementById("heat");
    if(heat) heat.addEventListener("click",e=>{const b=e.target.closest(".cell");if(b) cibler(b.dataset.cell);});
  }
  return {nomCase,rendre,brancher};
}
