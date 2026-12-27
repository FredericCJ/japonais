// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Tableau de bord d'une page d'entraînement : compteurs, calendrier et erreurs (mémoire du site), barres de maîtrise
   par thème, carte de maîtrise. */
import {$,tcol} from "./dom.js";
import {partMaitrisee} from "../moteur/progression.js";
import * as Memoire from "../site/memoire.js";

export function rendreTableau(moteur,maitrise){
  const {N,etat:S}=moteur,part=l=>partMaitrisee(S,[...new Set(l.map(f=>f.skill))]);
  const F=moteur.fabriques();
  Memoire.maitrise(S,part(F)); // maîtrise globale, affichée sur l'accueil
  Memoire.tableau();
  const bars=document.getElementById("bars");bars.innerHTML="";
  N.themes.forEach(t=>{
    const l=F.filter(f=>f.t===t.id);if(!l.length) return;
    const m=Math.round(part(l)*100);
    const r=$("div","barrow");r.style.setProperty("--c",tcol(t.id));
    r.append($("span","",t.nom));
    const tr=$("div","track"),fl=$("div","fill");fl.style.width=m+"%";tr.append(fl);r.append(tr);
    r.append($("span","",m+" %"));bars.append(r);
  });
  maitrise.rendre();
}
