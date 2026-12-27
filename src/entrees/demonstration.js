// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Page de démonstration en japonais : une page d'entraînement, avec l'écoute des mots français. */
import lecon from "#lecon";
import {demarrerPage} from "../interface/ancien/page.js";
import {demarrerEcoute} from "../site/ecoute.js";
import {demarrerSocle} from "../site/socle.js";

demarrerEcoute();
demarrerSocle(()=>demarrerPage(lecon),{lecture:true});
