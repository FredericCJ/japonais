<!--
SPDX-FileCopyrightText: 2026 FredericCJ

SPDX-License-Identifier: MPL-2.0
-->

# Entraînement au japonais

[![Vérifier](https://github.com/FredericCJ/japonais/actions/workflows/verifier.yml/badge.svg)](https://github.com/FredericCJ/japonais/actions/workflows/verifier.yml)
[![Publier sur GitHub Pages](https://github.com/FredericCJ/japonais/actions/workflows/deploy.yml/badge.svg)](https://github.com/FredericCJ/japonais/actions/workflows/deploy.yml)
[![Site en ligne](https://img.shields.io/website?url=https%3A%2F%2Ffredericcj.github.io%2Fjaponais%2F&label=site&up_message=en%20ligne&down_message=hors%20ligne)](https://fredericcj.github.io/japonais/)
[![Licence MPL-2.0](https://img.shields.io/badge/licence-MPL--2.0-blue)](LICENSE)

Site d'entraînement au japonais de Fred, construit avec [Astro](https://astro.build/) et publié sur GitHub Pages :
**https://fredericcj.github.io/japonais/**

Chaque page traite un point de grammaire : leçon détaillée, nuances et cas d'usage, exercices corrigés après chaque thème, grand mur d'exercices mélangés, carte de maîtrise, progression, statistiques et erreurs à revoir gardées dans le navigateur (reprise où tu t'étais arrêté, export et import d'un fichier pour changer d'appareil). Tout peut aussi se faire au clavier (à activer avec l'interrupteur « Raccourcis » du pied d'état, coupé par défaut), avec des touches à la vim (`hjkl` selon la disposition à l'écran, `{`/`}` par bloc, `[[`/`]]` par thème, `gg`/`G`, `i`/`Échap`…) : touche `?` (ou le bouton « ? Aide » du pied d'état) sur n'importe quelle page pour la liste des raccourcis. Le pied d'état, en bas de chaque page comme la ligne d'état de vim, affiche le mode en cours (NORMAL ou INSERTION) et la position dans la page.

```sh
npm install
npm run dev      # http://localhost:4321/japonais/
npm run build    # site statique dans dist/
```

L'accès au site publié passe par une clé (une simple barrière pour limiter l'audience, pas un chiffrement : le contenu reste en clair ici). Seule son empreinte SHA-256 est dans le dépôt (`src/cle.js`) ; `npm run cle` la définit ou la change.

Pour écrire une nouvelle page ou modifier le style, lire [GUIDE.md](GUIDE.md).

## Licence

Code et contenu sous [Mozilla Public License 2.0](LICENSE). <!-- REUSE-IgnoreStart -->
Chaque fichier porte un en-tête SPDX (`SPDX-FileCopyrightText`, `SPDX-License-Identifier: MPL-2.0`), selon la [spécification REUSE](https://reuse.software/spec-3.3/) ; `reuse lint` le vérifie à chaque pull request.
<!-- REUSE-IgnoreEnd -->
