// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Tableaux de la leçon : la largeur se partage selon le contenu de chaque colonne, sans rien écrire dans la page.
   preparerTableaux(racine), une fois : note le contenu.
     cellule courte (un mot japonais, « AのほうがP », « neutre »)   ne se coupe pas (classe entier)
     formes japonaises séparées par « / » ou « 、 »                ne se coupent qu'entre elles (classe formes)
     phrase japonaise                                            entière s'il y a la place, sinon coupée entre groupes de
                                                                 mots (classe phrase)
     colonne de texte ou de phrases                              garde une largeur minimale (--mini, sur son en-tête)
   ajusterTableaux(racine), à chaque changement de largeur : le premier état où le tableau tient (data-tableau). « aise » :
   phrases entières ; « large » : phrases coupées ; « serre » : colonnes de texte plus étroites ; « fiches » : une fiche
   par ligne, chaque valeur précédée du nom de sa colonne. Il ne défile donc pas. Le style est dans lecon.css. */
const JAPONAIS=/[\u3005-\u30ff\u3400-\u9fff\uff01-\uff9f]/g;
const COUPURES=/[\s/／、。・,;:()（）「」]+/;
const ENTIER_JA=12,ENTIER=14,FORME=10; // en caractères
const ETATS=["aise","large","serre","fiches"];

const texte=c=>{const x=c.cloneNode(true);x.querySelectorAll("rt").forEach(r=>r.remove());return x.textContent.replace(/\s+/g," ").trim();};
const japonais=s=>(s.match(JAPONAIS)||[]).length>s.length/2;

// ce que le navigateur couperait à tort : « 〜 » et son mot, un kanji à furigana (<ruby>) et le kana qui le suit
function souder(c){
  const soude=(...n)=>{const s=document.createElement("span");s.className="entier";n[0].before(s);s.append(...n);};
  c.querySelectorAll("ruby").forEach(r=>{
    const t=r.nextSibling;
    if(!t||t.nodeType!==3||!/^[\u3041-\u309f]/.test(t.nodeValue)) return;
    t.splitText(1);soude(r,t);
  });
  const marche=document.createTreeWalker(c,NodeFilter.SHOW_TEXT),L=[];
  while(marche.nextNode()) if(/〜[^\s\/／、]/.test(marche.currentNode.nodeValue)) L.push(marche.currentNode);
  L.forEach(t=>{for(let m;(m=/〜[^\s\/／、]+/.exec(t.nodeValue));){const d=t.splitText(m.index);t=d.splitText(m[0].length);if(m[0].length<=FORME) soude(d);}});
}

function preparer(tw){
  const table=tw.querySelector("table"),lignes=[...table.rows],tetes=[...lignes[0].cells];
  if(!tetes.every(c=>c.tagName==="TH")) return;
  // en fiches, l'affichage n'est plus celui d'un tableau : les rôles le disent encore
  table.setAttribute("role","table");
  lignes.forEach((l,i)=>{l.setAttribute("role","row");[...l.cells].forEach(c=>c.setAttribute("role",i?"cell":"columnheader"));});
  const colonne=(l,j)=>[...l.cells].find(c=>[...l.cells].slice(0,c.cellIndex).reduce((n,x)=>n+x.colSpan,0)===j);
  tetes.forEach((th,j)=>{
    const nom=texte(th);let mini=0;
    lignes.slice(1).forEach(l=>{
      const c=colonne(l,j);if(!c||c.colSpan>1) return; // une cellule sur plusieurs colonnes n'a pas un seul nom
      const s=texte(c),ja=japonais(s);
      if(j&&nom) c.dataset.colonne=nom;
      if(ja) souder(c);
      const phrase=ja&&/[。？]/.test(s);
      if(!phrase&&s.length<=(ja?ENTIER_JA:ENTIER)) c.classList.add("entier");
      else{
        if(ja) c.classList.add(!phrase&&s.split(COUPURES).every(m=>m.length<=FORME)?"formes":"phrase");
        mini=Math.max(mini,s.length*(ja?1:.5));
      }
    });
    if(mini) th.style.setProperty("--mini",mini.toFixed(1)+"rem");
  });
}
export function preparerTableaux(racine){racine.querySelectorAll(".tw:has(>table)").forEach(preparer);}

export function ajusterTableaux(racine){
  racine.querySelectorAll(".tw:has(>table [role=columnheader])").forEach(tw=>{
    if(!tw.clientWidth) return; // pas affiché
    for(const etat of ETATS){
      if(tw.dataset.tableau!==etat) tw.dataset.tableau=etat;
      if(tw.scrollWidth<=tw.clientWidth+1) return;
    }
  });
}
