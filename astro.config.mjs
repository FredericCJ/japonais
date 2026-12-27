// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

// Site d'entraînement au japonais, publié sur GitHub Pages depuis FredericCJ/japonais.
import { defineConfig } from "astro/config";
import { greffonPaquet } from "./src/outils-build/paquet.js";

export default defineConfig({
  site: "https://fredericcj.github.io",
  base: "/japonais",
  trailingSlash: "always",
  build: {
    // chaque page sort en un seul fichier HTML autonome (style et scripts inclus),
    // téléchargeable tel quel : la règle du projet le demande
    inlineStylesheets: "always",
  },
  // import script from "../entrees/<entrée>.js?paquet" : l'entrée et ses modules en un seul script à écrire dans la page
  vite: { plugins: [greffonPaquet()] },
});
