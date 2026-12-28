// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Écoute : prononciation par la synthèse vocale du navigateur (Web Speech API), voix française.
   Utilisée par la page de démonstration (français pour japonophones), par son entrée src/entrees/demonstration.js. Rien n'est envoyé par la page elle-même : c'est le navigateur qui fournit la voix
   (Chrome et Edge en ont en ligne ; Firefox sous Windows seulement si une voix française est installée).
   - tout bouton .ecoute[data-dire] lit son texte (exercices compris : délégation de clic) ;
   - chaque .mot[lang=fr] du texte de la leçon (hors séries d'exercices) reçoit un bouton ▶ à sa suite ;
   - le pied d'état (zone centrale, PiedEtat) affiche la voix utilisée, ou son absence ;
   - sans voix française, <html class="sans-voix"> : les boutons restent visibles, en pointillé, et un clic l'explique. */
import { PiedEtat } from "./pied.js";

export function demarrerEcoute() {
  const D = document, synth = window.speechSynthesis || null;
  const T = {
    voix: "音声：", aucune: "音声なし",
    manque: "このブラウザにはフランス語の音声がありません。Chrome か Edge で開いてください。",
    ecouter: " の発音を聞く",
  };
  let voix = null, attente = null;
  // voix préférées : naturelles (Edge), Google (Chrome), puis les voix installées (Windows, macOS)
  const PREF = [/Natural|Neural|Online/i, /Google/i, /Denise|Henri|Eloise|Vivienne|Remy|Amélie|Thomas|Audrey|Aurélie|Marie/i, /Hortense|Julie|Paul/i];
  function choisir() {
    if (!synth) return;
    const fr = synth.getVoices().filter((v) => /^fr([-_]|$)/i.test(v.lang));
    const ff = fr.filter((v) => /^fr[-_]FR/i.test(v.lang)), pool = ff.length ? ff : fr;
    voix = null;
    for (const re of PREF) { voix = pool.find((v) => re.test(v.name)) || null; if (voix) break; }
    if (!voix) voix = pool[0] || null;
    etat();
  }
  const nomCourt = (v) => v.name.replace(/^(Microsoft|Google)\s+/, "").replace(/\s*Online.*$|\s*\(Natural\).*$|\s+-\s+.*$/, "").trim() || v.name;
  function etat(msg) {
    D.documentElement.classList.toggle("sans-voix", !voix);
    if (PiedEtat.pret) {
      const s = D.createElement("span");
      s.className = "pied-voix";
      s.textContent = msg || (voix ? T.voix + nomCourt(voix) : T.aucune);
      if (voix) s.title = voix.name + " (" + voix.lang + ")";
      PiedEtat.ajouter("voix", s, "centre");
    }
  }
  function dire(texte) {
    if (!synth || !voix) {
      etat(T.manque);
      clearTimeout(attente); attente = setTimeout(() => etat(), 5000);
      return;
    }
    synth.cancel();
    const u = new SpeechSynthesisUtterance(texte);
    u.voice = voix; u.lang = voix.lang; u.rate = 0.85;
    synth.speak(u);
  }
  D.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("button.ecoute");
    if (!b) return;
    e.preventDefault();
    dire(b.dataset.dire || "");
  });
  function equiper() {
    D.querySelectorAll('#lesson .mot[lang="fr"]').forEach((m) => {
      if (m.closest(".drill, .card, button")) return;
      const n = m.nextElementSibling;
      if (n && n.matches("button.ecoute")) return;
      const b = D.createElement("button");
      b.type = "button"; b.className = "ecoute";
      b.dataset.dire = m.dataset.dire || m.textContent.trim();
      b.setAttribute("aria-label", b.dataset.dire + T.ecouter);
      // ▶ reste sur la ligne de la fin de son mot, et 、 ou 。 sur celle de ▶ : le navigateur permet sinon une coupure de
      // chaque côté du bouton. Le groupe ne se coupe pas (.avec-son, demonstration.css), sauf après les espaces d'une phrase.
      const groupe = D.createElement("span"), suite = m.nextSibling;
      groupe.className = "avec-son";
      m.before(groupe); groupe.append(m, b);
      const ponct = suite && suite.nodeType === 3 && /^[、。，．！？）」』]+/.exec(suite.nodeValue);
      const marche = D.createTreeWalker(m, NodeFilter.SHOW_TEXT), morceaux = [];
      while (marche.nextNode()) morceaux.push(marche.currentNode);
      morceaux.forEach((t) => {
        for (let k; (k = t.nodeValue.indexOf(" ")) >= 0;) { t = t.splitText(k + 1); t.before(D.createElement("wbr")); }
      });
      if (ponct) { suite.splitText(ponct[0].length); groupe.append(suite); }
    });
  }
  const pret = () => { equiper(); choisir(); if (!synth) etat(); };
  if (synth) synth.addEventListener ? synth.addEventListener("voiceschanged", choisir) : (synth.onvoiceschanged = choisir);
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", pret); else pret();
}
