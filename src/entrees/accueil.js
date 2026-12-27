// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Accueil du site : tableau de bord global et suivi de chaque page. */
import {accueil} from "../site/memoire.js";
import {Barre} from "../site/barre.js";
import {demarrerSocle} from "../site/socle.js";

demarrerSocle(()=>{
  const {due,pire}=accueil();
  // « N à revoir » de la barre : droit à la révision de la page qui en a le plus
  Barre.revoir(due,{href:pire?window.SITE.base+pire+"/#reviser":"#pages"});
  addEventListener("hashchange",()=>Barre.courant(location.hash==="#donnees-site"||location.hash==="#sauvegarde"?"#donnees-site":"#pages"));
});
