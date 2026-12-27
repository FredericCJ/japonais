// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Barrière d'accès : paquet séparé, écrit par Base.astro dans <head> avant tout contenu (pas de flash). */
import {demarrerBarriere} from "../site/barriere.js";

demarrerBarriere();
