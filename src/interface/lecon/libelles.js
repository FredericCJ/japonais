// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Textes de la page de leçon (vues, séries, bilan), en français par défaut. Ceux de la correction et des consignes
   restent dans le moteur (src/moteur/libelles.js). page.libelles (donnees.js) remplace les uns comme les autres. */
export function creerTextes({N}){
  const T=Object.assign({
    lecon:"Leçon",entrainement:"S'entraîner",progression:"Progression",modeEmploi:"Mode d'emploi",
    precedent:"Précédent",suivant:"Suivant",themePrecedent:"Thème précédent",themeSuivant:"Thème suivant",
    application:"Application",nuances:"Nuances",exercicePrecedent:"Exercice précédent",exerciceSuivant:"Exercice suivant",
    unParUn:"Un par un",grille:"Grille",affichage:"Affichage des exercices",nouvelle:"Nouvelle série",piste:"Exercices de la série",faits:"Exercices faits",exercicesFaits:"{fait} sur {total} fait{sf}",
    exercice:"Exercice {n}",compteUn:"{n} sur {total} · {juste} juste{s}",compteGrille:"{fait} sur {total} fait{sf} · {juste} juste{s}",
    etats:{juste:"juste",aide:"juste avec de l'aide",faux:"faux",afaire:"à faire",courant:"en cours"},
    choisis:"Choisis une réponse.",refaire:"Refaire",libre:"essai libre, non compté",voirBilan:"Voir le bilan",
    donnee:"Ta réponse :",ecart:"À corriger : {x}.",manque:"Il manque quelque chose.",place:"À déplacer : {x}.",taPhrase:"Ta phrase",morceaux:"Morceaux à placer",
    bilan:"Fin de la série",bilanScore:"{juste} sur {total}",bilanPremier:"juste{s} du premier coup",bilanAide:"{n} avec de l'aide",bilanFaux:"{n} faux",variante:"Variante ajoutée en fin de série.",
    bilanParfait:"Aucune faute.",reprendre:"À reprendre",reviser:"Réviser mes erreurs",ajouter:"Ajouter 20 exercices",ajouterCible:"Ajouter 12 exercices",poser:"Pose les morceaux dans l'ordre.",
    versNuances:"Continuer : les nuances",versTheme:"Continuer : {nom}",
    revenir:"Revenir à ma série",titreCible:"Série ciblée",titreRevision:"Révision",rienARevoir:"Aucune erreur à revoir pour l'instant.",
    commencer:"Commencer : {nom}",inviteTheme:"Les exercices commencent avec le premier thème.",
    inviteTout:"Tu as fait le tour de la leçon. Mélange maintenant tous les thèmes."
  },N.page.libelles||{});
  const t=(cle,v)=>String(T[cle]).replace(/\{(\w+)\}/g,(m,x)=>v&&v[x]!=null?v[x]:m);
  return {T,t};
}
