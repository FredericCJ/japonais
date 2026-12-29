// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* =====================================================================
   Données de la page « する ou やる ».
   - NOMS : ce que chaque nom accepte (する, やる ou les deux) et pourquoi ;
   - PRATIQUE, ANTENNE, SERVICES : tables des générateurs (instruments, programmes, registres) ;
   - exercices rédigés : qcm, champs, ordre.
   Carte de maîtrise : une ligne par notion, une colonne par type d'exercice.
   Réglage « Aide » masqué : la phrase entière est à écrire dans les champs fabriqués.
   Outils communs : ../outils-usages.js. Format : GUIDE.md.
   ===================================================================== */
import {SURU,YARU,met,pick,tire,jpS,frS,cap,trou} from "../outils-usages.js";

/* ---------- noms : [japonais, français, "2" les deux | "s" する | "y" やる, pourquoi] ---------- */
const DEUX="Une activité qu'on fait exprès : する est neutre, やる plus parlé.";
const NOMS=[
  ["[宿題|しゅくだい]","les devoirs","2"],["[仕事|しごと]","le travail","2"],["[掃除|そうじ]","le ménage","2"],["[洗濯|せんたく]","la lessive","2"],
  ["テニス","du tennis","2"],["サッカー","du foot","2"],["ゲーム","un jeu","2"],["アルバイト","un petit boulot","2"],["[練習|れんしゅう]","l'entraînement","2"],
  ["パーティー","une fête","2"],["ヨガ","du yoga","2"],["[勉強|べんきょう]","les études","2"],["トランプ","les cartes","2"],["[司会|しかい]","la présentation d'une soirée","2"],
  ["[結婚|けっこん]","un mariage","s","Se marier n'est pas une activité qu'on pratique."],
  ["くしゃみ","un éternuement","s","On n'éternue pas exprès."],
  ["あくび","un bâillement","s","On ne bâille pas exprès."],
  ["しゃっくり","un hoquet","s","On n'a pas le hoquet exprès."],
  ["[息|いき]","respirer","s","On respire sans y penser : [息|いき]をする."],
  ["[損|そん]","une perte (d'argent)","s","On ne perd pas exprès."],
  ["[寝坊|ねぼう]","une panne de réveil","s","On ne se réveille pas trop tard exprès."],
  ["[買|か]い[物|もの]","les courses","s","[買|か]い[物|もの] garde する : à retenir tel quel."],
  ["[心配|しんぱい]","du souci","s","S'inquiéter est un état d'esprit, pas une activité."],
  ["[電話|でんわ]","un coup de fil","s","Un geste bref vers quelqu'un, pas une tâche : する."],
  ["[連絡|れんらく]","un message","s","Prévenir quelqu'un n'est pas une tâche : する."],
  ["[約束|やくそく]","une promesse","s","Un geste bref vers quelqu'un, pas une tâche : する."],
  ["[返事|へんじ]","une réponse","s","Un geste bref vers quelqu'un, pas une tâche : する."],
  ["[質問|しつもん]","une question","s","Un geste bref vers quelqu'un, pas une tâche : する."],
  ["マスク","porter un masque","s","Porter un accessoire : する."],
  ["ネクタイ","porter une cravate","s","Porter un accessoire : する."],
  ["[指輪|ゆびわ]","porter une bague","s","Porter un accessoire : する."],
  ["[花|はな]に[水|みず]","de l'eau aux fleurs","y","やる = donner à une plante. する ne veut jamais dire « donner »."],
  ["[犬|いぬ]にえさ","à manger au chien","y","やる = donner à un animal. する ne veut jamais dire « donner »."],
  ["[弟|おとうと]にお[小遣|こづか]い","de l'argent de poche à son petit frère","y","やる = donner à un plus jeune. する ne veut jamais dire « donner »."],
  ["[猫|ねこ]にミルク","du lait au chat","y","やる = donner à un animal. する ne veut jamais dire « donner »."],
  ["[庭|にわ]の[木|き]に[水|みず]","de l'eau aux arbres du jardin","y","やる = donner à une plante. する ne veut jamais dire « donner »."],
  ["[鳥|とり]にえさ","à manger aux oiseaux","y","やる = donner à un animal. する ne veut jamais dire « donner »."],
  ["ギター","de la guitare","y","Avec un instrument, やる est de loin le plus naturel."],
  ["ピアノ","du piano","y","Avec un instrument, やる est de loin le plus naturel."],
  ["ドラム","de la batterie","y","Avec un instrument, やる est de loin le plus naturel."]
].map(([j,fr,k,e])=>({j,fr,k,e:e||DEUX}));
// phrases qu'on ne peut pas dire impossibles : [指輪|ゆびわ]をやる (« offrir une bague ») se dit, [連絡|れんらく]をやる se lit, ギターをする s'entend
const NUANCES=["マスク","ネクタイ","[指輪|ゆびわ]","[返事|へんじ]","[連絡|れんらく]","[電話|でんわ]","[寝坊|ねぼう]","ギター","ピアノ","ドラム"];
const PAR={"2":NOMS.filter(n=>n.k==="2"),s:NOMS.filter(n=>n.k==="s"),y:NOMS.filter(n=>n.k==="y")};
const NETS={s:PAR.s.filter(n=>!NUANCES.includes(n.j)),y:PAR.y.filter(n=>!NUANCES.includes(n.j))};
const VERBES=["する","やる","les deux"],RANG={s:0,y:1,"2":2};

/* ---------- générateurs ---------- */
// quel verbe pour ce nom ? (série d'un thème : plus souvent ses noms)
const G_QUEL={id:"g-quel",t:"co",cat:"qcm",poids:1.4,cells:["co|ch","su|ch","ya|ch"],series:{all:1.4,co:1.2,se:1.2,ya:1.2},fabrique:(O,deja,cible)=>{
  const n=tire(O,PAR[{"co|ch":"2","su|ch":"s","ya|ch":"y"}[cible]||pick(O,["2","s","y"])],deja);
  return {type:"qcm",q:"Quel verbe est naturel après "+jpS(n.j+"を")+" ? <span class=\"fr\">("+n.fr+")</span>",o:VERBES,ordreFixe:true,juste:RANG[n.k],e:n.e,
    cell:{"2":"co|ch",s:"su|ch",y:"ya|ch"}[n.k]};
}};
// la phrase impossible parmi quatre
const FORMES=["{TA}。","{I}ました。","{TE}いる。","{I}ます。"];
const faire=(O,n,v,f)=>n.j+"を"+met(v,f);
const G_IMP={id:"g-impossible",t:"se",cat:"qcm",poids:1.3,cells:["su|comp","ya|comp"],series:{all:1.2,se:1.3,ya:.8},fabrique:(O,deja,cible)=>{
  const k={"su|comp":"s","ya|comp":"y"}[cible]||(O.rnd(3)?"s":"y"),n=tire(O,NETS[k],deja),f=pick(O,FORMES);
  const bons=O.shuffle(PAR["2"]).slice(0,2).map(x=>faire(O,x,O.rnd(2)?SURU:YARU,f)).concat(faire(O,pick(O,NETS[k==="s"?"y":"s"]),k==="s"?YARU:SURU,f));
  return {type:"qcm",q:"Une de ces phrases ne se dit pas. Laquelle ?",o:[faire(O,n,k==="s"?YARU:SURU,f)].concat(bons),e:n.e,cell:k==="s"?"su|comp":"ya|comp"};
}};
// する → やる et やる → する, à toutes les formes
const TOUTES=["{I}ます","{I}ました","{A}ない","{TA}","{TE}いる","{VOL}","{I}たい","{TE}ください","{A}なくてもいい","{A}なければならない","{TE}しまった","{TA}ほうがいい","{BA}いい","{TE}みる"];
const ACT=PAR["2"].filter(n=>n.fr!=="la présentation d'une soirée");
const G_VERS_YARU={id:"g-vers-yaru",t:"co",cat:"ecrire",poids:1.7,cells:["cj|tr"],series:{all:1.4,co:1.8},fabrique:(O,deja)=>{
  const n=tire(O,ACT,deja),f=pick(O,TOUTES);
  return trou(O,{q:"Dis-le avec やる, à la même forme.<br>"+jpS(faire(O,n,SURU,f)+"。"),debut:n.j+"を",rep:[met(YARU,f)],
    e:"やる est un godan en る : やらない, やります, やって, やった, やれば, やろう.",indice:"やる se conjugue comme [取|と]る : ら, り, る, れ, ろ, って.",
    pieges:[["やない|やま[すし]|やて$|やた$|やよう|やなけ|やなく|やたい|やたほう|やてい|やてく|やてし|やてみ","やる est un godan : らない, ります, って."],["(^|を)(し|する|すれ)","Le verbe demandé est やる."]]});
}};
const G_VERS_SURU={id:"g-vers-suru",t:"co",cat:"ecrire",poids:1,cells:["cj|tr"],series:{all:.8,co:.9,re:1.2},fabrique:(O,deja)=>{
  const n=tire(O,ACT,deja),f=pick(O,TOUTES);
  return trou(O,{q:"Dis-le de façon neutre, avec する, à la même forme.<br>"+jpS(faire(O,n,YARU,f)+"。"),debut:n.j+"を",rep:[met(SURU,f)],
    e:"する est irrégulier : しない, します, して, した, すれば, しよう.",indice:"する : し devant ない, ます, て, た ; すれば, しよう.",
    pieges:[["や[らりるれろっ]","Le verbe demandé est する."],["すら|すり|すっ","する est irrégulier : しない, します, して."]]});
}};
// la même tâche, dite à un ami, à un professeur ou dans un journal
const TONS=[
  ["Tu demandes à un ami s'il a déjà fait ça :",n=>[n+"、もうやった？",[n+"をなさいましたか。","Très respectueux : étrange entre amis."],[n+"をいたしましたか。","いたす : pour soi, jamais pour l'autre."],[n+"を[行|おこな]いましたか。","Écrit officiel : trop raide entre amis."]],"Entre amis : やる, et を tombe."],
  ["Tu réponds à ton professeur que c'est fait :",n=>[n+"をしました。",[n+"、やったよ。","Familier : entre amis."],[n+"をなさいました。","なさる : jamais pour soi."],[n+"、やっちゃった。","Familier, et ça sonne comme une gaffe."]],"Avec un professeur : ます, et する."],
  ["Tu l'écris dans ton journal, au style neutre :",n=>[n+"をした。",[n+"をしました。","Poli : dans un journal, on ne s'adresse à personne."],[n+"、やったよ。","よ : on parle à quelqu'un."],[n+"をいたしました。","Très formel."]],"Pour soi, à l'écrit : する, forme simple."]
];
const TACHES=["[宿題|しゅくだい]","[掃除|そうじ]","[洗濯|せんたく]","[練習|れんしゅう]","[片付|かたづ]け","[日本語|にほんご]の[勉強|べんきょう]"];
const G_TON={id:"g-ton",t:"co",cat:"nuance",poids:1.2,cells:["re|ch"],series:{all:.8,co:1.2,re:.8},fabrique:(O,deja)=>{
  const [q,o,e]=tire(O,TONS,deja);return {type:"qcm",q,o:o(pick(O,TACHES)),e};
}};
// pratiquer un instrument, ou jouer un morceau en ce moment
const PRATIQUE=[["ギター","de la guitare",["[弾|ひ]く","g"]],["ピアノ","du piano",["[弾|ひ]く","g"]],["バイオリン","du violon",["[弾|ひ]く","g"]],
  ["トランペット","de la trompette",["[吹|ふ]く","g"]],["フルート","de la flûte",["[吹|ふ]く","g"]],["ドラム","de la batterie",["たたく","g"]]];
const DUREES=[["[三年|さんねん]","trois ans"],["[十年|じゅうねん]","dix ans"],["[半年|はんとし]","six mois"],["[五年|ごねん]","cinq ans"]];
const G_PRAT={id:"g-pratique",t:"ya",cat:"ecrire",poids:1.2,cells:["pr|ecr"],fabrique:(O,deja)=>{
  const [i,fr]=tire(O,PRATIQUE,deja),[d,dfr]=pick(O,DUREES),pres=O.rnd(2);
  return pres?trou(O,{q:"Traduis (poli, avec やる) : "+frS("Je fais "+fr+" depuis "+dfr+"."),debut:i+"を"+d+"",rep:["やっています","やってます","やっているんです"],fin:"。",
      e:"Pratiquer un instrument : 〜をやっている.",indice:"Une activité qu'on pratique : やる, à la forme ています.",pieges:[["(^|を|[年月])して","Avec un instrument, やる est bien plus naturel."],["やります$","Une activité qui dure : 〜ています."]]})
    :trou(O,{q:"Traduis (poli, avec やる) : "+frS("Au lycée, je faisais "+fr+"."),debut:"[高校|こうこう]のとき、"+i+"を",rep:["やっていました","やってました","やっていたんです"],fin:"。",
      e:"Pratiquer un instrument : 〜をやっていた.",indice:"Une activité qui a duré : やる, à la forme ていました.",pieges:[["(^|を)して","Avec un instrument, やる est bien plus naturel."],["やりました$","Une activité qui a duré : 〜ていました."]]});
}};
const G_JOUER={id:"g-jouer",t:"ya",cat:"nuance",poids:1,cells:["pr|ch"],fabrique:(O,deja)=>{
  const [i,fr,v]=tire(O,PRATIQUE,deja),autre=pick(O,[["[弾|ひ]く","g"],["[吹|ふ]く","g"],["たたく","g"]].filter(x=>x[0]!==v[0]));
  return {type:"qcm",q:"Un musicien joue "+fr+" dans la rue, en ce moment. Tu le montres :",o:["あの[人|ひと]、"+i+"を"+met(v,"{TE}いるよ")+"。",
    ["あの[人|ひと]、"+i+"をしているよ。","Avec un instrument, する est peu naturel."],["あの[人|ひと]、"+i+"を"+met(autre,"{TE}いるよ")+"。","[弾|ひ]く : cordes et clavier ; [吹|ふ]く : on souffle ; たたく : on frappe."],
    ["あの[人|ひと]、"+i+"がやっているよ。","L'instrument est ce qu'on joue : を."]],e:"Le geste a son verbe ("+v[0]+"). やっている dirait plutôt qu'il pratique cet instrument."};
}};
// ce qui passe à la télé, à la radio, au cinéma
const ANTENNE=[["テレビで","à la télé",[["ニュース","les infos"],["[天気予報|てんきよほう]","la météo"],["サッカーの[試合|しあい]","un match de foot"],["ドラマ","une série"],["アニメ","un dessin animé"]]],
  ["[映画館|えいがかん]で","au cinéma",[["フランスの[映画|えいが]","un film français"],["[古|ふる]い[映画|えいが]","un vieux film"],["[怖|こわ]い[映画|えいが]","un film d'horreur"]]],
  ["ラジオで","à la radio",[["[英語|えいご]の[番組|ばんぐみ]","une émission d'anglais"],["ジャズの[番組|ばんぐみ]","une émission de jazz"]]]];
const EMISSIONS=ANTENNE.flatMap(([lieu,lfr,l])=>l.map(([j,fr])=>({lieu,lfr,j,fr})));
const G_ANT={id:"g-antenne",t:"ya",cat:"ecrire",poids:1.1,cells:["pr|ecr"],fabrique:(O,deja)=>{
  const x=tire(O,EMISSIONS,deja),q=O.rnd(3)===0;
  return trou(O,{q:"Traduis (poli, avec やる) : "+frS(q?"Est-ce qu'il y a "+x.fr+" "+x.lfr+" en ce moment ?":"En ce moment, il y a "+x.fr+" "+x.lfr+"."),debut:"[今|いま]、"+x.lieu+x.j+"を",
    rep:["やっています","やってます"],fin:q?"か。":"。",e:"Ce qui passe à l'écran ou à l'antenne : 〜をやっている.",indice:"« Passer, être à l'affiche » : やる, à la forme ています.",
    pieges:[["(^|を)して","Pour un programme : やる, pas する."],["あり","Juste, mais on demande やる : やっています."]]});
}};
// se proposer, demander : à qui tu parles
const SERVICES=[["コピー","des copies"],["[予約|よやく]","de la réservation"],["[準備|じゅんび]","des préparatifs"],["[掃除|そうじ]","du ménage"],["[説明|せつめい]","des explications"],["[片付|かたづ]け","du rangement"]];
const G_OFFRE={id:"g-offre",t:"re",cat:"nuance",poids:1.4,cells:["re|ch"],fabrique:(O,deja)=>{
  const [j,fr]=tire(O,SERVICES,deja),k=O.rnd(3),N=j+"は[私|わたし]が";
  const nasaru=[N+"なさいます。","なさる honore les autres : jamais pour soi."],yaruyo=[N+"やるよ。","Familier : entre amis seulement."],teyaru=[N+"やってやります。","〜てやる : de haut en bas, blessant ici."];
  const [qui,bon,f]=k===0?["Une amie",N+"やるよ。",[nasaru,teyaru,[N+"いたします。","Très poli : étrange entre amis."]]]
    :k===1?["Ton chef",N+"やります。",[nasaru,yaruyo,teyaru]]:["Un client",N+"いたします。",[nasaru,yaruyo,teyaru]];
  return {type:"qcm",q:qui+" est devant toi. "+frS("Je m'occupe "+fr+".")+" Que dis-tu ?",o:[bon].concat(f),
    e:k===0?"Entre amis : やる.":k===1?"Avec un supérieur : [私|わたし]がやります, je m'en charge (ou いたします).":"Avec un client : いたす, le する de l'humilité."};
}};
const G_HONN={id:"g-honneur",t:"re",cat:"ecrire",poids:1.1,cells:["re|ecr"],fabrique:(O,deja)=>{
  const [n,fr]=tire(O,[["ゴルフ","jouez au golf"],["テニス","jouez au tennis"],["[料理|りょうり]","faites la cuisine"],["ヨガ","faites du yoga"],["[釣|つ]り","pêchez"]],deja),[qui,qfr]=pick(O,[["[部長|ぶちょう]","chef"],["[先生|せんせい]","professeur"],["[社長|しゃちょう]","patron"]]);
  return trou(O,{q:"Demande avec respect : "+frS("Vous "+fr+", "+qfr+" ?"),debut:qui+"、"+n+"は",rep:["なさいます","されます","なさるんです","されるんです","なさっています","されています","おやりになります","おやりになるんです"],fin:"か。",
    e:"Pour honorer quelqu'un, する devient なさる (なさいます) ou される (されます).",indice:"する version « respect » : なさいます ou されます.",
    pieges:[["いたし","いたす abaisse celui qui agit : pour soi, jamais pour l'autre."],["(^|[^お])や[りっ]","やる tout seul est trop familier avec un supérieur."],["なさります","なさる fait なさいます."]]});
}};
// mettre dans l'ordre : moment, personne, activité, verbe
const MOMENTS=[["[日曜日|にちようび]は","le dimanche"],["[夏休|なつやす]みは","pendant les vacances d'été"],["[仕事|しごと]の[後|あと]は","après le travail"],["[朝|あさ]は","le matin"]];
const GENS=[["[友達|ともだち]と","avec des amis"],["[兄|あに]と","avec mon grand frère"],["[会社|かいしゃ]の[人|ひと]と","avec des collègues"]];
const G_ORDRE={id:"g-ordre",t:"co",cat:"ordre",poids:1,cells:["co|ord"],fabrique:(O,deja)=>{
  const [m,mfr]=tire(O,MOMENTS,deja),[g,gfr]=pick(O,GENS),[a,afr]=pick(O,[["テニス","je fais du tennis"],["サッカー","je fais du foot"],["ヨガ","je fais du yoga"],["ゲーム","je joue aux jeux vidéo"]]),y=O.rnd(2);
  const fr=cap(mfr)+", "+afr+" "+gfr+".";
  return {type:"ordre",fr,ch:[m,g,a+"を",y?"やって":"して","います"],consigne:frS(fr)+" Dans l'ordre : moment, personne, activité, verbe.",e:y?"やって + います : l'activité qu'on pratique, ton parlé.":"して + います : l'habitude, ton neutre."};
}};

/* =====================================================================
   La leçon
   ===================================================================== */
export default {

page:{
  id:"suru-yaru",   // clé de sauvegarde : ne plus la changer
  niveau:"N5",      // furigana au-delà des kanji N5
  kanjiConnus:"",
  mur:40,
  libelleForme:"Aide (début et fin de phrase)",
  libelles:{carteAxes:{fn:"notions",reg:"types d'exercice",t:"thèmes",gabarit:"formes",famille:"familles"}}
},

themes:[
  ["co","Les deux marchent",1],
  ["se","する seulement",2],
  ["ya","やる seulement",3],
  ["di","Le choix change le sens",4],
  ["re","Registre et politesse",5]
],

fonctions:{
  co:["Les deux","une activité concrète, faite exprès : [宿題|しゅくだい]をする／やる",null],
  cj:["Conjuguer やる","やらない, やります, やって, やろう",null],
  su:["する seul","[結婚|けっこん]する, くしゃみをする, [音|おと]がする, 〜にする",null],
  ya:["やる seul","donner : [水|みず]をやる ; cri de joie : やった",null],
  pr:["Pratiquer, passer","ギターをやっている, [映画|えいが]をやっている",null],
  di:["Paires","どうする／どうやる, しすぎ／やりすぎ",null],
  ex:["Mots avec やる","やり[方|かた], やる[気|き], やり[直|なお]す, やってみる",null],
  re:["Registre","やる, します, いたします, なさいます, [行|おこな]います",null]
},
registres:{comp:"comprendre",ecr:"écrire",tr:"transformer",ch:"choisir",ord:"ordre"},

lexique:[],gabarits:[],variantes:{},transformations:[],situations:[],

qcm:[
  /* ----- Thème 1 : les deux marchent ----- */
  ["q-co1","co","Entre amis : « Tu as fait tes devoirs ? »",["[宿題|しゅくだい]、やった？",["[宿題|しゅくだい]、やた？","やる est un godan : やった."],["[宿題|しゅくだい]、しった？","する fait した."],["[宿題|しゅくだい]、やりた？","Forme た : やった."]],"やる → やった, comme [取|と]る → [取|と]った.",{cell:"cj|ch"}],
  ["q-co2","co","Quelle est la forme en ない de やる ?",["やらない",["やない","Ce serait un ichidan."],["やりない","やり est le radical de ます."],["やるない","On change る en ら."]],"Godan en る : る devient ら devant ない.",{cell:"cj|ch"}],
  ["q-co3","co","« On s'y met ! » Quelle forme de やる ?",["さあ、やろう！",["さあ、やよう！","よう est pour les ichidan."],["さあ、やりろう！","る devient ろ, puis う."],["さあ、やるう！","る devient ろ, puis う."]],"Volitif des godan : る → ろう.",{cell:"cj|ch"}],
  ["q-co4","co","Que veut dire "+jpS("テニスをやっています")+" ?",["Je fais du tennis (je pratique).",["Je veux faire du tennis.","Ce serait やりたいです."],["J'ai arrêté le tennis.","Ce serait やめました."],["Je regarde du tennis.","Ce serait [見|み]ています."]],"Une activité + やっている : on la pratique, pas forcément à l'instant.",{cell:"co|comp"}],
  ["q-co5","co","Quel nom accepte aussi bien する que やる ?",["[掃除|そうじ] (le ménage)",["[結婚|けっこん] (le mariage)","[結婚|けっこん]する seulement."],["くしゃみ (l'éternuement)","Pas fait exprès : する."],["[指輪|ゆびわ] (la bague)","Accessoire porté : する."]],"Le ménage est une activité concrète, faite exprès.",{cell:"co|ch"}],
  ["q-co6","co","« J'ai travaillé mon japonais. » Quelle phrase est juste ?",["[日本語|にほんご]の[勉強|べんきょう]をやった。",["[日本語|にほんご]を[勉強|べんきょう]やった。","やる ne se colle pas au nom : [勉強|べんきょう]をやる."],["[日本語|にほんご]を[勉強|べんきょう]をやった。","Un seul を par verbe."],["[日本語|にほんご]の[勉強|べんきょう]がやった。","L'activité est marquée par を."]],"Nom + する ([勉強|べんきょう]する), ou nom + を + やる ([勉強|べんきょう]をやる).",{cell:"co|ch"}],
  ["q-co7","co",jpS("[今|いま]やれば、[早|はや]く[終|お]わる。"),["Si on le fait maintenant, ce sera vite fini.",["On l'a fait vite, c'est fini.","やれば : une condition."],["Arrête maintenant, c'est fini.","« Arrêter » est やめる."],["Il faut le finir maintenant.","やれば : « si on le fait »."]],"やる → やれば : si on le fait.",{cell:"cj|comp"}],
  ["q-co8","co","« Il faut que je fasse la lessive. » (à un ami)",["[洗濯|せんたく]、やらなきゃ。",["[洗濯|せんたく]、やなきゃ。","Godan : やらなきゃ."],["[洗濯|せんたく]、やりなきゃ。","なきゃ suit la forme ない : やら."],["[洗濯|せんたく]、やっちゃ。","やっちゃ vient de やっては."]],"やらなければ → やらなきゃ.",{cell:"cj|ch"}],
  ["n-co1","co","Ton chef cherche quelqu'un. Qu'est-ce que "+jpS("[私|わたし]がやります")+" ajoute à "+jpS("[私|わたし]がします")+" ?",["La volonté : « je m'en charge ».",["Plus de politesse.","Les deux sont polis. やります est même un peu plus parlé."],["Un ton plus écrit.","C'est le contraire : やる est plus parlé."],["Le doute : « peut-être moi ».","C'est le contraire : on s'engage."]],"やる montre qu'on s'y met de bon cœur.",{nuance:1,cell:"co|comp"}],
  ["n-co2","co","Avant un match, tu motives ton équipe :",["よし、やるぞ！",["よし、するぞ！","する constate, il ne motive pas."],["よし、やられるぞ！","やられる : se faire battre."],["よし、いたすぞ！","いたす est humble et formel."]],"Sans objet, pour se lancer : toujours やる.",{nuance:1,cell:"co|ch"}],
  ["n-co3","co","Tu te présentes par écrit : « J'aime faire du tennis. »",["[趣味|しゅみ]はテニスをすることです。",["[趣味|しゅみ]はテニス、やってるよ。","Écrit : pas de よ ni de てる."],["[趣味|しゅみ]はテニス、やるぞ！","Un cri pour se lancer, pas une présentation."],["[趣味|しゅみ]はテニスをやっちゃうことです。","ちゃう : très parlé."]],"À l'écrit, する.",{nuance:1,cell:"re|ch"}],
  ["n-co4","co","Un ami dit seulement "+jpS("[昨日|きのう]、やった。")+" Que lui demandes-tu ?",["[何|なに]を？",["どこが？","やる a un objet : を."],["[誰|だれ]に？","On ne sait pas encore ce qu'il a fait."],["いくら？","Rien à voir avec un prix."]],"やる seul est vague : il faut savoir quoi.",{nuance:1,cell:"co|comp"}],
  ["n-co5","co","Laquelle de ces phrases est la plus familière ?",["[宿題|しゅくだい]、やってない。",["[宿題|しゅくだい]をしていません。","Poli."],["[宿題|しゅくだい]をしていない。","Neutre."],["[宿題|しゅくだい]をやっていません。","Poli, ton parlé."]],"やる + てない (sans い) + を disparu : trois marques du familier.",{nuance:1,cell:"re|comp"}],
  ["n-co6","co","Journal intime, style neutre : « Aujourd'hui, j'ai fait le ménage. »",["[今日|きょう]は[掃除|そうじ]をした。",["[今日|きょう]は[掃除|そうじ]をしました。","Poli : on ne s'adresse à personne."],["[今日|きょう]は[掃除|そうじ]やってるよ。","よ : on parle à quelqu'un."],["[今日|きょう]は[掃除|そうじ]をいたした。","いたす est très formel."]],"Le constat neutre : する à la forme simple.",{nuance:1,cell:"re|ch"}],

  /* ----- Thème 2 : する seulement ----- */
  ["q-se1","se","« Je me marie le mois prochain. »",["[来月|らいげつ]、[結婚|けっこん]します。",["[来月|らいげつ]、[結婚|けっこん]やります。","Se marier n'est pas une tâche : する."],["[来月|らいげつ]、[結婚|けっこん]をやります。","Ce n'est pas une activité qu'on pratique."],["[来月|らいげつ]、[結婚|けっこん]にします。","にする : choisir."]],"[結婚|けっこん]する, [卒業|そつぎょう]する, [到着|とうちゃく]する : jamais やる.",{cell:"su|ch"}],
  ["q-se2","se","« J'ai mal à la tête. » (un symptôme)",["[頭痛|ずつう]がします。",["[頭痛|ずつう]をやります。","Personne ne le fait exprès."],["[頭痛|ずつう]がやります。","がする : une sensation."],["[頭痛|ずつう]にします。","にする : choisir."]],"Une sensation qui vient toute seule : がする.",{cell:"su|ch"}],
  ["q-se3","se","Au café : « Je prends un thé vert. »",["お[茶|ちゃ]にします。",["お[茶|ちゃ]にやります。","にする est figé."],["お[茶|ちゃ]がします。","がする : sentir, entendre."],["お[茶|ちゃ]になります。","になる : devenir."]],"Choisir : 〜にする.",{cell:"su|ch"}],
  ["q-se4","se","« Cette montre coûte 50 000 yens. »",["この[時計|とけい]は[五万円|ごまんえん]する。",["この[時計|とけい]は[五万円|ごまんえん]やる。","Un prix n'agit pas."],["この[時計|とけい]は[五万円|ごまんえん]にする。","にする : fixer le prix à…"],["この[時計|とけい]を[五万円|ごまんえん]する。","La montre est le thème : は."]],"Prix + する, sans particule.",{cell:"su|ch"}],
  ["q-se5","se","« Il a les yeux bleus. »",["[青|あお]い[目|め]をしています。",["[青|あお]い[目|め]をやっています。","Un trait n'est pas une action."],["[青|あお]い[目|め]にしています。","にする : rendre."],["[青|あお]い[目|め]がしています。","がする : bruit, odeur, goût."]],"Un trait physique : 〜をしている.",{cell:"su|ch"}],
  ["q-se6","se","Quel nom refuse やる ?",["[約束|やくそく] (la promesse)",["[練習|れんしゅう] (l'entraînement)","[練習|れんしゅう]をやる se dit."],["[仕事|しごと] (le travail)","[仕事|しごと]をやる se dit."],["ゲーム (un jeu)","ゲームをやる se dit."]],"Promettre : un geste bref vers quelqu'un, pas une tâche.",{cell:"su|ch"}],
  ["q-se7","se",jpS("[変|へん]な[音|おと]がする。"),["On entend un drôle de bruit.",["Je fais un drôle de bruit.","がする : le bruit vient tout seul."],["Fais un drôle de bruit.","Ce n'est pas un ordre."],["Le bruit a changé.","[変|へん]な : bizarre."]],"[音|おと]がする : un bruit se fait entendre.",{cell:"su|comp"}],
  ["q-se8","se","« Mettez un masque, s'il vous plaît. »",["マスクをしてください。",["マスクをやってください。","Un accessoire se porte avec する."],["マスクを[着|き]てください。","[着|き]る : chemise, manteau, kimono."],["マスクにしてください。","にする : choisissez le masque."]],"Accessoires : 〜をする.",{cell:"su|ch"}],
  ["n-se1","se","Pourquoi くしゃみをした, et jamais くしゃみをやった ?",["Parce qu'on n'éternue pas exprès.",["Parce que くしゃみ est un mot poli.","Aucun rapport avec la politesse."],["Parce que c'est au passé.","くしゃみをする, au présent, c'est pareil."],["Parce que くしゃみ s'écrit en kana.","L'écriture n'y change rien."]],"やる demande quelqu'un qui agit volontairement.",{nuance:1,cell:"su|comp"}],
  ["n-se2","se","À un ami, en partant : « Je te recontacte plus tard. »",["あとで[連絡|れんらく]するね。",["あとで[連絡|れんらく]やるね。","Prévenir un ami n'est pas une tâche : する."],["あとで[連絡|れんらく]してやるね。","〜てやる : de haut en bas."],["あとで[連絡|れんらく]をやるね。","Prévenir un ami n'est pas une tâche : する."]],"[連絡|れんらく], [電話|でんわ], [返事|へんじ], [約束|やくそく] : する.",{nuance:1,cell:"su|ch"}],
  ["n-se3","se","Lequel de ces verbes peut devenir 〜をやる ?",["[練習|れんしゅう]する",["[到着|とうちゃく]する","Arriver n'est pas une activité."],["[卒業|そつぎょう]する","Un événement, pas une activité."],["[安心|あんしん]する","Un sentiment, pas une activité."]],"S'entraîner prend du temps et de la volonté : [練習|れんしゅう]をやる.",{nuance:1,cell:"co|comp"}],
  ["n-se4","se","Chez le médecin, tu décris ce que tu sens :",["[吐|は]き[気|け]がします。",["[吐|は]き[気|け]をします。","Une sensation : が."],["[吐|は]き[気|け]をやります。","On ne le fait pas exprès."],["[吐|は]き[気|け]をいたします。","Une sensation prend が, même au plus poli."]],"[吐|は]き[気|け] (nausée), [寒気|さむけ] (frissons), めまい (vertige) + がする.",{nuance:1,cell:"su|ch"}],
  ["n-se5","se",jpS("[大|おお]きい[音|おと]がした")+" / "+jpS("[大|おお]きい[音|おと]を[立|た]てた")+" : la différence ?",["La 2ᵉ a un responsable.",["La 2ᵉ est plus polie.","Même registre."],["La 1ʳᵉ parle de musique.","[音|おと] est n'importe quel bruit."],["Aucune différence.","がした : on ne dit pas qui."]],"がする : ça s'entend. を[立|た]てる : quelqu'un fait du bruit.",{nuance:1,cell:"su|comp"}],
  ["n-se6","se","Tu ranges ta chambre avant une visite : « Je rends la pièce propre. »",["[部屋|へや]をきれいにする。",["[部屋|へや]をきれいにやる。","Rendre + adjectif : する."],["[部屋|へや]がきれいにする。","La pièce est l'objet : を."],["[部屋|へや]をきれいになる。","になる : devenir, sans を."]],"Changer un état : 〜くする, 〜にする, jamais やる.",{nuance:1,cell:"su|ch"}],

  /* ----- Thème 3 : やる seulement ----- */
  ["q-ya1","ya","« Tu as arrosé les fleurs ? »",["[花|はな]に[水|みず]、やった？",["[花|はな]に[水|みず]、した？","する ne veut jamais dire « donner »."],["[花|はな]に[水|みず]、くれた？","くれる : on me donne à moi."],["[花|はな]を[水|みず]、やった？","Celui qui reçoit : に."]],"Donner à une plante : [水|みず]をやる.",{cell:"ya|ch"}],
  ["q-ya2","ya","« Je fais du piano depuis dix ans. » Le plus naturel :",["ピアノを[十年|じゅうねん]やっています。",["ピアノを[十年|じゅうねん]しています。","する s'entend, mais やる est bien plus naturel."],["ピアノが[十年|じゅうねん]やっています。","L'objet prend を."],["ピアノに[十年|じゅうねん]やっています。","L'objet prend を."]],"Pratiquer un instrument : やる.",{cell:"pr|ch"}],
  ["q-ya3","ya","Au téléphone : « Vous êtes ouverts aujourd'hui ? »",["[今日|きょう]はやっていますか。",["[今日|きょう]はしていますか。","する seul : « faire quoi ? »"],["[今日|きょう]はやらせますか。","やらせる : faire faire."],["[今日|きょう]はやめていますか。","やめる : arrêter."]],"Un magasin ouvert : やっている.",{cell:"pr|ch"}],
  ["q-ya4","ya","Quel cri pour « Youpi, j'ai réussi ! » ?",["やった！",["した！","した, tout seul, n'est pas un cri de joie."],["やる！","Au passé : c'est fait."],["やれた！","« J'ai pu le faire » : un constat."]],"やった, au passé, tout seul.",{cell:"ya|ch"}],
  ["q-ya5","ya",jpS("[仕事|しごと]の[後|あと]、[一杯|いっぱい]やる？"),["On va boire un verre après le travail ?",["On fait encore un travail ?","[一杯|いっぱい] : un verre."],["Tu as beaucoup de travail ?","やる : ici, boire."],["Tu me donnes un verre d'eau ?","やる ne vient pas vers moi."]],"[一杯|いっぱい]やる : boire un verre (d'alcool).",{cell:"ya|comp"}],
  ["q-ya6","ya",jpS("[駅前|えきまえ]の[映画館|えいがかん]、[今|いま]、[何|なに]やってる？"),["Qu'est-ce qui passe au cinéma de la gare ?",["Que fais-tu au cinéma de la gare ?","On parle du cinéma, pas de toi."],["Que vend-on au cinéma de la gare ?","[売|う]ってる."],["Où est le cinéma de la gare ?","どこ."]],"Un film, une pièce, une émission : やっている.",{cell:"pr|comp"}],
  ["q-ya7","ya","« Donne à manger au chat. » (à ton petit frère)",["[猫|ねこ]にえさをやって。",["[猫|ねこ]にえさをして。","する ne veut jamais dire « donner »."],["[猫|ねこ]がえさをやって。","Celui qui reçoit : に."],["[猫|ねこ]にえさをくれて。","くれる : vers moi."]],"やる : du haut vers le bas. あげる se dit aussi, plus doux.",{cell:"ya|ch"}],
  ["n-ya1","ya","À la télé, il y a du foot. Tu le dis à ta famille :",["テレビでサッカーをやってるよ。",["テレビでサッカーをしてるよ。","On comprend mal : qui joue ?"],["テレビでサッカーがしてるよ。","がする : bruit, odeur."],["テレビでサッカーになってるよ。","になる : devenir."]],"Un programme « passe » : やっている.",{nuance:1,cell:"pr|ch"}],
  ["n-ya2","ya","Ta voisine de 30 ans dit "+jpS("[花|はな]に[水|みず]をあげる")+". Est-ce une faute ?",["Non : beaucoup de gens le disent.",["Oui : あげる est pour les supérieurs.","C'est あげる entre égaux, [差|さ]し[上|あ]げる pour un supérieur."],["Oui : il faut する.","する ne veut jamais dire « donner »."],["Non : やる a disparu.","やる reste majoritaire."]],"Enquête officielle de 2026 : [水|みず]をやる 61 %, [水|みず]をあげる 38 %.",{nuance:1,cell:"ya|comp"}],
  ["n-ya3","ya",jpS("ピアノを[弾|ひ]いている")+" ou "+jpS("ピアノをやっている")+" ? Tu entends ta voisine jouer.",["ピアノを[弾|ひ]いている。",["ピアノをやっている。","Plutôt : elle apprend le piano."],["ピアノをしている。","Avec un instrument, する est peu naturel."],["ピアノがしている。","Un piano ne joue pas tout seul."]],"[弾|ひ]く : le geste, maintenant. やる : l'activité pratiquée.",{nuance:1,cell:"pr|ch"}],
  ["n-ya4","ya","Qui peut dire "+jpS("[教|おし]えてやるよ")+" sans blesser ?",["Un grand frère à son petit frère.",["Un élève à son professeur.","Impensable : de haut en bas."],["Un vendeur à un client.","Très impoli."],["Toi à un inconnu dans la rue.","Hautain : [教|おし]えましょうか."]],"〜てやる va du haut vers le bas, entre proches.",{nuance:1,cell:"ya|comp"}],
  ["n-ya5","ya",jpS("[兄|あに]は[店|みせ]をやっています")+" : que fait ton grand frère ?",["Il tient un magasin.",["Il fait des courses.","[買|か]い[物|もの]をしている."],["Il est devant un magasin.","[店|みせ]の[前|まえ]にいる."],["Il nettoie un magasin.","[掃除|そうじ]している."]],"[店|みせ]をやっている : tenir, gérer un commerce.",{nuance:1,cell:"pr|comp"}],
  ["n-ya6","ya","Tu demandes à une amie ses loisirs. Laquelle est naturelle ?",["[何|なに]かスポーツやってる？",["[何|なに]かスポーツしられる？","Cette forme n'existe pas."],["[何|なに]かスポーツにしてる？","にする : choisir."],["[何|なに]かスポーツがしてる？","がする : bruit, odeur."]],"« Tu pratiques un sport ? » : やってる, le plus courant à l'oral.",{nuance:1,cell:"pr|ch"}],

  /* ----- Thème 4 : le choix change le sens ----- */
  ["q-di1","di",jpS("どうする？"),["Qu'est-ce qu'on fait ? (que décider)",["Comment on fait ? (quelle méthode)","Plutôt どうやる？"],["Pourquoi ?","どうして？"],["Comment vas-tu ?","[元気|げんき]？"]],"どうする : la décision. どうやる : la manière.",{cell:"di|comp"}],
  ["q-di2","di","Tu ne sais pas te servir de la machine. Tu demandes :",["これ、どうやるの？",["これ、どうやったの？","« Comment as-tu fait ? » : c'est déjà fait."],["これ、どうなるの？","Qu'est-ce que ça va devenir ?"],["これ、どうしたの？","Qu'est-ce qui s'est passé ?"]],"La méthode : どうやる. どうすればいいですか convient aussi.",{cell:"di|ch"}],
  ["q-di3","di",jpS("それはやりすぎだ。"),["Là, tu vas trop loin.",["Il en reste trop.","[残|のこ]りすぎ."],["C'est trop difficile.","[難|むずか]しすぎる."],["Tu l'as déjà fait.","もうやった."]],"やりすぎ seul : on dépasse la limite.",{cell:"di|comp"}],
  ["q-di4","di",jpS("[今日|きょう]はやる[気|き]がない。"),["Je ne suis pas motivé aujourd'hui.",["Je n'ai rien à faire aujourd'hui.","やることがない."],["Je me sens mal aujourd'hui.","[気分|きぶん]が[悪|わる]い."],["Je ne sais pas le faire.","できない."]],"やる[気|き] : l'envie de s'y mettre.",{cell:"ex|comp"}],
  ["q-di5","di","« Recommençons depuis le début. »",["[最初|さいしょ]からやり[直|なお]そう。",["[最初|さいしょ]からやってみよう。","やってみる : essayer."],["[最初|さいしょ]からやりすぎよう。","やりすぎる : exagérer."],["[最初|さいしょ]からやめよう。","やめる : arrêter."]],"やり[直|なお]す : refaire, reprendre à zéro.",{cell:"ex|ch"}],
  ["q-di6","di","Tu as renversé ton café. Tu soupires :",["あ、やっちゃった。",["あ、やった！","Cri de joie !"],["あ、やってみた。","J'ai essayé."],["あ、やってやった。","Bien fait : fierté."]],"やっちゃった (やってしまった) : gaffe, regret.",{cell:"ex|ch"}],
  ["q-di7","di",jpS("[先生|せんせい]がやり[方|かた]を[見|み]せてくれた。"),["Le prof m'a montré comment on fait.",["Le prof m'a montré ses devoirs.","やり[方|かた] : la manière."],["Le prof l'a fait à ma place.","やってくれた."],["Le prof a voulu regarder.","[見|み]せてくれた : il m'a montré."]],"やり[方|かた] : la façon de faire.",{cell:"ex|comp"}],
  ["n-di1","di","Un ami hésite à se mettre au ski. Tu l'encourages :",["やってみなよ。",["してみなよ。","してみる veut un nom : [電話|でんわ]してみる."],["やってやれよ。","Fais-le pour lui."],["やめてみなよ。","Essaie d'arrêter."]],"Sans objet, « essaie ! » : やってみる.",{nuance:1,cell:"ex|ch"}],
  ["n-di2","di",jpS("[何|なに]してるの？")+" / "+jpS("[何|なに]やってるの！")+" : la 2ᵉ, d'un ton sec…",["est un reproche.",["est plus polie.","Au contraire."],["demande un métier.","お[仕事|しごと]は？"],["propose de l'aide.","[手伝|てつだ]おうか."]],"[何|なに]やってるの！ : « mais qu'est-ce que tu fabriques ! » [何|なに]してるの！ peut gronder aussi, moins souvent.",{nuance:1,cell:"di|comp"}],
  ["n-di3","di",jpS("なんとかする")+" / "+jpS("なんとかやっている")+" : laquelle répond à « Ça va, en ce moment ? »",["なんとかやっています。",["なんとかします。","« Je vais trouver une solution. »"],["なんとかなります。","« Ça va s'arranger. »"],["なんとかしました。","« J'ai trouvé une solution. »"]],"なんとかやっている : on s'en sort. やる = vivre, se débrouiller.",{nuance:1,cell:"di|ch"}],
  ["n-di4","di","« Il en est capable s'il s'y met. »",["やればできる。",["すればやれる。","On dit toujours やれば."],["やれればする。","S'il peut, il le fait."],["できればやる。","« Je le ferai si c'est possible. »"]],"Formule figée : やればできる.",{nuance:1,cell:"ex|ch"}],
  ["n-di5","di","On te conseille de te reposer. Tu acceptes : « D'accord, c'est ce que je vais faire. »",["そうします。",["そうやります。","« Je le ferai de cette manière. »"],["そうやってみます。","« J'essaierai comme ça. »"],["そうなります。","« Ce sera comme ça. »"]],"そうする : suivre un conseil. そうやる : imiter un geste.",{nuance:1,cell:"di|ch"}],
  ["n-di6","di",jpS("ゲームのしすぎ")+" et "+jpS("ゲームのやりすぎ")+" :",["même sens, la 2ᵉ plus parlée.",["la 2ᵉ veut dire « gagner trop ».","[勝|か]ちすぎ."],["la 1ʳᵉ ne se dit pas.","しすぎ est correct."],["la 1ʳᵉ est au passé.","C'est un nom."]],"Avec un nom devant, les deux vont. Seul, on dit やりすぎ.",{nuance:1,cell:"di|comp"}],
  ["n-di7","di","« On n'y peut rien. »",["[仕方|しかた]がない。",["やり[方|かた]がない。","« Il n'y a pas de méthode. »"],["やる[気|き]がない。","« Pas motivé. »"],["することがない。","« Rien à faire » (ennui)."]],"[仕方|しかた]がない est figé. La méthode, sans nom devant : やり[方|かた].",{nuance:1,cell:"di|ch"}],

  /* ----- Thème 5 : registre ----- */
  ["q-re1","re","Range du plus familier au plus respectueux :",["やる → する → します → いたします",["する → やる → いたします → します","やる est le plus familier."],["いたします → します → する → やる","C'est l'ordre inverse."],["やる → いたします → する → します","いたします est très poli."]],"やる, する, します, puis いたします (humble).",{cell:"re|comp"}],
  ["q-re2","re","Un client attend : « Je vais vous expliquer. »",["[私|わたし]がご[説明|せつめい]いたします。",["[私|わたし]がご[説明|せつめい]なさいます。","なさる n'est jamais pour soi."],["[私|わたし]が[説明|せつめい]やります。","やる est trop familier pour un client."],["[私|わたし]が[説明|せつめい]してやります。","De haut en bas : blessant."]],"Pour soi, humble : ご + nom + いたします.",{cell:"re|ch"}],
  ["q-re3","re","À ton directeur : « Vous jouez au golf ? »",["ゴルフをなさいますか。",["ゴルフをいたしますか。","いたす : pour soi seulement."],["ゴルフをやるの？","Familier."],["ゴルフをやってやりますか。","Très impoli."]],"Pour l'autre, respect : なさいます ou されます.",{cell:"re|ch"}],
  ["q-re4","re","Affiche : « La réunion aura lieu lundi. »",["[会議|かいぎ]は[月曜日|げつようび]に[行|おこな]います。",["[会議|かいぎ]は[月曜日|げつようび]にやるよ。","Parlé et familier."],["[会議|かいぎ]は[月曜日|げつようび]にやっちゃいます。","Très familier."],["[会議|かいぎ]は[月曜日|げつようび]がします。","がする : bruit, odeur."]],"À l'écrit officiel : [行|おこな]う.",{cell:"re|ch"}],
  ["q-re5","re","Que veut dire "+jpS("[行|おこな]う")+" ?",["Faire, tenir (écrit, officiel).",["Aller.","[行|い]く se lit いく."],["Donner.","やる, あげる."],["Finir.","[終|お]わる."]],"[行|おこな]う se lit おこなう : cérémonie, enquête, réunion.",{cell:"re|comp"}],
  ["q-re6","re","なさる à la forme ます :",["なさいます",["なさります","Exception : い, pas り."],["なさるます","ます suit le radical."],["なされます","S'entend, mais souvent critiqué : なさる est déjà respectueux."]],"なさる, くださる, いらっしゃる : います.",{cell:"re|ch"}],
  ["n-re1","re","Entretien d'embauche. « Que faisiez-vous avant ? » Tu réponds :",["[営業|えいぎょう]の[仕事|しごと]をしておりました。",["[営業|えいぎょう]の[仕事|しごと]をやってた。","Familier."],["[営業|えいぎょう]をなさっていました。","なさる : jamais pour soi."],["[営業|えいぎょう]をやってやりました。","Agressif."]],"おりました : le ていました de l'humilité.",{nuance:1,cell:"re|ch"}],
  ["n-re2","re","Pourquoi éviter "+jpS("[田中|たなか]さんとやった")+" sans rien d'autre ?",["Sans objet, on peut y entendre un sens sexuel.",["C'est trop poli.","Au contraire."],["と est une faute.","と est correct : avec."],["やる est au futur.","やった est au passé."]],"Dis ce que vous avez fait : [田中|たなか]さんとテニスをした.",{nuance:1,cell:"re|comp"}],
  ["n-re3","re","Ton chef part. Tu proposes de finir le rangement :",["あとは[私|わたし]がやります。",["あとは[私|わたし]がやってあげます。","On ne « rend pas service » à son chef."],["あとは[私|わたし]がやる。","Trop sec avec un supérieur."],["あとは[私|わたし]がなさいます。","なさる : jamais pour soi."]],"やります est courant et bien vu au bureau.",{nuance:1,cell:"re|ch"}],
  ["n-re4","re","Tu demandes son métier à quelqu'un que tu rencontres :",["お[仕事|しごと]は[何|なに]をされていますか。",["お[仕事|しごと]は[何|なに]やってんの？","Très familier."],["お[仕事|しごと]は[何|なに]をいたしていますか。","いたす abaisse l'autre."],["お[仕事|しごと]は[何|なに]がしますか。","がする : bruit, odeur."]],"されていますか ou なさっていますか.",{nuance:1,cell:"re|ch"}],
  ["n-re5","re",jpS("やれ！")+" crié par un entraîneur :",["Un ordre sec : « Fais-le ! »",["Une demande polie.","やってください."],["Un conseil doux.","やったほうがいい."],["Une question.","やる？"]],"Impératif : à comprendre, pas à employer.",{nuance:1,cell:"cj|comp"}],
  ["n-re6","re","Mail à un client : « Nous nous en occupons tout de suite. »",["すぐに[対応|たいおう]いたします。",["すぐに[対応|たいおう]やります。","やる est trop familier pour un client."],["すぐに[対応|たいおう]するね。","Familier."],["すぐに[対応|たいおう]なさいます。","なさる : jamais pour soi."]],"[対応|たいおう]する + humilité = [対応|たいおう]いたします.",{nuance:1,cell:"re|ch"}]
],

champs:[
  /* ----- Thème 1 ----- */
  ["c-co1","co","Réponds avec やる : « Oui, c'est déjà fait. »<br>"+jpS("「[宿題|しゅくだい]、やった？」"),"うん、もう","。",["やった"],"Passé familier : やった.",{forme:"〜た",cell:"cj|ecr",pieges:[["した$","On reprend le verbe de la question : やる."],["やた","Godan : やった."]]}],
  ["c-co2","co","Propose avec やる, entre amis : « On fait une fête samedi ? »","[土曜日|どようび]にパーティーを","？",["やろう","やろうか","やろっか","やらない"],"Proposer : やろう ou やらない？",{forme:"〜よう／〜ない",cell:"cj|ecr",pieges:[["し(よう|ない)","Le verbe demandé est やる."],["やよう","Godan : やろう."]]}],
  ["c-co3","co","« Je n'ai pas encore fait le ménage. » (やる, poli)","まだ[掃除|そうじ]を","。",["やっていません","やってません","やっていないです","やってないです","やっていないんです","やってないんです"],"Pas encore fait : まだ〜ていません.",{forme:"〜ていません",cell:"cj|ecr",pieges:[["やりませんでした","まだ va avec ていません."],["して","Le verbe demandé est やる."]]}],
  ["c-co4","co","« Il faut que je fasse mes devoirs. » (やる, familier)","[宿題|しゅくだい]を","。",["やらなきゃ","やらないと","やらなくちゃ","やらなきゃいけない","やらなきゃならない","やらなければいけない","やらなければならない","やらなくてはいけない","やらないといけない","やらなくちゃいけない","やらなくちゃならない","やらなくてはならない","やらなきゃだめ","やらないとだめ"],"やらなければ → やらなきゃ.",{forme:"〜なきゃ",cell:"cj|ecr",pieges:[["やなき|やなく|やなけ","Godan : やら."],["^し","Le verbe demandé est やる."]]}],
  ["c-co5","co","« Je veux refaire du tennis. » (やる, neutre)","またテニスを","。",["やりたい","やりたいです"],"Envie : radical やり + たい.",{forme:"〜たい",cell:"cj|ecr",pieges:[["やたい|やるたい","たい suit le radical : やり."],["したい","Le verbe demandé est やる."]]}],
  ["c-co6","co","Tu parles à ta professeure. Mets する, au poli :<br>"+jpS("[昨日|きのう]、[練習|れんしゅう]をやった。"),"[昨日|きのう]、[練習|れんしゅう]を","。",["しました"],"する, passé poli : しました.",{forme:"〜ました",cell:"co|tr",pieges:[["やり","On demande する."],["(^|[^ま])した$","Poli : しました."]]}],
  ["c-co7","co","« Si tu le fais maintenant, ce sera vite fini. » (やる)","[今|いま]","、[早|はや]く[終|お]わる。",["やれば","やったら"],"Condition : やれば.",{forme:"〜ば",cell:"cj|ecr",pieges:[["すれば|したら","Le verbe demandé est やる."],["やるば|やらば","Godan : れ + ば."]]}],
  ["c-co8","co","Ton chef cherche un volontaire. Dis « Je m'en charge. » avec やる.","[私|わたし]が","。",["やります","やらせていただきます","やっておきます","やりましょう","やりましょうか"],"[私|わたし]がやります : je m'en charge.",{nuance:1,cell:"co|ecr",pieges:[["やる$","Avec ton chef : ます."],["なさい","なさる n'est jamais pour soi."]]}],
  /* ----- Thème 2 ----- */
  ["c-se1","se","« Je t'appelle ce soir. » (familier)","[今晩|こんばん]、[電話|でんわ]","ね。",["する","をする"],"[電話|でんわ]する : un geste vers quelqu'un, pas une tâche.",{forme:"する",cell:"su|ecr",pieges:[["やる","Appeler quelqu'un : [電話|でんわ]する, pas やる."]]}],
  ["c-se2","se","« J'ai des frissons. » (symptôme, poli)","[寒気|さむけ]","。",["がします","がするんです","がするんですが","がしています","がしてます"],"Une sensation : [寒気|さむけ]がする.",{forme:"〜がする",cell:"su|ecr",pieges:[["を","Une sensation prend が."],["や[りっ]","On ne le fait pas exprès : する."]]}],
  ["c-se3","se","« Je me suis brûlé la main. » (poli)","[手|て]に","。",["やけどをしました","やけどしました","やけどをしてしまいました","やけどしてしまいました","やけどをしちゃいました","やけどしちゃいました","[火傷|やけど]をしました","[火傷|やけど]しました"],"やけどをする : pas exprès, donc する.",{cell:"su|ecr",indice:"La brûlure : やけど. On ne le fait pas exprès : quel verbe ?",pieges:[["やけどをやり|やけどやり","On ne se brûle pas exprès : する."]]}],
  ["c-se4","se","Au restaurant : « Moi, je prends un café. » (poli)","[私|わたし]はコーヒー","。",["にします","にする"],"Choisir : 〜にする.",{forme:"〜にする",cell:"su|ecr",pieges:[["をします","Choisir prend に : コーヒーにします."],["やり","にする est figé."]]}],
  ["c-se5","se","« Ne faites pas de bruit, s'il vous plaît. » (soyez calmes)","[静|しず]かに","。",["してください","して","してくださいませんか","してもらえますか","してもらえませんか","していただけますか","していただけませんか","してくれますか","してくれませんか"],"[静|しず]かにする : faire silence.",{forme:"〜にする",cell:"su|ecr",pieges:[["やって","Changer un état : する."]]}],
  ["c-se6","se","« Ma sœur s'est mariée l'an dernier. » (poli)","[姉|あね]は[去年|きょねん]、[結婚|けっこん]","。",["しました","をしました"],"[結婚|けっこん]する : un événement, pas une tâche.",{forme:"する",cell:"su|ecr",pieges:[["やり","[結婚|けっこん] refuse やる."]]}],
  ["c-se7","se","Complète : « Cette voiture coûte deux millions. »","この[車|くるま]は[二百万円|にひゃくまんえん]","。",["する","します"],"Prix + する, sans particule.",{nuance:1,cell:"su|ecr",pieges:[["を|が","Prix + する : pas de particule."],["や","Un prix n'agit pas : する."]]}],
  /* ----- Thème 3 ----- */
  ["c-ya1","ya","« J'arrose les fleurs tous les matins. » (poli)","[毎朝|まいあさ]、[花|はな]に[水|みず]を","。",["やります","やっています","やってます","あげます","あげています","あげてます"],"[水|みず]をやる, ou [水|みず]をあげる, plus doux.",{forme:"やる",cell:"ya|ecr",pieges:[["し(ます|て)","する ne veut jamais dire « donner »."],["くれ","くれる : on me donne à moi."]]}],
  ["c-ya2","ya","« N'oublie pas de donner à manger au chat. »","[猫|ねこ]にえさを","のを[忘|わす]れないで。",["やる","あげる"],"Donner à un animal : やる.",{forme:"やる",cell:"ya|ecr",pieges:[["する","する ne veut jamais dire « donner »."],["やって","Devant のを : forme du dictionnaire."]]}],
  ["c-ya3","ya","Tu viens de réussir ton examen. Crie ta joie :","","！",["やった","やったあ","やったー","やったぁ"],"やった！ : j'ai réussi, youpi.",{cell:"ya|ecr",indice:"Le verbe « faire » familier, au passé, tout seul.",pieges:[["^した","した, tout seul, n'est pas un cri de joie."]]}],
  ["c-ya4","ya","« Vous êtes ouverts jusqu'à quelle heure ? » (avec やる, poli)","[何時|なんじ]まで","か。",["やっています","やってます","やっていらっしゃいます","やってらっしゃいます","やっておられます","やっているんです","やってるんです","やります"],"Un magasin ouvert : やっている.",{forme:"〜ています",cell:"pr|ecr",pieges:[["して","Un magasin « やっている »."]]}],
  ["c-ya5","ya","« Montre-moi comment on fait. » (la manière)","","を[教|おし]えて。",["やり[方|かた]"],"La manière de faire : やり[方|かた].",{cell:"ex|ecr",indice:"Radical de やる + [方|かた].",pieges:[["やる[方か]","[方|かた] suit le radical : やり."],["し(方|かた)","[仕方|しかた] veut un nom devant : [勉強|べんきょう]の[仕方|しかた]. Seul : やり[方|かた]."]]}],
  ["c-ya6","ya","Grand frère à petit frère : « Je vais t'aider. » (〜てやる)","[手伝|てつだ]って","よ。",["やる"],"〜てやる : service rendu à un plus jeune, entre proches.",{nuance:1,cell:"ya|ecr",pieges:[["くれる","くれる : c'est moi qui reçois."],["あげる","あげる est plus doux ; ici on demande やる."]]}],
  ["c-ya7","ya","« Qu'est-ce qu'il y a à la télé ? » (familier, avec やる)","テレビで[何|なに]","？",["やってる","をやってる","やっている","をやっている","やってるの","をやってるの","やっているの","をやっているの","やってんの"],"Un programme : やっている.",{nuance:1,cell:"pr|ecr",pieges:[["して","Un programme : やる, pas する."],["ある","Naturel : やってる."]]}],
  /* ----- Thème 4 ----- */
  ["c-di1","di","« On y va ou pas ? Qu'est-ce qu'on décide ? » (familier)","[行|い]く？[行|い]かない？","？",["どうする","どうしよう","どうしようか","どうするの"],"La décision : どうする.",{cell:"di|ecr",indice:"« Que faire ? » : どう + le verbe neutre.",pieges:[["どうや","どうやる : la méthode."],["どうした","どうした : qu'est-ce qui t'arrive."]]}],
  ["c-di2","di","« Comment on fait ? » (la méthode, familier, avec やる)","これ、","の？",["どうやる","どうやって[使|つか]う","どうやってやる","どうやればいい","どうやったらいい"],"La méthode : どうやる.",{cell:"di|ecr",indice:"どう + le verbe qui montre le geste.",pieges:[["どう(する|すれ|した)","On demande やる : どうやる."]]}],
  ["c-di3","di","« Là, tu vas trop loin. »","それは","だ。",["やりすぎ","やり[過|す]ぎ"],"やりすぎ : dépasser la limite.",{cell:"ex|ecr",indice:"Radical de やる + すぎ.",pieges:[["しすぎ","Seul, on dit やりすぎ."],["やるすぎ","すぎ suit le radical : やり."]]}],
  ["c-di4","di","« Essaie une fois ! » (à un ami, avec やる)","[一度|いちど]","。",["やってみて","やってみたら","やってみれば","やってみなさい","やってみな","やってみなよ","やってみろ","やってみてください","やってみたらどう","やってみてごらん","やってごらん"],"Essayer : やってみる.",{forme:"〜てみる",cell:"ex|ecr",pieges:[["してみ","Sans nom devant : やってみる."],["やてみ","Forme て : やって."]]}],
  ["c-di5","di","« Je ne suis pas motivé. »","","がない。",["やる[気|き]"],"やる[気|き] : l'envie de s'y mettre.",{cell:"ex|ecr",indice:"Le verbe à la forme du dictionnaire + [気|き].",pieges:[["する","する[気|き]がない : « aucune intention de… » ; la motivation est やる[気|き]."],["やり","[気|き] suit la forme du dictionnaire."]]}],
  ["c-di6","di","« Recommençons depuis le début. » (poli)","[最初|さいしょ]から","。",["やり[直|なお]しましょう","やり[直|なお]しましょうか"],"やり[直|なお]す : refaire à zéro.",{cell:"ex|ecr",indice:"Radical de やる + [直|なお]す, « ましょう ».",pieges:[["やってみ","やってみる : essayer."]]}],
  ["c-di7","di","Tu as encore oublié ton parapluie. Soupire (avec やる, familier) :","また","。",["やっちゃった","やっちゃったな","やっちゃったなあ","やってしまった","やっちまった"],"やっちゃった : gaffe, regret.",{nuance:1,cell:"ex|ecr",pieges:[["やった$","やった est un cri de joie."],["^し","La formule est やっちゃった."]]}],
  /* ----- Thème 5 ----- */
  ["c-re1","re","À un client : « Je m'en occupe. » (humble)","[私|わたし]が","。",["いたします","やらせていただきます","させていただきます","[致|いた]します","[対応|たいおう]いたします"],"Humble : する → いたします.",{forme:"いたす",cell:"re|ecr",pieges:[["なさい","なさる : jamais pour soi."],["^やります","Correct au bureau, mais pas assez poli pour un client."],["^します","Poli, mais on demande l'humble."]]}],
  ["c-re2","re","Avis officiel : « L'examen aura lieu dimanche. » ([行|おこな]う, poli)","[試験|しけん]は[日曜日|にちようび]に","。",["[行|おこな]います","[行|おこな]われます","[行|おこ]ないます","[行|おこ]なわれます"],"Écrit officiel : [行|おこな]う (おこなう).",{forme:"[行|おこな]う",cell:"re|ecr",pieges:[["いき","[行|おこな]う se lit おこなう."],["やり|します","On demande [行|おこな]う."]]}],
  ["c-re3","re","Mets-le au poli, avec する, pour ta professeure :<br>"+jpS("[毎日|まいにち]、[練習|れんしゅう]やってる。"),"[毎日|まいにち]、[練習|れんしゅう]","。",["しています","をしています","してます","をしてます","しております","をしております"],"Poli et neutre : [練習|れんしゅう]しています.",{forme:"〜ています",cell:"re|tr",pieges:[["や","On demande する."],["してる|している$","Poli : しています."]]}],
  ["c-re4","re","« Que faites-vous dans la vie ? » (très poli, avec なさる)","お[仕事|しごと]は[何|なに]を","か。",["なさっています","なさってます","なさっていらっしゃいます","なさっているんです","なさってるんです"],"Respect : する → なさる.",{forme:"なさる",cell:"re|ecr",pieges:[["いたし","いたす : jamais pour l'autre."],["やって","Trop familier."],["なさて","なさる fait なさって."]]}],
  ["c-re5","re","Entretien : « J'ai travaillé dans un café. » (humble, する)","カフェでアルバイトを","。",["しておりました","いたしておりました"],"ていました → ておりました.",{nuance:1,cell:"re|ecr",indice:"する, forme て, puis おる au passé poli.",pieges:[["やって","En entretien : する."],["していました","Juste et poli ; l'humble est しておりました."],["なさ","なさる : jamais pour soi."]]}]
],

ordre:[
  ["o-co1","co","Tu as déjà fait tes devoirs ?",["[宿題|しゅくだい]は","もう","やった","の？"],{consigne:"« Tu as déjà fait tes devoirs ? » Commence par ce dont on parle.",e:"Thème + もう + verbe au passé.",cell:"co|ord"}],
  ["o-co2","co","Je veux faire du foot avec tout le monde.",["みんなで","サッカーを","やり","たい"],{consigne:"« Je veux faire du foot avec tout le monde. » Commence par « avec tout le monde ».",intrus:["やる"],e:"たい suit le radical やり.",cell:"co|ord"}],
  ["o-se1","se","J'ai l'impression d'avoir entendu la porte.",["ドアの","[音|おと]が","した","[気|き]が","する"],{e:"[音|おと]がする, puis [気|き]がする : deux sensations, deux する.",cell:"su|ord"}],
  ["o-se2","se","Mettez votre masque dans le train.",["[電車|でんしゃ]では","マスクを","して","ください"],{intrus:["やって","[着|き]て"],e:"Un accessoire : する.",cell:"su|ord"}],
  ["o-se3","se","On va rendre cette pièce plus claire.",["この[部屋|へや]を","もっと","[明|あか]るく","しよう"],{intrus:["やろう"],consigne:"« On va rendre cette pièce plus claire. » Commence par la pièce.",e:"Changer un état : 〜くする.",cell:"su|ord",nuance:1}],
  ["o-ya1","ya","J'ai oublié d'arroser les fleurs.",["[花|はな]に","[水|みず]を","やる","のを","[忘|わす]れた"],{intrus:["する"],consigne:"« J'ai oublié d'arroser les fleurs. » Commence par ce qui reçoit l'eau.",e:"À qui に, quoi を, やる.",cell:"ya|ord"}],
  ["o-ya2","ya","Ce magasin est ouvert jusqu'à minuit.",["あの[店|みせ]は","[夜|よる][十二時|じゅうにじ]まで","やって","います"],{intrus:["して"],consigne:"« Ce magasin est ouvert jusqu'à minuit. » Commence par le magasin.",e:"Un magasin ouvert : やっている.",cell:"pr|ord"}],
  ["o-ya3","ya","Je fais du violon depuis l'enfance.",["[子供|こども]のころから","バイオリンを","やって","います"],{intrus:["して"],consigne:"« Je fais du violon depuis l'enfance. » Commence par « depuis l'enfance ».",e:"Pratiquer un instrument : やる.",cell:"pr|ord",nuance:1}],
  ["o-di1","di","On ne sait pas tant qu'on n'a pas essayé.",["やって","み","ないと","[分|わ]からない"],{e:"やってみる + ないと : tant qu'on n'essaie pas.",cell:"ex|ord"}],
  ["o-di2","di","Je ne sais pas comment faire.",["やり[方|かた]","が","[分|わ]かり","ません"],{intrus:["やる"],e:"[方|かた] suit le radical : やり[方|かた].",cell:"ex|ord"}],
  ["o-di3","di","Et dimanche, on fait quoi ?",["[日曜日|にちようび]","は","どう","する？"],{intrus:["やる？"],e:"Une décision, un projet : どうする.",cell:"di|ord",nuance:1}],
  ["o-re1","re","C'est moi qui vous ferai la visite. (à un client)",["[私|わたし]が","ご[案内|あんない]","いたし","ます"],{intrus:["なさい","やり"],e:"Pour soi : ご + nom + いたします.",cell:"re|ord"}],
  ["o-re2","re","Que ferez-vous ce week-end, chef ?",["[部長|ぶちょう]は","[週末|しゅうまつ]に","[何|なに]を","なさい","ますか"],{intrus:["いたし"],consigne:"« Que ferez-vous ce week-end, chef ? » Commence par la personne.",e:"Pour l'autre : なさいます.",cell:"re|ord"}],
  ["o-re3","re","La cérémonie aura lieu demain.",["[式|しき]は","[明日|あした]","[行|おこな]わ","れます"],{intrus:["やら"],e:"Écrit officiel, au passif : [行|おこな]われます.",cell:"re|ord",nuance:1}]
],

pieges:[
  ["をを","Un seul を."],
  ["するます|やるます","ます suit le radical : します, やります."]
],

carte:{lignes:"fn",colonnes:"reg"},
genres:{remplir:0,forme:0,retour:0,sens:0,prod:0,registre:0,situation:0,transformation:0,famille:0,qcm:1,champ:1,ordre:1},
dosage:{all:{ecrire:.42,qcm:.28,nuance:.2,ordre:.1}},

generateurs:[G_QUEL,G_IMP,G_VERS_YARU,G_VERS_SURU,G_TON,G_PRAT,G_JOUER,G_ANT,G_OFFRE,G_HONN,G_ORDRE]

};
