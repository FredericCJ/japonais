// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Page d'entraînement au moteur commun (layout PageEntrainement) : charge la progression, crée le moteur, prépare le
   texte de la leçon, monte les séries et le mur, puis relie la mémoire, le tableau de bord et les réglages. */
import {creerMoteur} from "../../moteur/moteur.js";
import {REGLAGES} from "../../moteur/progression.js";
import * as Memoire from "../../site/memoire.js";
import {seg} from "../dom.js";
import {couleursThemes,preparerSections} from "../themes.js";
import {fabriquerBarre} from "./themes.js";
import {convertirFurigana,afficherFurigana} from "../furigana.js";
import {colonnes} from "./colonnes.js";
import {monterSerie} from "./serie.js";
import {creerMaitrise} from "../maitrise.js";
import {rendreTableau} from "../tableau.js";

export function demarrerPage(lecon){
  const D=document;
  const S=Memoire.charger(lecon.page.id,REGLAGES);
  const moteur=creerMoteur(lecon,{etat:S}),{N,rb,tx}=moteur;
  const maitrise=creerMaitrise(moteur);
  const sauver=()=>Memoire.ecrire(N.page.id,S),tableau=()=>rendreTableau(moteur,maitrise);

  // texte de la leçon
  couleursThemes(N);
  afficherFurigana(S.set.furi);
  const lesson=D.getElementById("lesson");
  convertirFurigana(lesson,rb);convertirFurigana(D.querySelector("header.top"),rb);
  preparerSections(lesson,moteur);
  colonnes(lesson);
  fabriquerBarre(lesson,N);

  // réglages
  const segFuri=D.getElementById("seg-furi");
  segFuri.querySelector('[data-v="connu"]').textContent=tx("auDela",{niveau:N.page.niveau});
  D.getElementById("lab-forme").textContent=N.page.libelleForme;
  D.querySelector("#mur .drill.wall").dataset.n=N.page.mur;

  // séries et mur
  let mur=null;
  function enregistrer(it,score,carte){ // 1 = juste du premier coup, 0.5 = avec aide, 0 = faux
    Memoire.noter(S,moteur.competences(it),score);
    if(score<1) Memoire.erreur(S,it.skill,carte);
    tableau();
    sauver();
  }
  const series=[...D.querySelectorAll(".drill")].map(host=>{
    const s=monterSerie(host,{moteur,enregistrer,nomCase:maitrise.nomCase});
    if(host.classList.contains("wall")) mur=s;
    return s;
  });
  const recommencer=()=>series.forEach(s=>s.recommencer());

  // mémoire, tableau de bord, carte de maîtrise
  // effacement (pied de page, panneau Sauvegarde, accueil, autre onglet) : géré par la mémoire, qui appelle reinitialiser
  Memoire.brancher({id:N.page.id,S,reviser:sk=>mur?mur.reviser(sk):0,rafraichir:tableau,
    reinitialiser:()=>{if(mur&&mur.revision) mur.cibler(null);recommencer();}});
  tableau();
  maitrise.brancher(c=>{if(!mur) return;mur.cibler(c);D.getElementById("mur").scrollIntoView({block:"start"});});
  seg(segFuri,S.set.furi,v=>{S.set.furi=v;afficherFurigana(v);sauver();});
  seg(D.getElementById("seg-hint"),S.set.hint?1:0,v=>{S.set.hint=+v;sauver();recommencer();});
}
