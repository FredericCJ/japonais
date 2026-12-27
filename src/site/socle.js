// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Mise en route commune à toutes les pages, en fin de <body> : la page d'abord (elle fabrique ses exercices, sa barre
   de thèmes…), puis ce qui s'appuie sur elle : pied d'état, thème courant et progression de lecture (pages à barre de
   thèmes), clavier. Si la page échoue, le reste démarre quand même et l'erreur reste visible dans la console.
   Une page peut renvoyer {clavier:{aide,brancher}} : ses propres raccourcis (voir clavier.js). */
import {demarrerPied} from "./pied.js";
import {demarrerClavier} from "./clavier.js";
import {demarrerBarre} from "./barre.js";
import {suivreLecture} from "../interface/ancien/themes.js";

export function demarrerSocle(page,{lecture=false}={}){
  let propre=null;
  try{const p=page();propre=p&&p.clavier||null;}
  finally{
    demarrerPied();
    if(lecture) suivreLecture();
    demarrerClavier(propre);
    demarrerBarre();
  }
}
