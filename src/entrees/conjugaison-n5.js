// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Page historique conjugaison-n5, avec son propre moteur. */
import {demarrerConjugaison} from "../lecons/conjugaison-n5/app.js";
import {demarrerSocle} from "../site/socle.js";

demarrerSocle(demarrerConjugaison,{lecture:true});
