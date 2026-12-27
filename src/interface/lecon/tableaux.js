// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Tableaux de la leçon : la largeur se partage selon le contenu de chaque colonne, sans rien écrire dans la page.
   preparerTableaux(racine), une fois : note le contenu.
     cellule courte (un mot japonais, « AのほうがP », « neutre »)   ne se coupe pas (classe entier)
     formes japonaises séparées par « / » ou « 、 »                ne se coupent qu'entre elles (classe formes)
     phrase japonaise                                            entière s'il y a la place, sinon coupée entre groupes de
                                                                 mots (classe phrase)
     colonne de texte ou de phrases                              garde une largeur minimale (--mini, sur son en-tête),
                                                                 plus grande si une cellule est très longue (--long)
     tableau d'au moins cinq colonnes aux valeurs courtes        en fiches, deux valeurs par ligne (classe courtes)
   ajusterTableaux(racine), à chaque changement de largeur : le premier état où le tableau tient (data-tableau). « aise » :
   phrases entières ; « large » : phrases coupées ; « serre » : colonnes de texte plus étroites ; « fiches » : une fiche
   par ligne, chaque valeur précédée du nom de sa colonne. Il ne défile donc pas. Renvoie l'état du tableau le plus à
   l'étroit. Le style est dans lecon.css. */
const JAPONAIS=/[\u3005-\u30ff\u3400-\u9fff\uff01-\uff9f]/g;
const COUPURES=/[\s/／、。・,;:()（）「」]+/;
const ENTIER_JA=12,ENTIER=14,FORME=10; // en caractères
const COURTE=17; // en rem, au plus : une valeur et son nom, sur la moitié d'une fiche (lecon.css, classe courtes)
const LIGNES=12; // caractères par rem de largeur : une cellule de texte ne dépasse guère six lignes
const ETATS=["aise","large","serre","fiches"];

const texte=c=>{const x=c.cloneNode(true);x.querySelectorAll("rt").forEach(r=>r.remove());return x.textContent.replace(/\s+/g," ").trim();};
const japonais=s=>(s.match(JAPONAIS)||[]).length>s.length/2;

// ce que le navigateur couperait à tort : un kanji à furigana (<ruby>) et le kana qui le suit
function souder(c){
  c.querySelectorAll("ruby").forEach(r=>{
    const t=r.nextSibling;
    if(!t||t.nodeType!==3||!/^[\u3041-\u309f]/.test(t.nodeValue)) return;
    t.splitText(1);
    const s=document.createElement("span");s.className="entier";r.before(s);s.append(r,t);
  });
}

function preparer(tw){
  const table=tw.querySelector("table"),lignes=[...table.rows],tetes=[...lignes[0].cells];
  if(!tetes.every(c=>c.tagName==="TH")) return;
  // en fiches, l'affichage n'est plus celui d'un tableau : les rôles le disent encore
  table.setAttribute("role","table");
  lignes.forEach((l,i)=>{l.setAttribute("role","row");[...l.cells].forEach(c=>c.setAttribute("role",i?"cell":"columnheader"));});
  const colonne=(l,j)=>[...l.cells].find(c=>[...l.cells].slice(0,c.cellIndex).reduce((n,x)=>n+x.colSpan,0)===j);
  let courtes=tetes.length>4;
  tetes.forEach((th,j)=>{
    const nom=texte(th);let mini=0,long=0;
    lignes.slice(1).forEach(l=>{
      const c=colonne(l,j);if(!c||c.colSpan>1) return; // une cellule sur plusieurs colonnes n'a pas un seul nom
      const s=texte(c),ja=japonais(s);
      if(!s){c.classList.add("vide");return;}
      if(j&&nom) c.dataset.colonne=nom;
      if(ja) souder(c);
      const phrase=ja&&/[。？]/.test(s);
      if(!phrase&&s.length<=(ja?ENTIER_JA:ENTIER)) c.classList.add("entier");
      else{
        if(ja) c.classList.add(!phrase&&s.split(COUPURES).every(m=>m.length<=FORME)?"formes":"phrase");
        mini=Math.max(mini,s.length*(ja?1:.5));
        if(!ja) long=Math.max(long,s.length/LIGNES);
      }
      if(j&&s.length*(ja?1.06:.5)+nom.length*.45>COURTE) courtes=false;
    });
    if(mini) th.style.setProperty("--mini",mini.toFixed(1)+"rem");
    if(long>7) th.style.setProperty("--long",long.toFixed(1)+"rem");
  });
  tw.classList.toggle("courtes",courtes);
}
export function preparerTableaux(racine){racine.querySelectorAll(".tw:has(>table)").forEach(preparer);}

export function ajusterTableaux(racine){
  let pire=0;
  racine.querySelectorAll(".tw:has(>table [role=columnheader])").forEach(tw=>{
    if(!tw.clientWidth) return; // pas affiché
    const n=ETATS.findIndex(etat=>{if(tw.dataset.tableau!==etat) tw.dataset.tableau=etat;return tw.scrollWidth<=tw.clientWidth+1;});
    pire=Math.max(pire,n<0?ETATS.length-1:n);
  });
  return ETATS[pire];
}
