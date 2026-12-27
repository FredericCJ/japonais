// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Page historique modalites-n5, avec son propre moteur. */
import {demarrerModalites} from "../lecons/modalites-n5/app.js";
import {demarrerSocle} from "../site/socle.js";

demarrerSocle(demarrerModalites,{lecture:true});
