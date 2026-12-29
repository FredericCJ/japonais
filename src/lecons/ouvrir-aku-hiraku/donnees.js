// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* =====================================================================
   Données de la page « Ouvrir : 開く (あく), 開く (ひらく), 開ける ».
   - OBJETS, PHRASES, ETATS : la paire あく / あける et ce que chaque forme dit de l'état ;
   - DEPLIER, SENS : ひらく ; LECTURES, LIRE : lire 開 ; CONTRAIRES ; EXCLUSIFS : un seul verbe possible ;
   - LIEUX, HEURES, PANNEAUX : magasins et horaires ; LIBRE, KANJI, SUKU : 空く, 明ける ; AUTRES : « ouvrir » sans 開 ;
   - exercices rédigés : qcm, champs, ordre.
   開く s'écrit pareil pour あく et ひらく : la lecture se teste en kana, et une réponse en kanji vaut pour les deux.
   Carte de maîtrise : une ligne par notion, une colonne par type d'exercice.
   Réglage « Aide » masqué : la phrase entière est à écrire dans les champs fabriqués (sauf ceux de lecture).
   Outils communs : ../outils-usages.js. Format : GUIDE.md.
   ===================================================================== */
import {SURU,met,pick,tire,choix,jpS,frS,trou,cap,champVerbe,choixVerbe,graphies} from "../outils-usages.js";

/* ---------- verbes ---------- */
const AKU=["[開|あ]く","g"],AKERU=["[開|あ]ける","i"],HIRAKU=["[開|ひら]く","g"];
const SHIMARU=["[閉|し]まる","g"],SHIMERU=["[閉|し]める","i"],TOJIRU=["[閉|と]じる","i"];
const VIDER=["[空|あ]ける","i"],COMMENCER=["[始|はじ]める","i"],DEBUTER=["[開始|かいし]する","s"];
const AKU_KANA=["あく","g"],AKERU_KANA=["あける","i"]; // en kana : en kanji, 開いて vaut aussi pour ひらいて
const deux=f=>[met(AKU,f),met(HIRAKU,f)]; // une porte あく ou ひらく : les deux lectures sont acceptées
// Aide masquée : la phrase entière est à écrire, on y accepte は pour が ou を, et が pour は
// et d'autres noms : 扉 pour ドア, 鞄 pour かばん
const SYNONYMES=[[/^ドア/,"[扉|とびら]","[戸|と]"],[/^かばん/,"[鞄|かばん]","バッグ"],[/^スーツケース/,"トランク"],[/ふた/,"[蓋|ふた]"]];
const souple=(O,s,debut)=>{
  if(!O.masque()) return s;
  const ga=debut.replace(/は(?=\[|もう|$)/,"が"),d=ga!==debut?ga:debut.replace(/[がを]$/,"は");
  const l=s.rep.concat(d===debut?[]:s.rep.filter(r=>r.startsWith(debut)).flatMap(r=>graphies(d+r.slice(debut.length))));
  return Object.assign(s,{rep:l.concat(SYNONYMES.flatMap(([re,...n])=>l.filter(r=>re.test(r)).flatMap(r=>n.map(x=>r.replace(re,x)))))});
};

/* ---------- thème 1 : la paire あく / あける ---------- */
const OBJETS=[["ドア","la porte","ouverte"],["[窓|まど]","la fenêtre","ouverte"],["[門|もん]","le portail","ouvert"],["カーテン","le rideau","ouvert"],["[箱|はこ]","la boîte","ouverte"],
  ["かばん","le sac","ouvert"],["スーツケース","la valise","ouverte"],["[冷蔵庫|れいぞうこ]","le frigo","ouvert"],["[引|ひ]き[出|だ]し","le tiroir","ouvert"]];
const AGIR=[["あ[いきか]","Avec を, quelqu'un agit : [開|あ]ける."],["(開|あ)け[っり]","[開|あ]ける est un ichidan : [開|あ]けて, [開|あ]けます."]];
const SEUL=[["(開|あ)け","Avec が, la chose s'ouvre d'elle-même : [開|あ]く."]];
const QUI_AGIT="Quelqu'un ouvre quelque chose : 〜を[開|あ]ける.",AVEC_WO="を : quelqu'un agit. Quel verbe de la paire ?",AVEC_GA="が : la chose est le sujet. Quel verbe de la paire ?";
const PHRASES=[ // [français, particule, réponses, fin, pièges, rappel, indice, précision]
  [f=>"J'ai ouvert "+f+".","を",[met(AKERU,"{I}ました"),met(HIRAKU,"{I}ました"),met(AKERU,"{TA}んです")],"。",AGIR,QUI_AGIT,AVEC_WO],
  [f=>"Ouvrez "+f+", s'il vous plaît.","を",[met(AKERU,"{TE}"),met(HIRAKU,"{TE}")],"ください。",AGIR,QUI_AGIT,AVEC_WO],
  [f=>"N'ouvrez pas "+f+", s'il vous plaît.","を",[met(AKERU,"{A}ないで"),met(HIRAKU,"{A}ないで")],"ください。",AGIR,"Demander de ne pas ouvrir : 〜を[開|あ]けないでください.",AVEC_WO],
  [f=>"Je peux ouvrir "+f+" ?","を",[met(AKERU,"{TE}"),met(HIRAKU,"{TE}")],"もいいですか。",AGIR,"C'est toi qui ouvres : 〜を[開|あ]ける.",AVEC_WO],
  [(f,a)=>cap(f)+" s'est "+a+".","が",deux("{I}ました").concat(deux("{TA}んです")),"。",SEUL,"La chose s'ouvre, sans qu'on dise par qui : 〜が[開|あ]く.",AVEC_GA],
  [(f,a)=>cap(f)+" est "+a+".","が",deux("{TE}います").concat(deux("{TE}ます"),deux("{TE}いるんです")),"。",[["けてあ","[開|あ]けてある : on l'a fait exprès. Ici, un simple constat."],["(開|あ|ひら)きます$","« Ça va s'ouvrir. » L'état : 〜ています."]].concat(SEUL),"L'état, sans plus : 〜が[開|あ]いている.","L'état d'une chose : が, puis 〜ています.","simple constat"],
  [f=>cap(f)+" ne s'ouvre pas.","が",deux("{I}ません").concat(deux("{A}ないんです"),deux("{A}ないです")),"。",SEUL,"La chose résiste : 〜が[開|あ]かない.",AVEC_GA],
  [(f,a)=>"On a ouvert "+f+" exprès, et "+(a.endsWith("e")?"elle est restée ":"il est resté ")+a+".","が",[met(AKERU,"{TE}あります"),met(AKERU,"{TE}あるんです")],"。",[["(開|あ|ひら)いてあ","てある suit le verbe d'action : [開|あ]けて."],["いてい|いてま","Un simple constat. Exprès : 〜てある."]],"Fait exprès, et le résultat dure : 〜が[開|あ]けてある.","Fait exprès, et ça dure : 〜てある.","〜てある"]
];
const G_PAIRE={id:"g-paire",t:"ak",cat:"ecrire",poids:1.8,cells:["ak|ecr","et|ecr"],series:{all:1.4,ak:1.8},fabrique:(O,deja,cible)=>{
  const [j,f,a]=tire(O,OBJETS,deja),etat=[5,7],k=cible==="et|ecr"?pick(O,etat):cible==="ak|ecr"?pick(O,[0,1,2,3,4,6]):O.rnd(PHRASES.length),[fr,part,rep,fin,pieges,e,indice,note]=PHRASES[k];
  const s=souple(O,trou(O,{q:"Traduis (poli) : "+frS(fr(f,a))+(note?" ("+note+")":""),debut:j+part,rep,fin,e,indice,pieges}),j+part);
  if(k===7&&O.masque()) s.rep=s.rep.concat(rep.map(r=>j+"を"+r)); // 〜を[開|あ]けてある se dit aussi
  return Object.assign(s,{cell:etat.includes(k)?"et|ecr":"ak|ecr"});
}};
const G_PART={id:"g-particule",t:"ak",cat:"qcm",poids:1,cells:["ak|ch"],fabrique:(O,deja)=>{
  const [j]=tire(O,OBJETS,deja),agir=O.rnd(2),[f,fin]=pick(O,agir?[["{TE}","ください。"],["{I}","ました。"],["{A}","ないでください。"]]:[["{I}","ません。"],["{TE}","います。"],["{I}","ました。"]]);
  return {type:"qcm",q:"Quelle particule ?<br>"+jpS(j+"＿＿"+met(agir?AKERU_KANA:AKU_KANA,f)+fin),o:["が","を","へ","と"],ordreFixe:true,juste:agir?1:0,
    e:agir?"あける : quelqu'un ouvre quelque chose, donc を.":"あく : la chose s'ouvre, donc が."};
}};
const ETATS=[ // [question, phrase, ce qu'elle dit]
  [(f,a)=>"Quelle phrase constate seulement que "+f+" est "+a+" ?",j=>j+"が[開|あ]いています。","Simple constat : 〜が[開|あ]いている."],
  [f=>"Quelle phrase dit qu'on a ouvert "+f+" exprès, et que c'est resté ainsi ?",j=>j+"が[開|あ]けてあります。","Fait exprès, et ça dure : 〜が[開|あ]けてある."],
  [f=>"Quelle phrase dit : « J'ouvre "+f+" à l'avance » ?",j=>j+"を[開|あ]けておきます。","À l'avance : 〜を[開|あ]けておく."],
  [(f,a)=>"Quelle phrase reproche d'avoir laissé "+f+" "+a+" ?",j=>j+"が[開|あ]けっぱなしです。","Laissé ainsi, souvent par négligence : [開|あ]けっぱなし."],
  [f=>"Quelle phrase montre quelqu'un en train d'ouvrir "+f+" ?",j=>j+"を[開|あ]けています。","Quelqu'un ouvre, ou garde ouvert : 〜を[開|あ]けている."]
];
const G_ETAT={id:"g-etat",t:"ak",cat:"nuance",poids:1.6,cells:["et|ch"],series:{all:1.2,ak:1.6},fabrique:(O,deja)=>{
  const x=tire(O,ETATS,deja),[j,f,a]=pick(O,OBJETS); // « gardé ouvert exprès » : 〜を[開|あ]けています se dirait aussi, jamais proposé
  return {type:"qcm",q:x[0](f,a),o:choix(O,x[1](j),ETATS.filter(y=>y!==x&&!(x===ETATS[1]&&y===ETATS[4])).map(y=>[y[1](j),y[2]])),e:x[2]};
}};

/* ---------- thème 2 : ひらく ---------- */
const champ=(O,L)=>souple(O,champVerbe(O,L),L.o);
// un autre verbe se dit parfois (会議をする, 地図を広げる) : la consigne demande 開, un piège le rappelle
const SANS_KAI=["^[^開ひあ]*$","Ici, le verbe s'écrit avec 開 : [開|ひら]く ou [開|あ]ける ?"];
const ligne=(o,fr,e,pat,aussi)=>({o,v:HIRAKU,fr,e,pat,aussi,faux:(aussi?[]:[[AKERU,e]]).concat([[AKU_KANA,"Avec を, [開|ひら]く se lit ひらく."]])});
const DEPLIER=[
  ligne("[傘|かさ]を","ouvrir le parapluie","Un parapluie se déploie : ひらく.","te perm int"),
  ligne("[地図|ちず]を","ouvrir la carte","Une carte se déplie : ひらく.","te perm obl hou"),
  ligne("[扇子|せんす]を","ouvrir l'éventail","Un éventail se déploie : ひらく.","te perm int"),
  ligne("[新聞|しんぶん]を","ouvrir le journal","Un journal se déplie : ひらく.","te perm int"),
  ligne("[手|て]を","ouvrir la main","La main se déplie : ひらく.","te int"),
  ligne("[会議|かいぎ]を","tenir une réunion","Tenir une réunion : [会議|かいぎ]を[開|ひら]く.","tai obl tsu hou koto"),
  ligne("[誕生日|たんじょうび]パーティーを","organiser une fête d'anniversaire","Organiser une fête : パーティーを[開|ひら]く.","tai tsu hou koto"),
  ligne("[送別会|そうべつかい]を","organiser un pot de départ","Organiser un pot de départ : [送別会|そうべつかい]を[開|ひら]く.","tai obl tsu hou"),
  ligne("[展覧会|てんらんかい]を","organiser une exposition","Organiser une exposition : [展覧会|てんらんかい]を[開|ひら]く.","tai tsu koto dek"),
  ligne("[料理教室|りょうりきょうしつ]を","ouvrir un cours de cuisine","Créer une activité : ひらく.","tai tsu"),
  ligne("[銀行口座|ぎんこうこうざ]を","ouvrir un compte en banque","Créer un compte : [口座|こうざ]を[開|ひら]く.","tai obl oub tsu dek"),
  ligne("このファイルを","ouvrir ce fichier","À l'écran, on dit surtout ひらく ; on entend aussi あける.","te perm int oub",[AKERU]),
  ligne("このアプリを","ouvrir cette application","À l'écran, on dit surtout ひらく ; on entend aussi あける.","te perm int",[AKERU]),
  ligne("[教科書|きょうかしょ]を","ouvrir le manuel","Un livre : ひらく est l'usage soigné ; on entend aussi あける.","te perm int",[AKERU])
];
const G_HIRAKU={id:"g-hiraku",t:"hi",cat:"ecrire",poids:1.7,cells:["hi|ecr"],series:{all:1.4,hi:1.7},fabrique:(O,deja)=>{
  const s=champ(O,tire(O,DEPLIER,deja));return Object.assign(s,{q:s.q.replace("Traduis","Traduis avec 開"),pieges:[SANS_KAI].concat(s.pieges)});
}};
const SENS=[["[花|はな]が[開|ひら]く","la fleur s'épanouit","Une fleur se déploie."],["[差|さ]が[開|ひら]く","l'écart se creuse","Deux points s'éloignent."],["[会議|かいぎ]を[開|ひら]く","tenir une réunion","Un événement."],
  ["[口座|こうざ]を[開|ひら]く","ouvrir un compte","Une création."],["[心|こころ]を[開|ひら]く","se confier, ne plus se fermer","On laisse voir l'intérieur."],["[口|くち]を[開|ひら]く","se mettre à parler","On rompt le silence."],
  ["[傘|かさ]を[開|ひら]く","déployer un parapluie","La toile se déploie."],["[手|て]を[開|ひら]く","déplier les doigts","La main se déplie."],["[店|みせ]を[開|ひら]く","créer un commerce","Une création."],
  ["[新|あたら]しい[道|みち]を[開|ひら]く","tracer une voie nouvelle","On crée un passage."]];
const G_SENS={id:"g-sens",t:"hi",cat:"nuance",poids:1.4,cells:["hi|comp"],fabrique:(O,deja)=>{
  const x=tire(O,SENS,deja),autres=O.shuffle(SENS.filter(y=>y!==x)).slice(0,3),e=x[2]+" ひらく : déployer, créer, écarter.";
  return O.rnd(2)?{type:"qcm",q:"Que veut dire "+jpS(x[0])+" ?",o:[x[1]].concat(autres.map(y=>[y[1],y[0]+"."])),e}
    :{type:"qcm",q:"Comment dit-on "+frS(x[1])+" ?",o:[x[0]].concat(autres.map(y=>[y[0],cap(y[1])+"."])),e};
}};

/* ---------- thème 3 : lire 開, contraires, un seul verbe possible ---------- */
const LECTURES=[ // [avant, écrit, lecture, après, pourquoi]
  ["[花|はな]が","開いた","ひらいた","。","Une fleur se déploie : ひらく."],["[傘|かさ]が","開かない","ひらかない","。","Un parapluie se déploie : ひらく."],
  ["[扇子|せんす]を","開いた","ひらいた","。","Avec を : ひらく. Un éventail se déploie."],["[会議|かいぎ]を","開いた","ひらいた","。","Avec を : ひらく. Tenir une réunion."],
  ["[地図|ちず]を","開いて","ひらいて","ください。","Avec を : ひらく. Une carte se déplie."],["[口座|こうざ]を","開きたい","ひらきたい","。","Avec を : ひらく. Créer un compte."],
  ["[手|て]を","開いて","ひらいて","ください。","Avec を : ひらく. La main se déplie."],["[瓶|びん]のふたが","開かない","あかない","。","Un couvercle bouche : あく."],
  ["[鍵|かぎ]が","開いた","あいた","。","Une serrure bloque, puis cède : あく."],["[缶|かん]が","開かない","あかない","。","Une canette est bouchée : あく."],
  ["[壁|かべ]に[穴|あな]が","開いた","あいた","。","Un trou se fait : [穴|あな]があく."],["[窓|まど]を","開けて","あけて","ください。","Le け montre le verbe あける."],
  ["[箱|はこ]を","開けた","あけた","。","Le け montre le verbe あける."]
];
const G_LECTURE={id:"g-lecture",t:"vs",cat:"ecrire",poids:1.7,cells:["li|ecr"],series:{all:1.4,vs:1.7},fabrique:(O,deja)=>{
  const [avant,ecrit,lu,apres,e]=tire(O,LECTURES,deja);
  return {type:"champ",q:"Comment se lit le verbe ? Écris-le en kana.<br>"+jpS("「"+avant+ecrit+apres+"」"),avant,apres,rep:[lu],e,
    indice:"Trois indices : la particule, l'objet, et la lettre après 開.",pieges:[["開","Écris la lecture, en kana."],[lu.startsWith("ひら")?"(^|[がを])あ[いかきけ]":"ひら",e]]};
}};
const LES_DEUX="les deux s'entendent ; pour parler, あく suffit.";
const LIRE=[["「ドアが開きます。」",2,"Pour une porte, "+LES_DEUX],["「[窓|まど]が開きました。」",2,"Pour une fenêtre, "+LES_DEUX],
  ["「[桜|さくら]の[花|はな]が開きました。」",1,"Une fleur se déploie : ひらく."],["「[傘|かさ]が開きません。」",1,"Un parapluie se déploie : ひらく."],["「[会議|かいぎ]を開きます。」",1,"Avec を, 開く se lit ひらく."],
  ["「[口座|こうざ]を開きました。」",1,"Avec を, 開く se lit ひらく."],["「[缶|かん]が開きません。」",0,"Une canette est bouchée : あく."],["「[鍵|かぎ]が開きました。」",0,"Une serrure bloque, puis cède : あく."],["「[靴下|くつした]に[穴|あな]が開きました。」",0,"Un trou se fait : [穴|あな]があく."]];
const G_LIRE={id:"g-lire",t:"vs",cat:"qcm",poids:1.2,cells:["li|ch"],fabrique:(O,deja)=>{
  const [p,juste,e]=tire(O,LIRE,deja);
  return {type:"qcm",q:"Comment lis-tu 開 dans "+jpS(p)+" ?",o:["あ","ひら","les deux se disent"],ordreFixe:true,juste,e};
}};
const FERMER=[["(閉|し)ま[っりる]","Avec を : [閉|し]める."]],REPLIER=[["(閉|し)[めま]","Ce qui se replie, les yeux, la bouche : [閉|と]じる."]],SE_FERMER=[["(閉|し)め","Avec が, sans auteur : [閉|し]まる."]];
const PAIRE_WO="[開|あ]ける et [閉|し]める.",PAIRE_GA="[開|あ]く et [閉|し]まる.",PAIRE_HI="Ce qui se replie : [開|ひら]く et [閉|と]じる.";
const EN_O=["{TE}ください。","{I}ました。","{I}ましょう。","{A}ないでください。"],EN_GA=["{I}ました。","{TE}います。","{I}ます。"];
const CONTRAIRES=[ // [objet, verbe montré, contraire, autres réponses justes, pièges, rappel]
  ["[窓|まど]を",AKERU,SHIMERU,[TOJIRU],FERMER,PAIRE_WO],["ドアを",AKERU,SHIMERU,[TOJIRU],FERMER,PAIRE_WO],["カーテンを",AKERU,SHIMERU,[TOJIRU],FERMER,PAIRE_WO],["[引|ひ]き[出|だ]しを",AKERU,SHIMERU,[TOJIRU],FERMER,PAIRE_WO],
  ["ふたを",AKERU,SHIMERU,[TOJIRU,SURU],FERMER,"ふたを[開|あ]ける, et ふたを[閉|し]める ou ふたをする."],["[鍵|かぎ]を",AKERU,SHIMERU,[["かける","i"],["[掛|か]ける","i"],SURU],FERMER,"[鍵|かぎ]を[開|あ]ける, et [鍵|かぎ]を[閉|し]める ou [鍵|かぎ]をかける."],
  ["[店|みせ]が",AKU,SHIMARU,[],SE_FERMER.concat([["閉じ|とじ","Un magasin qui ferme le soir : [閉|し]まる."]]),PAIRE_GA],["ドアが",AKU,SHIMARU,[TOJIRU],SE_FERMER,PAIRE_GA],["[窓|まど]が",AKU,SHIMARU,[TOJIRU],SE_FERMER,PAIRE_GA],
  ["[本|ほん]を",HIRAKU,TOJIRU,[],REPLIER,PAIRE_HI],["[教科書|きょうかしょ]を",HIRAKU,TOJIRU,[],REPLIER,PAIRE_HI],["[傘|かさ]を",HIRAKU,TOJIRU,[["たたむ","g"],["[畳|たた]む","g"],["すぼめる","i"],["つぼめる","i"]],REPLIER,"Un parapluie : [開|ひら]く et [閉|と]じる, ou たたむ (le plier)."],
  ["ファイルを",HIRAKU,TOJIRU,[],REPLIER,"À l'écran : [開|ひら]く et [閉|と]じる."],["[目|め]を",AKERU,TOJIRU,[["つぶる","g"],["つむる","g"]],REPLIER,"Les yeux : [開|あ]ける, mais [閉|と]じる."],["[口|くち]を",AKERU,TOJIRU,[],REPLIER,"La bouche : [開|あ]ける, mais [閉|と]じる."]
];
const G_CONTRAIRE={id:"g-contraire",t:"vs",cat:"ecrire",poids:1.7,cells:["ct|tr"],series:{all:1.4,vs:1.7,ma:.5},fabrique:(O,deja)=>{
  const [o,a,b,aussi,pieges,e]=tire(O,CONTRAIRES,deja),f=pick(O,o.endsWith("が")?EN_GA:EN_O),fin=f.match(/(ください)?。$/)[0],forme=f.slice(0,-fin.length);
  return trou(O,{q:"Mets le verbe contraire, à la même forme :<br>"+jpS("「"+o+met(a,f)+"」"),debut:o,rep:[b].concat(aussi).map(v=>met(v,forme)),fin,e,
    indice:"Fermer un passage : [閉|し]める, [閉|し]まる. Replier : [閉|と]じる.",pieges});
}};
const autre=(mot,cl,pourquoi)=>[[mot,cl],pourquoi];
const EXCLUSIFS=[
  {o:"[瓶|びん]のふたを",v:AKERU,fr:"ouvrir le bocal",e:"Un couvercle bouche : あける.",faux:[[HIRAKU,"Un couvercle : surtout ふたを[開|あ]ける."],[SHIMERU,"C'est le contraire : fermer."],autre("[洗|あら]う","g","[洗|あら]う : laver.")],pat:"te perm oub int"},
  {o:"[缶|かん]を",v:AKERU,fr:"ouvrir la canette",e:"Une canette est bouchée : あける.",faux:[[HIRAKU,"Une canette ne se déploie pas."],[VIDER,"[空|あ]ける : vider."],autre("[捨|す]てる","i","[捨|す]てる : jeter.")],pat:"te perm int"},
  {o:"ドアの[鍵|かぎ]を",v:AKERU,fr:"déverrouiller la porte",e:"Une serrure bloque le passage : [鍵|かぎ]をあける.",faux:[[HIRAKU,"Une serrure ne se déploie pas."],[SHIMERU,"C'est fermer à clé."],autre("[壊|こわ]す","g","[壊|こわ]す : casser.")],pat:"te perm oub"},
  {o:"[壁|かべ]に[穴|あな]を",v:AKERU,fr:"percer le mur",e:"Percer : [穴|あな]をあける.",faux:[[HIRAKU,"Un trou ne se déploie pas."],[SURU,"する ne va pas avec un trou."],autre("[出|だ]す","g","[出|だ]す : sortir.")],pat:"perm obl int"},
  {o:"ワインを",v:AKERU,fr:"ouvrir le vin",e:"Une bouteille est bouchée : あける.",faux:[[HIRAKU,"Une bouteille ne se déploie pas."],[VIDER,"[空|あ]ける : vider la bouteille."],autre("[冷|ひ]やす","g","[冷|ひ]やす : mettre au frais.")],pat:"te perm tai"},
  {o:"[傘|かさ]を",v:HIRAKU,fr:"déployer le parapluie",e:"Un parapluie se déploie : ひらく.",faux:[[AKERU,"Rien ne bouche : ひらく."],[TOJIRU,"C'est le contraire : replier."],autre("[貸|か]す","g","[貸|か]す : prêter.")],pat:"te perm int"},
  {o:"[手|て]を",v:HIRAKU,fr:"ouvrir la main",e:"La main se déplie : ひらく.",faux:[[VIDER,"[手|て]を[空|あ]ける : se libérer, être disponible."],[TOJIRU,"C'est la refermer."],autre("[出|だ]す","g","[手|て]を[出|だ]す : tendre la main.")],pat:"te int"},
  {o:"[会議|かいぎ]を",v:HIRAKU,fr:"tenir une réunion",e:"Un événement : ひらく.",faux:[[AKERU,"Un événement : ひらく."],autre("[休|やす]む","g","[休|やす]む : ne pas y assister."),autre("やめる","i","やめる : l'annuler.")],pat:"tai obl tsu hou"},
  {o:"[口座|こうざ]を",v:HIRAKU,fr:"ouvrir un compte",e:"Une création : ひらく.",faux:[[AKERU,"Une création : ひらく."],[TOJIRU,"C'est clôturer le compte."],autre("[調|しら]べる","i","[調|しら]べる : vérifier.")],pat:"tai obl tsu oub"},
  {o:"[送別会|そうべつかい]を",v:HIRAKU,fr:"organiser un pot de départ",e:"Un événement : ひらく.",faux:[[AKERU,"Un événement : ひらく."],autre("[休|やす]む","g","[休|やす]む : ne pas y aller."),autre("やめる","i","やめる : l'annuler.")],pat:"tai tsu hou"},
  {o:"[地図|ちず]を",v:HIRAKU,fr:"déplier la carte",e:"Une carte se déplie : ひらく.",faux:[[AKERU,"Une carte se déplie : ひらく."],autre("たたむ","g","たたむ : replier."),autre("[見|み]る","i","[見|み]る : regarder.")],pat:"te perm hou"}
];
const G_LEQUEL={id:"g-lequel",t:"vs",cat:"nuance",poids:1.5,cells:["vs|ch"],series:{all:1.3,vs:1.5,hi:.7},fabrique:(O,deja)=>choixVerbe(O,tire(O,EXCLUSIFS,deja))};

/* ---------- thème 4 : magasins et horaires ---------- */
const HEURE={3:["[三時|さんじ]","trois heures"],5:["[五時|ごじ]","cinq heures"],6:["[六時|ろくじ]","six heures"],7:["[七時|しちじ]","sept heures"],8:["[八時|はちじ]","huit heures"],9:["[九時|くじ]","neuf heures"],10:["[十時|じゅうじ]","dix heures"]};
const BOUTIQUE=["[開店|かいてん]","[閉店|へいてん]"],BATIMENT=["[開館|かいかん]","[閉館|へいかん]"];
const LIEUX=[ // [japonais, français, ouvert(e), ouverture, fermeture, noms de l'ouverture et de la fermeture]
  ["[銀行|ぎんこう]","la banque","ouverte",9,3],["[郵便局|ゆうびんきょく]","la poste","ouverte",9,5],["デパート","le grand magasin","ouvert",10,8,BOUTIQUE],["[図書館|としょかん]","la bibliothèque","ouverte",9,7,BATIMENT],["[本屋|ほんや]","la librairie","ouverte",10,8,BOUTIQUE],
  ["スーパー","le supermarché","ouvert",9,8,BOUTIQUE],["[薬局|やっきょく]","la pharmacie","ouverte",9,7,BOUTIQUE],["[美術館|びじゅつかん]","le musée","ouvert",10,5,BATIMENT],["パン[屋|や]","la boulangerie","ouverte",8,6,BOUTIQUE]];
const LIEU_SEUL=[["(開|あ)け","Un lieu : surtout [開|あ]く. [開|あ]ける se dit du commerçant."]],LIEU_FERME=[["(閉|し)め","Le lieu est le sujet : [閉|し]まる."],["閉じ|とじ","Un lieu qui ferme le soir : [閉|し]まる."]];
const nom=(n,i,suite)=>n?[n[i]+suite]:[],boutique=(n,suite)=>n===BOUTIQUE?["オープン"+suite]:[];
const HEURES=[ // lieu → [français, début, réponses, fin, pièges, rappel]
  ([j,f,,o,,n])=>[cap(f)+" ouvre à "+HEURE[o][1]+".",j+"は"+HEURE[o][0]+"に",deux("{I}ます").concat(deux("{DIC}んです"),nom(n,0,"します"),boutique(n,"します")),"。",LIEU_SEUL,"L'heure d'ouverture : 〜[時|じ]に[開|あ]く."],
  ([j,f,,,,n])=>["À quelle heure ouvre "+f+" ?",j+"は[何時|なんじ]に",deux("{I}ます").concat(deux("{DIC}んです"),nom(n,0,"します"),boutique(n,"します")),"か。",LIEU_SEUL,"À quelle heure : [何時|なんじ]に. Un lieu ouvre : [開|あ]く."],
  ([j,f,a,,c,n])=>[cap(f)+" est "+a+" jusqu'à "+HEURE[c][1]+".",j+"は"+HEURE[c][0]+"まで",deux("{TE}います").concat(deux("{TE}ます"),["やっています","やってます","[営業|えいぎょう]しています","[営業|えいぎょう]してます","です"],boutique(n,"しています"),n===BATIMENT?["[開館|かいかん]しています"]:[]),"。",[["(開|あ|ひら)きます$","L'état qui dure : [開|あ]いています."]].concat(LIEU_SEUL),"Rester ouvert jusqu'à : 〜[時|じ]まで[開|あ]いている."],
  ([j,f,,,c,n])=>[cap(f)+" ferme à "+HEURE[c][1]+".",j+"は"+HEURE[c][0]+"に",[met(SHIMARU,"{I}ます"),met(SHIMARU,"{DIC}んです"),"[終|お]わります"].concat(nom(n,1,"します")),"。",LIEU_FERME,"L'heure de fermeture : 〜[時|じ]に[閉|し]まる."],
  ([j,f,a,,,n])=>[cap(f)+" est déjà "+a.replace("ouvert","fermé")+".",j+"はもう",[met(SHIMARU,"{TE}います"),met(SHIMARU,"{TE}ます"),met(SHIMARU,"{I}ました"),met(SHIMARU,"{TE}いるんです"),"[終|お]わりました","[終|お]わっています","[終|お]わってます","やっていません","やってません"].concat(deux("{TE}いません"),nom(n,1,"しました"),nom(n,1,"しています")),"。",LIEU_FERME,"L'état : [閉|し]まっている."]
];
const G_HEURES={id:"g-heures",t:"ma",cat:"ecrire",poids:1.8,cells:["ma|ecr"],series:{all:1.4,ma:1.8},fabrique:(O,deja)=>{
  const [fr,debut,rep,fin,pieges,e]=pick(O,HEURES)(tire(O,LIEUX,deja));
  return souple(O,trou(O,{q:"Traduis (poli) : "+frS(fr),debut,rep,fin,e,indice:"Un lieu ouvre et ferme : [開|あ]く, [閉|し]まる.",pieges}),debut);
}};
const PANNEAUX=[ // [où, panneau, sens, fausses, rappel]
  ["Sur une porte","[営業中|えいぎょうちゅう]","C'est ouvert.",[["C'est fermé.","[本日休業|ほんじつきゅうぎょう]."],["C'est complet.","[満席|まんせき]."],["C'est en travaux.","[工事中|こうじちゅう]."]],"[営業|えいぎょう] : servir des clients ; [中|ちゅう] : en cours."],
  ["Sur une porte","[準備中|じゅんびちゅう]","Pas ouvert pour l'instant.",[["C'est ouvert, entrez.","[営業中|えいぎょうちゅう]."],["Fermé pour toujours.","[閉店|へいてん]しました."],["On prépare ta commande.","C'est la maison qui se prépare."]],"[準備中|じゅんびちゅう] : avant l'ouverture, entre deux services, ou après la fermeture."],
  ["Sur une porte","[本日休業|ほんじつきゅうぎょう]","Fermé aujourd'hui.",[["Ouvert aujourd'hui.","[営業中|えいぎょうちゅう]."],["Fermé pour toujours.","[閉店|へいてん]しました."],["Ouvert seulement ce soir.","Rien ne parle du soir."]],"[本日|ほんじつ] : aujourd'hui ; [休業|きゅうぎょう] : pas de service."],
  ["Sur une vitrine","[定休日|ていきゅうび]：[水曜日|すいようび]","Fermé tous les mercredis.",[["Ouvert seulement le mercredi.","[定休日|ていきゅうび] : jour de repos."],["Fermé ce mercredi seulement.","Repos fixe : toutes les semaines."],["Soldes le mercredi.","セール."]],"[定休日|ていきゅうび] : le jour de repos fixe."],
  ["Sur une vitrine","[年中無休|ねんじゅうむきゅう]","Ouvert tous les jours.",[["Fermé toute l'année.","[無休|むきゅう] : sans repos."],["Fermé le dimanche.","[日曜定休|にちようていきゅう]."],["Ouvert une fois par an.","[年中|ねんじゅう] : toute l'année."]],"[年中|ねんじゅう] : toute l'année ; [無休|むきゅう] : sans jour de repos."],
  ["Sur une vitrine","24[時間営業|じかんえいぎょう]","Ouvert jour et nuit.",[["Ouvre à minuit.","24[時間|じかん] : pendant 24 heures."],["Fermé pendant 24 heures.","[営業|えいぎょう] : servir des clients."],["Livré en 24 heures.","Rien ne parle de livraison."]],"24[時間|じかん] : pendant 24 heures ; [営業|えいぎょう] : servir des clients."],
  ["Sur un billet","[開場|かいじょう]18:00","Les portes ouvrent à 18 h.",[["Le spectacle commence à 18 h.","[開演|かいえん]."],["Le spectacle finit à 18 h.","[終演|しゅうえん]."],["La salle ferme à 18 h.","[閉場|へいじょう]."]],"[開場|かいじょう] : on peut entrer dans la salle."],
  ["Sur un billet","[開演|かいえん]19:00","Le spectacle commence à 19 h.",[["Les portes ouvrent à 19 h.","[開場|かいじょう]."],["Le spectacle finit à 19 h.","[終演|しゅうえん]."],["L'entracte est à 19 h.","[休憩|きゅうけい]."]],"[開演|かいえん] : le début du spectacle."],
  ["Sur une affiche","[近日|きんじつ]オープン","Ouverture prochaine.",[["Fermeture prochaine.","オープン : ouverture."],["Ouvert aujourd'hui.","[本日|ほんじつ]オープン."],["Le magasin est tout près.","[近日|きんじつ] : dans peu de jours."]],"[近日|きんじつ] : dans peu de jours."],
  ["Sur une porte","[貸切|かしきり]","Réservé à un seul groupe.",[["Ouvert à tous.","[営業中|えいぎょうちゅう]."],["Local à louer.","テナント[募集|ぼしゅう]."],["Fermé pour toujours.","[閉店|へいてん]しました."]],"[貸切|かしきり] : la salle est privatisée."],
  ["Sur une vitrine","[閉店|へいてん]セール","Soldes avant fermeture définitive.",[["Soldes d'ouverture.","[開店|かいてん]セール."],["Soldes du soir.","タイムセール."],["Plus rien à vendre.","[売|う]り[切|き]れ."]],"[閉店|へいてん] : fermer le soir, ou pour toujours."]
];
const G_PANNEAU={id:"g-panneau",t:"ma",cat:"nuance",poids:1.5,cells:["ma|comp"],fabrique:(O,deja)=>{
  const [ou,p,sens,faux,e]=tire(O,PANNEAUX,deja);
  return {type:"qcm",q:ou+" : "+jpS("「"+p+"」")+". Que comprends-tu ?",o:choix(O,sens,faux),e};
}};
const JOURS=[["[土曜日|どようび]","le samedi"],["[日曜日|にちようび]","le dimanche"],["[金曜日|きんようび]","le vendredi"]];
const G_ORDRE_MA={id:"g-ordre-ma",t:"ma",cat:"ordre",poids:1,cells:["ma|ord"],fabrique:(O,deja)=>{
  const [l,f,,o,c]=tire(O,LIEUX.slice(2),deja),[d,df]=pick(O,JOURS),ouvre=O.rnd(2),[h,hf]=HEURE[ouvre?o:c],fr=cap(df)+", "+f+(ouvre?" ouvre":" ferme")+" à "+hf+".";
  return {type:"ordre",fr,ch:[d+"は",l+"が",h+"に",met(ouvre?AKU:SHIMARU,"{I}ます")],intrus:[met(ouvre?AKERU:SHIMERU,"{I}ます")],
    consigne:frS(fr)+" Dans l'ordre : jour, lieu, heure, verbe.",e:"Le lieu est le sujet : 〜が"+(ouvre?"[開|あ]く":"[閉|し]まる")+"."};
}};

/* ---------- thème 5 : 空く, 明ける, ひらける ---------- */
const VIDE=["開","Le kanji du vide : 空."],FINI=["開|空","Une période s'achève : [明|あ]ける."];
const LIBRE=[ // {q : français, d : début, r : réponses, f : fin, e : rappel, p : pièges}
  {q:"Cette place est libre ?",d:"この[席|せき]は",r:["[空|あ]いています","[空|あ]いてます"],f:"か。",e:"Une place vide : [空|あ]く.",p:[VIDE,["すい","すく : peu de monde, ou la faim. Une place : あく."]]},
  {q:"La chambre d'à côté est libre.",d:"[隣|となり]の[部屋|へや]が",r:["[空|あ]いています","[空|あ]いてます"],f:"。",e:"Une chambre sans occupant : [空|あ]く.",p:[["開","[開|あ]いている : la porte est ouverte. Libre : 空."],["すい","すく : peu de monde, ou la faim. Une chambre : あく."]]},
  {q:"Je suis libre à partir de trois heures.",d:"[三時|さんじ]から",r:["[空|あ]いています","[空|あ]いてます","[空|あ]きます","[暇|ひま]です","[時間|じかん]があります","[時間|じかん]が[空|あ]いています","[手|て]が[空|あ]いています","[手|て]が[空|あ]きます","[大丈夫|だいじょうぶ]です"],f:"。",e:"Être disponible : [空|あ]いている.",p:[VIDE]},
  {q:"Gardez samedi libre, s'il vous plaît.",d:"[土曜日|どようび]を",r:["[空|あ]けておいて","[空|あ]けて","[空|あ]けといて"],f:"ください。",e:"Libérer du temps : [空|あ]ける.",p:[VIDE,["(空|あ)いて","On agit : [空|あ]ける, pas [空|あ]く."]]},
  {q:"Libérez la chambre avant dix heures, s'il vous plaît.",d:"[十時|じゅうじ]までに[部屋|へや]を",r:["[空|あ]けて","[出|で]て"],f:"ください。",e:"Vider un lieu : [空|あ]ける.",p:[["開","[部屋|へや]を[開|あ]ける : ouvrir la porte. Libérer : 空."],["(空|あ)いて","On agit : [空|あ]ける, pas [空|あ]く."]]},
  {q:"Le jour s'est levé.",d:"[夜|よ]が",r:["[明|あ]けました"],f:"。",e:"La nuit s'achève : [夜|よ]が[明|あ]ける.",p:[FINI]},
  {q:"La saison des pluies est finie.",d:"[梅雨|つゆ]が",r:["[明|あ]けました","[終|お]わりました"],f:"。",e:"La fin de la saison des pluies : [梅雨|つゆ]が[明|あ]ける.",p:[FINI]},
  {q:"La nouvelle année a commencé.",d:"[年|とし]が",r:["[明|あ]けました","[始|はじ]まりました"],f:"。",e:"L'année change : [年|とし]が[明|あ]ける.",p:[FINI]},
  {q:"J'ai faim.",d:"お[腹|なか]が",r:["[空|す]きました","[空|す]いています","[空|す]いてます","[空|す]いたんです","[減|へ]りました","[減|へ]っています","ぺこぺこです","ペコペコです"],f:"。",e:"La faim : おなかがすく.",p:[["開|あい|あき","Pour le ventre : すく."]]},
  {q:"Il n'y avait pas grand monde dans le train.",d:"[電車|でんしゃ]は",r:["[空|す]いていました","[空|す]いてました","がらがらでした","ガラガラでした"],f:"。",e:"Peu de monde : すく.",p:[["開|あい","Peu de monde : すく."]]},
  {q:"Laissez de la distance avec la voiture de devant.",d:"[前|まえ]の[車|くるま]との[間|あいだ]を",r:["[空|あ]けて","[開|あ]けて","とって","[取|と]って","[空|あ]けておいて"],f:"ください。",e:"Laisser un espace : [間|あいだ]を[空|あ]ける.",p:[["(空|開|あ|す)いて","On agit : あける, pas あく."]]},
  {q:"Je m'absente de chez moi la semaine prochaine.",d:"[来週|らいしゅう]、[家|いえ]を",r:["[空|あ]けます","[空|あ]けるんです","[留守|るす]にします"],f:"。",e:"Laisser la maison vide : [家|いえ]を[空|あ]ける.",p:[["開","[家|いえ]を[開|あ]ける : ouvrir la maison. Laisser vide : 空."]]}
];
const G_LIBRE={id:"g-libre",t:"vo",cat:"ecrire",poids:1.7,cells:["vo|ecr"],series:{all:1.3,vo:1.7},fabrique:(O,deja)=>{
  const x=tire(O,LIBRE,deja);
  return souple(O,trou(O,{q:"Traduis (poli) : "+frS(x.q),debut:x.d,rep:x.r,fin:x.f,e:x.e,indice:"Libre, vide : あく, あける (空). Peu de monde, la faim : すく (空). Une période s'achève : あける (明).",pieges:x.p}),x.d);
}};
const KANJI=[ // [phrase, français, rang du kanji, rappel]
  ["この[席|せき]、＿＿いていますか。","Cette place est libre ?",1,"Une place vide : [空|あ]く."],["[窓|まど]が＿＿いている。","La fenêtre est ouverte.",0,"Une fenêtre ouverte : [開|あ]く."],["ドアを＿＿けてください。","Ouvrez la porte.",0,"Ouvrir une porte : [開|あ]ける."],
  ["[時間|じかん]を＿＿けてください。","Libérez-vous du temps.",1,"Libérer du temps : [空|あ]ける."],["[一行|いちぎょう]＿＿けて[書|か]く。","Écrire en sautant une ligne.",1,"Laisser un vide : [空|あ]ける."],["[家|いえ]を＿＿ける。","S'absenter de chez soi.",1,"La maison reste vide : [空|あ]ける."],
  ["[夜|よ]が＿＿けた。","Le jour s'est levé.",2,"La nuit s'achève : [明|あ]ける."],["[梅雨|つゆ]が＿＿けた。","La saison des pluies est finie.",2,"Une période s'achève : [明|あ]ける."],["[年|とし]が＿＿けた。","La nouvelle année a commencé.",2,"L'année change : [明|あ]ける."],
  ["[店|みせ]が＿＿いている。","Le magasin est ouvert.",0,"Un magasin ouvert : [開|あ]く."],["[部屋|へや]が＿＿いている。","La chambre est libre.",1,"Sans occupant : [空|あ]く. Avec 開, la porte serait ouverte."]
];
const G_KANJI={id:"g-kanji",t:"vo",cat:"nuance",poids:1.5,cells:["vo|ch"],series:{all:1.1,vo:1.5},fabrique:(O,deja)=>{
  const [p,fr,juste,e]=tire(O,KANJI,deja);
  return {type:"qcm",q:"Quel kanji pour あ ? "+jpS(p)+"<br>"+frS(fr),o:["開 (ouvrir)","空 (vide, libre)","明 (clarté, fin)"],ordreFixe:true,juste,e};
}};
const SUKU=[["この[席|せき]は空いている。","personne ne l'occupe",0],["[隣|となり]の[部屋|へや]は空いている。","personne ne l'occupe",0],["[月曜日|げつようび]の[午後|ごご]は空いている。","je suis libre",0],
  ["[昼間|ひるま]の[電車|でんしゃ]は空いている。","peu de monde",1],["おなかが空いている。","la faim",1],["[今日|きょう]は[道|みち]が空いている。","peu de voitures",1],["このカフェはいつも空いている。","peu de clients",1]];
const G_SUKU={id:"g-suku",t:"vo",cat:"qcm",poids:1.1,cells:["vo|comp"],fabrique:(O,deja)=>{
  const [p,fr,juste]=tire(O,SUKU,deja);
  return {type:"qcm",q:"Comment lis-tu 空いている ? "+jpS("「"+p+"」")+" <span class=\"fr\">("+fr+")</span>",o:["あいている","すいている","ひらいている"],ordreFixe:true,juste,e:juste?"Peu de monde, ou la faim : すく.":"Sans occupant, disponible : あく."};
}};

/* ---------- thème 6 : « ouvrir » sans 開 ---------- */
const AUTRES=[ // champ:1 = seulement à écrire (une des mauvaises options se dirait)
  {o:"[水|みず]を",v:["[出|だ]す","g"],fr:"ouvrir l'eau (du robinet)",e:"Faire couler l'eau : [水|みず]を[出|だ]す.",faux:[[AKERU,"[水|みず]をあける : la vider, ou distancer un rival."],[HIRAKU,"L'eau ne se déploie pas."],autre("[止|と]める","i","[止|と]める : couper l'eau.")],pat:"te perm int"},
  {o:"お[湯|ゆ]を",v:["[出|だ]す","g"],fr:"ouvrir l'eau chaude",e:"Faire couler l'eau chaude : お[湯|ゆ]を[出|だ]す.",faux:[[AKERU,"Rien à déboucher : on fait sortir l'eau."],[HIRAKU,"L'eau ne se déploie pas."],autre("[沸|わ]かす","g","[沸|わ]かす : faire bouillir.")],pat:"te perm oub"},
  {o:"[傘|かさ]を",v:["さす","g"],aussi:[HIRAKU,["[差|さ]す","g"],["[広|ひろ]げる","i"]],fr:"ouvrir un parapluie",e:"S'abriter dessous : [傘|かさ]をさす. Le déployer : [傘|かさ]を[開|ひら]く.",faux:[[AKERU,"Un parapluie ne se débouche pas : さす."]],pat:"te perm hou",champ:1},
  {o:"[調査|ちょうさ]を",v:COMMENCER,aussi:[DEBUTER],fr:"ouvrir une enquête",e:"Commencer une enquête : [調査|ちょうさ]を[始|はじ]める.",faux:[[AKERU,"Une enquête commence : [始|はじ]める."],[HIRAKU,"Une enquête commence : [始|はじ]める."],autre("[終|お]える","i","[終|お]える : terminer.")],pat:"tai obl tsu"},
  {o:"[秘密|ひみつ]を",v:["[打|う]ち[明|あ]ける","i"],aussi:[["[話|はな]す","g"],["[教|おし]える","i"],["[明|あ]かす","g"]],fr:"confier un secret",e:"S'ouvrir à quelqu'un : [打|う]ち[明|あ]ける.",faux:[[HIRAKU,"[心|こころ]を[開|ひら]く, oui ; un secret, non."],autre("[守|まも]る","g","[守|まも]る : garder le secret."),autre("[隠|かく]す","g","[隠|かく]す : cacher.")],pat:"tai tsu hou koto"},
  {o:"[耳|みみ]を",v:["[澄|す]ます","g"],aussi:[["[傾|かたむ]ける","i"]],fr:"ouvrir grand les oreilles",e:"Tendre l'oreille : [耳|みみ]を[澄|す]ます.",faux:[[AKERU,"On « clarifie » l'oreille : [澄|す]ます."],[HIRAKU,"On « clarifie » l'oreille : [澄|す]ます."]],pat:"te hou",champ:1},
  {o:"パソコンに",v:["ログインする","s"],aussi:[["サインインする","s"]],fr:"ouvrir une session sur l'ordinateur",e:"Ouvrir une session : ログインする, avec に.",faux:[autre("[入|い]れる","i","[入|い]れる : mettre dedans, installer."),autre("[送|おく]る","g","[送|おく]る : envoyer."),[AKERU,"[開|あ]ける veut を, et ne parle pas de session."]],pat:"te perm obl oub"},
  {o:"[車|くるま]に",v:["[気|き]をつける","i"],aussi:[["[気|き]を[付|つ]ける","i"],["[注意|ちゅうい]する","s"],["[用心|ようじん]する","s"]],fr:"ouvrir l'œil (attention aux voitures)",e:"Faire attention à : 〜に[気|き]をつける.",faux:[autre("[乗|の]る","g","[乗|の]る : monter."),autre("[触|さわ]る","g","[触|さわ]る : toucher."),autre("[慣|な]れる","i","[慣|な]れる : s'habituer.")],pat:"te obl hou"},
  {o:"[申|もう]し[込|こ]みを",v:["[受|う]け[付|つ]ける","i"],aussi:[DEBUTER,COMMENCER],fr:"ouvrir les inscriptions",e:"Accepter les inscriptions : [申|もう]し[込|こ]みを[受|う]け[付|つ]ける.",faux:[[AKERU,"On accepte les demandes : [受|う]け[付|つ]ける."],[HIRAKU,"On accepte les demandes : [受|う]け[付|つ]ける."],autre("[断|ことわ]る","g","[断|ことわ]る : refuser.")],pat:"tai obl tsu"},
  {o:"[指|ゆび]を",v:["[切|き]る","g"],aussi:[["けがする","s"],["[怪我|けが]する","s"],["ケガする","s"]],fr:"m'ouvrir le doigt",e:"Se couper : [指|ゆび]を[切|き]る.",faux:[[AKERU,"Une coupure : [切|き]る."],[HIRAKU,"[指|ゆび]を[開|ひら]く : écarter les doigts."],autre("[折|お]る","g","[折|お]る : casser, plier.")],pat:"koto"},
  {o:"[会議|かいぎ]を",v:COMMENCER,aussi:[DEBUTER,HIRAKU,["[開会|かいかい]する","s"]],fr:"ouvrir la séance",e:"Lancer la séance : [会議|かいぎ]を[始|はじ]める.",faux:[[AKERU,"On commence : [始|はじ]める."]],pat:"te perm obl",champ:1},
  {o:"[栓|せん]を",v:["[抜|ぬ]く","g"],aussi:[AKERU,["[取|と]る","g"],["[外|はず]す","g"]],fr:"retirer le bouchon",e:"Tirer le bouchon : [栓|せん]を[抜|ぬ]く. On dit aussi [栓|せん]を[開|あ]ける.",faux:[[HIRAKU,"Un bouchon ne se déploie pas."]],pat:"te perm oub",champ:1}
];
const G_AUTRE={id:"g-autre",t:"fr",cat:"ecrire",poids:1.8,cells:["fr|ecr"],series:{all:1.3,fr:1.8},fabrique:(O,deja)=>champ(O,tire(O,AUTRES,deja))};
const G_AUTRE_Q={id:"g-autre-q",t:"fr",cat:"nuance",poids:1.5,cells:["fr|ch"],series:{all:1.1,fr:1.5},fabrique:(O,deja)=>choixVerbe(O,tire(O,AUTRES.filter(x=>!x.champ),deja))};

// ordre : une consigne remplace tout l'énoncé, elle reprend donc la phrase française ; debut = par quoi commencer
const enOrdre=([id,t,fr,ch,o])=>[id,t,fr,ch,o.debut?Object.assign({},o,{consigne:frS(fr)+" Commence par "+o.debut+"."}):o];

/* =====================================================================
   La leçon
   ===================================================================== */
export default {

page:{
  id:"ouvrir-aku-hiraku",   // clé de sauvegarde : ne plus la changer
  niveau:"N5",              // furigana au-delà des kanji N5
  kanjiConnus:"",
  mur:40,
  libelleForme:"Aide (début et fin de phrase)",
  libelles:{carteAxes:{fn:"notions",reg:"types d'exercice",t:"thèmes",gabarit:"formes",famille:"familles"}}
},

themes:[
  ["ak","あく et あける",1],
  ["hi","ひらく",2],
  ["vs","Lequel, et comment lire",3],
  ["ma","Magasins et horaires",4],
  ["vo","Libre, vide, terminé",5],
  ["fr","« Ouvrir » autrement",6]
],

fonctions:{
  ak:["あく / あける","ドアが[開|あ]く, ドアを[開|あ]ける",null],
  et:["Rester ouvert","[開|あ]いている, [開|あ]けてある, [開|あ]けておく, [開|あ]けっぱなし",null],
  hi:["ひらく","[傘|かさ]を[開|ひら]く, [花|はな]が[開|ひら]く, [会議|かいぎ]を[開|ひら]く",null],
  li:["Lire le kanji","あく ou ひらく : la particule, l'objet",null],
  ct:["Contraires","[閉|し]める, [閉|し]まる, [閉|と]じる",null],
  vs:["Lequel ?","ふたを[開|あ]ける, [口座|こうざ]を[開|ひら]く",null],
  ma:["Magasins","[開|あ]く, [閉|し]まる, [準備中|じゅんびちゅう]",null],
  vo:["Libre, terminé","[席|せき]が[空|あ]く, [夜|よ]が[明|あ]ける",null],
  fr:["Autres verbes","[水|みず]を[出|だ]す, [打|う]ち[明|あ]ける",null]
},
registres:{comp:"comprendre",ecr:"écrire",tr:"transformer",ch:"choisir",ord:"ordre"},

lexique:[],gabarits:[],variantes:{},transformations:[],situations:[],

qcm:[
  /* ----- Thème 1 : あく et あける ----- */
  ["q-ak1","ak","« La porte s'est ouverte toute seule. »",["ドアが[開|あ]いた。",["ドアを[開|あ]けた。","« J'ai ouvert la porte » : quelqu'un agit."],["ドアが[開|あ]けた。","[開|あ]ける veut un objet : を."],["ドアに[開|あ]いた。","La porte est le sujet : が."]],"Sans auteur : 〜が[開|あ]く.",{cell:"ak|ch"}],
  ["q-ak2","ak","Quelqu'un marche devant toi, son sac à dos est ouvert. Tu le préviens :",["リュックが[開|あ]いていますよ。",["リュックを[開|あ]けていますよ。","« Quelqu'un est en train de l'ouvrir. »"],["リュックが[開|あ]けていますよ。","[開|あ]ける veut un objet : を."],["リュックが[開|あ]きますよ。","« Il va s'ouvrir. »"]],"L'état : 〜が[開|あ]いている.",{cell:"et|ch"}],
  ["q-ak3","ak","Quelle est la forme en ない de [開|あ]く ?",["[開|あ]かない",["[開|あ]けない","C'est la négation de [開|あ]ける."],["[開|あ]くない","くない, c'est pour les adjectifs."],["[開|あ]きない","[開|あ]き est le radical de ます."]],"[開|あ]く est un godan en く : か devant ない.",{cell:"ak|ch"}],
  ["q-ak4","ak",jpS("この[箱|はこ]、[開|あ]かない！"),["Cette boîte ne s'ouvre pas !",["N'ouvre pas cette boîte !","この[箱|はこ]、[開|あ]けないで！"],["Cette boîte est fermée à clé !","[鍵|かぎ]がかかっている."],["Je ne veux pas ouvrir cette boîte !","[開|あ]けたくない！"]],"La boîte résiste : [開|あ]かない.",{cell:"ak|comp"}],
  ["q-ak5","ak","« J'ai percé un trou dans le mur. »",["[壁|かべ]に[穴|あな]を[開|あ]けた。",["[壁|かべ]に[穴|あな]が[開|あ]けた。","On agit : [穴|あな]を."],["[壁|かべ]に[穴|あな]をした。","Percer : [穴|あな]を[開|あ]ける."],["[壁|かべ]を[穴|あな]に[開|あ]けた。","Le lieu prend に, le trou を."]],"Percer : [穴|あな]を[開|あ]ける. On écrit aussi [空|あ]ける.",{cell:"ak|ch"}],
  ["n-ak1","ak",jpS("[窓|まど]が[開|あ]けてあります")+" dit que…",["quelqu'un l'a ouverte exprès.",["le vent l'a ouverte.","On dirait [窓|まど]が[開|あ]いています."],["il faut l'ouvrir.","[開|あ]けなければなりません."],["on est en train de l'ouvrir.","[窓|まど]を[開|あ]けています."]],"てある : fait exprès, et le résultat dure.",{nuance:1,cell:"et|comp"}],
  ["n-ak2","ak","Des invités arrivent ce soir. Tu ouvres le vin rouge à l'avance :",["ワインを[開|あ]けておきます。",["ワインが[開|あ]いています。","Constat : il est ouvert."],["ワインが[開|あ]いておきます。","ておく suit le verbe d'action : [開|あ]けて."],["ワインを[開|あ]けてあげます。","« Je t'ouvre le vin » : un service rendu."]],"ておく : à l'avance, en prévision.",{nuance:1,cell:"et|ch"}],
  ["n-ak3","ak","Quelqu'un a encore oublié de fermer le frigo. Tu râles :",["[冷蔵庫|れいぞうこ]、[開|あ]けっぱなしだよ！",["[冷蔵庫|れいぞうこ]、[開|あ]けてあるよ！","Ce serait exprès, et utile."],["[冷蔵庫|れいぞうこ]、[開|あ]けておくよ！","« Je le laisse ouvert. »"],["[冷蔵庫|れいぞうこ]、[開|あ]きそうだよ！","« Il va s'ouvrir. »"]],"っぱなし : laissé ainsi, souvent par négligence.",{nuance:1,cell:"et|ch"}],
  ["n-ak4","ak","Sur une porte automatique : "+jpS("「[自動|じどう]で[開|あ]きます」")+". Pourquoi pas [開|あ]けます ?",["La porte s'ouvre sans qu'on agisse.",["C'est plus poli.","Même politesse : ます."],["C'est au futur.","[開|あ]けます pourrait l'être aussi."],["[開|あ]ける est réservé aux fenêtres.","ドアを[開|あ]ける se dit très bien."]],"Sans auteur : [開|あ]く.",{nuance:1,cell:"ak|comp"}],
  ["n-ak5","ak","Il fait lourd dans la salle. Tu voudrais ouvrir la porte du fond :",["[後|うし]ろのドアを[開|あ]けてもいいですか。",["[後|うし]ろのドアが[開|あ]いてもいいですか。","C'est toi qui ouvres : [開|あ]ける."],["[後|うし]ろのドアが[開|あ]けてもいいですか。","On agit sur la porte : を."],["[後|うし]ろのドアを[開|あ]けていますか。","« Vous êtes en train de l'ouvrir ? »"]],"Demander la permission : 〜てもいいですか.",{nuance:1,cell:"ak|ch"}],
  ["n-ak6","ak","« Laissez la fenêtre comme elle est, ouverte. »",["[窓|まど]は[開|あ]けたままにしてください。",["[窓|まど]は[開|あ]けないでください。","« N'ouvrez pas la fenêtre. »"],["[窓|まど]は[開|あ]けてみてください。","« Essayez d'ouvrir. »"],["[窓|まど]は[閉|し]めたままにしてください。","« Laissez-la fermée. »"]],"たまま : laisser une chose dans son état.",{nuance:1,cell:"et|ch"}],
  ["n-ak7","ak",jpS("ドアが[開|あ]かない")+" / "+jpS("ドアを[開|あ]けない")+" : la différence ?",["1 : elle est coincée. 2 : on refuse.",["1 : on refuse. 2 : elle est coincée.","が : la porte ; を : quelqu'un agit."],["1 : poli. 2 : familier.","Même registre."],["Aucune.","が et を changent tout."]],"が + あく : la chose. を + あける : quelqu'un.",{nuance:1,cell:"ak|comp"}],

  /* ----- Thème 2 : ひらく ----- */
  ["q-hi1","hi","« J'ai ouvert un compte. »",["[口座|こうざ]を[開|ひら]いた。",["[口座|こうざ]を[開|あ]けた。","Créer quelque chose : ひらく."],["[口座|こうざ]をつけた。","つける : allumer, fixer."],["[口座|こうざ]に[開|ひら]いた。","Ce qu'on crée prend を."]],"Créer un compte : [口座|こうざ]を[開|ひら]く, ou [口座|こうざ]を[作|つく]る.",{cell:"hi|ch"}],
  ["q-hi2","hi","Avec quel nom dit-on ひらく, et pas あける ?",["[傘|かさ] (le parapluie)",["[缶|かん] (la canette)","[缶|かん]を[開|あ]ける."],["[鍵|かぎ] (la serrure)","[鍵|かぎ]を[開|あ]ける."],["ふた (le couvercle)","ふたを[開|あ]ける."]],"Un parapluie se déploie ; les autres bouchent.",{cell:"hi|ch"}],
  ["q-hi3","hi","Quel est le passé de [開|ひら]く ?",["ひらいた",["ひらった","く devient い : ひらいた."],["ひらくた","く devient い : ひらいた."],["ひらきた","ひらき est le radical de ます."]],"Godan en く, comme [書|か]く : [書|か]いた, [開|ひら]いた.",{cell:"hi|ch"}],
  ["q-hi4","hi",jpS("[二人|ふたり]の[差|さ]が[開|ひら]いた。"),["L'écart entre les deux s'est creusé.",["Les deux se sont réconciliés.","[仲直|なかなお]りした."],["L'un des deux a ouvert la porte.","ドアを[開|あ]けた."],["L'écart entre les deux a disparu.","[差|さ]がなくなった."]],"[差|さ]が[開|ひら]く : l'écart grandit.",{cell:"hi|comp"}],
  ["n-hi1","hi","Quelle idée relie [本|ほん], [傘|かさ], [花|はな], [手|て] et [心|こころ] avec ひらく ?",["Ce qui est replié se déploie.",["Un couvercle s'enlève.","Ce serait あける."],["Une lampe s'allume.","つける."],["Une période s'achève.","[明|あ]ける."]],"ひらく : déployer, et montrer l'intérieur.",{nuance:1,cell:"hi|comp"}],
  ["n-hi2","hi","Une amie très réservée te parle enfin d'elle. Tu penses :",["[心|こころ]を[開|ひら]いてくれた。",["[心|こころ]を[閉|と]じてくれた。","C'est l'inverse : se fermer."],["[心|こころ]を[空|あ]けてくれた。","[空|あ]ける : vider, libérer."],["[心|こころ]を[決|き]めてくれた。","[心|こころ]を[決|き]める : se décider."]],"[心|こころ]を[開|ひら]く : ne plus se fermer aux autres.",{nuance:1,cell:"hi|ch"}],
  ["n-hi3","hi","Une affiche dit : "+jpS("「[大会|たいかい]が[開|ひら]かれます」")+". Pourquoi cette forme ?",["Passif : le tournoi « est organisé ».",["Potentiel : « on peut l'organiser ».","Ce serait [開|ひら]けます."],["Ordre : « organisez-le ! »","Ce serait [開|ひら]け."],["Envie : « on veut l'organiser ».","Ce serait [開|ひら]きたい."]],"Dans une annonce, on ne dit pas qui organise.",{nuance:1,cell:"hi|comp"}],
  ["n-hi4","hi","Au cours de yoga : "+jpS("「[足|あし]を[開|ひら]いてください」")+". Que fais-tu ?",["J'écarte les jambes.",["Je lève une jambe.","[足|あし]を[上|あ]げる."],["Je plie les jambes.","[足|あし]を[曲|ま]げる."],["J'enlève mes chaussures.","[靴|くつ]を[脱|ぬ]ぐ."]],"ひらく : écarter, déployer.",{nuance:1,cell:"hi|comp"}],
  ["n-hi5","hi","Au menu d'une auberge : "+jpS("「アジの[開|ひら]き」")+". C'est…",["un poisson ouvert en deux et séché.",["un poisson servi cru.","[刺身|さしみ]."],["une soupe de poisson.","[魚|さかな]のスープ."],["l'heure d'ouverture.","[開店時間|かいてんじかん]."]],"[魚|さかな]を[開|ひら]く : fendre un poisson et l'étaler à plat.",{nuance:1,cell:"hi|comp"}],
  ["n-hi6","hi","À la banque, tu veux un compte. La phrase la plus naturelle ?",["[新|あたら]しい[口座|こうざ]を[開|ひら]きたいのですが。",["[新|あたら]しい[口座|こうざ]を[開|ひら]け。","Un ordre brutal."],["[新|あたら]しい[口座|こうざ]が[開|ひら]きますか。","« Le compte s'ouvre ? »"],["[新|あたら]しい[口座|こうざ]を[開|ひら]いてあげます。","« Je vous rends ce service. »"]],"〜たいのですが, 〜たいんですが : demander en douceur.",{nuance:1,cell:"hi|ch"}],
  ["n-hi7","hi",jpS("[手|て]を[開|ひら]く")+" / "+jpS("[手|て]が[空|あ]く")+" : la différence ?",["1 : déplier les doigts. 2 : être libre.",["1 : être libre. 2 : déplier les doigts.","[空|あ]く : vide, disponible."],["1 : applaudir. 2 : saluer.","[拍手|はくしゅ]する, [手|て]を[振|ふ]る."],["Aucune.","Deux kanji, deux idées."]],"[手|て]が[空|あ]いたら : quand tu auras un moment.",{nuance:1,cell:"vo|comp"}],

  /* ----- Thème 3 : lequel, et comment lire ----- */
  ["q-vs1","vs","Dans "+jpS("「[教科書|きょうかしょ]を開いてください」")+", comment lis-tu 開いて ?",["ひらいて",["あいて","あく n'a pas d'objet en を."],["あけて","Ce serait écrit 開けて."],["ひらけて","Ce serait écrit 開けて."]],"Avec を, 開く se lit ひらく.",{cell:"li|ch"}],
  ["q-vs2","vs","Comment écrit-on « ouvrir la porte » : ドアをあける ?",["ドアを[開|あ]ける",["ドアを[空|あ]ける","空 : le vide."],["ドアを[明|あ]ける","明 : la clarté, une période qui s'achève."],["ドアを[開|あ]る","Il manque le け."]],"Trois kanji pour あける : [開|あ]ける, [空|あ]ける, [明|あ]ける.",{cell:"li|ch"}],
  ["q-vs3","vs","Chez le dentiste : « Ouvrez grand la bouche. »",["[大|おお]きく[口|くち]を[開|あ]けてください。",["[大|おお]きく[口|くち]を[空|あ]けてください。","[空|あ]ける : vider, libérer."],["[大|おお]きく[口|くち]を[出|だ]してください。","[口|くち]を[出|だ]す : se mêler d'une affaire."],["[大|おお]きく[口|くち]に[開|あ]けてください。","On agit sur la bouche : を."]],"Écarter les lèvres : [口|くち]を[開|あ]ける.",{cell:"vs|ch"}],
  ["q-vs4","vs","Le contraire de "+jpS("[傘|かさ]を[開|ひら]く")+" :",["[傘|かさ]を[閉|と]じる",["[傘|かさ]を[閉|し]める","Un parapluie se replie : とじる."],["[傘|かさ]をさす","さす : s'abriter dessous."],["[傘|かさ]を[貸|か]す","[貸|か]す : prêter."]],"ひらく et とじる ; pour le plier : たたむ.",{cell:"ct|ch"}],
  ["q-vs5","vs","Le contraire de "+jpS("[目|め]を[開|あ]ける")+" :",["[目|め]を[閉|と]じる",["[目|め]を[閉|し]める","Les yeux et la bouche : とじる."],["[目|め]を[覚|さ]ます","[目|め]を[覚|さ]ます : se réveiller."],["[目|め]を[通|とお]す","[目|め]を[通|とお]す : parcourir un texte."]],"[目|め]を[閉|と]じる, ou [目|め]をつぶる.",{cell:"ct|ch"}],
  ["n-vs1","vs","En réunion : "+jpS("「[田中|たなか]さんがやっと[口|くち]を[開|ひら]いた」")+". Qu'a fait Tanaka ?",["Rompre le silence : parler, enfin.",["Bâiller.","あくびをする."],["Manger.","[食|た]べる."],["Sourire.","[笑|わら]う."]],"[口|くち]を[開|ひら]く : se mettre à parler.",{nuance:1,cell:"vs|comp"}],
  ["n-vs2","vs","Une ambulance arrive dans la foule. Tu cries :",["[道|みち]をあけてください！",["[道|みち]を[渡|わた]ってください！","« Traversez ! »"],["[道|みち]を[明|あ]けてください！","[明|あ]ける : la nuit, une année."],["[道|みち]があいてください！","On demande à quelqu'un d'agir : を."]],"Laisser passer : [道|みち]をあける.",{nuance:1,cell:"vs|ch"}],
  ["n-vs3","vs","Dans la vie d'une scientifique : "+jpS("「[新|あたら]しい[道|みち]を[開|ひら]いた」")+". Elle a…",["ouvert une voie nouvelle.",["laissé passer quelqu'un.","[道|みち]をあけた."],["bouché une route.","[道|みち]をふさいだ."],["perdu son chemin.","[道|みち]に[迷|まよ]った."]],"[道|みち]を[開|ひら]く : créer un passage, une possibilité.",{nuance:1,cell:"vs|comp"}],
  ["n-vs4","vs","Pour [窓|まど], あける et ひらく se disent. Lequel prendre en parlant ?",["あける, de loin le plus courant.",["ひらく, plus poli.","Ce n'est pas une question de politesse."],["ひらく, plus familier.","Au contraire, il sonne plus écrit."],["Aucun : on dit つける.","つける : allumer, fixer."]],"[窓|まど]を[開|あ]ける au quotidien ; [窓|まど]を[開|ひら]く surtout à l'écrit.",{nuance:1,cell:"vs|ch"}],
  ["n-vs5","vs","On t'offre un cadeau. Avant de défaire le paquet, tu demandes :",["[開|あ]けてもいいですか。",["あいてもいいですか。","C'est toi qui ouvres : [開|あ]けて."],["[空|あ]いていますか。","« C'est libre ? »"],["[明|あ]けてもいいですか。","[明|あ]ける : la nuit, une année."]],"On demande souvent avant d'ouvrir un cadeau devant la personne.",{nuance:1,cell:"vs|ch"}],
  ["n-vs6","vs",jpS("[開|あ]いた[口|くち]がふさがらない")+" : l'expression dit…",["la consternation : on reste sans voix.",["la faim.","おなかがすいた."],["le bavardage.","おしゃべり."],["le sommeil.","[眠|ねむ]い."]],"Mot à mot : la bouche ouverte ne se referme pas.",{nuance:1,cell:"vs|comp"}],
  ["n-vs7","vs","Avec が, lequel fait lire 開いた « ひらいた » ?",["[花|はな]",["[鍵|かぎ]","[鍵|かぎ]があいた."],["[缶|かん]","[缶|かん]があいた."],["[穴|あな]","[穴|あな]があいた."]],"Une fleur se déploie ; les autres se débouchent.",{nuance:1,cell:"li|comp"}],

  /* ----- Thème 4 : magasins et horaires ----- */
  ["q-ma1","ma","Au téléphone : « Vous ouvrez à quelle heure ? »",["[何時|なんじ]に[開|あ]きますか。",["[何時|なんじ]を[開|あ]けますか。","L'heure prend に."],["[何時|なんじ]に[空|す]きますか。","すく : quand y a-t-il moins de monde ?"],["[何時|なんじ]が[開|あ]きますか。","L'heure prend に."]],"À quelle heure : [何時|なんじ]に.",{cell:"ma|ch"}],
  ["q-ma2","ma","« Le musée ferme à cinq heures. »",["[美術館|びじゅつかん]は[五時|ごじ]に[閉|し]まります。",["[美術館|びじゅつかん]を[五時|ごじ]に[閉|し]まります。","[閉|し]まる n'a pas d'objet."],["[美術館|びじゅつかん]は[五時|ごじ]に[止|と]まります。","[止|と]まる : s'arrêter."],["[美術館|びじゅつかん]は[五時|ごじ]を[閉|し]まります。","L'heure prend に."]],"Un lieu ferme : [閉|し]まる.",{cell:"ma|ch"}],
  ["q-ma3","ma",jpS("[開店|かいてん]は[十時|じゅうじ]です。"),["Ça ouvre à dix heures.",["Ça ferme à dix heures.","Ce serait [閉店|へいてん]."],["Ça reste ouvert dix heures.","[十時間|じゅうじかん]."],["Il est dix heures.","[開店|かいてん] : l'ouverture."]],"[開店|かいてん] : ouverture ; [閉店|へいてん] : fermeture.",{cell:"ma|comp"}],
  ["q-ma4","ma","« Le soir, c'est ouvert jusqu'à quelle heure ? »",["[夜|よる]は[何時|なんじ]まで[開|あ]いていますか。",["[夜|よる]は[何時|なんじ]まで[開|あ]きますか。","L'état qui dure : [開|あ]いている."],["[夜|よる]は[何時|なんじ]に[開|あ]いていますか。","« Jusqu'à » : まで."],["[夜|よる]は[何時|なんじ]から[開|あ]いていますか。","« À partir de quelle heure ? »"]],"Rester ouvert jusqu'à : 〜まで[開|あ]いている.",{cell:"ma|ch"}],
  ["q-ma5","ma","« C'est déjà fermé. »",["もう[閉|し]まっています。",["もう[閉|し]めてください。","« Fermez maintenant. »"],["まだ[閉|し]まっています。","« C'est encore fermé. »"],["もう[閉|し]まりません。","« Ça ne ferme plus. »"]],"もう + [閉|し]まっている : l'état atteint.",{cell:"ma|ch"}],
  ["n-ma1","ma","Au bureau, quelqu'un annonce : "+jpS("「[来年|らいねん]、カフェを[開|ひら]きます」")+". Son projet ?",["Créer un café.",["Ouvrir le café plus tôt le matin.","カフェを[早|はや]く[開|あ]ける."],["Fermer son café.","カフェを[閉|し]める."],["Aller plus souvent au café.","カフェに[行|い]く."]],"[店|みせ]を[開|ひら]く : créer un commerce.",{nuance:1,cell:"ma|comp"}],
  ["n-ma2","ma","Chaque matin à huit heures, tu lèves le rideau de ta boutique :",["[店|みせ]を[開|あ]ける。",["[店|みせ]を[出|だ]す。","Créer une boutique, pas lever le rideau."],["[店|みせ]を[空|あ]ける。","S'absenter de la boutique."],["[店|みせ]が[開|あ]ける。","Avec が : [開|あ]く."]],"Le geste du matin : [店|みせ]を[開|あ]ける.",{nuance:1,cell:"ma|ch"}],
  ["n-ma3","ma",jpS("[閉店|へいてん]は[八時|はちじ]です")+" / "+jpS("[今月|こんげつ]で[閉店|へいてん]します")+" :",["1 : fermeture du soir. 2 : pour toujours.",["1 : pour toujours. 2 : fermeture du soir.","[今月|こんげつ]で : ce mois-ci est le dernier."],["Les deux : pour toujours.","[八時|はちじ] : une heure, chaque jour."],["Les deux : fermeture du soir.","[今月|こんげつ]で : ce mois-ci est le dernier."]],"[閉店|へいてん] a les deux sens : le contexte décide.",{nuance:1,cell:"ma|comp"}],
  ["n-ma4","ma","À un ami : « Ce café est ouvert le dimanche ? »",["あのカフェ、[日曜|にちよう]もやってる？",["あのカフェ、[日曜|にちよう]もしてる？","Un café « やっている »."],["あのカフェ、[日曜|にちよう]も[空|す]いてる？","« Peu de monde le dimanche aussi ? »"],["あのカフェ、[日曜|にちよう]も[明|あ]けてる？","[明|あ]ける : la nuit, une année."]],"やっている : on sert des clients. [開|あ]いてる se dit aussi.",{nuance:1,cell:"ma|ch"}],
  ["n-ma5","ma","Billet de concert : "+jpS("「[開場|かいじょう]18:00　[開演|かいえん]19:00」")+". Le concert commence à…",["19 h",["18 h","[開場|かいじょう] : les portes ouvrent."],["18 h 30","Le billet dit [開演|かいえん] 19:00."],["20 h","Le billet dit [開演|かいえん] 19:00."]],"[開場|かいじょう] : on entre. [開演|かいえん] : ça commence.",{nuance:1,cell:"ma|comp"}],
  ["n-ma6","ma","17 h, le restaurant affiche [準備中|じゅんびちゅう]. Tu demandes l'heure du service du soir :",["[夜|よる]は[何時|なんじ]からですか。",["[夜|よる]は[何時|なんじ]までですか。","« Jusqu'à quelle heure ? »"],["[夜|よる]を[開|ひら]きますか。","La soirée n'est pas ce qu'on ouvre."],["[夜|よる]は[空|す]いていますか。","« Il y a peu de monde le soir ? »"]],"[何時|なんじ]からですか suffit : pas besoin de verbe.",{nuance:1,cell:"ma|ch"}],

  /* ----- Thème 5 : libre, vide, terminé ----- */
  ["q-vo1","vo","« Cette place est libre ? »",["この[席|せき]、[空|あ]いていますか。",["この[席|せき]、[明|あ]けていますか。","[明|あ]ける : la nuit, une année."],["この[席|せき]、ありますか。","« Avez-vous cette place ? »"],["この[席|せき]、[開|ひら]いていますか。","Une place n'est pas repliée : [空|あ]く."]],"Une place vide : [空|あ]く.",{cell:"vo|ch"}],
  ["q-vo2","vo","Dans "+jpS("「あけましておめでとう」")+", quel あける ?",["[明|あ]ける : l'année commence.",["[開|あ]ける : on ouvre la porte.","Il s'agit du temps qui passe."],["[空|あ]ける : on vide la maison.","Il s'agit du temps qui passe."],["[上|あ]げる : on offre un cadeau.","あげる, avec un げ."]],"[年|とし]が[明|あ]ける : la nouvelle année commence.",{cell:"vo|comp"}],
  ["q-vo3","vo","« J'ai faim. »",["おなかが[空|す]いた。",["おなかが[開|ひら]いた。","« Le ventre s'est ouvert » !"],["おなかを[空|す]いた。","すく n'a pas d'objet : が."],["おなかが[明|あ]けた。","[明|あ]ける : la nuit, une année."]],"Le ventre se vide : すく.",{cell:"vo|ch"}],
  ["q-vo4","vo",jpS("[夜|よ]が[明|あ]けた。"),["Le jour s'est levé.",["La nuit est tombée.","[日|ひ]が[暮|く]れた."],["La nuit est libre.","[夜|よる]は[空|あ]いている."],["La nuit a été longue.","[夜|よる]が[長|なが]かった."]],"[夜|よ]が[明|あ]ける : la nuit s'achève.",{cell:"vo|comp"}],
  ["q-vo5","vo","« Libère-moi une heure demain. »",["[明日|あした]、[一時間|いちじかん][空|あ]けてください。",["[明日|あした]、[一時間|いちじかん][明|あ]けてください。","[明|あ]ける : la nuit, une année."],["[明日|あした]、[一時間|いちじかん][空|す]いてください。","On agit : [空|あ]ける."],["[明日|あした]、[一時間|いちじかん][開|ひら]いてください。","Du temps libre : [空|あ]ける."]],"Libérer du temps : [時間|じかん]を[空|あ]ける.",{cell:"vo|ch"}],
  ["n-vo1","vo",jpS("あの[店|みせ]、すいてるよ")+" / "+jpS("あの[店|みせ]、あいてるよ")+" :",["1 : peu de monde. 2 : c'est ouvert.",["1 : c'est ouvert. 2 : peu de monde.","すく : se vider de monde."],["1 : c'est fermé. 2 : c'est ouvert.","すいてる : peu de monde."],["Même sens.","Deux verbes différents."]],"すく s'écrit 空く ; あく, pour un magasin, 開く.",{nuance:1,cell:"vo|comp"}],
  ["n-vo2","vo","Au bureau : "+jpS("「[今|いま]、[手|て]、[空|あ]いてる？」")+" On te demande…",["si tu es disponible.",["si tu as les mains propres.","[手|て]はきれい？"],["si tu as faim.","おなかすいた？"],["d'ouvrir la main.","[手|て]を[開|ひら]いて."]],"[手|て]が[空|あ]く : avoir un moment.",{nuance:1,cell:"vo|comp"}],
  ["n-vo3","vo",jpS("「[一行|いちぎょう][空|あ]けて[書|か]いてください」")+" Que fais-tu ?",["Je saute une ligne.",["J'écris une seule ligne.","[一行|いちぎょう]だけ[書|か]く."],["J'ouvre le cahier.","ノートを[開|ひら]く."],["J'écris en plus gros.","[大|おお]きく[書|か]く."]],"[空|あ]ける : laisser un vide.",{nuance:1,cell:"vo|comp"}],
  ["n-vo4","vo","Un mail dit : "+jpS("「[休|やす]み[明|あ]けに[連絡|れんらく]します」")+". On t'écrira…",["juste après les congés.",["pendant les congés.","[休|やす]み[中|ちゅう]に."],["avant les congés.","[休|やす]み[前|まえ]に."],["un jour férié.","[祝日|しゅくじつ]に."]],"[休|やす]み[明|あ]け : la reprise.",{nuance:1,cell:"vo|comp"}],
  ["n-vo5","vo","Au sommet : "+jpS("[急|きゅう]に[視界|しかい]が[開|ひら]けた")+". Que se passe-t-il ?",["La vue se dégage d'un coup.",["La nuit tombe.","[日|ひ]が[暮|く]れる."],["Le brouillard arrive.","[霧|きり]が[出|で]る."],["Quelqu'un ouvre les yeux.","[目|め]を[開|あ]ける."]],"ひらける : la vue, l'avenir s'ouvrent.",{nuance:1,cell:"vo|comp"}],
  ["n-vo6","vo","Dans une file : "+jpS("「[間|あいだ]を[空|あ]けてお[並|なら]びください」")+". Il faut…",["garder ses distances.",["se serrer.","[間|あいだ]をつめる."],["ouvrir la porte.","ドアを[開|あ]ける."],["attendre dehors.","[外|そと]で[待|ま]つ."]],"[間|あいだ]を[空|あ]ける : laisser un espace.",{nuance:1,cell:"vo|comp"}],
  ["n-vo7","vo",jpS("[部屋|へや]が[開|あ]いている")+" / "+jpS("[部屋|へや]が[空|あ]いている")+" :",["1 : porte ouverte. 2 : chambre libre.",["1 : chambre libre. 2 : porte ouverte.","空 : le vide."],["Même sens.","Même son, mais pas le même sens."],["1 : lumière allumée. 2 : porte ouverte.","[電気|でんき]がついている."]],"À l'oreille, c'est pareil : le kanji ou le contexte décide.",{nuance:1,cell:"vo|comp"}],

  /* ----- Thème 6 : « ouvrir » sans 開 ----- */
  ["q-fr1","fr","Il pleut. « Ouvre ton parapluie ! »",["[傘|かさ]をさして！",["[傘|かさ]を[開|あ]けて！","Un parapluie ne se débouche pas."],["[傘|かさ]をつけて！","つける : allumer, fixer."],["[傘|かさ]を[着|き]て！","[着|き]る : un vêtement."]],"S'abriter dessous : [傘|かさ]をさす.",{cell:"fr|ch"}],
  ["q-fr2","fr","Dans la salle de bains : « Ouvre l'eau chaude. »",["お[湯|ゆ]を[出|だ]して。",["お[湯|ゆ]を[開|あ]けて。","L'eau n'est pas un couvercle : [出|だ]す."],["お[湯|ゆ]を[開|ひら]いて。","L'eau ne se déploie pas : [出|だ]す."],["お[湯|ゆ]を[沸|わ]かして。","« Fais bouillir de l'eau. »"]],"Faire couler : [出|だ]す. Couper l'eau : [止|と]める.",{cell:"fr|ch"}],
  ["q-fr3","fr","« Je me suis ouvert le doigt. »",["[指|ゆび]を[切|き]った。",["[指|ゆび]を[開|あ]けた。","Se couper : [切|き]る."],["[指|ゆび]を[開|ひら]いた。","« J'ai écarté les doigts. »"],["[指|ゆび]が[空|あ]いた。","[空|あ]く : libre, vide."]],"Se couper : 〜を[切|き]る.",{cell:"fr|ch"}],
  ["q-fr4","fr","« Ça m'a ouvert l'appétit. »",["[食欲|しょくよく]が[出|で]た。",["[食欲|しょくよく]が[開|あ]いた。","L'appétit « sort » : [出|で]る."],["[食欲|しょくよく]を[開|あ]けた。","L'appétit « sort » : [出|で]る."],["[食欲|しょくよく]がなくなった。","« J'ai perdu l'appétit. »"]],"[食欲|しょくよく]が[出|で]る : l'appétit vient.",{cell:"fr|ch"}],
  ["q-fr5","fr","Comment dire « une personne ouverte », d'un abord facile ?",["[気|き]さくな[人|ひと]",["[開|あ]いている[人|ひと]","« Ouverte » comme une porte."],["[空|あ]いている[人|ひと]","« Quelqu'un de disponible. »"],["[開|ひら]く[人|ひと]","« La personne qui ouvre. »"]],"[気|き]さくな : simple et chaleureux. オープンな[人|ひと] : plutôt franc, qui ne cache rien.",{cell:"fr|ch"}],
  ["n-fr1","fr",jpS("[傘|かさ]を[開|ひら]く")+" / "+jpS("[傘|かさ]をさす")+" : la différence ?",["1 : le déployer. 2 : s'abriter dessous.",["1 : s'abriter dessous. 2 : le replier.","Replier : [閉|と]じる, たたむ."],["1 : pluie. 2 : soleil.","Les deux vont pour la pluie et le soleil."],["Aucune.","Le geste, puis l'usage."]],"On ouvre (ひらく), puis on marche dessous (さす).",{nuance:1,cell:"fr|comp"}],
  ["n-fr2","fr","Une amie te confie un secret. Quel verbe ?",["[打|う]ち[明|あ]ける",["[開|あ]ける","Une porte, un couvercle."],["[空|あ]ける","Vider, libérer."],["[明|あ]ける","La nuit, une année."]],"[打|う]ち[明|あ]ける : s'ouvrir à quelqu'un.",{nuance:1,cell:"fr|ch"}],
  ["n-fr3","fr","Sur une affiche : « Les inscriptions sont ouvertes. »",["[申|もう]し[込|こ]み[受付中|うけつけちゅう]",["[申|もう]し[込|こ]み[準備中|じゅんびちゅう]","Pas encore ouvertes."],["[申|もう]し[込|こ]み[開店中|かいてんちゅう]","[開店|かいてん] : un magasin."],["[申|もう]し[込|こ]み[終了|しゅうりょう]","Closes."]],"[受付中|うけつけちゅう] : on accepte les demandes.",{nuance:1,cell:"fr|ch"}],
  ["n-fr4","fr","« Ouvre l'œil ! » (danger, sois sur tes gardes)",["[気|き]をつけて！",["[目|め]を[開|あ]けて！","« Ouvre les yeux ! »"],["[目|め]を[空|あ]けて！","[空|あ]ける : vider."],["[目|め]を[閉|と]じて！","« Ferme les yeux ! »"]],"L'image française ne passe pas : [気|き]をつける.",{nuance:1,cell:"fr|ch"}],
  ["n-fr5","fr","Ouvrir une bouteille : ワインを[開|あ]ける. Et retirer le bouchon ?",["[栓|せん]を[抜|ぬ]く",["[栓|せん]を[切|き]る","[切|き]る : couper."],["[栓|せん]を[消|け]す","[消|け]す : éteindre, effacer."],["[栓|せん]をする","C'est le remettre : boucher."]],"[栓抜|せんぬ]き : l'ouvre-bouteille.",{nuance:1,cell:"fr|ch"}],
  ["n-fr6","fr","« Cette route est ouverte à la circulation depuis mars. »",["この[道|みち]は[三月|さんがつ]に[開通|かいつう]した。",["この[道|みち]は[三月|さんがつ]に[開店|かいてん]した。","[開店|かいてん] : un magasin."],["この[道|みち]は[三月|さんがつ]に[明|あ]けた。","[明|あ]ける : la nuit, une année."],["この[道|みち]は[三月|さんがつ]に[空|す]いた。","すく : peu de voitures."]],"[開通|かいつう] : une route, une ligne entre en service.",{nuance:1,cell:"fr|ch"}],
  ["n-fr7","fr",jpS("[会議|かいぎ]を[開|ひら]く")+" / "+jpS("[会議|かいぎ]を[始|はじ]める")+" :",["1 : l'organiser. 2 : lancer la séance.",["1 : lancer la séance. 2 : l'annuler.","Annuler : [中止|ちゅうし]する."],["1 : y participer. 2 : la quitter.","[出|で]る : participer, ou sortir."],["1 : la préparer. 2 : la finir.","[準備|じゅんび]する, [終|お]える."]],"Au bureau, « j'ouvre la séance » : [会議|かいぎ]を[始|はじ]めます.",{nuance:1,cell:"fr|comp"}]
],

champs:[
  /* ----- Thème 1 ----- */
  ["c-ak1","ak","« Cette porte ne s'ouvre pas ! » (familier)","このドア、","！",["[開|あ]かない","[開|ひら]かない","[開|あ]かないんだけど","[開|ひら]かないんだけど"],"La porte résiste : [開|あ]かない.",{forme:"〜ない",cell:"ak|ecr",pieges:[["(開|あ)けない","« Je n'ouvre pas ». La porte est le sujet : [開|あ]かない."],["(開|あ)け","La porte est le sujet : [開|あ]く."]]}],
  ["c-ak2","ak","« Ouvrez le couvercle, s'il vous plaît. »","ふたを","ください。",["[開|あ]けて"],"Un couvercle bouche : ふたを[開|あ]ける.",{forme:"〜てください",cell:"ak|ecr",pieges:[["開いて|あいて","Avec を : [開|あ]けて."],["ひらいて","Un couvercle : surtout あけて."],["取って|とって|外して|はずして","« Enlevez-le. » Ouvrir : [開|あ]ける."]]}],
  ["c-ak3","ak","La fenêtre est ouverte exprès, pour aérer. (〜てある, poli)","[窓|まど]が","。",["[開|あ]けてあります","[開|あ]けてあるんです"],"Fait exprès : [開|あ]けてある.",{forme:"〜てある",cell:"et|ecr",pieges:[["(開|あ|ひら)いてあ","てある suit le verbe d'action : [開|あ]けて."],["(開|あ|ひら)いて[いま]","Un simple constat. Exprès : [開|あ]けてある."]]}],
  ["c-ak4","ak","« J'ouvre la fenêtre à l'avance. » (〜ておく, poli)","[窓|まど]を","。",["[開|あ]けておきます","[開|あ]けときます"],"À l'avance : 〜ておく.",{forme:"〜ておく",cell:"et|ecr",pieges:[["(開|あ|ひら)いてお","ておく suit le verbe d'action : [開|あ]けて."],["けてあ","てある : le résultat. À l'avance : ておく."]]}],
  ["c-ak5","ak","« Il y a un trou dans ma chaussette. » ([穴|あな] + あく, familier)","[靴下|くつした]に[穴|あな]が","。",["[開|あ]いている","[開|あ]いてる","[空|あ]いている","[空|あ]いてる","[開|あ]いた","[空|あ]いた","[開|あ]いちゃった","[空|あ]いちゃった","[開|あ]いちゃってる","[空|あ]いちゃってる","[開|あ]いてしまった","[空|あ]いてしまった"],"Se trouer : [穴|あな]が[開|あ]く.",{cell:"ak|ecr",indice:"Personne ne l'a percé exprès : が + あく, l'état.",pieges:[["(開|空|あ)け","Personne ne l'a fait exprès : [開|あ]く."],["ひら","Un trou : あく."]]}],
  ["c-ak6","ak","Tu râles : « La porte est encore restée ouverte ! » (〜っぱなし)","またドアが","だ！",["[開|あ]けっぱなし","[開|あ]けっ[放|ぱな]し","[開|あ]きっぱなし","[開|あ]きっ[放|ぱな]し"],"っぱなし : laissé ainsi, souvent par négligence.",{forme:"〜っぱなし",nuance:1,cell:"et|ecr",pieges:[["いっぱ|いて","っぱなし suit le radical de ます : [開|あ]け."],["けぱなし","Avec un petit っ : [開|あ]けっぱなし."]]}],
  /* ----- Thème 2 ----- */
  ["c-hi1","hi","À la banque : « Je voudrais ouvrir un compte. » (poli)","[口座|こうざ]を","。",["[開|ひら]きたいです","[開|ひら]きたいんですが","[開|ひら]きたいのですが","[開|ひら]きたいんですけど","[作|つく]りたいです","[作|つく]りたいんですが","[作|つく]りたいのですが","[作|つく]りたいんですけど","[開設|かいせつ]したいです","[開設|かいせつ]したいんですが","[開設|かいせつ]したいのですが","[開設|かいせつ]したいんですけど","[開|ひら]きたいのですけど","[開|ひら]きたいと[思|おも]っています","[作|つく]りたいと[思|おも]っています","[開|ひら]きたいと[思|おも]います","[作|つく]りたいと[思|おも]います"],"[口座|こうざ]を[開|ひら]く, ou [口座|こうざ]を[作|つく]る.",{forme:"〜たい",cell:"hi|ecr",pieges:[["(開|あ)けた","Créer un compte : ひらく, donc [開|ひら]きたい."],["あき","Avec を : ひらく."]]}],
  ["c-hi2","hi","« Les fleurs se sont ouvertes ce matin. » (poli)","[今朝|けさ]、[花|はな]が","。",["[開|ひら]きました","[咲|さ]きました"],"Une fleur s'épanouit : [開|ひら]く, ou [咲|さ]く.",{forme:"〜ました",cell:"hi|ecr",pieges:[["あき","Une fleur se déploie : ひらく."],["(開|あ)けま","Une fleur se déploie : [開|ひら]く."]]}],
  ["c-hi3","hi","« Organisons un pot de départ. » (avec 開, poli)","[送別会|そうべつかい]を","。",["[開|ひら]きましょう"],"Organiser un événement : [開|ひら]く.",{forme:"〜ましょう",cell:"hi|ecr",pieges:[["あきま","Avec を : ひらく."],["けましょう","Un événement : [開|ひら]く."],["やりま|しましょう","Juste en parlant ; ici, avec 開."]]}],
  ["c-hi4","hi","« Ouvrez votre livre à la page 20. »","[本|ほん]の20ページを","ください。",["[開|ひら]いて","[開|あ]けて"],"Un livre : ひらく, l'usage soigné ; on entend aussi あける.",{forme:"〜てください",cell:"hi|ecr",pieges:[["あいて","Avec を, 開いて se lit ひらいて."],["見て|みて","« Regardez. » Ici, ouvrir."]]}],
  ["c-hi5","hi","« Le fichier ne s'ouvre pas. » (poli)","ファイルが","。",["[開|ひら]きません","[開|ひら]かないです","[開|ひら]かないんです","[開|あ]きません","[開|あ]かないです","[開|あ]かないんです","[開|ひら]けません","[開|ひら]けないです","[開|ひら]けないんです"],"À l'écran : [開|ひら]く. [開|ひら]けません : je n'arrive pas à l'ouvrir.",{forme:"〜ません",cell:"hi|ecr",pieges:[["あけません|あけない","Le fichier est le sujet : [開|ひら]かない."]]}],
  ["c-hi6","hi","« Je veux m'ouvrir davantage aux autres. » ([心|こころ] + 開)","もっと[心|こころ]を","。",["[開|ひら]きたい","[開|ひら]きたいです","[開|ひら]きたいと[思|おも]います","[開|ひら]きたいと[思|おも]っています","[開|ひら]きたいと[思|おも]う"],"[心|こころ]を[開|ひら]く : ne plus se fermer.",{forme:"〜たい",nuance:1,cell:"hi|ecr",pieges:[["(開|あ)けた","Le cœur se déploie : ひらく."],["あき","Avec を : ひらく."]]}],
  /* ----- Thème 3 ----- */
  ["c-vs1","vs","Écris en kana la lecture de 開いて :<br>"+jpS("「[新聞|しんぶん]を開いて、[読|よ]んだ。」"),"[新聞|しんぶん]を","、[読|よ]んだ。",["ひらいて"],"Avec を, 開く se lit ひらく.",{cell:"li|ecr",pieges:[["開","Écris la lecture, en kana."],["あいて","あく n'a pas d'objet en を."]]}],
  ["c-vs2","vs","Écris en kana la lecture de 開かない :<br>"+jpS("「[鍵|かぎ]が開かない。」"),"[鍵|かぎ]が","。",["あかない"],"Une serrure bloque : あく.",{cell:"li|ecr",pieges:[["開","Écris la lecture, en kana."],["ひら","Une serrure ne se déploie pas : あく."]]}],
  ["c-vs3","vs","Dis le contraire : "+jpS("「[本|ほん]を[開|ひら]いてください。」"),"[本|ほん]を","ください。",["[閉|と]じて"],"Un livre se replie : [閉|と]じる.",{cell:"ct|tr",pieges:[["(閉|し)めて","Un livre se replie : [閉|と]じる."],["しまって","しまう : ranger. Refermer : [閉|と]じる."]]}],
  ["c-vs4","vs","« Fermez les yeux. » (poli)","[目|め]を","ください。",["[閉|と]じて","つぶって","つむって","[瞑|つぶ]って","[瞑|つむ]って"],"Les yeux : [閉|と]じる, つぶる.",{cell:"ct|ecr",indice:"Pas しめる : les paupières se rejoignent.",pieges:[["(閉|し)めて","Les yeux, la bouche : [閉|と]じる."]]}],
  ["c-vs5","vs","« Laissez passer, s'il vous plaît ! » ([道|みち] + あける)","[道|みち]を","ください！",["[開|あ]けて","[空|あ]けて"],"Dégager le passage : [道|みち]をあける.",{nuance:1,cell:"vs|ecr",indice:"On dégage ce qui bouche : あける, forme て.",pieges:[["開いて|ひらいて","[道|みち]を[開|ひら]く : créer une voie. Laisser passer : あける."],["あいて","Avec を : あけて."],["譲|ゆず","« Céder le passage », juste aussi ; ici, あける."]]}],
  ["c-vs6","vs","« Mon père s'est enfin mis à parler. » ([口|くち] + ひらく, neutre)","[父|ちち]がやっと[口|くち]を","。",["[開|ひら]いた","[開|ひら]いてくれた","[開|ひら]きました"],"[口|くち]を[開|ひら]く : rompre le silence.",{nuance:1,cell:"vs|ecr",indice:"Rompre le silence : ひらく, au passé.",pieges:[["(開|あ)けた","[口|くち]を[開|あ]ける : surtout le geste, chez le dentiste. Ici, ひらく."],["きいた|聞いた|利いた","[口|くち]をきく : adresser la parole. Ici, ひらく."]]}],
  /* ----- Thème 4 ----- */
  ["c-ma1","ma","Au téléphone : « Vous êtes ouverts le dimanche ? » (poli)","[日曜日|にちようび]も","か。",["[開|あ]いています","[開|あ]いてます","やっています","やってます","[営業|えいぎょう]しています","[営業|えいぎょう]してます","[開|ひら]いています","やっていらっしゃいます","[開|あ]けています","[開|あ]けてます","オープンしています","[営業|えいぎょう]されています","[営業|えいぎょう]していらっしゃいます"],"[開|あ]いている, やっている ou [営業|えいぎょう]している.",{forme:"〜ています",cell:"ma|ecr",pieges:[["きます$","L'habitude, l'état : 〜ています."]]}],
  ["c-ma2","ma","« Mon rêve, c'est d'ouvrir un café. »","[夢|ゆめ]はカフェを","ことです。",["[開|ひら]く","[出|だ]す","[始|はじ]める","オープンする","オープンさせる","やる","[開業|かいぎょう]する","[開店|かいてん]する","[持|も]つ"],"Créer un commerce : [開|ひら]く, [出|だ]す.",{forme:"dictionnaire",cell:"ma|ecr",pieges:[["(開|あ)ける","[開|あ]ける : le geste du matin. Créer : ひらく."],["あく$","Avec を : ひらく."]]}],
  ["c-ma3","ma","Tu tiens une boutique : « J'ouvre à dix heures tous les matins. » (poli)","[毎朝|まいあさ][十時|じゅうじ]に[店|みせ]を","。",["[開|あ]けます","[開|あ]けています","[開|あ]けてます","[開|ひら]きます","[開|ひら]いています","オープンします","オープンしています"],"Le geste du matin : [店|みせ]を[開|あ]ける.",{forme:"〜ます",cell:"ma|ecr",pieges:[["あき|あいて","Avec を : [開|あ]ける."]]}],
  ["c-ma4","ma","« À quelle heure fermez-vous ? » (tu es client, avec [閉|し]まる)","[何時|なんじ]に","か。",["[閉|し]まります","[閉|し]まるんです","[閉店|へいてん]します"],"L'heure de fermeture : [何時|なんじ]に[閉|し]まりますか.",{forme:"〜ます",cell:"ma|ecr",pieges:[["(閉|し)め","Ici, [閉|し]まる : le lieu est le sujet."],["とじ|閉じ","Un lieu qui ferme le soir : [閉|し]まる."]]}],
  ["c-ma5","ma","« Ce magasin a fermé pour de bon l'an dernier. » (avec [閉店|へいてん], poli)","あの[店|みせ]は[去年|きょねん]","。",["[閉店|へいてん]しました","[閉店|へいてん]したんです","[閉店|へいてん]してしまいました"],"[閉店|へいてん]する : fermer le soir, ou pour toujours.",{nuance:1,cell:"ma|ecr",indice:"[閉店|へいてん] + する, au passé poli.",pieges:[["開店|かいてん","[開店|かいてん] : l'ouverture."],["閉まり|しまり","Plutôt pour le soir. Ici, avec [閉店|へいてん]."]]}],
  /* ----- Thème 5 ----- */
  ["c-vo1","vo","« J'ai faim ! » (familier)","お[腹|なか]","！",["[空|す]いた","が[空|す]いた","[空|す]いてる","が[空|す]いてる","[減|へ]った","が[減|へ]った","ぺこぺこ","がぺこぺこ","ぺこぺこだ","がぺこぺこだ","ペコペコ","がペコペコ","ペコペコだ","がペコペコだ","[空|す]いちゃった","が[空|す]いちゃった","[減|へ]ってる","が[減|へ]ってる"],"La faim : おなかがすく.",{cell:"vo|ecr",indice:"空 a deux lectures. Pour le ventre : す.",pieges:[["あい|開","Pour le ventre : すく."],["を","すく n'a pas d'objet : が."]]}],
  ["c-vo2","vo","« Le jour se lève. » ([夜|よ] + [明|あ]ける, neutre)","[夜|よ]が","。",["[明|あ]ける","[明|あ]けてきた","[明|あ]けていく","[明|あ]けてくる","[明|あ]け[始|はじ]めた"],"La nuit s'achève : [夜|よ]が[明|あ]ける.",{forme:"[明|あ]ける",cell:"vo|ecr",pieges:[["開|空","Une période s'achève : [明|あ]ける."],["あく$","Le verbe est [明|あ]ける."]]}],
  ["c-vo3","vo","Écris en kana la lecture de 空いている (peu de voitures) :<br>"+jpS("「[道|みち]が空いている。」"),"[道|みち]が","。",["すいている"],"Peu de voitures, peu de monde : すく.",{cell:"vo|ecr",pieges:[["空","Écris la lecture, en kana."],["あいて","Peu de voitures : すく."]]}],
  ["c-vo4","vo","« Garde ton samedi libre. » ([空|あ]ける + ておく, familier)","[土曜日|どようび]、","ね。",["[空|あ]けておいて","[空|あ]けといて","[空|あ]けて"],"Libérer du temps à l'avance : [空|あ]けておく.",{forme:"〜ておく",cell:"vo|ecr",pieges:[["開","Le kanji du vide : 空."],["(空|あ)いて","On agit : [空|あ]ける."]]}],
  ["c-vo5","vo","« La vue s'est dégagée d'un coup. » ([視界|しかい] + ひらける, neutre)","[急|きゅう]に[視界|しかい]が","。",["[開|ひら]けた","[開|ひら]けました","[開|ひら]けてきた"],"La vue, l'avenir s'ouvrent : ひらける, écrit 開ける.",{nuance:1,cell:"vo|ecr",indice:"ひらける est un ichidan, comme [食|た]べる. Au passé.",pieges:[["あけた","Ici, 開けた se lit ひらけた."],["いた$","La vue qui se dégage : ひらける."]]}],
  /* ----- Thème 6 ----- */
  ["c-fr1","fr","Il pleut : « Ouvre ton parapluie. » (forme て)","[傘|かさ]を","。",["さして","[差|さ]して","[開|ひら]いて","[広|ひろ]げて"],"S'abriter dessous : さす. Le geste de déployer : ひらく.",{cell:"fr|ecr",indice:"Le verbe du parapluie qu'on tient au-dessus de soi : さす.",pieges:[["けて","Un parapluie ne se débouche pas : さす."],["あいて","Avec を, 開いて se lit ひらいて."]]}],
  ["c-fr2","fr","« Ouvre l'eau. » (le robinet, forme て)","[水|みず]を","。",["[出|だ]して","[出|だ]しておいて","[出|だ]しといて","[流|なが]して"],"Faire couler : [水|みず]を[出|だ]す.",{cell:"fr|ecr",indice:"En japonais, on « fait sortir » l'eau.",pieges:[["(開|あ)けて|(開|あ|ひら)いて","Faire couler : [出|だ]す."],["でて|出て","[出|で]る : l'eau sort. On la fait sortir : [出|だ]す."]]}],
  ["c-fr3","fr","« Je me suis ouvert le doigt. » (se couper, neutre)","[指|ゆび]を","。",["[切|き]った","[切|き]ってしまった","[切|き]っちゃった","けがした","[怪我|けが]した","ケガした","[切|き]りました"],"Se couper : [指|ゆび]を[切|き]る.",{cell:"fr|ecr",indice:"Le verbe « couper », au passé.",pieges:[["(開|あ)け|ひら|開い","Se couper : [切|き]る."],["(^|を)きた$","Couper est un godan : [切|き]った."]]}],
  ["c-fr4","fr","Tu présides : « Bien, ouvrons la séance. » (poli)","それでは、[会議|かいぎ]を","。",["[始|はじ]めましょう","[始|はじ]めます","[始|はじ]めたいと[思|おも]います","[始|はじ]めさせていただきます","[開始|かいし]します","[開始|かいし]いたします","[開始|かいし]しましょう","[開|ひら]きます","[開会|かいかい]します","[開会|かいかい]いたします","[始|はじ]めていきましょう","[始|はじ]めようと[思|おも]います"],"Lancer la séance : [会議|かいぎ]を[始|はじ]める.",{cell:"fr|ecr",indice:"En japonais, on « commence » la réunion.",pieges:[["(開|あ)け","On commence : [始|はじ]める."],["(始|はじ)まり","Avec を : [始|はじ]める."]]}],
  ["c-fr5","fr","« J'ai confié mes soucis à une amie. » ([打|う]ち[明|あ]ける, neutre)","[友達|ともだち]に[悩|なや]みを","。",["[打|う]ち[明|あ]けた","[打|う]ち[明|あ]けました"],"S'ouvrir à quelqu'un : [打|う]ち[明|あ]ける.",{cell:"fr|ecr",indice:"[打|う]ち + [明|あ]ける, au passé.",pieges:[["話し|はなし|相談|そうだん","Juste ; ici, avec [打|う]ち[明|あ]ける."],["^(開|明|あ)けた","Il manque le début : [打|う]ち."]]}],
  ["c-fr6","fr","« L'appétit m'est revenu. » ([食欲|しょくよく], neutre)","[食欲|しょくよく]が","。",["[出|で]た","[出|で]てきた","[戻|もど]った","[戻|もど]ってきた","わいた","わいてきた","[湧|わ]いた","[湧|わ]いてきた","[出|で]ました","[出|で]てきました","[戻|もど]りました","[戻|もど]ってきました"],"L'appétit « sort » : [食欲|しょくよく]が[出|で]る.",{nuance:1,cell:"fr|ecr",indice:"L'appétit « sort » : [出|で]る, au passé.",pieges:[["開|あい|あけ","L'appétit « sort » : [出|で]る."],["だした|出した","[出|だ]す : sortir quelque chose. Ici, [出|で]る."]]}]
],

ordre:[
  ["o-ak1","ak","Il fait chaud, ouvrez la fenêtre, s'il vous plaît.",["[暑|あつ]いから","[窓|まど]を","[開|あ]けて","ください"],{debut:"la raison",intrus:["[窓|まど]が"],e:"Raison + から, puis [窓|まど]を[開|あ]けて.",cell:"ak|ord"}],
  ["o-ak2","ak","La porte s'est ouverte et le chat est sorti.",["ドアが","[開|あ]いて","[猫|ねこ]が","[出|で]ていった"],{debut:"la porte",intrus:["[開|あ]けて"],e:"Sans auteur : ドアが[開|あ]いて.",cell:"ak|ord"}],
  ["o-ak3","ak","Le rideau est ouvert exprès.",["カーテンは","わざと","[開|あ]けて","あります"],{debut:"le rideau",intrus:["[開|あ]いて"],e:"わざと : exprès. てある suit le verbe d'action.",cell:"et|ord",nuance:1}],
  ["o-hi1","hi","Demain, une réunion aura lieu dans cette salle.",["[明日|あした]","この[部屋|へや]で","[会議|かいぎ]が","[開|ひら]かれます"],{debut:"le jour, puis le lieu",intrus:["[開|ひら]きます"],e:"Événement + が + [開|ひら]かれる, au passif.",cell:"hi|ord"}],
  ["o-hi2","hi","Quand la fleur s'est ouverte, une abeille est venue.",["[花|はな]が","[開|ひら]いたら","[蜂|はち]が","[来|き]た"],{debut:"la fleur",intrus:["[開|あ]けたら"],e:"Une fleur se déploie : [花|はな]が[開|ひら]く.",cell:"hi|ord"}],
  ["o-vs1","vs","Fermez le livre et ouvrez la fenêtre.",["[本|ほん]を","[閉|と]じて","[窓|まど]を","[開|あ]けて","ください"],{debut:"le livre",intrus:["[閉|し]めて"],e:"Un livre : [閉|と]じる. Une fenêtre : [開|あ]ける.",cell:"ct|ord"}],
  ["o-vs2","vs","Laissez passer l'ambulance, s'il vous plaît.",["[救急車|きゅうきゅうしゃ]に","[道|みち]を","あけて","ください"],{debut:"l'ambulance",intrus:["[開|ひら]いて"],e:"Laisser passer : 〜に[道|みち]をあける.",cell:"vs|ord"}],
  ["o-ma1","ma","Dites-moi à quelle heure ouvre la poste.",["[郵便局|ゆうびんきょく]が","[何時|なんじ]に","[開|あ]くか","[教|おし]えて","ください"],{debut:"la poste",intrus:["[開|あ]けるか"],e:"Question indirecte : [何時|なんじ]に[開|あ]くか.",cell:"ma|ord"}],
  ["o-ma2","ma","Ce café est ouvert jusqu'à onze heures du soir.",["このカフェは","[夜|よる][十一時|じゅういちじ]まで","[開|あ]いて","います"],{debut:"le café",intrus:["[空|す]いて"],e:"L'état qui dure : 〜まで[開|あ]いている.",cell:"ma|ord"}],
  ["o-vo1","vo","Nous avons pris la route après le lever du jour.",["[夜|よ]が","[明|あ]けて","から","[出発|しゅっぱつ]した"],{debut:"la nuit",intrus:["[開|あ]けて","[空|あ]けて"],e:"La nuit s'achève : [夜|よ]が[明|あ]ける.",cell:"vo|ord"}],
  ["o-vo2","vo","Le dimanche, le train est peu rempli.",["[日曜日|にちようび]は","[電車|でんしゃ]が","[空|す]いて","います"],{debut:"le jour",intrus:["[開|あ]いて"],e:"Peu de monde : [空|す]く.",cell:"vo|ord"}],
  ["o-fr1","fr","Il s'est mis à pleuvoir, alors j'ai ouvert mon parapluie.",["[雨|あめ]が","[降|ふ]ってきた","ので","[傘|かさ]を","さした"],{debut:"la pluie",intrus:["[開|あ]けた"],e:"Raison + ので, puis [傘|かさ]をさす.",cell:"fr|ord"}],
  ["o-fr2","fr","J'ai enfin confié mon secret à une amie.",["やっと","[友達|ともだち]に","[秘密|ひみつ]を","[打|う]ち[明|あ]けた"],{debut:"« enfin », puis à qui",intrus:["[開|あ]けた"],e:"S'ouvrir à quelqu'un : 〜に〜を[打|う]ち[明|あ]ける.",cell:"fr|ord"}]
].map(enOrdre),

pieges:[
  ["をを","Un seul を."],
  ["(開|あ)けるます|(開|あ|ひら)くます","ます suit le radical : [開|あ]けます, [開|ひら]きます."]
],

carte:{lignes:"fn",colonnes:"reg"},
genres:{remplir:0,forme:0,retour:0,sens:0,prod:0,registre:0,situation:0,transformation:0,famille:0,qcm:1,champ:1,ordre:1},
dosage:{all:{ecrire:.42,qcm:.28,nuance:.2,ordre:.1}},

generateurs:[G_PAIRE,G_PART,G_ETAT,G_HIRAKU,G_SENS,G_LECTURE,G_LIRE,G_CONTRAIRE,G_LEQUEL,G_HEURES,G_PANNEAU,G_ORDRE_MA,G_LIBRE,G_KANJI,G_SUKU,G_AUTRE,G_AUTRE_Q]

};
