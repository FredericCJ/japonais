// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Barrière d'accès du site (demande de Fred, 11 déc. 2026) : une simple clé, pas un chiffrement.
   Rien n'est confidentiel ; le but est seulement de limiter l'audience. Le contenu reste lisible
   dans le dépôt et dans les fichiers publiés, et c'est voulu.
   EMPREINTE_CLE = SHA-256 (hexadécimal, 64 caractères) de la clé, après suppression des espaces
   au début et à la fin et normalisation Unicode NFC. Vide = pas de barrière.
   Ne jamais écrire la clé elle-même ici ni ailleurs dans le dépôt : seulement son empreinte.
   Pour la changer : npm run cle (la clé est demandée sans s'afficher), voir GUIDE.md. */
export const EMPREINTE_CLE = "6e64ba8ce672c7c6037d25807e91067b13af1c200c5fe640e7cbfb65b1402053";
