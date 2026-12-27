// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Une série d'exercices (ou le mur), sans affichage : ce qui est tiré, ce qui est fait, et la variante ajoutée après
   une erreur. L'interface affiche les exercices que renvoient recommencer(), ajouter() et noter(). */
const RESERVE=25; // variantes ajoutées au plus après un tirage

export function creerSerie(moteur,{theme="all",n=12,mode="all"}={}){
  let plafond=n+RESERVE;
  const s={
    theme,mode,
    cible:null,        // case de la carte de maîtrise « ligne|colonne » : série ciblée
    revision:false,    // « Réviser mes erreurs » : seulement les compétences à revoir
    exercices:[],faits:0,justes:0,
    // tire k exercices de plus et les renvoie (en révision : tout ce qui est à revoir)
    ajouter(k){
      const l=s.revision?moteur.buildRevision(moteur.aRevoir()):moteur.build(s.theme,k,s.mode,s.cible);
      s.exercices.push(...l);plafond=s.exercices.length+RESERVE;
      return l;
    },
    // réglage changé (aide affichée ou masquée) : refabrique l'exercice de rang i, pas encore commencé, et le renvoie
    refaire(i){
      const a=s.exercices[i],v=a.make&&a.make.make(new Set(),s.cible,s.cible||s.revision||s.theme==="all"?null:s.theme);
      if(!v) return a;
      v.make=a.make;return s.exercices[i]=v;
    },
    recommencer(){s.exercices=[];s.faits=0;s.justes=0;return s.ajouter(s.cible?12:n);},
    // compte un exercice fini ; raté ou aidé, il ajoute une variante à la fin de la série (renvoyée, ou null)
    noter(it,score){
      s.faits++;if(score===1) s.justes++;
      if(score>=1||!it.remake||s.exercices.length>=plafond) return null;
      const v=it.remake(new Set());if(!v) return null;
      v.make=it.make;s.exercices.push(v);
      return v;
    }
  };
  return s;
}
