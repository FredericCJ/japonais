// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Furigana de la page : conversion du texte de la leçon et réglage d'affichage (classe furi-connu, furi-all, furi-none). */

// [漢字|かな] → <ruby>, dans tous les textes de la racine ; rb vient du moteur (kanji connus de la page)
export function convertirFurigana(root,rb){
  const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[];
  while(tw.nextNode()) if(/\[[^|\]]+\|[^\]]+\]/.test(tw.currentNode.nodeValue)) nodes.push(tw.currentNode);
  nodes.forEach(t=>{const s=document.createElement("span");s.innerHTML=rb(t.nodeValue.replace(/&/g,"&amp;").replace(/</g,"&lt;"));t.replaceWith(...s.childNodes);});
}
export function afficherFurigana(v){document.body.className="furi-"+v;}
