// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

// Tests navigateur sur le site construit, servi par `astro preview` (npm test).
import { defineConfig } from "@playwright/test";

// Réglables pour que plusieurs arbres de travail testent en même temps :
//   JAPONAIS_PORT=4818 JAPONAIS_WORKERS=4 npm test
const PORT = Number(process.env.JAPONAIS_PORT) || 4817; // peu courant : aucun autre serveur ne doit être pris pour celui-ci
const WORKERS = Number(process.env.JAPONAIS_WORKERS) || (process.env.CI ? 2 : 8);
const URL_SITE = `http://127.0.0.1:${PORT}/japonais/`;
const apercu = `npm run preview -- --host 127.0.0.1 --port ${PORT} --ignore-lock`;

export default defineConfig({
  testDir: "./tests",
  testMatch: "*.spec.js", // tests/unite/ relève de node --test
  fullyParallel: true,
  workers: WORKERS,
  forbidOnly: true,
  reporter: "list",
  timeout: 60_000,
  use: {
    baseURL: URL_SITE,
    browserName: "chromium",
    locale: "fr-FR",
    timezoneId: "Europe/Paris",
    reducedMotion: "reduce",
    screenshot: "only-on-failure",
    trace: process.env.CI ? "retain-on-failure" : "off", // la trace ralentit toute la suite : --trace on au besoin
  },
  webServer: {
    // en local, on reconstruit d'abord pour ne jamais tester un dist/ périmé ; la CI l'a déjà construit
    command: process.env.CI ? apercu : `npm run build && ${apercu}`,
    url: URL_SITE,
    reuseExistingServer: false,
    env: { ASTRO_TELEMETRY_DISABLED: "1" },
  },
});
