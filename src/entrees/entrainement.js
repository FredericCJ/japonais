// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Page d'entraînement au moteur commun (layout PageEntrainement).
   « #lecon » est donné par l'import de la page : entrainement.js?lecon=<id>&paquet (src/outils-build/paquet.js). */
import lecon from "#lecon";
import {demarrerPage} from "../interface/ancien/page.js";
import {demarrerSocle} from "../site/socle.js";

demarrerSocle(()=>demarrerPage(lecon),{lecture:true});
