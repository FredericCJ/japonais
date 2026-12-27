// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* lang="ja" sur tout passage japonais, posé à l'exécution s'il manque (pages en refonte) : sans lui, le navigateur ne sait
   ni couper entre les groupes de mots (word-break:auto-phrase) ni choisir les bons glyphes.
   - .jp, .ctx et <ruby> reçoivent l'attribut ;
   - ailleurs, chaque suite de caractères japonais est mise dans <span lang="ja"> (classe ja-mot si elle est courte : elle
     ne se coupe alors pas dans un titre, un bouton ou un onglet, voir base.css).
   Le texte lui-même ne change pas (textContent identique). Un parent en flex ou en grille reçoit le texte entier dans un
   seul <span>, pour que ses morceaux ne deviennent pas des éléments séparés. */
const SUITE=/[\u3005-\u30ff\u3400-\u9fff\uf900-\ufaff\uff01-\uff9f]+/g;
const A_DU_JAPONAIS=/[\u3041-\u30fa\u3400-\u9fff]/;
const IGNORES="script,style,textarea,input,select,option,svg,rt,rp,ruby,[lang|=ja],.jp,.ctx";
const COURT=12; // caractères : au-delà, c'est une phrase, qui doit pouvoir passer à la ligne

function marquerTexte(t){
  const parent=t.parentElement,s=t.nodeValue;
  if(!parent||!A_DU_JAPONAIS.test(s)||parent.closest(IGNORES)) return;
  const morceaux=document.createDocumentFragment();
  let fin=0;
  for(const m of s.matchAll(SUITE)){
    if(!A_DU_JAPONAIS.test(m[0])) continue;
    morceaux.append(s.slice(fin,m.index));
    const span=document.createElement("span");
    span.lang="ja";if(m[0].length<=COURT) span.className="ja-mot";
    span.textContent=m[0];morceaux.append(span);
    fin=m.index+m[0].length;
  }
  morceaux.append(s.slice(fin));
  if(/flex|grid/.test(getComputedStyle(parent).display)){
    const boite=document.createElement("span");boite.append(morceaux);t.replaceWith(boite);
  }else t.replaceWith(morceaux);
}

export function marquerJaponais(racine){
  if(racine.nodeType===3){marquerTexte(racine);return;}
  if(racine.nodeType!==1) return;
  const elements=[...racine.querySelectorAll(".jp,.ctx,ruby")];
  if(racine.matches(".jp,.ctx,ruby")) elements.push(racine);
  elements.forEach(e=>{if(!e.closest("[lang|=ja]")) e.lang="ja";});
  const marche=document.createTreeWalker(racine,NodeFilter.SHOW_TEXT),textes=[];
  while(marche.nextNode()) textes.push(marche.currentNode);
  textes.forEach(marquerTexte);
}

// marque la racine, puis tout ce qui y est ajouté ensuite (cartes, verdicts, lignes d'état…)
export function suivreJaponais(racine){
  marquerJaponais(racine);
  new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.isConnected) marquerJaponais(n);})))
    .observe(racine,{childList:true,subtree:true});
}
