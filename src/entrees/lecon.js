// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Page de leçon au nouveau design (layout PageEntrainement avec l'option `refonte`).
   « #lecon » est donné par l'import de la page : lecon.js?lecon=<id>&paquet (src/outils-build/paquet.js). */
import lecon from "#lecon";
import {demarrerLecon} from "../interface/lecon/page.js";
import {demarrerSocle} from "../site/socle.js";

demarrerSocle(()=>{
  try{return demarrerLecon(lecon);}
  finally{document.getElementById("lesson").classList.add("pret");} // même si la page échoue, le texte s'affiche
});
