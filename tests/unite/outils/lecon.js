// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Petite leçon inventée pour les tests : deux fonctions (permission, obligation), deux registres, un peu de tout. */
export const lecon={
  page:{id:"essai",niveau:"N5"},
  themes:[["perm","Permission",1],["obl","Obligation",2]],
  fonctions:{perm:["Permission","la permission","pouvoir {fr}"],obl:["Obligation","l'obligation","devoir {fr}"]},
  carte:{lignes:"fn",colonnes:"famille"},
  lexique:[
    ["","[食|た]べる","i","manger"],["","[書|か]く","g","écrire"],["","[帰|かえ]る","g","rentrer"],
    ["[学校|がっこう]へ","[行|い]く","g","aller à l'école"],["","する","s","le faire"],["","[来|く]る","k","venir"]
  ],
  gabarits:[
    ["perm-p","perm","perm","p","〜てもいいです","{TE}もいいです","Forme て, puis もいいです."],
    ["perm-f","perm","perm","f","〜てもいい","{TE}もいい","Forme て, puis もいい."],
    ["obl-p","obl","obl","p","〜なければなりません","{A}なければなりません","Forme ない, puis なければなりません."],
    ["obl-f","obl","obl","f","〜なきゃ","{A}なきゃ","Forme ない, puis なきゃ."]
  ],
  pieges:[["もいだ","C'est もいい, pas もいだ."]],
  qcm:[
    ["q1","perm","Choisis.",[["いいです","",1],["いいだ","Pas de だ après いい."],["いいな","Autre sens."]],"いい n'a pas de だ."],
    ["q2","obl","Choisis encore.",[["なければ","",1],["なくて","Autre forme."],["ない","Il manque la suite."]],"なければ + なりません.",{n:1}]
  ],
  champs:[["c1","perm","Demande la permission d'entrer.","","か。",["[入|はい]ってもいいです","[入|はい]っていいです"],"Forme て, puis もいいです.",{pieges:[["はいりても","[入|はい]る est un faux ichidan : [入|はい]って."]]}]],
  ordre:[["o1","obl","Je dois manger.",["[食|た]べ","なければ","なりません"]]],
  situations:[["s1","perm","Tu parles à ton professeur.","perm",["p"],"On reste poli."]]
};
