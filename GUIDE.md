<!--
SPDX-FileCopyrightText: 2026 FredericCJ

SPDX-License-Identifier: MPL-2.0
-->

# Guide : pages d'entraînement au japonais (site Astro)

Le site est publié sur GitHub Pages : **https://fredericcj.github.io/japonais/**. Chaque push sur `main` le reconstruit et le republie (`.github/workflows/deploy.yml`). Chaque pull request est construite et vérifiée (`.github/workflows/verifier.yml`).

**Style de référence (règle de Fred, 10 déc. 2026) :** la refonte graphique « atelier » de la page conjugaison-n5. Toutes les pages, existantes et futures, l'utilisent, à travers les fichiers communs ci-dessous. Ne jamais écrire de style dans une page.

## Refonte en cours (depuis le 27 déc. 2026)

Toutes les pages du site ont le nouveau design : elles passent l'option `refonte` (les leçons et la démonstration par `PageEntrainement.astro`, voir « Page de leçon en refonte »). Sans elle, une page garde le style « atelier », qui sera supprimé. Une page en refonte reçoit la pile `src/styles/refonte/` (couches `@layer`, ordre déclaré dans `index.css`, sans `!important`), les polices IBM Plex Sans et Plex Sans JP, la barre du haut (`src/components/Barre.astro`, `src/site/barre.js`) et `lang="ja"` posé à l'exécution (`src/site/japonais.js`). Les règles ci-dessous sur `style.css`, `atelier.css`, `clavier.css`, `memoire.css` et `pied.css` ne la concernent pas.

## Page de leçon en refonte

En service sur toutes les leçons (design accepté le 28 décembre 2026). Une page à trois vues, un thème et un exercice à la fois :

- **Leçon** (`#<thème>`) : un thème visible, les autres en `hidden="until-found"` (Ctrl+F les trouve et les ouvre ; sans cette fonction du navigateur, ils sont cachés pour de bon et la recherche ne voit que le thème ouvert). Rail des thèmes à 96 rem et plus, sélecteur en dessous, avec la maîtrise. Exercices dans un panneau à côté du texte dès 60 rem, sinon à leur place dans le texte.
- **S'entraîner** (`#entrainement`, ancienne adresse `#mur`) : l'ancien mur, avec ses filtres, la série ciblée et la révision des erreurs (`#reviser`).
- **Progression** (`#progression`) : compteurs, carte de maîtrise, dernières erreurs, activité, sauvegarde.

| Fichier | Rôle |
|---|---|
| `src/layouts/PageLecon.astro`, `src/components/lecon/` | Squelette et vues ; `PageEntrainement.astro` y envoie les pages qui passent `refonte` |
| `src/entrees/lecon.js` | Entrée de la page |
| `src/interface/lecon/page.js` | Relie le tout ; à côté : `vues.js` (adresses, historique, focus), `themes.js`, `panneau.js` (séries du thème), `serie.js` et `carte.js` (une série, un exercice), `entrainement.js`, `clavier.js` (raccourcis), `libelles.js` (textes), `tableaux.js` (largeur des colonnes : un tableau trop étroit devient une liste de fiches, il ne défile pas) |
| `src/styles/refonte/lecon.css` | Style propre à ces pages |
| `src/moteur/ecart.js` | Écart entre la réponse donnée et la bonne |
| `tests/lecon.spec.js` | Tenue à l'écran mesurée en jouant toutes les séries aux dix affichages, adresses, clavier, progression |

Règles à garder : aucune règle de correction ou de tirage dans `src/interface/lecon/` (elles sont dans `src/moteur/`) ; la correction s'ajoute **sous** les boutons, pour que « Vérifier » devienne « Suivant » sans bouger ; la barre, le sélecteur et le pied ne prennent pas plus de 7 rem collants ; ne jamais comparer une réponse au texte affiché, qui porte des espaces insécables ; une piste qui dépasserait deux lignes devient une barre de progression ; une réponse sans rapport avec la bonne se montre entière, sans écart ; le cadre de focus d'un titre suit son texte ; le choix « Application / Nuances » n'apparaît que s'il y a deux séries, et le titre garde sous lui le même écart qu'au-dessus de la piste. Réglages mémorisés avec la progression : `set.vueThemes` et `set.vueTout` (« un » ou « grille »), `set.nombre`. Une série commencée survit au changement de thème ou de vue, pas au rechargement.

Ce que la page tire du texte de la leçon :

- **Noms et numéros des thèmes** : le nom vient de `data-nav`, sinon du nom du thème dans `donnees.js` ; le numéro est celui du surtitre (`<div class="kicker">Thème 3</div>`). Une section sans série n'a ni numéro ni pourcentage.
- **Tableaux** (`tableaux.js`) : rien à régler dans la page. Un tableau d'au moins cinq colonnes à valeurs courtes (conjugaisons) devient, quand la place manque, des fiches à deux valeurs par ligne. Une section sans série dont le tableau ne tient pas à côté du panneau prend toute la largeur (`data-large`), et l'invitation à s'entraîner passe dessous.
- **Situations** : deux colonnes, quand à gauche, phrase et raison l'une sous l'autre à droite.
- **Coupures du japonais** (`src/site/japonais.js`) : « 〜 » et « × » (devant une phrase fautive) restent avec le mot qui suit, はい avec sa virgule. Écrire 〜 (U+301C), pas ～.
- **Réglage de l'aide** : nommé par `page.libelleForme` dans le menu « Affichage » ; le mode d'emploi doit le citer mot pour mot (vérifié par `tests/lecon.spec.js`).

**Donner ce design à une leçon** (toute nouvelle leçon le prend) :

1. Dans `src/pages/<id>.astro`, l'entrée est `../entrees/lecon.js?lecon=<id>&paquet`, et la propriété `refonte={{ titreCourt: "…" }}` donne un ou deux mots pour la barre du haut. Le mode d'emploi parle de « S'entraîner », « Progression » et « Affichage », pas du mur ni du tableau de bord. Le modèle `modele/page.astro` est encore à l'ancien affichage : changer ces points dans la copie.
2. Ajouter l'identifiant à `LECONS` dans `tests/donnees/commun.js`, et à `TABLEAUX_ATTENDUS` et `REGLAGE` dans `tests/lecon.spec.js` : cartes, tableaux, coupures, réglage et clavier sont alors éprouvés sur la page.
3. Lancer `npm test`, puis regarder chaque thème aux dix affichages, à 320 px et avec un texte à 200 %.

La démonstration est passée : voir sa section. L'entraînement de rapidité n'utilise pas `PageEntrainement`.

**Supprimer l'ancien affichage**, une fois toutes les leçons passées : `src/interface/ancien/`, `src/entrees/entrainement.js`, `src/components/EnTete.astro` et `Mur.astro`, la branche `Base` de `PageEntrainement.astro`, `suivreLecture` dans `src/site/socle.js` et le bloc des pages d'entraînement (avec son aide) dans `src/site/clavier.js`. et les styles `style.css`, `atelier.css`, `clavier.css`, `memoire.css` aux pages qui n'ont pas l'option `refonte`.

## Organisation

| Fichier | Rôle | À modifier pour une leçon ? |
|---|---|---|
| `src/catalogue.js` | Liste des pages (accueil, étiquettes du haut de page) | Ajouter la page |
| `src/pages/<id>.astro` | Texte de la leçon : sections de cours, nuances, séries | Créer |
| `src/lecons/<id>/donnees.js` | L'objet de la leçon (`export default {…}`) : thèmes, lexique, gabarits, exercices | Créer |
| `src/lecons/conjugaison-n5/langue.js` | Verbes, familles, explications et diagnostic des erreurs, communs à `conjugaison-n5` et à son entraînement de rapidité ; la conjugaison vient de `src/moteur/conjugaison.js` | Non |
| `src/layouts/PageEntrainement.astro` | Squelette d'une page au moteur commun : haut de page, tableau de bord, barre de thèmes, mur, pied de page, scripts | Non |
| `src/layouts/Base.astro` | Socle de toutes les pages : écran cible, polices, style, lien d'évitement, script de la page (un paquet) | Non |
| `src/components/` | `EnTete`, `TableauDeBord`, `Mur`, `PiedDePage` | Non |
| `src/entrees/` | Une entrée par type de page (`entrainement`, `demonstration`, `accueil`…) : ce que la page démarre. `barriere.js` est à part, dans `<head>` | Non |
| `src/outils-build/paquet.js` | Réunit une entrée et ses modules en un seul script écrit dans la page (`import script from "../entrees/….js?paquet"`) | Non |
| `src/moteur/` | Moteur sans affichage, utilisable sous Node (`creerMoteur(lecon,{etat,alea})` dans `moteur.js`) : texte, conjugaison, fabriques d'exercices, tirage, correction, séries, progression | Non |
| `src/interface/` | Affichage d'une page au moteur commun : carte de maîtrise, tableau de bord et furigana, communs ; `ancien/` : cartes, séries et mur, colonnes, barre de thèmes ; `lecon/` : page de leçon en refonte | Non |
| `src/site/memoire.js` | Mémoire du navigateur (toutes les pages) : stockage, statistiques, erreurs à revoir, reprise, export et import | Non |
| `src/site/socle.js` | Mise en route commune à toutes les pages : pied d'état, thème courant et progression de lecture, clavier | Non |
| `src/cle.js` | Empreinte SHA-256 de la clé d'accès du site (vide = pas de barrière), écrite par `npm run cle` | Non |
| `src/site/ecoute.js` | Écoute des mots français (synthèse vocale du navigateur) : page de démonstration seulement | Non |
| `src/site/barriere.js`, `src/styles/barriere.css` | Barrière d'accès : fenêtre de la clé, contenu caché tant qu'elle n'a pas été donnée | Non |
| `src/site/clavier.js` | Navigation au clavier façon vim de toutes les pages (accueil compris) et aide des raccourcis (`?`) | Non |
| `src/styles/style.css` | Style de base : trois écrans cibles, directive visuelle, composants des nuances | Non |
| `src/styles/atelier.css` | Refonte « atelier », chargée après `style.css` et prioritaire | Non |
| `src/styles/clavier.css` | Focus visible, exercice actif, numéros des réponses, fenêtre d'aide | Non |
| `src/site/pied.js`, `src/styles/pied.css` | Pied d'état collant façon vim, sur toutes les pages : mode NORMAL ou INSERTION, nom de la page, position, bouton d'aide « ? », zones libres pour de futurs usages | Non |
| `src/styles/memoire.css` | Compteurs, panneau « Statistiques, erreurs et sauvegarde », calendrier d'activité, tableau de bord de l'accueil | Non |
| `modele/page.astro`, `modele/donnees.js` | Modèle complet commenté (obligation et permission) | Copier |
| `outils/cle.cjs` | `npm run cle` : définir, changer ou retirer la clé d'accès | Non |
| `outils/verifier-barriere.cjs` | Contrôle (CI) : chaque page construite porte la barrière d'accès et le pied d'état, et tient en un seul fichier | Non |
| `outils/verifier.cjs` | Contrôle des données et de la leçon | Non |
| `tests/unite/` | Tests du moteur, de la progression et des paquets : `node --test "tests/unite/*.test.js"` | Non |
| `outils/affichages.cjs` | Les dix affichages cibles (largeur, **hauteur utile réelle**, échelle de Windows), partagés par les deux outils suivants ; `node outils/affichages.cjs` les liste en px et en rem | Non |
| `outils/captures-ecrans.cjs` | Captures aux dix affichages (plein écran et demi-écran, à 100 % et à 150 %), taille de base, débordement, erreurs JavaScript | Non |
| `outils/controle-ergonomie.cjs` | Contraste, reflow 320 px, texte 200 %, espacements, états ; aux dix affichages, taille de base, débordement, plus haut exercice dans la zone utile et aide clavier sans défilement | Non |
| `LICENSE`, `LICENSES/`, `REUSE.toml` | Licence MPL-2.0 et déclarations REUSE | Non |

`conjugaison-n5` et `modalites-n5`, nées avec leur propre moteur, sont passées au moteur commun le 27 déc. 2026, avec les mêmes compétences et les mêmes pourcentages de maîtrise (`tests/unite/conjugaison-n5.test.js` et `modalites.test.js` le vérifient). Leurs sections « Nuances et cas d'usage » restent à écrire : le vérificateur les réclame. Seul l'entraînement de rapidité (`conjugaison-n5-rapidite`) garde son propre déroulement.

Chaque page construite (`dist/<id>/index.html`) est **un seul fichier HTML autonome** (style et scripts inclus, seules les polices viennent de Google Fonts). Le lien « Télécharger cette page » du pied de page le donne tel quel, et c'est ce fichier qui va dans `telechargements/<id>.html` du projet.

## Produire une nouvelle page, étape par étape

1. **Copier le modèle.** `cp modele/page.astro src/pages/<id>.astro`, `mkdir src/lecons/<id> && cp modele/donnees.js src/lecons/<id>/`. L'`<id>` est court et stable (`potentiel-n4`) : c'est l'adresse de la page et la clé de sauvegarde de la progression. Ne plus le changer après publication.
2. **Remplacer l'identifiant** `exemple-obligation-permission` par `<id>` : dans l'import et la propriété `id` de la page, et dans `page.id` de `donnees.js`.
3. **Ajouter la page à `src/catalogue.js`** : niveau, sujet (étiquette courte du haut de page), titre, résumé, couleur de carte (1 à 8).
4. **Écrire la leçon dans `src/pages/<id>.astro`** : propriétés `titre` (onglet), `description` (recherche), `h1`, `chapeau`, `debut` (ancre du premier thème), puis le mode d'emploi (`<section id="mode-emploi">` avec une liste de 3 à 5 étapes), une `<section data-t="…">` par thème avec son cours, sa section nuances et ses séries, puis une synthèse. Le mur et le pied de page sont ajoutés par le layout. Ne pas écrire d'accolades `{` `}` dans le texte (Astro les lit comme du code) : utiliser `&#123;` et `&#125;`.
5. **Remplir les données** de `src/lecons/<id>/donnees.js` (voir plus bas).
6. **Vérifier** : `node outils/verifier.cjs <id>`. Corriger toutes les `ERREUR`, lire les `ATTENTION`.
7. **Construire** : `npm run build` (sortie dans `dist/`), puis `npm run verifier-barriere` (la page doit porter la barrière d'accès, donc utiliser `Base`).
8. **Contrôler l'affichage** (obligatoire) : `node outils/captures-ecrans.cjs dist/<id>/index.html <id>` puis regarder les dix captures (plein écran 14, 27, 24 et demi-écran 14d, 27d, 24d, à la hauteur utile réelle : 1260 ou 900 px, voir « Hauteur utile » ; puis Windows à 150 % : 14@150, 27@150, 27d@150, 14d@150, voir « Windows à 150 % ») dans `/tmp/captures/` (`ECRANS=14d,24d,14d@150` pour n'en refaire que certaines), et `node outils/controle-ergonomie.cjs $PWD/dist/<id>/index.html <id>`.
9. **En-têtes SPDX** (obligatoire pour tout fichier nouveau ou modifié) : en tête de fichier, `SPDX-FileCopyrightText: 2026 FredericCJ` et `SPDX-License-Identifier: MPL-2.0`, en commentaire du langage (`//` en JS et dans le frontmatter des `.astro`, `/* */` en CSS, `<!-- -->` en Markdown, `#` en YAML). Un fichier qui ne peut pas porter de commentaire (JSON) se déclare dans `REUSE.toml`. Contrôle : `reuse lint` (fait aussi en CI).
10. **Publier** : commit sur une branche, pull request vers `main`. Une fois fusionnée, la page est en ligne à `https://fredericcj.github.io/japonais/<id>/`.
11. **Livrer aussi le fichier** : copier `dist/<id>/index.html` dans `telechargements/<id>.html` du projet et le joindre au message (règle du projet).

Pour modifier une page : changer `src/pages/<id>.astro` ou `src/lecons/<id>/donnees.js`, refaire les étapes 6 à 11. La progression est conservée tant que l'`id` ne change pas.

## Ce que Fred attend du contenu

- Tout en français, tutoiement, phrases complètes, ton de professeur clair.
- **La section « Nuances et cas d'usage » est la plus importante.** Elle est obligatoire dans chaque thème : sans elle, la page affiche une alerte rouge en local (jamais sur le site publié) et `outils/verifier.cjs` échoue. Seules exceptions, publiées avant cette règle et encore à compléter : les thèmes listés dans `NUANCES_A_ECRIRE` (`outils/verifier.cjs`). Elle doit comparer les formes de même sens, donner les registres (familier, neutre, poli, très poli, écrit), les contractions, les pièges, et surtout dire **quand utiliser quoi**, avec des situations concrètes de la vie au Japon (travail, mail, amis, client, panneau).
- Des exercices d'application directe juste après le cours de chaque thème, puis une série de nuances juste après la section nuances.
- Beaucoup d'exercices et une grande variété. Repères par thème : au moins 4 sources à écrire, 10 QCM, 6 exercices de nuance, 2 phrases à remettre en ordre. Les gabarits multiplient ces chiffres automatiquement.
- Vocabulaire du niveau visé. Furigana au-delà du niveau (voir plus bas).

## Le texte de la leçon (`src/pages/<id>.astro`) : structure d'un thème

```html
<section id="obligation" data-t="ob">              <!-- data-t = id du thème : couleur, barre de navigation -->
  <div class="kicker">Thème 1</div>
  <h2>Obligation : il faut, je dois</h2>
  <div class="cours">
    … explication, tableaux (<div class="tw"><table>…</table></div>), notes (<div class="note">) …
    <div class="drill" data-topic="ob" data-n="12" data-title="Application : obligation"></div>
  </div>
  <div class="nuances">                              <!-- obligatoire, mis en avant avec l'étiquette « Nuances et cas d'usage » -->
    <h3>…</h3> … tableau comparatif, échelle, situations, paires, pièges …
    <div class="drill" data-topic="ob" data-mode="nuance" data-n="8" data-title="Nuances : …"></div>
  </div>
</section>
```

Une section sans `data-t` apparaît dans la navigation si elle porte `data-nav="Libellé"` (par exemple la synthèse). Les furigana s'écrivent partout `[漢字|かな]`, le moteur les convertit.

### Les blocs de la section nuances

| Bloc | Usage | Code |
|---|---|---|
| Tableau comparatif | Forme, registre, nuance, exemple : le cœur de la section | `<div class="tw"><table>…</table></div>` |
| Échelle de registre | Les variantes rangées du plus familier au plus poli | `<ol class="echelle"><li><span class="jp">…</span><small>usage</small></li>…</ol>` |
| Situations | Quand → ce qu'on dit → pourquoi | `<div class="situations"><div class="sit"><div class="quand">…</div><div class="dit">…</div><div class="pourquoi">…</div></div>…</div>` |
| Paire minimale | Deux phrases proches côte à côte, puis la différence | `<div class="paire"><div><span class="jp">…</span><span class="fr">…</span></div><div>…</div></div><p class="diff">…</p>` |
| Piège | Erreur fréquente, en rouge | `<div class="note piege"><p><b>Pièges.</b> …</p></div>` |

Viser au moins un tableau comparatif et des situations ou des paires dans chaque thème.

### Les séries d'exercices

`<div class="drill" data-topic="<thème ou all>" data-n="<nombre>" data-mode="<mode>" data-title="…"></div>`

Modes : `all` (mélangé, par défaut), `ecrire` (champs à remplir), `qcm` (QCM et ordre), `nuance` (seulement les exercices de nuance). Le mur propose les mêmes filtres, plus un filtre par thème.

## `donnees.js` : l'objet `LECON`

Chaque liste accepte des tableaux courts (comme dans l'exemple) ; la dernière case facultative est un objet d'options.

| Clé | Format | Rôle |
|---|---|---|
| `page` | `{id, niveau, kanjiConnus, mur, libelleForme, maitrise, registreAvecSens}` | Réglages de la page. `maitrise:"gabarits"` : la maîtrise affichée (accueil, barres) ne compte que les formes à écrire, pas les QCM, l'ordre ni les transformations. `registreAvecSens:true` : les QCM de registre sont comptés et tirés avec ceux de sens (compétence `s:`, dosage `qcm`) au lieu d'être des nuances (`g:`) |
| `themes` | `[id, nom, couleur 1-8, présent dans le mur]` | Un thème par point de grammaire |
| `fonctions` | `{fn: [nom, description, sens en français]}` | Sens grammatical : sert aux rappels, aux QCM de sens, à la carte |
| `regle` | `(mot, jeton)=>"…"` (facultatif) | Règle de conjugaison dans les mots de la leçon, pour les indices et les rappels, à la place de celle du moteur ; les messages d'erreurs typiques du moteur ne servent alors plus |
| `lexique` | `[contexte avant, mot, classe, sens à l'infinitif, étiquettes]` | Mots utilisés par les gabarits |
| `gabarits` | `[id, thème, fonction, registre, étiquette, gabarit, construction, sens, options]` | Une forme grammaticale à produire, appliquée à tout le lexique |
| `variantes` | `{"fn-registre": [gabarits]}` | Autres formes justes acceptées en mode « forme masquée » |
| `transformations` | `[id, thème, de, vers, construction, consigne, options]` | Contractions, changement de registre, etc. Options : `cell` (case de la carte), `regle:"TE"` (ajoute la règle de ce jeton à l'indice), `series:{all:1,ob:.5}` (poids par thème et dans le mur, comme pour un générateur) |
| `situations` | `[id, thème, situation, fonction, registres justes, pourquoi, registres tolérés]` | QCM de nuance générés : choisir la phrase qui convient |
| `qcm` | `[id, thème, question, [bonne, fausses…], rappel, options]` | QCM rédigés |
| `champs` | `[id, thème, consigne, avant, après, [réponses], rappel, options]` | Champs rédigés (trous, réécriture, réponse à une question) |
| `ordre` | `[id, thème, sens, [morceaux], options]` | Phrases à remettre en ordre |
| `pieges` | `[[regex, message]]` | Erreurs fréquentes reconnues dans toutes les réponses écrites |
| `carte` | `{lignes, colonnes, competence}` ou `null` | Carte de maîtrise : axes parmi `fn`, `reg`, `t`, `gabarit`, `famille`. `competence:(ligne,colonne)=>id` (facultatif) nomme la compétence qui porte le niveau d'une case, au lieu de `@ligne\|colonne` ; la maîtrise de la page et des thèmes est alors la moyenne des cases |
| `genres` | `{remplir, forme, retour, sens, prod, registre, situation, transformation, famille, qcm, champ, ordre}` | Poids relatifs des genres d'exercices |
| `dosage` | `{all: {ecrire, qcm, nuance, ordre}, …}` | Part de chaque catégorie par mode (facultatif) ; une catégorie peut être propre à la leçon (`cat` d'un générateur) |
| `generateurs` | `[{id, t, cat, poids, cells, series, fabrique(outils, déjà)}]` | Exercices générés sur mesure |

### Lexique

Classes : `g` godan, `i` ichidan, `s` verbe en する, `k` 来る, `ai` adjectif en い, `ana` adjectif en な (écrit sans な), `n` nom. Les exceptions 行く, ある, いい et les faux ichidan (帰る, 入る…) sont reconnus seuls. Le sens est à l'infinitif avec son complément (« boire de l'eau »), pour que les phrases françaises générées se lisent bien. Les étiquettes (lettres libres) servent à réserver un gabarit à certains mots avec l'option `exige`.

### Gabarits et jetons

Un gabarit décrit une forme à produire, par exemple `{TE}もいい`. Les jetons sont remplacés par la bonne forme du mot :

| Jeton | Verbe | Adjectif en い | Adjectif en な / nom |
|---|---|---|---|
| `{DIC}` | 書く | 高い | 静かだ |
| `{A}` (avant ない) | 書か | 高く | 静かで / じゃ / では |
| `{I}` (avant ます, そう) | 書き | 高 | 静か |
| `{TE}` / `{TA}` | 書いて / 書いた | 高くて / 高かった | 静かで / 静かだった |
| `{CH}` (て→ちゃ) | 書いちゃ | 高くちゃ | 静かじゃ |
| `{BA}` | 書けば | 高ければ | 静かなら |
| `{ATTR}` (devant un nom) | 書く | 高い | 静かな / 学生の |
| `{ADV}` | | 高く | 静かに |
| `{POT}` `{VOL}` `{IMP}` `{PASS}` `{CAUS}` | 書ける, 書こう, 書け, 書かれる, 書かせる | | |

Un gabarit ne s'applique qu'aux mots qui ont tous ses jetons. Options utiles : `pour:"g i s k"` (classes permises), `exige:"k"` (étiquettes requises), `strict:true` (une seule forme acceptée), `contexte:false` (ne pas afficher le complément), `consigne:"…"` (peut contenir `{mot}` et `{fr}`), `affichee:true` (forme toujours nommée et seule acceptée, même en mode « forme masquée » : échauffement), `cell:"ligne|colonne"` (case de la carte imposée), `pieges:[[regex, message]]`, `variantes:[…]`, `usage:"…"` (ajouté au rappel de registre), `retour:false`, `sens:false`, `registre:false`, `poids`.

Le sens français vient de `fonctions[fn][2]` ou de la 8ᵉ case du gabarit. Marqueurs : `{fr}`, `{de_fr}` (« de / d' » + sens), `{fr_tu}`, `{fr_vous}`, `{fr_je}` (pronominaux accordés : « se coucher » devient « te coucher »).

Registres : `f` familier, `n` neutre, `e` écrit ou formel (compté comme `n` pour les variantes et la carte), `p` poli, `pp` très poli.

### Ce que le moteur fabrique à partir d'un gabarit

- **Champ à remplir** : le sens en français et le verbe, à mettre à la bonne forme. Kana ou kanji acceptés, complément facultatif, よ ou ね final ignorés. En mode « forme masquée », toutes les formes de même fonction et même registre sont acceptées.
- **Forme correcte** (QCM) : la bonne phrase parmi des erreurs de conjugaison typiques (faux ichidan, mauvaise rangée, terminaison collée au dictionnaire…).
- **Retour au dictionnaire** : retrouver la forme de base du verbe.
- **Sens** et **expression** (QCM) : quelle phrase dit quoi, avec des formes d'autres fonctions comme pièges. Il faut au moins trois fonctions qui ont un sens français.
- **Registre** (QCM de nuance, ou de sens avec `page.registreAvecSens`) : familier, neutre ou poli.

Les situations donnent des QCM de nuance : une phrase au bon registre contre des phrases de même sens à d'autres registres.

### Correction, indices, rappels

- Deux essais pour les champs et l'ordre. Après une erreur, un rappel ciblé : autre forme de même sens (« bon sens, mauvais registre »), autre fonction (« tu as écrit une permission, on veut une obligation »), erreur de conjugaison reconnue (faux ichidan, rangée a/i, 行く, する, 来る…), piège déclaré, ou terminaison juste avec un mot mal conjugué.
- « Indice » donne la construction et la règle du mot sans la réponse. Une réponse aidée compte pour moitié.
- Dans un QCM rédigé, une option peut porter sa propre explication : `["texte", "pourquoi c'est faux"]`.
- Chaque erreur sur un exercice généré ajoute une variante en fin de série.

### Générateurs sur mesure

Pour un point que les gabarits ne couvrent pas (particules, compteurs, transformations de phrase…) :

```js
generateurs:[{id:"g-wa-ga",t:"pa",cat:"ecrire",poids:1,fabrique:(O,deja)=>{
  const W=O.pioche(w=>w.cl==="n",deja);          // un nom du lexique pas encore utilisé
  return {type:"champ",q:"…",avant:W.mot,apres:"…",rep:["が"],e:"…",pieges:[["は$","…"]]};
}}]
```

Options d'un générateur : `cells:["ligne|colonne"]` déclare la case de la carte de maîtrise qu'il alimente (le clic sur cette case le tire, et chaque erreur ajoute une variante en fin de série). Un objet `ordre` peut porter `consigne` (HTML, remplace « Remets les morceaux en ordre »). Exemple complet : `src/lecons/questions-reponses-n5/donnees.js` (six générateurs par paire question-réponse). Autre exemple : `src/lecons/comparaison-yori/donnees.js` (comparaisons avec より, のほうが, どちら, 一番, ほど) : tout est fabriqué à partir de tables (prédicats avec leur français, comparaisons vraies, **paires neutres sans gagnant connu** pour les exercices de compréhension, où la connaissance du monde ne doit pas aider), les exercices rédigés posent leur case avec `cell`, le réglage « Aide » masqué retire l'amorce devant les champs (toute phrase juste est alors acceptée, dans n'importe quel ordre), et `page.libelles.carteAxes` renomme les axes de la carte (« notions × types d'exercice »).

Un générateur peut servir **plusieurs thèmes** : `series:{all:1,na:1,gd:2}` donne son poids dans la série de chaque thème et dans le mur (`all`) ; absent ou 0, il n'y sort jamais. L'exercice porte alors le thème de la série qui l'a tiré, et `t` dans le mur. Exemple : `src/lecons/conjugaison-n5/donnees.js` (un générateur par case « famille de verbes × forme » ; 帰る au négatif sert les séries « Négation » et « Faux ichidan »).

`fabrique` renvoie un objet au format d'un champ (`type:"champ"`), d'un QCM (`type:"qcm"`, `o`, `e`) ou d'un ordre (`type:"ordre"`, `fr`, `ch`). Un champ accepte aussi `chips` (étiquettes au-dessus de l'énoncé) et `diag(réponse)` (rappel ciblé calculé par la leçon ; `null` : rappel habituel). Un QCM à ordre fixe (`ordreFixe:true`) peut donner le rang de la bonne réponse avec `juste` (0 par défaut). Outils : `O.formes(W)`, `O.fill(gabarit, formes)`, `O.pioche(filtre, deja)`, `O.mots(filtre)`, `O.rnd`, `O.shuffle`, `O.regle(W, jeton)`, `O.kana`, `O.kanji`.

**Leçons d'usage d'un verbe ou d'un mot** (`suru-yaru`, `usages-suru`, `usages-yaru`, `ouvrir-aku-hiraku`, `usages-kekkou`) : leurs générateurs partent de tables « nom + verbe + français » et partagent `src/lecons/outils-usages.js` : conjuguer un verbe de table (`met`), tirer une ligne pas encore vue (`tire`), composer les options d'un QCM (`choix`), un champ dont le début et la fin disparaissent quand l'aide est masquée (`trou`), avec les graphies qu'un clavier propose (`graphies` : 下さい, 3時), la même action dans dix phrases (`PATRONS`, `champVerbe`, `choixVerbe`).

## La page de démonstration (`demo-combinaisons-lettres`)

Demande de Fred (11 déc. 2026) : une page **hors programme, seule de son genre**, entièrement **en japonais**, pour des Japonais qui apprennent le français (les combinaisons de lettres : ou, eau, ai, oi, an/en, on, in/ain, ch, gn, qu, ill, ui…). Elle sert à faire essayer les fonctionnalités du site à des collègues japonais et à recueillir leur avis sur le design. **Ce n'est pas une traduction du site** : le reste du site ne change pas, et aucune autre page ne doit utiliser ces réglages sans demande de Fred.

Elle passe par le même moteur, le même layout et les mêmes composants que les autres pages, grâce à des réglages **facultatifs, sans effet quand ils sont absents** (le HTML des autres pages est identique) :

| Réglage | Où | Effet |
|---|---|---|
| `page.saisie: "latin"` | `donnees.js` | Réponses en lettres latines : minuscules et majuscules confondues, apostrophes typographiques acceptées, accents exigés (un oubli d'accent reçoit le rappel `accents`). Sans ce réglage : kana ou kanji, lettres latines refusées. |
| `page.libelles` | `donnees.js` | Remplace les textes du moteur et de la page de leçon (boutons, verdicts, filtres, carte, séries, bilan…) : listes et valeurs françaises par défaut dans `src/moteur/libelles.js` et `src/interface/lecon/libelles.js`. |
| `langue`, `libelles`, `memoire` | propriétés de `PageEntrainement` | `langue` = `lang` de `<html>` `libelles` = textes de la page : onglets, progression, pied de page (clés et défauts dans chaque composant : `l.cle ?? "texte français"`). `memoire` = phrases de la progression écrites par `memoire.js` (`window.TEXTES_PAGE`). |
| `demo: true`, `cadre` | `src/catalogue.js` | Fiche présentée à part sur l'accueil (« Page de démonstration »), hors du décompte des pages et des niveaux ; `cadre` remplace « JLPT » devant le niveau ; réglage des furigana caché. |
| `window.TEXTES_SITE` | `src/site/textes-ja.js` | Sur une page en japonais, `Base.astro` y écrit les textes communs au site : barre du haut, pied d'état, aide des raccourcis, fenêtre de la clé, progression. Les scripts communs gardent leur texte français quand une clé manque : tout nouveau texte commun doit y entrer (`tests/demonstration.spec.js`). |
| `html:lang(ja)` | `refonte/cours.css`, `japonais.js` | Étiquette « Nuances et cas d'usage » traduite ; les espaces insécables du français ne s'appliquent qu'au français étudié (`lang="fr"`). |

Depuis le passage à la page de leçon (28 déc. 2026), **plus rien de l'interface ne reste en français**. Son entrée (`src/entrees/demonstration.js`) démarre la page de leçon, l'écoute, et remplace en japonais l'aide des raccourcis et les messages de `src/interface/lecon/clavier.js` ; son style propre est `src/styles/demonstration.css`.

**Écoute** : `src/site/ecoute.js` (inclus par l'entrée de cette page seule) lit les mots français avec la synthèse vocale du navigateur (voix française : en ligne dans Chrome et Edge ; Firefox sous Windows seulement si une voix française est installée). Chaque `.mot[lang=fr]` du cours reçoit un bouton ▶ ; dans les exercices, les générateurs écrivent eux-mêmes des `button.ecoute[data-dire]`. Le pied d'état (zone centrale) affiche la voix utilisée ou « 音声なし ». Les transcriptions (`.api`) utilisent « Noto Sans » réduite aux signes utilisés (paramètre `text` de Google Fonts), pour que le tilde des voyelles nasales tienne sur sa lettre.

**Données** : tout est fabriqué par des générateurs à partir de tables (sons, lignes de la carte, mots découpés en graphèmes, paires minimales, exceptions) ; la carte de maîtrise croise les sons (21 lignes) et sept types d'exercices. Le texte du cours est une chaîne convertie dans le frontmatter (`⟦mot|api⟧`, `⟪api⟫`) : voir l'en-tête de `src/pages/demo-combinaisons-lettres.astro`.

## Page de ressource : liste d'écoute extensive (`ecoute-extensive`)

Demande de Fred (22 déc. 2026) : une liste de vidéos YouTube en japonais pour l'écoute extensive, **rangée uniquement par difficulté** (une seule progression en 8 paliers, jamais par chaîne), avec la chaîne et des **étiquettes de sujet et de format** sur chaque lien, des sujets aussi variés que possible, des **filtres multiples** et des **vues préréglées**. **Aucune vidéo qui n'est qu'une liste** (vocabulaire, TPR, salutations, phrases utiles, kana, grammaire…) : seulement des gens qui parlent de quelque chose.

- Page : `src/pages/ecoute-extensive.astro` ; moteur : `src/site/videos.js` ; style : `src/styles/videos.css` (passé à `Base` par `stylePropre`).
- Données **générées** (ne pas éditer à la main) : `src/ressources/ecoute-extensive/videos.js` (`window.VIDEOS`, une ligne compacte par vidéo) et `infos.js` (chiffres, chaînes écartées). Les scripts de collecte (pages de chaînes et recherches YouTube, score de difficulté, étiquettes, filtre anti-listes, vérification des liens par oEmbed) sont hors du dépôt.
- Fiche de l'accueil : `ressource: true` dans `src/catalogue.js` → section « Ressources », hors du décompte des pages, des niveaux et de la sauvegarde.
- Affichage par tranches de 120 vidéos par palier (10 000 lignes d'un coup = 5 s de mise en page) ; bouton « Afficher N vidéos de plus ».
- Mémoire propre : localStorage `japonais-ecoute-extensive-v1` (vidéos écoutées, filtres), export/import JSON en bas de page. Pas branchée sur `memoire.js` (pas d'exercices).
- Clavier : `clavier.js` reconnaît la page à `#liste` (mode « liste » : `hjkl`, `w`/`b`, `n`/`r`, `gg`/`G`, `x`, `o`, `1`…`9` pour les vues, `/`, `f`). `controle-ergonomie.cjs` saute la partie exercices quand la page n'a pas de `.card .opts`.

## Entraînement de rapidité (`conjugaison-n5-rapidite`)

Demande de Fred (23 déc. 2026) : un entraînement de vitesse **à côté** de la page `conjugaison-n5` (liens dans son haut de page, son mode d'emploi et avant son mur ; fiche « Rapidité » sur l'accueil). Un verbe à la forme du dictionnaire au centre de l'écran, une consigne (« Conjugue au passé poli »), un champ réponse en dessous.

- **Saisie** : hiragana, kanji ou **Hepburn** (romaji converti en kana dans le navigateur ; Kunrei accepté : `si`, `tu`, `hu` ; `n`, `nn` ou `n'` pour ん ; consonne doublée pour っ). Un aperçu « → たべません » s'affiche sous le champ tant qu'il y a des lettres latines. Lettres que le Hepburn ne lit pas : erreur de saisie, pas une réponse.
- **Entrée** valide. **Faux** : texte en rouge (barré, pour ne pas dépendre de la couleur), secousse du champ, on reste sur le verbe, avec le rappel ciblé de la leçon (`diagConj`). Le texte faux est sélectionné : la frappe suivante le remplace, saisie japonaise comprise. Entrée sur le texte faux inchangé vaut une Entrée sur champ vide.
- **Entrée sur un champ vide** : erreur de saisie (secousse, rien n'est compté, barre du délai). **Deux Entrée à moins de 1,2 s** (`DOUBLE` dans `rapidite.js`) : « je ne sais pas », la réponse et la règle s'affichent dans le bandeau du verbe précédent, le verbe suivant arrive.
- **0** termine la série (aussi `0` à la position du chiffre en AZERTY, et `０` tapé en saisie japonaise) : bilan (verbes, du premier coup, temps moyen et médian, suite sans faute, par forme, erreurs avec la règle, les plus lents, records). Au bilan, Entrée recommence et `R` revoit les erreurs de la série. Ces touches de la page marchent même raccourcis coupés : c'est l'exercice lui-même.
- **Réglages** gardés : formes (8, raccourcis toutes, neutres, polies), familles (godan, faux ichidan, ichidan, する et 来る), durée (sans fin, 1 min, 3 min, 20 ou 50 verbes), furigana, terminaison affichée ou masquée (masquée : ないです, なかったです acceptés).
- **Tirage** : une case famille × forme pondérée comme dans la leçon (niveau, pas encore vue, à revoir) et par la lenteur (temps moyen de la case comparé à la moyenne) ; un verbe raté revient 4 à 6 verbes plus loin dans la série. Un onglet caché ne compte pas dans les temps ; un temps est plafonné à 60 s.
- **Mémoire** : clé `gram-conjugaison-n5-rapidite-v1`, compétences `forme:famille` (mêmes noms que la carte de la leçon, mais propres à cette page), erreurs, jours. Temps moyen par case (`set.vit`) et 60 dernières séries (`set.series`) sont dans les réglages, donc dans l'export ; ils sont oubliés après « Effacer cette page » (comparés à `meta.raz`). La carte de maîtrise devient « Carte de vitesse » (temps moyen en secondes ; clic = série ciblée).
- **Fichiers** : `src/pages/conjugaison-n5-rapidite.astro`, `src/lecons/conjugaison-n5/rapidite.js`, `src/styles/rapidite.css` (passé à `Base`). Les verbes, les explications et le diagnostic sont dans `src/lecons/conjugaison-n5/langue.js`, importé par `donnees.js` (la leçon) et par `rapidite.js` : ajouter un verbe là le fait apparaître dans les deux pages (et demande de compléter `tests/donnees/conjugaison-n5.json`).
- **Vues** posées sur `<html data-rapidite>` (`reglages`, `course`, `bilan`). Pendant une série, seule la série est affichée et remplit exactement la zone utile (fenêtre moins le pied d'état) aux dix affichages ; la barre du haut est cachée.
- **Nouveau design** : barre du haut avec deux onglets, « S'entraîner » (réglages, série, bilan) et « Progression » (`#progression` : la vue `Progression.astro` des pages de leçon, puis les séries et records). **Le champ ne bouge pas** pendant une série : au-dessus de lui, les hauteurs sont réservées (compteurs, verbe, sens, consigne) ; ce qui varie (aperçu, message, réponse précédente) est dessous (`tests/rapidite.spec.js`). `clavier.js` reconnaît la page à `#vue-course` (mode INSERTION dans le champ grâce à `[data-insertion]`, aide propre, `gg`, `G`, `d`, `u`, `i`).

## Navigation au clavier (façon vim)

Toutes les entrées démarrent `clavier.js` (par `demarrerSocle`) et `Base.astro` charge `clavier.css` : une nouvelle page en profite sans rien faire. Le script ne dépend d'aucun moteur, il agit sur le DOM commun (`.drill`, `.card`, `.opts`, `.tiles`, `button.b` = Vérifier, `button.b.ghost` = Indice, `button.b.quiet` = Voir la réponse, `.more` = Nouvelle série, `nav.bar`, `#mur`, `#carte-maitrise`, `#stats-memoire`, `#seg-furi`, `#reprendre`, `#btn-reviser`). Un nouveau moteur qui garde ces classes est donc pris en charge tel quel.

**Désactivée par défaut, à activer soi-même** (choix de Fred, 11 déc. 2026) : l'interrupteur « Raccourcis : oui / non » du pied d'état l'active ou la coupe. Le choix est gardé dans ce navigateur (`localStorage` « japonais-clavier » = `oui` quand c'est activé ; sans cette entrée, c'est coupé), vaut pour toutes les pages et suit les autres onglets ouverts. Tant que c'est coupé, aucune touche n'agit (pas même `?`), le pied affiche le mode `DÉSACTIVÉ` (gris), et le bouton `? Aide` reste cliquable. « Effacer tout le site » ne touche pas à ce réglage. `controle-ergonomie.cjs` active les raccourcis avant d'ouvrir l'aide avec `?`.

**Schéma vim** (demande de Fred, 10 déc. 2026) : un **mode normal**, où chaque touche est une commande, et un **mode insertion** dans un champ de réponse (`i`), d'où `Échap` ou `Ctrl` + `[` ressortent. Le pied d'état (voir plus bas) affiche le mode en cours, `NORMAL` ou `INSERTION`, et à droite le préfixe en attente (`g`, `z`, `[`, `]`, annulé après 1,5 s ou par `Échap`), comme `showcmd`. Le mur est la fin de la page (`G`), et les chiffres répondent aux QCM, donc pas de compteur devant un mouvement.

**Refonte des mouvements** (demande de Fred, 11 déc. 2026, une fois les six affichages fixés) : `h` `j` `k` `l` ne bougent qu'entre **petits éléments** (les exercices, et les fiches sur l'accueil), **selon la disposition réelle à l'écran** ; les blocs et les sections ont les mouvements de paragraphe et de section de vim.

- **Spatial** (`spatial()` dans `clavier.js`) : une rangée = les éléments dont le haut est à moins de 8 px l'un de l'autre. `h` / `l` : voisin dans la même rangée ; rien s'il n'y a qu'un élément par rangée (demi-14", mur étroit…) et arrêt au bord, comme vim (pas de retour à la ligne). `j` / `k` : rangée suivante / précédente, élément le plus proche en colonne ; on passe ainsi d'une série à la suivante. Sans exercice actif à l'écran, `h` `j` `k` `l` prennent le premier exercice visible (ou, juste après un saut de bloc ou de section, le premier qui suit).
- **Ordre de lecture** : `w` / `b` (le mot suivant / précédent de vim) passent à l'exercice suivant / précédent dans l'ordre du document, ce que faisaient `j` / `k` avant.
- **Blocs** (`}` / `{`, les paragraphes de vim) : mode d'emploi, cours, nuances, chaque série, synthèse, mur ; une section sans `.cours` ni `.nuances` compte entière. `{` au milieu d'un bloc revient à son début. En pleine largeur, cours et série sont côte à côte : `}` passe de l'un à l'autre.
- **Sections** (`]]` / `[[`) : thème suivant / précédent (anciennement `l` / `h`) ; `[[` au milieu d'un thème revient à son début. **Séries** (`]s` / `[s`) : série suivante / précédente, son premier exercice actif.
- **AltGr** : en AZERTY, `{` `}` `[` `]` demandent AltGr, que le navigateur voit comme `Ctrl` + `Alt`. Ces quatre signes, et eux seuls, sont acceptés avec `Ctrl` + `Alt`, et lus par caractère avant les chiffres (AltGr + 4 = `{`). `(` et `)` ne sont pas utilisés : en AZERTY ce sont les touches des chiffres 5 et 6, qui répondent aux QCM.

**Page de leçon en refonte** : mêmes touches et même sens, adaptés aux trois vues (`src/interface/lecon/clavier.js`, qui a sa propre liste `AIDE`). Un par un, `h` `k` reculent d'un exercice et `j` `l` avancent ; en grille, ils suivent la disposition. `]s` `[s` : thème voisin, sur son exercice (filtre de thème voisin dans S'entraîner). `]]` `[[` : thème voisin, sur son titre. `Maj` + `G` : S'entraîner. `c` et `s` : carte et statistiques, dans Progression. En plus : `g` `t` / `g` `T` changent de vue, `o` passe d'application à nuances, `v` bascule un par un ou grille. Le tableau ci-dessous vaut pour les autres pages.

| Touche | Action |
|---|---|
| `h` / `j` / `k` / `l` | Exercice à gauche / en dessous / au-dessus / à droite, selon la disposition à l'écran (en mode normal, même sur un champ : `i` pour écrire) |
| `w` / `b` | Exercice suivant / précédent dans l'ordre de lecture |
| `Maj` + `H` / `M` / `L` | Exercice en haut / au milieu / en bas de l'écran |
| `n` / `Maj` + `N` | Exercice suivant / précédent pas encore fait (comme la recherche suivante de vim) |
| `0` / `$` | Premier / dernier exercice de la série en cours |
| `z` `z` | Centrer l'exercice en cours |
| `}` / `{` | Bloc suivant / précédent : mode d'emploi, cours, nuances, série, synthèse (au milieu d'un bloc, `{` revient à son début) |
| `]` `]` / `[` `[` | Thème suivant / précédent (au milieu d'un thème, `[[` revient à son début) |
| `]` `s` / `[` `s` | Série d'exercices suivante / précédente, son premier exercice actif |
| `g` `g` / `Maj` + `G` | Haut de page (tableau de bord) / le mur, en bas |
| `d` / `u` | Demi-écran vers le bas / le haut (comme `Ctrl` + `d` / `Ctrl` + `u`, sans `Ctrl` pour laisser le navigateur) |
| `g` `l`, `g` `h` | Début de la leçon, accueil du site |
| `p` | Reprendre où tu t'étais arrêté à la dernière visite |
| `i` (ou `a`) | Mode insertion : écrire dans le champ de l'exercice |
| `g` `i` | Prochain champ pas encore rempli, en mode insertion |
| `Échap`, `Ctrl` + `[` | Sortir du champ (le focus passe sur l'exercice). Si un mot japonais est en cours de saisie, le premier `Échap` l'annule (c'est l'IME qui le reçoit) et le second sort du champ |
| `1` à `9` | Réponse n d'un QCM, ou morceau n d'une phrase à remettre en ordre (numéros affichés sur l'exercice actif) |
| `x` (ou `Retour arrière`) | Ordre : reprendre le dernier morceau posé |
| `Entrée` | Écrire dans le champ, vérifier (ordre) ; sur un exercice fini : le suivant pas encore fait |
| `Maj` + `K` | Indice (`K` = l'aide sur le mot sous le curseur, dans vim) |
| `Maj` + `R` | Voir la réponse (compte comme une erreur) |
| `Maj` + `O` | Nouvelle série, ou nouveau mur |
| `r` | Réviser mes erreurs (le mur ne garde que les exercices ratés pas encore revus) |
| `f`, `c`, `s` | Furigana (au-delà du niveau, partout, aucun), carte de maîtrise, statistiques et erreurs |
| `?` | Aide des raccourcis (aussi : bouton « ? Aide » à droite du pied d'état) ; dans l'aide, `j` `k` `d` `u` `G` la font défiler |
| Accueil : `h` `j` `k` `l`, `w`/`b`, `g` `g`, `Maj` + `G`, `1` à `9`, `p` | Fiche à gauche, en dessous, au-dessus, à droite ; suivante, précédente dans l'ordre ; première, dernière ; ouvrir la page n ; reprendre la dernière page |

Règles à garder si on modifie `clavier.js` :

- **Saisie japonaise d'abord.** Aucun raccourci pendant une composition IME (`isComposing`, `keyCode` 229), dans un champ (seuls `Échap` et `Ctrl` + `[` en ressortent), ni avec `Ctrl`, `Alt` ou `Cmd` (raccourcis du navigateur), sauf AltGr pour `{` `}` `[` `]`. `Entrée` et `Espace` gardent leur rôle sur un bouton ou un lien qui a le focus.
- Les chiffres sont lus par position de touche (`e.code`) : ils marchent en AZERTY sans `Maj`, en QWERTY et en JIS. `$` est lu par caractère (en QWERTY et JIS, c'est `Maj` + `4`).
- **Seuls `i`, `a`, `g` `i` et `Entrée` sur un champ passent en mode insertion.** Un mouvement (`h` `j` `k` `l`, `w`, `b`, `n`, `0`, `$`, `Maj` + `H` `M` `L`, `]s`, `Entrée` sur un exercice fini, `Maj` + `K`…) laisse toujours le focus sur l'exercice : sinon la touche suivante s'écrit dans le champ (bug signalé par Fred le 10 déc. 2026 : `Échap` puis `j` `j` écrivait « j » dans l'exercice suivant).
- Une touche simple ne doit rien détruire : les actions qui effacent ou comptent une erreur (`Maj` + `R`, `Maj` + `O`) demandent `Maj`.
- Le mode du pied d'état est toujours affiché (un clic dans un champ passe aussi en INSERTION). L'exercice actif et les numéros ne s'affichent qu'en « mode clavier » (classe `clavier` sur `<html>`, retirée au premier clic de souris).
- L'aide doit tenir sans défiler aux dix affichages, **à la hauteur utile réelle** (900 px pour les écrans 1080, 1260 pour les écrans 1440 : environ 47 rem au 14" et au 24") : jusqu'à quatre colonnes en plein écran, deux en demi-écran où un groupe peut continuer dans la colonne suivante (`clavier.css`). Garder des descriptions courtes, une touche et son inverse sur la même ligne (« `w` suivant ; `b` : précédent »), et pas plus de dix lignes par groupe. Le cas le plus juste est le demi-14" à 150 % (≈39 × 43 rem, marges et interligne resserrés par `@media (max-height:50rem)` dans `clavier.css`) ; `controle-ergonomie.cjs` le mesure. L'en-tête de l'aide affiche la taille de la zone d'affichage de la fenêtre (pour vérifier la hauteur utile, voir « Hauteur utile »).
- Les mouvements visent la **zone utile** : entre la barre de thèmes collante (`hautUtile()`) et le pied d'état (`basUtile()`). `d` / `u` font défiler de la moitié de cette zone.
- Pour ajouter un raccourci : une ligne dans `AIDE` (l'aide se fabrique à partir de cette liste) et un cas dans `agir()` (une touche) ou `SUITES` (deux touches, préfixe `g`, `z`, `[` ou `]`), puis mettre à jour le tableau ci-dessus.

Contrôle : après `npm run build`, activer l'interrupteur « Raccourcis » du pied, puis parcourir une page au clavier seul, en plein écran (deux exercices par rangée) et au demi-14" (un seul) : `]s`, `l`, `j`, `h`, `k`, `w`, `}`, `]]`, `1`-`9`, `Entrée`, `n`, `g` `i`, `Échap`, `Maj` + `G`, `?`) et vérifier qu'écrire « jkgG » dans un champ, en romaji comme en kana, ne déclenche rien.

## Pied d'état façon vim

Demande de Fred (11 déc. 2026) : un pied collant sur **tout le site**, comme la ligne d'état de vim, qui servira aussi à de futurs usages. Il est écrit dans `Base.astro` (`#pied-etat`), donc présent sur l'accueil et sur toute page future ; `outils/verifier-barriere.cjs` refuse une page qui ne le porte pas.

| Zone | Contenu |
|---|---|
| Gauche | Mode : `NORMAL` (jaune), `INSERTION` (bleu) ou `DÉSACTIVÉ` (gris, raccourcis coupés), tenu à jour par `clavier.js` ; nom de la page (son `id`, ou `accueil`), comme le nom du fichier dans vim |
| Centre | Libre, pour de futurs usages |
| Droite | Commande en attente (`g`, `z`) ; position dans la page (`Haut`, `Bas`, `Tout` ou un pourcentage, comme vim) ; interrupteur « Raccourcis : oui / non » (navigation au clavier, coupée par défaut) ; bouton `? Aide` (aide des raccourcis) |

- **Rien n'est caché dessous** : sa hauteur (1,75 rem, une ligne) est publiée dans `--pied-h` ; le corps garde cette marge en bas, `scroll-padding-bottom` arrête le défilement au-dessus, et les mouvements clavier comptent avec (`basUtile()`).
- **Barrière** : tant que la clé n'a pas été donnée, `barriere.css` cache tout le corps, pied compris ; il n'apparaît qu'après la clé.
- **Ajouter quelque chose** : `PiedEtat.ajouter("nom", élément ou texte, "gauche" | "centre" | "droite")` (à droite, l'élément se place avant la position et l'aide), `PiedEtat.retirer("nom")`. Autres fonctions : `PiedEtat.mode("normal" | "insertion")`, `PiedEtat.commande("g")`, `PiedEtat.hauteur()`. Garder une seule ligne, des textes courts, et les couleurs existantes.
- Très étroit (moins de 40 rem en `@media`, reflow 320 px) : seuls le mode, l'interrupteur (« oui » / « non ») et l'aide restent. À l'impression, il disparaît.

## Clé d'accès (barrière, pas un chiffrement)

Demande de Fred (11 déc. 2026) : **limiter l'audience**, rien de plus. Rien n'est confidentiel ; le contenu reste en clair dans le dépôt public et dans les pages publiées, et quiconque veut vraiment le lire peut télécharger le site et retirer la barrière de son côté. C'est accepté.

- `src/cle.js` contient seulement `EMPREINTE_CLE` : le SHA-256 (hexadécimal, 64 caractères) de la clé, après normalisation Unicode NFC et suppression des espaces des bords. Vide = pas de barrière (rien n'est ajouté aux pages). **La clé elle-même n'est jamais écrite dans le dépôt.**
- `Base.astro` pose `<html class="verrou">` et charge `barriere.js` puis `barriere.css` dans `<head>`, avant le corps : le contenu est caché (`visibility:hidden`, la page reste mise en page normalement pour les moteurs) et seule la fenêtre de la clé s'affiche. Pas de flash de contenu.
- Le navigateur hache la clé tapée (Web Crypto, SHA-256) et la compare à l'empreinte. Bonne clé : l'empreinte est gardée dans `localStorage` (`japonais-cle`), la page s'ouvre tout de suite, et toutes les autres pages s'ouvrent directement. Changer l'empreinte redemande la clé partout. « Effacer tout le site » ne touche pas à cette entrée.
- Une page téléchargée (`file://`) demande la clé une fois. Il faut `https`, `localhost` ou `file://` (Web Crypto) ; sur une adresse en `http` simple, la fenêtre le dit.
- Tant que c'est verrouillé, `clavier.js` ne fait rien (la clé s'écrit librement, une lettre tapée hors du champ y ramène) et le chronomètre de `memoire.js` ne compte pas.
- **Toutes les pages sont protégées, accueil compris, et toute page ajoutée plus tard** (demande de Fred, 11 déc. 2026) : la barrière vit dans `Base.astro`, donc une page doit **toujours** utiliser `Base` (directement ou par `PageEntrainement`). `outils/verifier-barriere.cjs` (`npm run verifier-barriere`, lancé par la CI après le build) refuse toute page de `dist/` sans `<html class="verrou">`, sans la fenêtre de la clé ou sans l'empreinte en cours.
- Les outils de contrôle (`captures-ecrans.cjs`, `controle-ergonomie.cjs`) ouvrent les pages comme avec la clé (`outils/deverrouiller.cjs`) ; `VERROU=1` devant la commande garde la barrière pour la contrôler elle-même.
- **Seule exception : les pages publiques hors site** (demande de Fred, 26 déc. 2026). Ce sont des fichiers HTML autonomes posés dans `public/<dossier>/…/index.html`, copiés tels quels par Astro, sans `Base`, sans clé ni pied d'état. Exemple : `public/livraison/rack-500-ac/index.html` (page pour un livreur), en ligne sur https://fredericcj.github.io/japonais/livraison/rack-500-ac/. Le dossier de premier niveau doit figurer dans `HORS_SITE` de `outils/verifier-barriere.cjs` ; en échange, ce contrôle refuse toute page du site qui contiendrait un lien vers ces dossiers : rien ne doit les référencer.

**Définir ou changer la clé :**

```sh
npm run cle                                   # demande la clé deux fois, sans l'afficher, écrit l'empreinte
printf '%s' 'ma clé' | npm run cle            # même chose depuis l'entrée standard
npm run cle -- --empreinte <64 caractères>    # empreinte déjà calculée ailleurs
npm run cle -- --aucune                       # retirer la barrière
```

Empreinte à la main, sans Node : `printf '%s' 'ma clé' | sha256sum` (Linux) ou `| shasum -a 256` (macOS). Puis commit de `src/cle.js` et push sur `main` : le site republié demande la nouvelle clé.

## Mémoire, statistiques et sauvegarde

Tout est gardé **dans le navigateur** (`localStorage`), par `src/site/memoire.js`, inclus dans le script de chaque page (`Base.astro` lui donne `window.SITE`, la liste des pages du catalogue). Rien n'est envoyé nulle part : la progression est propre à chaque navigateur et à chaque appareil (choix de Fred, 10 déc. 2026). L'ancienne synchronisation avec le compte Claude (artifacts) est supprimée : elle ne marchait pas sur GitHub Pages.

**Une clé par page** : `gram-<id>-v1` (`n5-conjugaison-v1` et `n5-modalites-v1` pour les deux premières pages, clés d'origine gardées pour ne rien perdre). Contenu :

| Champ | Contenu |
|---|---|
| `sk[compétence]` | `[niveau 0-5, réponses, justes du premier coup, dernier jour, heure de la dernière erreur, réussites depuis]`. Juste du premier coup +1, faux −2, aidé ±0. Les cases de la carte sont des compétences `@ligne\|colonne` (`forme:famille` pour `conjugaison-n5`). |
| `days["AAAA-MM-JJ"]` | `[réponses, justes du premier coup, secondes d'activité]` (temps compté par tranches de 15 s, page visible et action dans les 2 dernières minutes) |
| `err` | 150 dernières erreurs : compétence, thème, question, ta réponse, bonne réponse (furigana gardés), heure |
| `meta` | `vu` (dernière visite), `pos` (section et position de lecture), `m` (maîtrise en %, affichée sur l'accueil) |
| `set` | Réglages de la page (furigana, forme affichée) |

**Ce que voit Fred :**

- **Tableau de bord de chaque page** : réponses du jour (taux de réussite, temps), jours de suite (record, total de jours), réponses au total, exercices à revoir avec le bouton **Réviser mes erreurs**. Panneau repliable **Statistiques, erreurs et sauvegarde** : calendrier d'activité de 18 semaines, chiffres (série, record, temps total, réussite globale, meilleure journée), 12 dernières erreurs (question, ta réponse, bonne réponse, « à revoir » ou « ✓ revu »), export et import.
- **Erreurs à revoir** : un exercice raté (ou réussi avec aide) est « à revoir » jusqu'à deux réussites du premier coup. Il revient plus souvent dans toutes les séries (poids +30), et « Réviser mes erreurs » (touche `r`) remplit le mur avec ces seuls exercices (refabriqués : les exercices générés changent de mots).
- **Reprise** : la page retient la section et la position de lecture ; à la visite suivante, le bouton « Reprendre : <section> » (touche `p`) y ramène.
- **Accueil** : tableau de bord de toutes les pages (compteurs, calendrier de 26 semaines), « Reprendre » vers la dernière page ouverte, et sur chaque fiche : maîtrise, réponses, taux, exercices à revoir, dernière visite.
- **Export, import, effacement : global et par page** (demande de Fred, 10 déc. 2026). Chaque action existe pour **une page** et pour **tout le site** (toutes les pages enregistrées dans ce navigateur) :

  | | Une page | Tout le site |
  |---|---|---|
  | Sur une page (panneau *Statistiques, erreurs et sauvegarde* → Sauvegarde) | « Exporter cette page », « Effacer cette page » (aussi en bas de page) | « Exporter tout le site », « Effacer tout le site » |
  | Sur l'accueil | Section « Ta progression, page par page » (`#sauvegarde`) : Exporter et Effacer sur chaque ligne | Tableau de bord : « Exporter tout le site », « Effacer tout le site » |

  Fichier : `japonais-progression-<id>-AAAA-MM-JJ.json` (une page) ou `japonais-progression-site-AAAA-MM-JJ.json`, même format (`format`, `version`, `portee`, `pages`). **Importer** (page et accueil) accepte les deux et **fusionne** chaque page du fichier (par compétence, l'état le plus avancé ; par jour, le maximum ; erreurs réunies) : importer deux fois ne compte rien en double. C'est le moyen de passer d'un navigateur ou d'un appareil à l'autre, ou vers une page téléchargée (ouverte en `file://`, elle a sa propre mémoire).
- **Effacement** : deux clics (le bouton devient « Confirmer l'effacement » pendant 6 s), réglages gardés. L'état effacé garde la date de l'effacement (`meta.raz`) : un onglet déjà ouvert sur cette page repart de zéro aussitôt (événement `storage`) au lieu de réécrire l'ancienne progression, alors qu'un fichier exporté avant l'effacement peut toujours être réimporté.
- Boutons dans le HTML : `data-exporter="<id>"` ou `"site"`, `data-effacer="<id>"` ou `"site"`, `input[type=file]`, et une zone `.donnees-msg` (`role="status"`) dans le même bloc ; `brancherDonnees(bloc)` de `memoire.js` les relie.
- Si le navigateur refuse l'enregistrement (navigation privée stricte, mémoire pleine), le bas du tableau de bord le dit en rouge.

**Brancher un moteur** (déjà fait dans `src/interface/page.js` et `rapidite.js` ; un nouveau moteur doit faire pareil) :

```js
import * as MEM from "../site/memoire.js";                // importable sous Node (rien n'y est gardé)
S=MEM.charger(id,{furi:"connu",hint:1});                 // état complet, réglages par défaut
MEM.noter(S,[compétence,"@"+case],score);                // à chaque réponse : 1, 0.5 ou 0
if(score<1) MEM.erreur(S,compétence,carte);              // lit la carte corrigée (.q, input.ans, .opts .wrong/.right, « Réponse : » dans .fb)
MEM.ecrire(id,S);
MEM.du(S,compétence)                                     // dans le poids du tirage
MEM.brancher({id,S,reviser:compétences=>nbExercices,rafraichir:renderDash,
  reinitialiser:()=>{/* séries à refaire après un effacement */}}); // une fois la page construite
MEM.maitrise(S,0..1); MEM.tableau();                     // dans renderDash
```

Le tableau de bord (`TableauDeBord.astro`) porte les identifiants que remplit la mémoire : `n-today`, `n-serie`, `n-total`, `n-revoir` (et leurs `-sub`), `btn-reviser`, `stats-memoire`, `calendrier`, `chiffres`, `liste-erreurs`, `donnees-page`, `sync` ; le haut de page (`EnTete.astro`) porte `#reprendre`. La carte de maîtrise colore chaque case et un clic lance une série ciblée.

Le bouton `#reset` du pied de page et tous les boutons de sauvegarde sont gérés par la mémoire : un moteur n'écrit plus de code d'effacement.

Contrôle après modification : répondre faux à quelques exercices, recharger (compteurs, « à revoir », reprise), cliquer « Réviser mes erreurs », exporter une page puis le site, effacer une page (les autres restent intactes, un onglet ouvert sur elle suit), tout effacer, réimporter : les totaux reviennent à l'identique.

## Furigana

`niveau: "N5"` : furigana sur les kanji hors liste N5. `niveau: "N4"` (ou N3, N2) : hors listes N5 et N4. Pour N3 et N2, ajouter les kanji supposés connus dans `kanjiConnus`, sinon ils gardent leurs furigana. Quelques lectures inattendues d'un kanji connu (行う, 外す, 間に合う…) gardent aussi les leurs : liste `LECTURES_A_PART` de `src/moteur/texte.js`. Fred peut toujours choisir « partout » ou « aucun ».

## Écrans et design (règles permanentes de Fred)

**Six affichages, sans mise à l'échelle, toute la largeur utilisée, lisibilité maximale.** Fred travaille souvent avec le navigateur sur une moitié d'écran : chaque écran compte donc deux fois, en plein écran et en demi-écran. S'y ajoutent quatre affichages avec Windows à 150 % (14" et 27", plein et demi-écran, voir « Windows à 150 % » plus bas) : **dix affichages** en tout.

| Écran | Définition | Taille de base |
|---|---|---|
| Portable 14", 3:2 | 2160 × 1440 (185 ppp, ~50 cm) | 27 px |
| Moniteur 27", 16:9 | 2560 × 1440 (109 ppp, ~70 cm) | 24 px |
| Moniteur 24", 16:9 | 1920 × 1080 (92 ppp, ~65 cm) | 19 px |
| Moitié du 14" (fenêtre de 1080 px, ~1063 px utiles ≈ 39 rem) | 2160 × 1440 | 27 px |
| Moitié du 27" (fenêtre de 1280 px, ~1263 px utiles ≈ 53 rem) | 2560 × 1440 | 24 px |
| Moitié du 24" (fenêtre de 960 px, ~943 px utiles ≈ 50 rem) | 1920 × 1080 | 19 px |

- Le script de tête (`Base.astro`) reconnaît l'écran par sa définition physique (`screen` × `devicePixelRatio`) et pose `<html data-ecran="14|27|24">`. Tout est en `rem`.
- **Demi-écran** (règles de Fred, 10 déc. 2026 pour le 27", 11 déc. 2026 pour le 14" et le 24") : même taille de base qu'en plein écran de cet écran. Un seul bloc d'`atelier.css`, `@media (min-width:50rem) and (max-width:82rem)` (fenêtre de 800 à 1312 px ; dans une requête `@media`, 1 rem = 16 px), placé après le bloc 62 rem pour l'emporter : haut de page sur une colonne (titre, chapeau, actions, puis tableau de bord sur toute la largeur, quatre compteurs sur une ligne, barres et réglages côte à côte), barre de thèmes qui va à la ligne au lieu de défiler (chaque ligne remplit la largeur, sauf la dernière) et ancres décalées de sa hauteur (`--nav-h`), mode d'emploi sur deux colonnes, chaque bloc cours ou nuances suivi de sa série. Le demi-24" a ses cartes sur deux colonnes comme le demi-27" ; le demi-14", le plus étroit en rem, sur une colonne.
- **Le plus étroit en rem** (demi-14", ou un zoom fort) : `@container page (max-width:44rem)` imbriqué dans ce bloc (dans une requête `@container`, 1 rem = la vraie taille de base). Mêmes tailles de texte, seulement des marges, cadres et cellules de tableau resserrés.
- Ne jamais ajouter de règle de mise en page qui ne vaille qu'en plein écran sans regarder les trois demi-écrans, et inversement.

### Hauteur utile (règle de Fred, 11 déc. 2026)

La hauteur qui compte n'est pas celle de l'écran mais celle de la **zone d'affichage** du navigateur. Conditions : Windows 11, mise à l'échelle 100 %, barre des tâches par défaut en bas, Chrome, Edge ou Firefox avec leurs réglages par défaut, **onglets, barre d'adresse et barre de favoris affichés**, fenêtre maximisée ou ancrée sur une moitié d'écran. La cible de conception est l'**infimum** des zones d'affichage (la plus grande zone contenue dans toutes, pour l'ordre « plus petit en largeur et en hauteur ») : **943 × 900 px**. Tout doit être pensé pour elle.

| Élément (px CSS à 100 %) | Chrome | Edge | Firefox | Source |
|---|---|---|---|---|
| Barre des tâches de Windows 11 | 48 | 48 | 48 | Taille par défaut de Windows 11 à 100 % |
| Onglets | 40 (41, dont 1 qui chevauche la barre d'adresse) | ≈ 40 | ≈ 44 (onglet 36 + marges 2 × 4) | Chromium `layout_constants.cc` (`kTabHeight` 34 + 1, `kTabStripPadding` 6) ; Firefox, thème Proton |
| Barre d'adresse | 46 (bouton 34 + marges 2 × 6) | ≈ 40 à 46 | ≈ 40 | Chromium (`kToolbarButtonHeight` 34, `TOOLBAR_INTERIOR_MARGIN` 6) ; Proton |
| Barre de favoris | 34 (bouton 28 + marge 6) | ≈ 30 à 34 | ≈ 28 | Chromium (`kBookmarkBarHeight`) ; Proton |
| Filet sous l'interface | 1 | 1 | 1 | |
| **Zone d'affichage, fenêtre maximisée sur 1080** | **≈ 911** | **≈ 905 à 915** | **≈ 919** | 1080 − 48 − interface |
| Fenêtre ancrée sur une moitié (non maximisée : bande de saisie au-dessus des onglets, ≈ 8 à 9 px) | ≈ 902 | ≈ 897 à 906 | ≈ 911 | |

Les mesures publiques concordent : la zone d'affichage la plus fréquente sur ordinateur est 1920 × 920 (screensize.net, relevés arrondis à 40 px près). Edge n'a pas de constantes publiques : ses valeurs sont estimées d'après Chromium, dont il dérive.

**Règle retenue** : budget de **48 + 132 = 180 px** retiré de la hauteur de l'écran, qui couvre Chrome ancré et une marge pour Edge. Écrans 1080 (24") : **900 px** de haut ; écrans 1440 (14", 27") : **1260 px**. Ces valeurs sont dans `outils/affichages.cjs`, utilisé par `captures-ecrans.cjs` et `controle-ergonomie.cjs` (anciennement 1440 et 1080, soit la hauteur de l'écran, et 1290 / 930 pour les demi-écrans).

| Affichage | Zone d'affichage contrôlée | En rem | Moins la barre de thèmes et le pied d'état |
|---|---|---|---|
| 14" plein / demi | 2160 / 1063 × 1260 | 80 / 39 × 46,7 | ≈ 1130 / 1030 à 1090 px |
| 27" plein / demi | 2560 / 1263 × 1260 | 107 / 53 × 52,5 | ≈ 1140 / 1090 à 1150 px |
| 24" plein / demi | 1920 / 943 × 900 | 101 / 50 × 47,4 | ≈ 806 / 781 px |

**Vérifier sur une vraie machine** : ouvrir l'aide (`?`), l'en-tête affiche « Fenêtre L × H » ; ou taper `innerWidth + " × " + innerHeight` dans la console (F12). Si un navigateur donne moins de 900 sur un écran 1080 (ou moins de 1260 sur un 1440), baisser `INTERFACE_NAVIGATEUR` dans `outils/affichages.cjs` et refaire les contrôles.

**Ce qui est optimisé pour cette hauteur** :
- l'aide « ? » tient sans défiler aux dix affichages (quatre colonnes en plein écran ; en demi-écran, groupes qui continuent d'une colonne à l'autre) ;
- sur les écrans 1080 (`@media (max-height:60rem)`, soit une zone d'au plus 960 px), les lignes de la barre de thèmes passent de 2,6 à 2,15 rem : au demi-24", la barre fait 86 px au lieu de 103 ;
- chaque exercice tient entier dans la zone utile (le plus haut : ≈ 640 px au 24" pour 781 à 806 px utiles) ;
- le pied d'état ne prend que 1,75 rem (33 px au 24", moins de 4 % de la hauteur).
Toute nouvelle règle de mise en page se contrôle à ces hauteurs : un élément qui doit se lire d'un coup d'œil (exercice, fenêtre, aide) doit tenir dans la zone utile.
- Pleine largeur : haut de page sur deux colonnes (titre et actions, tableau de bord), barre de thèmes collante, puis chaque bloc « cours + série » et « nuances + série » sur deux colonnes (`src/interface/colonnes.js` : la série doit être le **dernier enfant** de `.cours` ou de `.nuances`).

### Windows à 150 % (demande de Fred, 12 déc. 2026)

Quatre affichages de plus, pour le 14" et le 27" avec la **mise à l'échelle de Windows à 150 %** (réglage recommandé par Windows pour ces écrans) : plein écran et demi-écran. Un pixel CSS vaut alors 1,5 pixel réel : l'écran 2160 × 1440 devient 1440 × 960 px CSS, le 2560 × 1440 devient 1707 × 960. Le 24" à 150 % n'est pas visé (il garde le comportement d'avant).

**Taille du texte (choix de Fred)** : la **même taille réelle qu'à 100 %**. Le script de tête (`Base.astro`) reconnaît l'écran physique (`screen` × `devicePixelRatio`, à 2 px près, car 1707 × 1,5 = 2560,5) et pose `data-echelle="150"` quand `devicePixelRatio` vaut 1,5 sur le 14" ou le 27" ; `style.css` divise alors la base par 1,5 : **18 px CSS au 14"** (27 réels), **16 px CSS au 27"** (24 réels). La largeur en rem est donc la même qu'à 100 % et la mise en page aussi ; seule la hauteur baisse, parce que la barre des tâches et l'interface du navigateur grandissent avec l'échelle (même budget de 180 px CSS, soit 270 px réels).

| Affichage | Zone d'affichage (px CSS) | Base | En rem | Zone utile mesurée (sans barre de thèmes ni pied) |
|---|---|---|---|---|
| `14@150` 14" plein | 1440 × 780 | 18 px | 80 × 43,3 | ≈ 690 px |
| `27@150` 27" plein | 1707 × 780 | 16 px | 107 × 48,8 | ≈ 700 px |
| `27d@150` moitié du 27" | 836 × 780 (fenêtre de 853) | 16 px | 52 × 48,8 | ≈ 680 à 715 px |
| `14d@150` moitié du 14" | 703 × 780 (fenêtre de 720) | 18 px | 39 × 43,3 | ≈ 620 à 665 px |

L'infimum en rem des dix affichages est maintenant **39 × 43,3 rem** (largeur du demi-14", hauteur du 14" à 150 %) : c'est la cible la plus juste.

**Ce qui change dans le style** (sans effet à 100 % : les captures avant et après des six affichages à 100 % ont la même géométrie, élément par élément, sur les sept pages) :
- **Demi-14" à 150 %** : 703 px CSS seulement, sous le seuil de 800 px du bloc « Demi-écran ». À 1,5 dppx (`resolution`), ce bloc commence à 688 px (43 rem à 16 px), dans `atelier.css` et `clavier.css`, et le bloc des téléphones (48 rem) s'arrête à 687 px. Sinon la page passait en mise en page de téléphone, texte forcé à 16 px.
- **Plein écran bas** (`@media (max-height:50rem) and (min-width:82.01rem)`, zone d'au plus 800 px CSS de haut) : marges du haut de page et espacements du tableau de bord resserrés (environ 4 rem gagnés), pour que la barre de thèmes reste visible au premier écran du 14" à 150 % (sauf sur questions-reponses-n5, dont le haut de page est aussi plus haut que l'écran au 14" à 100 %).
- **Aide « ? » au demi-14" à 150 %** (`@media (max-height:50rem)` + `@container page (max-width:44rem)` dans `clavier.css`) : mêmes tailles de texte, marges et interligne resserrés ; elle tient sans défiler (730 px pour 764).
- La barre de thèmes compacte des zones basses (`max-height:60rem`) s'applique aussi aux deux demi-écrans à 150 %.

**Limite possible (non mesurée)** : si un navigateur compte `screen` en pixels CSS zoomés (Firefox le fait peut-être, à vérifier), un zoom d'exactement 150 % sur un écran à 100 % ressemble à Windows à 150 % : le texte garde alors sa taille réelle d'origine au lieu de grossir. Les autres niveaux de zoom ne sont pas touchés.

**Style atelier (`atelier.css`, prioritaire) :** fond blanc, texte `#101114`, filets noirs, angles droits, étiquettes noires en capitales, tableau de bord encadré avec ombre portée plate, carte de maîtrise repliable, barre de thèmes avec thème courant en noir et progression de lecture, mode d'emploi en étapes numérotées, séries en « établi » (en-tête noir, liseré de couleur de thème, cartes blanches sur fond gris clair `#f3f4f6`). Là où il contredit la directive visuelle (fonds gris clair des séries et du mode d'emploi), le style atelier l'emporte.

**Directive visuelle** (`visual_ergonomics_directive.xml` du projet) pour tout le reste : couleurs fortes et seulement fonctionnelles (`--c1` à `--c8` = thème, toujours avec son nom écrit ; `--accent` = interaction ; `--ok` / `--bad` = juste / faux, toujours avec ✓ / ✗ et un libellé), texte informatif ≥ 7:1, contours de contrôles ≥ 3:1, niveau 0 à 5 écrit dans les cases de la carte, focus clavier visible (anneau bleu `--focus` de 3 px, `clavier.css`), mode « couleurs forcées » lisible. Pas de nouvelle couleur dans une leçon.

**Contrôle avant livraison :** captures aux dix affichages, `controle-ergonomie.cjs` (contraste < 7:1 = 0, erreurs JavaScript = 0 ; aux dix affichages, taille de base attendue, débordement 0, plus haut exercice « tient » et aide « tient sans défiler » ; à 320 px, seuls les liens de la barre de thèmes dépassent, elle défile), puis parcourir un thème, sa section nuances et le mur. Indiquer dans le message de livraison ce qui a été mesuré.
