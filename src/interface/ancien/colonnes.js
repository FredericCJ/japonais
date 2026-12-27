// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Mise en page pleine largeur : un bloc (section, .cours ou .nuances) qui finit par une série
   passe sur deux colonnes, texte à gauche (.col-texte) et exercices à droite (voir style.css). */
import {$} from "../dom.js";

export function colonnes(racine){
  racine.querySelectorAll("section, .cours, .nuances").forEach(b=>{
    if(b.matches("section")&&b.querySelector(":scope>.cours, :scope>.nuances")) return;
    const d=b.lastElementChild;if(!d||!d.classList.contains("drill")||d.classList.contains("wall")) return;
    const txt=$("div","col-texte"),g=$("div","bloc2");
    [...b.children].forEach(c=>{if(c!==d&&!(b.matches("section")&&c.matches(".kicker,h2"))) txt.append(c);});
    b.append(g);g.append(txt,d);
  });
}
