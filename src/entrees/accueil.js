// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Accueil du site : tableau de bord global et suivi de chaque page. */
import {accueil,charger,aRevoir} from "../site/memoire.js";
import {Barre} from "../site/barre.js";
import {demarrerSocle} from "../site/socle.js";

demarrerSocle(()=>{
  accueil();
  Barre.revoir(window.SITE.pages.reduce((n,p)=>n+aRevoir(charger(p.id)).length,0));
  addEventListener("hashchange",()=>Barre.courant(location.hash==="#sauvegarde"?"#sauvegarde":"#pages"));
});
