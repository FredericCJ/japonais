// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

// Contrôle de la page dans son état du moment : texte visible à 7:1 au moins, règles axe-core WCAG 2 A, AA et 2.2 AA.
import AxeBuilder from "@axe-core/playwright";
import { expect } from "@playwright/test";

// Texte visible sous 7:1, par couple de couleurs. Les couleurs sont lues au travers d'un canevas,
// pour que toute notation CSS (rgb, oklch, color()…) soit comprise.
const SCAN = () => {
  const toile = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const lues = new Map();
  const parse = (c) => {
    if (!lues.has(c)) {
      toile.clearRect(0, 0, 1, 1); toile.fillStyle = c; toile.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = toile.getImageData(0, 0, 1, 1).data;
      lues.set(c, [r, g, b, a / 255]);
    }
    return lues.get(c);
  };
  const lum = ([r, g, b]) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const fond = (e) => { for (; e; e = e.parentElement) { const p = parse(getComputedStyle(e).backgroundColor); if (p[3] > 0.5) return p.slice(0, 3); } return [255, 255, 255]; };
  const fautes = {};
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (tw.nextNode()) {
    const t = tw.currentNode;
    if (!t.nodeValue.trim()) continue;
    const e = t.parentElement, cs = getComputedStyle(e);
    if (cs.display === "none" || cs.visibility === "hidden" || e.closest("[hidden]") || !e.getClientRects().length) continue;
    const bg = fond(e), a = lum(parse(cs.color)), b = lum(bg), r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    if (r < 7) {
      const k = `${cs.color} / rgb(${bg.join(",")}) ${r.toFixed(2)}`;
      fautes[k] ??= [];
      if (fautes[k].length < 3) fautes[k].push(`${e.tagName}.${e.getAttribute("class") ?? ""}: ${t.nodeValue.trim().slice(0, 30)}`);
    }
  }
  return fautes;
};

export async function controler(page, etat) {
  expect.soft(await page.evaluate(SCAN), `texte sous 7:1 (${etat})`).toEqual({});
  const resultat = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
  // la liste des erreurs a son propre test (défaut connu), selon sa longueur
  const violations = resultat.violations.filter((v) => !(v.id === "scrollable-region-focusable"
    && v.nodes.every((n) => n.target.join(" ") === "#liste-erreurs")));
  expect.soft(violations.map((v) => ({ regle: v.id, noeuds: v.nodes.length, exemples: v.nodes.slice(0, 3).map((n) => n.target.join(" ")) })),
    `axe-core (${etat})`).toEqual([]);
}
