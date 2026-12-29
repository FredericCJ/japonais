// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* =====================================================================
   Données de la page « Tous les usages de 結構 ».
   - ADJ, QTE, DOSES : けっこう adverbe (« assez, plus que prévu ») et ses voisins ;
   - OFFRES, REPLIQUES : refuser une chose, une aide, une invitation ;
   - SUFFIT, ACTES, TROIS : accepter, permettre, et le trio で／が／は ;
   - ECHANGES : oui ou non ? (la question posée tranche) ;
   - ELOGES, SACRES, SENS : けっこうな + nom (éloge, quantité, pique) ;
   - exercices rédigés : qcm, champs, ordre.
   結構です seul est ambigu : chaque question « oui ou non ? » porte son indice (particule, はい / いえ, offre ou demande d'accord).
   Carte de maîtrise : une ligne par notion, une colonne par type d'exercice.
   Outils communs : ../outils-usages.js. Format : GUIDE.md.
   ===================================================================== */
import {met,pick,tire,jpS,frS,trou,de,reJ} from "../outils-usages.js";

const K="[結構|けっこう]",KD=K+"です"; // accepte けっこう et 結構

/* ---------- réponses acceptées ---------- */
// graphies d'un clavier japonais : 美味しい pour おいしい, 良い pour いい… (la première réponse, celle qu'on montre, reste en kana)
const GRAPHIES=[["おいし","[美味|おい]し"],["うまかった","[旨|うま]かった"],["うまかった","[美味|うま]かった"],["よかった","[良|よ]かった"],["いいです","[良|い]いです"],["いいんです","[良|い]いんです"],
  ["かまいません","[構|かま]いません"],["いただ","[頂|いただ]"],["ください","[下|くだ]さい"],["おかわり","お[代|か]わり"],["いらな","[要|い]らな"],["いりません","[要|い]りません"],
  ["ぜひ","[是非|ぜひ]"],["なこと","な[事|こと]"],["できます","[出来|でき]ます"],["かかり","[掛|か]かり"],["かかる","[掛|か]かる"]];
const clavier=rep=>GRAPHIES.reduce((l,[a,b])=>l.concat(l.filter(x=>x.includes(a)&&!x.includes(b)).map(x=>x.replace(a,b))),rep);
/* Réglage « Aide » masqué : toute la phrase est à écrire, on accepte donc aussi ses autres débuts et fins naturels.
   L = [motif, remplacement…] : chaque réponse juste qui contient le motif en donne une de plus par remplacement. */
function souple(O,ex,L){
  if(O.masque()) for(const [a,...b] of L) ex.rep=ex.rep.concat(ex.rep.filter(x=>a.test(x)).flatMap(x=>b.map(y=>x.replace(a,y))));
  ex.rep=[...new Set(ex.rep)];return ex;
}
const CECI=[/^(この|その|あの)/,"この","その","あの"]; // « ce livre » : この, その ou あの
const SANS_HA=[/^([^は]+)は/,"$1"]; // この店、けっこう高いです
const LIEU=[/^([^はに]+)(には|は)/,"$1は","$1には","$1"]; // この公園は, この公園には, この公園、 (devant 人がいます, お金がかかります…)

/* ---------- けっこう adverbe ---------- */
// [début, français, adjectif, autres adjectifs acceptés]
const ADJ=[
  ["この[部屋|へや]は","Cette pièce est plutôt grande.","[広|ひろ]い",["[大|おお]きい"]],
  ["この[荷物|にもつ]は","Ce bagage est plutôt lourd.","[重|おも]い",["[重|おも]たい"]],
  ["[駅|えき]は","La gare est plutôt loin.","[遠|とお]い"],
  ["この[本|ほん]は","Ce livre est plutôt intéressant.","[面白|おもしろ]い"],
  ["あの[店|みせ]は","Ce magasin-là est plutôt cher.","[高|たか]い"],
  ["[今日|きょう]は","Aujourd'hui, il fait plutôt froid.","[寒|さむ]い"],
  ["この[道|みち]は","Cette rue est plutôt calme.","[静|しず]か"],
  ["このアプリは","Cette appli est plutôt pratique.","[便利|べんり]"],
  ["[漢字|かんじ]は","Les kanji sont plutôt difficiles.","[難|むずか]しい"],
  ["[地下鉄|ちかてつ]は","Le métro est plutôt rapide.","[速|はや]い",["[早|はや]い"]],
  ["この[町|まち]は","Cette ville est plutôt jolie.","きれい",["[綺麗|きれい]"]],
  ["この[料理|りょうり]は","Ce plat est plutôt épicé.","[辛|から]い",["スパイシー"]]
];
const G_ADJ={id:"g-adj",t:"ad",cat:"ecrire",poids:1.6,cells:["ad|ecr"],fabrique:(O,deja)=>{
  const [d,fr,a,aussi]=tire(O,ADJ,deja);
  return souple(O,trou(O,{q:"Traduis (poli), avec けっこう : "+frS(fr),debut:d,rep:[a].concat(aussi||[]).flatMap(x=>[K+x,K+x+(/い$/.test(x)&&x!=="きれい"?"ん":"なん")]),fin:"です。",
    e:"けっこう se place juste avant l'adjectif, sans な, の ni に entre les deux.",indice:"けっこう + adjectif ("+a+").",
    pieges:[["(けっこう|結構)な","けっこうな : seulement devant un nom."],["(けっこう|結構)$","けっこう se place avant l'adjectif."],["とても|かなり|なかなか|わりと|すごく","On demande けっこう."]]}),[CECI,SANS_HA]);
}};
/* [début, français, noms + particule (le premier est celui qu'on montre), verbe, tours acceptés en plus, phrases en plus]
   o : …が[多|おお]いです ; n : けっこうな + nom ; t : けっこうたくさん ; s : sans particule, ou sans le nom (けっこうかかります) */
const QTE=[
  ["[駅|えき]まで","Jusqu'à la gare, il faut pas mal de temps.",["[時間|じかん]が"],"かかります","ns"],
  ["この[公園|こうえん]には","Dans ce parc, il y a pas mal de monde.",["[人|ひと]が"],"います","ont",[K+"な[数|かず]の[人|ひと]がいます",K+"[多|おお]くの[人|ひと]がいます"]],
  ["この[旅行|りょこう]は","Ce voyage coûte pas mal d'argent.",["お[金|かね]が","[費用|ひよう]が"],"かかります","ns"],
  ["この[町|まち]には","Dans cette ville, il y a pas mal de cafés.",["カフェが","[喫茶店|きっさてん]が"],"あります","ot"],
  ["[今日|きょう]は","Aujourd'hui, j'ai pas mal de travail.",["[仕事|しごと]が"],"あります","ot",[K+"な[量|りょう]の[仕事|しごと]があります"]],
  ["[休|やす]みの[日|ひ]は","Les jours de congé, je lis pas mal de livres.",["[本|ほん]を"],"[読|よ]みます","t"],
  ["ここは[冬|ふゆ]に","Ici, en hiver, il tombe pas mal de neige.",["[雪|ゆき]が"],"[降|ふ]ります","nt",[K+"な[量|りょう]の[雪|ゆき]が[降|ふ]ります"]],
  ["このクラスには","Dans cette classe, il y a pas mal d'étrangers.",["[外国人|がいこくじん]が","[外国|がいこく]の[方|かた]が","[外国|がいこく]の[人|ひと]が"],"います","ot"]
];
const pasMal=(ns,v,plus)=>ns.flatMap(n=>{const nu=n.slice(0,-1),si=(k,l)=>plus.includes(k)?l:[];
  return [K+n+v,n+K+v].concat(si("o",[n+K+"[多|おお]いです",K+n+"[多|おお]いです"]),si("n",[K+"な"+n+v]),
    si("t",[K+"たくさん"+n+v,K+"たくさんの"+n+v,n+K+"たくさん"+v]),si("s",[K+nu+v,nu+K+v,K+v]));});
const G_QTE={id:"g-qte",t:"ad",cat:"ecrire",poids:1.2,cells:["ad|ecr"],fabrique:(O,deja)=>{
  const [d,fr,ns,v,plus,aussi=[]]=tire(O,QTE,deja);
  return souple(O,trou(O,{q:"Traduis (poli), avec けっこう : "+frS(fr),debut:d,rep:clavier(pasMal(ns,v,plus).concat(aussi)),fin:"。",
    e:"« Pas mal de » : けっこう + nom + verbe, ou nom + けっこう + verbe.",indice:"けっこう + "+ns[0]+" + verbe en ます.",
    pieges:[["(けっこう|結構)の","けっこう + nom + が, sans の."],["^(?!.*(けっこう|結構)).*たくさん","On demande けっこう."]]}),
    [CECI,/^(この|\[休)/.test(d)?LIEU:SANS_HA,[/^(\[駅\|えき\]まで)/,"$1は"],[/^\[休\|やす\]みの\[日\|ひ\]/,"[休日|きゅうじつ]"],
     [/^ここは\[冬\|ふゆ\]に/,"ここは[冬|ふゆ]","ここでは[冬|ふゆ]に","ここの[冬|ふゆ]は"]]);
}};
// la même phrase à quatre degrés
const DOSES=[
  ["この[店|みせ]は","[高|たか]い","Ce magasin","cher"],["この[部屋|へや]は","[広|ひろ]い","Cette pièce","grande"],["[駅|えき]は","[遠|とお]い","La gare","loin"],
  ["この[映画|えいが]は","[長|なが]い","Ce film","long"],["この[町|まち]は","[静|しず]か","Cette ville","calme"],["このかばんは","[重|おも]い","Ce sac","lourd"],
  ["このアプリは","[便利|べんり]","Cette appli","pratique"],["この[問題|もんだい]は","[難|むずか]しい","Cette question","difficile"]
];
const nonA=a=>/い$/.test(a)?a.replace(/い$/,"くない"):a+"じゃない";
const DEGRES=[
  ["けっこう",a=>a,"est plutôt","けっこう : plutôt, plus que prévu."],
  ["とても",a=>a,"est très","とても : très, sans surprise."],
  ["あまり",nonA,"n'est pas très","あまり + négatif : pas très."],
  ["ぜんぜん",nonA,"n'est pas du tout","ぜんぜん + négatif : pas du tout."]
];
const G_DOSE={id:"g-dose",t:"ad",cat:"nuance",poids:1.3,cells:["nu|ch"],fabrique:(O,deja)=>{
  const [d,a,s,fa]=tire(O,DOSES,deja),k=O.rnd(2)?0:1+O.rnd(3),dit=x=>d+x[0]+x[1](a)+"です。",b=DEGRES[k];
  return {type:"qcm",q:"Quelle phrase dit : "+frS(s+" "+b[2]+" "+fa+(k?"":", plus que prévu")+".")+" ?",o:[dit(b)].concat(DEGRES.filter(x=>x!==b).map(x=>[dit(x),x[3]])),e:b[3]};
}};
const G_ORD_ADJ={id:"g-ord-adj",t:"ad",cat:"ordre",poids:1,cells:["ad|ord"],fabrique:(O,deja)=>{
  const [d,fr,a]=tire(O,ADJ,deja);return {type:"ordre",fr,ch:[d,"けっこう",a,"です"],intrus:["けっこうな"],e:"けっこう, sans な, juste avant l'adjectif."};
}};

/* ---------- refuser ---------- */
// [chose, question du vendeur, autres noms de la chose]
const OFFRES=[
  ["[袋|ふくろ]","[袋|ふくろ]はご[利用|りよう]ですか。",["レジ[袋|ぶくろ]"]],["お[箸|はし]","お[箸|はし]はおつけしますか。"],["レシート","レシートはご[利用|りよう]ですか。"],
  ["ストロー","ストローはお[使|つか]いになりますか。"],["カバー","カバーはおかけしますか。",["ブックカバー"]],["お[砂糖|さとう]","お[砂糖|さとう]はお[入|い]れしますか。"],
  ["[氷|こおり]","[氷|こおり]はお[入|い]れしますか。"],["スプーン","スプーンはおつけしますか。"],["デザート","デザートはいかがですか。"],
  ["ポイントカード","ポイントカードはお[作|つく]りしますか。"]
];
const noms=([n,,aussi])=>[n].concat(n[0]==="お"?[n.slice(1)]:[],aussi||[]);
// « un sac me suffit » au lieu de « pas de sac » ; mais 袋なしで, このままで et …ので sont justes
const SUFFIT_ICI="(^|[^しのま]|[^な]し|[^ま]ま)で(けっこう|結構)",SANS_PARTICULE="([^はでがをう]|[^も]う)(けっこう|結構)";
const G_CHOSE={id:"g-chose",t:"re",cat:"ecrire",poids:1.6,cells:["re|ecr"],series:{all:1.3,re:1.8},fabrique:(O,deja)=>{
  const x=tire(O,OFFRES,deja),q=x[1];
  return souple(O,trou(O,{q:"On te demande : "+jpS("「"+q+"」")+"<br>Refuse en nommant la chose, avec けっこう.",debut:"いえ、",rep:noms(x).flatMap(n=>[n+"は"+KD,n+"はもう"+KD,"もう"+n+"は"+KD,n+"なしで"+KD]),fin:"。",
    e:"Chose + は + けっこうです : je m'en passe.",indice:"Reprends le mot, ajoute は, puis けっこうです.",
    pieges:[[SUFFIT_ICI,"で : « cela me suffit ». Pour refuser : は."],["[がを](けっこう|結構)","On écarte une chose avec は."],["^(いえ|いいえ)?(もう)?(けっこう|結構)","Poli, mais nomme la chose : …は."],["は(いりません|大丈夫|いいです)|^(いえ|いいえ|あ)?(いりません|大丈夫です|いいです)$","Correct, mais on demande : chose + は + けっこうです."],[SANS_PARTICULE,"À l'oral, は tombe parfois. Ici, écris-le."]]}),[[/^いえ、/,"","いいえ、","あ、"]]);
}};
const G_POLI={id:"g-poli",t:"re",cat:"ecrire",poids:1,cells:["re|tr"],fabrique:(O,deja)=>{
  const x=tire(O,OFFRES,deja),n=x[0];
  return {type:"champ",q:"Dis-le poliment à un vendeur, avec けっこう :<br>"+jpS(n+"、いらない。"),rep:["","いえ、","いいえ、","あ、","すみません、"].flatMap(a=>noms(x).flatMap(y=>[a+y+"は"+KD,a+y+"なしで"+KD])),
    e:"いらない est sec ; 〜はけっこうです écarte la même chose, poliment.",indice:"Chose + は + けっこうです.",
    pieges:[[SUFFIT_ICI,"で : « cela me suffit ». Pour refuser : は."],["いらない|いりません","C'est いらない qu'il faut adoucir : けっこうです."],["(けっこう|結構)$","Poli : ajoute です."],[SANS_PARTICULE,"À l'oral, は tombe parfois. Ici, écris-le."]]};
}};
const REPLIQUES=[
  O=>["Un ami te propose "+pick(O,["du café","un bonbon","son parapluie"])+". Tu n'en veux pas :",["ううん、[大丈夫|だいじょうぶ]。",["けっこうでございます。","Bien trop formel entre amis."],["それでけっこうです。","« Ça me va » : tu acceptes."],["いりません。","Sec, presque fâché."]],"Entre amis : [大丈夫|だいじょうぶ] ou いい, sans です."],
  O=>["Dans la rue, on te tend "+pick(O,["un prospectus","un échantillon"])+". Tu n'en veux pas :",["あ、けっこうです。",["けっこうですね。","« C'est très bien, ça ! »"],["[遠慮|えんりょ]しないでください。","« Ne vous gênez pas. »"],["それでけっこうです。","« Ça me va » : on te le donne."]],"Un inconnu, un objet : あ、けっこうです."],
  O=>["Dans ta famille d'accueil, on veut te resservir "+pick(O,["du riz","de la soupe","du thé"])+". Tu n'en veux plus :",["もうけっこうです。ごちそうさまでした。",["いりません。","Trop sec à table."],["それでけっこうです。","« Ça me va » : on te ressert."],["けっこうな[量|りょう]です。","« Quelle quantité ! »"]],"もう + un merci (ごちそうさまでした)."],
  ()=>["Au téléphone, un vendeur insiste. Mets fin à l'appel :",["いりません。[失礼|しつれい]します。",["けっこうですね。","« C'est très bien » !"],["[考|かんが]えておきます。","« J'y réfléchirai » : il rappellera."],["はい、けっこうです。","はい brouille tout."]],"Face à un démarcheur, sois net : いりません."],
  O=>["Un collègue t'invite "+pick(O,["à boire un verre","au karaoké","à un match"])+" ce soir. Tu ne peux pas :",["すみません、[今日|きょう]はちょっと…。",["けっこうです。","On refuse ainsi un objet, pas une invitation."],["もうけっこうです。","« Cela suffit, merci » : vexant."],["[間|ま]に[合|あ]っています。","Formule pour un vendeur."]],"Une invitation se refuse avec des excuses."],
  ()=>["Une personne âgée veut porter ta valise. Tu refuses avec tact :",["ありがとうございます。[大丈夫|だいじょうぶ]です。",["いりません。","Blessant face à une gentillesse."],["お[願|ねが]いします。","Tu acceptes."],["けっこうな[荷物|にもつ]です。","« Un sacré bagage. »"]],"Un merci d'abord, le refus ensuite."],
  ()=>["Mail professionnel : tu déclines une offre.",["[今回|こんかい]は[遠慮|えんりょ]させていただきます。",["[今回|こんかい]はいりません。","Trop sec pour un mail."],["[今回|こんかい]はけっこうだよ。","Familier."],["それでけっこうです。","« Cela me convient » : tu acceptes."]],"À l'écrit : [遠慮|えんりょ]させていただきます."]
];
const G_REPLIQUE={id:"g-replique",t:"re",cat:"nuance",poids:1.5,cells:["rv|ch"],fabrique:(O,deja)=>{const [q,o,e]=tire(O,REPLIQUES,deja)(O);return {type:"qcm",q,o,e};}};

/* ---------- accepter, permettre ---------- */
const SUFFIT=[
  ["お[水|みず]","De l'eau, ce sera très bien."],["カード","Par carte, c'est très bien."],["コピー","Une copie, ça suffit."],["メール","Un mail, ça suffit."],
  ["[来週|らいしゅう]","La semaine prochaine, c'est très bien."],["この[席|せき]","Cette place, c'est très bien."],["[英語|えいご]","En anglais, c'est très bien."],
  ["[一|ひと]つ","Un seul, ça suffit."],["[現金|げんきん]","En espèces, c'est très bien."],["[午後|ごご]","L'après-midi, c'est très bien."]
];
const G_SUFFIT={id:"g-suffit",t:"ac",cat:"ecrire",poids:1.2,cells:["ac|ecr"],fabrique:(O,deja)=>{
  const [n,fr]=tire(O,SUFFIT,deja);
  return souple(O,trou(O,{q:"Traduis (poli), avec けっこう : "+frS(fr),debut:n,rep:["で"+KD,"でも"+KD].concat(/つ$/.test(n)?["だけで"+KD]:[]),fin:"。",e:"Nom + で + けっこうです : cela me suffit, cela me va.",indice:"La particule de « avec ça, c'est bon », puis けっこうです.",
    pieges:[["は(けっこう|結構)","は écarte : « je m'en passe »."],["[がを](けっこう|結構)","Ce qui suffit prend で."],["^(けっこう|結構)|[^はでがをも](けっこう|結構)","Il manque la particule."],["がいい","が : « c'est mon choix ». Ici, cela te suffit : で."],["(^|"+reJ(n)+")でも?(いい|大丈夫|かまい)","Correct aussi, mais on demande けっこう."]]}),[[/^お(?=\[水)/,""],[/^\[一\|ひと\]つ/,"[一|ひと]つだけ","[一|いっ][個|こ]","[一|いっ][個|こ]だけ"],[/^カード/,"クレジットカード"],[/^この/,"その","こちらの"]]);
}};
const ACTES=[
  ["[先|さき]に",["[帰|かえ]る","g"],"partir avant les autres"],["ここで",["[待|ま]つ","g"],"attendre ici"],["[写真|しゃしん]を",["[撮|と]る","g"],"prendre des photos"],
  ["[靴|くつ]を",["[脱|ぬ]ぐ","g"],"enlever vos chaussures"],["[名前|なまえ]を",["[書|か]く","g"],"écrire votre nom"],["[全部|ぜんぶ]",["[食|た]べる","i"],"tout manger"],
  ["[明日|あした]",["[来|く]る","k"],"venir demain"],["[今|いま]",["[決|き]める","i"],"décider maintenant"],["ここに",["[座|すわ]る","g"],"vous asseoir ici"],
  ["[窓|まど]を",["[開|あ]ける","i"],"ouvrir la fenêtre"]
];
// formes respectueuses acceptées : お帰りになって(も), 召し上がって(も), いらっしゃって(も)
const RESPECT={"[食|た]べる":[["[召|め]し[上|あ]がって"],["[召|め]し[上|あ]がらなくて"]],"[来|く]る":[["いらっしゃって","お[越|こ]しになって","おいでになって","お[越|こ]しいただいて"],["いらっしゃらなくて","お[越|こ]しにならなくて","おいでにならなくて","お[越|こ]しいただかなくて"]],
  "[座|すわ]る":[["お[座|すわ]りになって","お[掛|か]けになって","お[座|すわ]りいただいて","お[掛|か]けいただいて"],["お[座|すわ]りにならなくて","お[掛|か]けにならなくて","お[座|すわ]りいただかなくて","お[掛|か]けいただかなくて"]]};
const poli=(v,non)=>(RESPECT[v[0]]?RESPECT[v[0]][non?1:0]:(non?["にならなくて","いただかなくて"]:["になって","いただいて"]).map(x=>"お"+met(v,"{I}")+x)).concat(met(v,"{TE}")+(non?"いただかなくて":"いただいて"));
const G_PERMET={id:"g-permet",t:"ac",cat:"ecrire",poids:1.7,cells:["pe|ecr"],series:{all:1.3,ac:1.8},fabrique:(O,deja)=>{
  const [o,v,fr]=tire(O,ACTES,deja),non=O.rnd(2),B=[met(v,non?"{A}なくて":"{TE}")].concat(poli(v,non));
  return souple(O,trou(O,{q:"Traduis (poli), avec けっこう : "+frS(non?"Inutile "+de(fr)+".":"Vous pouvez "+fr+"."),debut:o,rep:B.flatMap(b=>[b+"も"+KD,b+KD]),fin:"。",
    e:non?"Forme en なくて(も) + けっこうです : inutile de…":"Forme て(も) + けっこうです : vous pouvez…",indice:non?"Forme ない → なくて(も), puis けっこうです.":"Forme て (+ も), puis けっこうです.",
    pieges:[non?["^(?!.*なく)","« Inutile de » : passe par la forme ない → なくて(も)."]:["なくて","« Vous pouvez » : la forme て, sans ない."],["("+B.map(reJ).join("|")+")も?(いいです|かまいません|大丈夫)","Correct aussi, mais on demande けっこう."]]}),[[/を/,"は",""]].concat(non?[[/^(\[明日\|あした\]|\[今\|いま\]|\[全部\|ぜんぶ\])/,"$1は"]]:[]));
}};
// で : ça suffit ; が : c'est mon choix ; は : je m'en passe
const BOISSONS=[["お[水|みず]","de l'eau","d'eau"],["お[茶|ちゃ]","du thé","de thé"],["コーヒー","du café","de café"],["パン","du pain","de pain"],["ビール","de la bière","de bière"],["スープ","de la soupe","de soupe"]];
const G_TROIS={id:"g-trois",t:"ac",cat:"nuance",poids:1.5,cells:["ac|ch"],series:{all:1.2,ac:1.4,am:1.2},fabrique:(O,deja)=>{
  const [n,du,p]=tire(O,BOISSONS,deja),k=O.rnd(3);
  const D=[[n+"でけっこうです。","で : « ça me suffira »."],[n+"がいいです。","が : « c'est ce que je voudrais »."],[n+"はけっこうです。","は : « je m'en passe »."],["けっこうな"+n+"です。","けっこうな + nom : un compliment."]];
  const fr=["On me propose mieux, mais "+du+" me suffira.","C'est "+du+" que je voudrais.","Pas "+p+", merci."][k];
  return {type:"qcm",q:"Quelle phrase dit : "+frS(fr)+" ?",o:[D[k][0]].concat(D.filter((x,i)=>i!==k)),e:"で : ça suffit ; が : je choisis ; は : je m'en passe."};
}};
const G_ORD_PERM={id:"g-ord-perm",t:"ac",cat:"ordre",poids:1,cells:["pe|ord"],fabrique:(O,deja)=>{
  const [o,v,fr]=tire(O,ACTES,deja),non=O.rnd(2);
  return {type:"ordre",fr:non?"Inutile "+de(fr)+".":"Vous pouvez "+fr+".",ch:[o,met(v,non?"{A}なくても":"{TE}も"),"けっこう","です"],intrus:[met(v,non?"{TE}も":"{A}なくても")],
    e:non?"なくても + けっこうです : inutile de…":"Forme て + も + けっこうです : vous pouvez…"};
}};

/* ---------- oui ou non ? ---------- */
// [question, réponse, 0 oui | 1 non, indice]
const ECHANGES=[
  ["お[茶|ちゃ]のおかわりはいかがですか。","いえ、けっこうです。",1,"いえ, après une offre : un refus."],
  ["お[荷物|にもつ]、お[持|も]ちしましょうか。","あ、けっこうです。",1,"〜ましょうか propose une aide : けっこうです la refuse."],
  ["[袋|ふくろ]はご[利用|りよう]ですか。","けっこうです。",1,"On te propose une chose : けっこうです = sans façon."],
  ["[駅|えき]までお[送|おく]りしましょうか。","いえ、[歩|ある]きますので、けっこうです。",1,"いえ + une raison : un refus poli."],
  ["デザートはいかがですか。","デザートはけっこうです。",1,"Chose + は + けっこうです : je m'en passe."],
  ["[温|あたた]かいお[茶|ちゃ]をお[持|も]ちしましょうか。","お[水|みず]があるので、けっこうです。",1,"J'ai déjà de l'eau : un refus, avec sa raison."],
  ["カードをお[作|つく]りしますか。","けっこうです。もう[持|も]っています。",1,"« J'en ai déjà une » : un refus."],
  ["[支払|しはら]いはカードでもいいですか。","はい、けっこうですよ。",0,"On demande ton accord : けっこうです = oui."],
  ["[少|すこ]し[遅|おく]れてもいいですか。","ええ、けっこうですよ。",0,"ええ, après une demande de permission : oui."],
  ["お[届|とど]けは[月曜日|げつようび]でよろしいですか。","はい、それでけっこうです。",0,"それで + けっこうです : cela me va."],
  ["お[部屋|へや]は[二階|にかい]ですが、よろしいですか。","はい、けっこうです。",0,"« Cela vous convient ? » はい + けっこうです : oui."],
  ["[写真|しゃしん]を[撮|と]ってもよろしいですか。","どうぞ、けっこうですよ。",0,"どうぞ : la permission est donnée."],
  ["[英語|えいご]で[書|か]いてもいいですか。","[英語|えいご]でけっこうです。",0,"Chose + で + けっこうです : cela me va."],
  ["お[返事|へんじ]は[明日|あした]でもいいですか。","[明日|あした]でけっこうです。",0,"で + けっこうです : demain me convient."]
];
const G_OUINON={id:"g-ouinon",t:"am",cat:"qcm",poids:2,cells:["am|comp"],series:{all:1.5,am:2.2,re:.6},fabrique:(O,deja)=>{
  const [q,r,k,e]=tire(O,ECHANGES,deja);
  return {type:"qcm",q:jpS("「"+q+"」")+"<br>"+jpS("「"+r+"」")+"<br>Que veut dire la réponse ?",o:["Oui, c'est d'accord.","Non merci.","C'est plutôt bien."],ordreFixe:true,juste:k,e};
}};
// [chose, refus, accord]
const DEUXFOIS=[
  ["お[砂糖|さとう]","Pas de sucre, merci.","Du sucre, ça me suffit."],["[英語|えいご]の[地図|ちず]","Pas de plan en anglais, merci.","Un plan en anglais, c'est très bien."],["[現金|げんきん]","Pas d'espèces, merci.","En espèces, c'est parfait."],
  ["コピー","Pas de copie, merci.","Une copie, c'est parfait."],["サラダ","Pas de salade, merci.","Une salade, ça me suffit."],["[地図|ちず]","Pas de plan, merci.","Un plan, ça me suffit."],
  ["お[茶|ちゃ]","Pas de thé, merci.","Du thé, c'est parfait."],["[名刺|めいし]","Pas de carte de visite, merci.","Une carte de visite, ça suffit."]
];
const G_PARTICULE={id:"g-particule",t:"am",cat:"ecrire",poids:1.8,cells:["am|ecr"],fabrique:(O,deja)=>{
  const [n,non,oui]=tire(O,DEUXFOIS,deja),r=O.rnd(2);
  return souple(O,trou(O,{q:"Une particule change tout. Avec "+jpS(n)+" et けっこうです : "+frS(r?non:oui),debut:n,rep:r?["は"]:["で","でも"],fin:"けっこうです。",e:"は + けっこうです : non merci. で + けっこうです : cela me va.",
    indice:r?"La particule qui écarte la chose.":"La particule de « avec ça, c'est bon ».",pieges:[r?["^でも?$|でも?(けっこう|結構)","で : « cela me suffit »."]:["^は$|は(けっこう|結構)","は écarte : « je m'en passe »."],["^[がをも]$|[がを](けっこう|結構)|[^で]も(けっこう|結構)","Le choix est entre は et で."]]}),[[/^お(?=\[砂)/,""],[/^/,r?"いえ、":"はい、"]]);
}};
// けっこうです tout court : la question décide du oui ou du non
const PROPOSE=["お[茶|ちゃ]はいかがですか。","お[荷物|にもつ]をお[持|も]ちしましょうか。","[袋|ふくろ]はご[利用|りよう]ですか。","タクシーを[呼|よ]びましょうか。","[窓|まど]を[開|あ]けましょうか。","[毛布|もうふ]をお[持|も]ちしましょうか。","コーヒーのおかわりはいかがですか。"];
const ACCORD=["カードでもいいですか。","ここに[座|すわ]ってもいいですか。","こちらのお[席|せき]でよろしいですか。","お[届|とど]けは[金曜日|きんようび]でよろしいですか。","こちらの[大|おお]きさでよろしいですか。","ペンで[書|か]いてもいいですか。","お[支払|しはら]いは[現金|げんきん]でよろしいですか。"];
const G_QUESTION={id:"g-question",t:"am",cat:"nuance",poids:1.5,cells:["am|comp"],fabrique:(O,deja)=>{
  const oui=O.rnd(2),b=tire(O,oui?ACCORD:PROPOSE,deja),f=O.shuffle(oui?PROPOSE:ACCORD).slice(0,3);
  return {type:"qcm",q:"Après quelle question "+jpS("「けっこうです。」")+" veut-il dire « "+(oui?"oui, d'accord":"non merci")+" » ?",o:[b].concat(f.map(x=>[x,oui?"On te propose quelque chose : « non merci ».":"On demande ton accord : « oui, d'accord »."])),
    e:oui?"〜てもいいですか, 〜でよろしいですか demandent un accord : けっこうです = oui.":"いかがですか, 〜ましょうか proposent : けっこうです = non merci."};
}};
const G_ORD_OUINON={id:"g-ord-ouinon",t:"am",cat:"ordre",poids:1,cells:["am|ord"],fabrique:(O,deja)=>{
  const [n,non,oui]=tire(O,DEUXFOIS,deja),r=O.rnd(2);
  return {type:"ordre",fr:(r?"Non. ":"Oui. ")+(r?non:oui),ch:[r?"いえ、":"はい、",n+(r?"は":"で"),"けっこう","です"],intrus:[n+(r?"で":"は")],e:r?"いえ + は : un refus.":"はい + で : un accord."};
}};

/* ---------- けっこうな + nom ---------- */
const ELOGES=[["お[品|しな]","un bien beau cadeau"],["お[庭|にわ]","un bien beau jardin"],["お[住|す]まい","une bien belle demeure"],["お[味|あじ]","un goût exquis"],["お[部屋|へや]","une bien belle pièce"],
  ["お[茶|ちゃ]","un thé excellent"],["お[着物|きもの]","un kimono magnifique"],["お[料理|りょうり]","une cuisine excellente"]];
const G_ELOGE={id:"g-eloge",t:"lo",cat:"ecrire",poids:1.4,cells:["lo|ecr"],fabrique:(O,deja)=>{
  const [n,fr]=tire(O,ELOGES,deja);
  return souple(O,trou(O,{q:"Compliment très poli, avec けっこう et "+jpS(n)+" : "+frS("C'est "+fr+"."),debut:"これは",rep:["","[大変|たいへん]","とても"].map(x=>x+K+"な"+n+"です"),fin:"ね。",e:"けっこう est un adjectif en な : けっこうな + nom.",indice:"けっこう + な + nom + です.",
    pieges:[["(けっこう|結構)[のにい]","Adjectif en な : けっこうな."],["(けっこう|結構)(?!な)","Il qualifie le nom : けっこうな."],["(けっこう|結構)な.*[^す]$","Très poli : finis par です."]]}),[[/^これは/,"","[本当|ほんとう]に"]]);
}};
const SACRES=[["[量|りょう]","une sacrée quantité"],["[人数|にんずう]","pas mal de monde"],["[金額|きんがく]","une somme rondelette"],["[距離|きょり]","une sacrée distance"],["[数|かず]","un nombre conséquent"],
  ["[重|おも]さ","un sacré poids"],["[長|なが]さ","une sacrée longueur"]];
const G_SACRE={id:"g-sacre",t:"lo",cat:"ecrire",poids:1.1,cells:["ir|ecr"],fabrique:(O,deja)=>{
  const [n,fr]=tire(O,SACRES,deja);
  return souple(O,trou(O,{q:"Poli, avec けっこう et "+jpS(n)+" : "+frS("En tout, ça fait "+fr+"."),debut:"[全部|ぜんぶ]で、",rep:[K+"な"+n],fin:"になります。",e:"けっこうな + quantité : pas mal de, un sacré…",indice:"けっこう + な + nom.",
    pieges:[["(けっこう|結構)[のに]","Adjectif en な : けっこうな."],["(けっこう|結構)(?!な)","Il qualifie le nom : けっこうな."]]}),[[/^\[全部\|ぜんぶ\]で、/,"","[合計|ごうけい]で、"],[/になります$/,"になりました","です","でした"]]);
}};
// けっこう ou けっこうな ? [avant, après, 1 = な, français, pourquoi]
const NA=[
  ["これは","お[茶|ちゃ]ですね。",1,"Quel excellent thé !","Il qualifie le nom お[茶|ちゃ] : けっこうな."],["これは","[熱|あつ]いお[茶|ちゃ]ですね。",0,"Ce thé est plutôt chaud.","けっこう porte sur [熱|あつ]い, un adjectif : sans な."],
  ["","お[庭|にわ]ですね。",1,"Quel beau jardin !","Il qualifie le nom お[庭|にわ] : けっこうな."],["","[広|ひろ]いお[庭|にわ]ですね。",0,"Votre jardin est plutôt grand.","けっこう porte sur [広|ひろ]い, un adjectif : sans な."],
  ["[合|あ]わせると、","[量|りょう]です。",1,"Au total, ça fait une sacrée quantité.","Il qualifie le nom [量|りょう] : けっこうな."],["[合|あ]わせると、","[多|おお]いです。",0,"Au total, il y en a pas mal.","けっこう porte sur [多|おお]い, un adjectif : sans な."],
  ["","お[値段|ねだん]ですね。",1,"C'est un prix… conséquent.","Il qualifie le nom お[値段|ねだん] : けっこうな."],["これ、","[高|たか]いですね。",0,"C'est plutôt cher.","けっこう porte sur [高|たか]い, un adjectif : sans な."],
  ["","にぎやかな[町|まち]ですね。",0,"C'est une ville plutôt animée.","けっこう porte sur にぎやか, un adjectif : sans な."],["[最近|さいきん]、","[忙|いそが]しいです。",0,"En ce moment, j'ai pas mal à faire.","けっこう porte sur [忙|いそが]しい, un adjectif : sans な."],
  ["それは","ことですね。",1,"C'est une excellente chose.","Il qualifie le nom こと : けっこうな."]
];
const G_NA={id:"g-na",t:"lo",cat:"qcm",poids:1.4,cells:["lo|ch"],fabrique:(O,deja)=>{
  const [a,b,na,fr,e]=tire(O,NA,deja);
  return {type:"qcm",q:"Complète : "+jpS(a+"＿＿"+b)+"<br>"+frS(fr),o:["けっこう","けっこうな","けっこうの","けっこうに"],ordreFixe:true,juste:na,e};
}};
// [qui parle, phrase, 0 compliment | 1 quantité | 2 pique, pourquoi]
const SENS=[
  ["Un invité, dans ton salon","けっこうなお[部屋|へや]ですね。",0,"お + nom d'une chose à toi : un compliment."],
  ["Une invitée goûte ton thé","けっこうなお[味|あじ]です。",0,"けっこうなお[味|あじ] : un compliment de table, soutenu."],
  ["À la fin d'une cérémonie du thé","けっこうなお[点前|てまえ]でした。",0,"La formule consacrée envers qui a préparé le thé."],
  ["Un voisin âgé, devant tes fleurs","けっこうなお[庭|にわ]ですね。",0,"お[庭|にわ] : ton jardin, donc un compliment."],
  ["Un déménageur, devant tes cartons","けっこうな[量|りょう]ですね。",1,"[量|りょう], quantité : « ça en fait, des cartons »."],
  ["Un guide de montagne","[頂上|ちょうじょう]までけっこうな[距離|きょり]です。",1,"[距離|きょり], distance : « une sacrée trotte »."],
  ["Après la fête du quartier","けっこうな[人数|にんずう]が[集|あつ]まりました。",1,"[人数|にんずう], nombre de personnes : « pas mal de monde »."],
  ["On te surprend à dormir au bureau","けっこうなご[身分|みぶん]ですね。",2,"ご[身分|みぶん] : « tu as la belle vie », une pique."],
  ["Tes collègues travaillent, toi tu pars à la plage","けっこうなご[身分|みぶん]ですね。",2,"ご[身分|みぶん] : une pique, sous une forme polie."]
];
const G_SENS={id:"g-sens",t:"lo",cat:"nuance",poids:1.5,cells:["lo|comp","ir|comp"],fabrique:(O,deja,cible)=>{
  const [qui,s,k,e]=tire(O,SENS.filter(x=>cible==="lo|comp"?!x[2]:cible==="ir|comp"?x[2]:1),deja);
  return {type:"qcm",q:qui+" : "+jpS("「"+s+"」")+"<br>C'est :",o:["un compliment","« pas mal de… »","une pique"],ordreFixe:true,juste:k,e,cell:k===0?"lo|comp":"ir|comp"};
}};

/* =====================================================================
   La leçon
   ===================================================================== */
export default {

page:{
  id:"usages-kekkou",   // clé de sauvegarde : ne plus la changer
  niveau:"N5",          // furigana au-delà des kanji N5
  kanjiConnus:"",
  mur:40,
  libelleForme:"Aide (début et fin de phrase)",
  libelles:{carteAxes:{fn:"notions",reg:"types d'exercice",t:"thèmes",gabarit:"formes",famille:"familles"}}
},

themes:[
  ["ad","Assez, plus que prévu",1],
  ["re","Refuser poliment",2],
  ["ac","Accepter, permettre",3],
  ["am","Oui ou non ?",4],
  ["lo","Éloge et ironie",5]
],

fonctions:{
  ad:["Assez, plutôt","けっこう[広|ひろ]い, けっこう[人|ひと]がいる",null],
  nu:["Doser","とても, かなり, なかなか, わりと, まあまあ",null],
  re:["Refuser","[袋|ふくろ]はけっこうです, もうけっこうです",null],
  rv:["Autres refus","[大丈夫|だいじょうぶ]です, [遠慮|えんりょ]しておきます, いりません",null],
  ac:["Accepter","それでけっこうです, お[水|みず]でけっこうです",null],
  pe:["Permettre","[帰|かえ]ってもけっこうです, [急|いそ]がなくてもけっこうです",null],
  am:["Oui ou non ?","は : non ; で : cela me suffit ; もう : stop",null],
  lo:["Éloge","けっこうなお[品|しな], けっこうなお[庭|にわ]",null],
  ir:["Quantité, ironie","けっこうな[量|りょう], けっこうなご[身分|みぶん]",null]
},
registres:{comp:"comprendre",ecr:"écrire",tr:"transformer",ch:"choisir",ord:"ordre"},

lexique:[],gabarits:[],variantes:{},transformations:[],situations:[],

qcm:[
  /* ----- Thème 1 : assez, plus que prévu ----- */
  ["q-ad1","ad","« Ce restaurant est plutôt bon. » (tu ne t'y attendais pas)",["この[店|みせ]、けっこうおいしい。",["この[店|みせ]、けっこうなおいしい。","けっこうな : seulement devant un nom."],["この[店|みせ]、おいしいけっこう。","けっこう se place avant l'adjectif."],["この[店|みせ]はけっこうです。","« Ce restaurant, non merci. »"]],"けっこう + adjectif : plutôt, plus que prévu.",{cell:"ad|ch"}],
  ["q-ad2","ad",jpS("けっこう[人|ひと]がいますね。"),["Il y a pas mal de monde.",["Ce sont des gens bien.","いい[人|ひと]たちですね."],["Il y a trop de monde, stop !","[多|おお]すぎます."],["Il n'y a personne.","[誰|だれ]もいません."]],"けっこう + nom + が + verbe : pas mal de.",{cell:"ad|comp"}],
  ["q-ad3","ad","« Ça prend pas mal de temps. » Où mettre けっこう ?",["けっこう[時間|じかん]がかかる。",["[時間|じかん]がかかるけっこう。","けっこう se place avant, pas en fin de phrase."],["けっこうに[時間|じかん]がかかる。","L'adverbe s'emploie sans に."],["けっこうの[時間|じかん]がかかる。","けっこう ne prend pas の."]],"けっこう[時間|じかん]がかかる, ou [時間|じかん]がけっこうかかる.",{cell:"ad|ch"}],
  ["q-ad4","ad",jpS("それはけっこう[前|まえ]のことです。"),["Cela remonte à pas mal de temps.",["C'est juste devant.","すぐ[前|まえ]です."],["Avant, c'était mieux.","[前|まえ]のほうがよかった."],["C'est arrivé tout à l'heure.","さっきのことです."]],"けっこう[前|まえ] : il y a pas mal de temps.",{cell:"ad|comp"}],
  ["q-ad5","ad","« Ce n'est pas très loin. »",["あまり[遠|とお]くない。",["けっこう[遠|とお]い。","« C'est plutôt loin. »"],["けっこう[遠|とお]くない。","« Pas très » se dit avec あまり."],["とても[遠|とお]い。","« C'est très loin. »"]],"« Pas très » : あまり + négatif.",{cell:"nu|ch"}],
  ["q-ad6","ad","Lequel de ces mots est le plus fort ?",["かなり",["けっこう","« Assez, plus que prévu »."],["わりと","« Plutôt, relativement »."],["まあまあ","« Passable »."]],"À peu près : まあまあ, わりと, けっこう, かなり, とても.",{cell:"nu|comp"}],
  ["q-ad7","ad",jpS("[部長|ぶちょう]はけっこう[飲|の]みますよ。"),["Le chef boit pas mal.",["Le chef ne boit pas.","[飲|の]みません."],["Le chef a fini de boire.","もう[飲|の]みました."],["Le chef dit que ça suffit.","もうけっこうです."]],"けっこう + verbe : pas mal, souvent ou beaucoup.",{cell:"ad|comp"}],
  ["n-ad1","ad","Au professeur : "+jpS("「[先生|せんせい]の[料理|りょうり]、けっこうおいしいですね。」")+" Le problème ?",["On sous-entend : « mieux que prévu ».",["Il fallait dire けっこうな.","Devant おいしい, pas de な."],["C'est trop poli.","Au contraire."],["おいしい est familier.","おいしいです est poli."]],"けっこう dit ta surprise. Avec un supérieur : とてもおいしいです.",{nuance:1,cell:"nu|comp"}],
  ["n-ad2","ad","Ton professeur te montre ses photos de voyage. Tu dis :",["とてもきれいですね。",["けっこうきれいですね。","« Plus beau que prévu » : blessant."],["まあまあきれいですね。","« Passable »."],["わりときれいですね。","« Plutôt beau, finalement. »"]],"Pour un compliment sans arrière-pensée : とても.",{nuance:1,cell:"nu|ch"}],
  ["n-ad3","ad","« Tu cuisines ? » Tu réponds « oui, plutôt bien », sans te vanter :",["はい、けっこう[得意|とくい]なんです。",["はい、とても[上手|じょうず]です。","[上手|じょうず] ne se dit pas de soi."],["はい、けっこうです。","« C'est bon, merci. »"],["はい、けっこうな[料理|りょうり]です。","« C'est une cuisine excellente. »"]],"Pour soi, けっこう est modeste : « mieux qu'on ne croirait ».",{nuance:1,cell:"nu|ch"}],
  ["n-ad4","ad","Un film « passable, sans plus ». Tu dis à un ami :",["まあまあだった。",["けっこうよかった。","« Plutôt bien », mieux que prévu."],["かなりよかった。","« Nettement bien. »"],["とてもよかった。","« Très bien. »"]],"まあまあ : sans enthousiasme. けっこう : bonne surprise.",{nuance:1,cell:"nu|ch"}],
  ["n-ad5","ad","« Le bus n'arrive toujours pas. »",["バスがなかなか[来|こ]ない。",["バスがとても[来|こ]ない。","とても renforce un adjectif, pas ce verbe."],["バスがまあまあ[来|こ]ない。","まあまあ : « passable »."],["バスがかなり[来|こ]ない。","« Tarder à » : なかなか + négatif."]],"なかなか + négatif : tarder, avoir du mal à.",{nuance:1,cell:"nu|ch"}],
  ["n-ad6","ad","Tu demandes un délai court. "+jpS("「けっこう[難|むずか]しいかもしれません。」"),["C'est sans doute un non poli.",["C'est un oui enthousiaste.","[難|むずか]しい : difficile."],["C'est un compliment.","Rien n'est loué ici."],["Il faut rappeler demain.","Rien ne le dit."]],"[難|むずか]しい + かもしれません : un non en douceur ; けっこう prévient : « plus que vous ne pensez ».",{nuance:1,cell:"nu|comp"}],
  ["n-ad7","ad",jpS("[引|ひ]っ[越|こ]しは、けっこう[大変|たいへん]でした。")+" けっこう avec [大変|たいへん] ?",["Oui : « plus dur que prévu ».",["Non : seulement pour un compliment.","L'adverbe va aussi avec du négatif."],["Oui, mais c'est ironique.","Rien d'ironique ici."],["Non : il faudrait けっこうな.","Devant un adjectif, pas de な."]],"L'adverbe compare à ton attente, en bien ou en mal.",{nuance:1,cell:"ad|comp"}],

  /* ----- Thème 2 : refuser poliment ----- */
  ["q-re1","re","On te propose encore du thé. Tu n'en veux plus :",["いえ、もうけっこうです。",["はい、けっこうです。","はい fait croire que tu acceptes."],["けっこうなお[茶|ちゃ]です。","Un compliment sur le thé."],["それでけっこうです。","« Ça me va comme ça. »"]],"いえ + もう + けっこうです : non merci, cela me suffit.",{cell:"re|ch"}],
  ["q-re2","re","Au konbini : « Pas de sac, merci. »",["[袋|ふくろ]はけっこうです。",["[袋|ふくろ]でけっこうです。","で : « un sac, c'est parfait »."],["[袋|ふくろ]をけっこうです。","です ne prend pas を."],["けっこうな[袋|ふくろ]です。","« Un bien beau sac. »"]],"Chose + は + けっこうです : je m'en passe.",{cell:"re|ch"}],
  ["q-re3","re","À table, "+jpS("「もうけっこうです」")+" veut dire :",["Non merci, j'ai assez mangé.",["Encore un peu, s'il vous plaît.","もう[少|すこ]しお[願|ねが]いします."],["C'est déjà très beau.","もうきれいです."],["Je n'ai pas encore mangé.","まだ[食|た]べていません."]],"もう + けっこうです : cela me suffit, plus rien.",{cell:"re|comp"}],
  ["q-re4","re","On veut t'aider. Quelle réponse accepte sans ambiguïté ?",["お[願|ねが]いします。",["けっこうです。","Après une offre : un refus."],["[大丈夫|だいじょうぶ]です。","Après une offre : le plus souvent un refus."],["[遠慮|えんりょ]しておきます。","« Je préfère m'abstenir. »"]],"Accepter : お[願|ねが]いします. Refuser : けっこうです, avec une raison.",{cell:"rv|ch"}],
  ["q-re5","re",jpS("[今回|こんかい]は[遠慮|えんりょ]しておきます。"),["Cette fois, je préfère m'abstenir.",["Cette fois, ne vous gênez pas.","[遠慮|えんりょ]しないでください."],["Cette fois, j'accepte avec joie.","[喜|よろこ]んで."],["Je reviendrai une autre fois.","また[来|き]ます."]],"[遠慮|えんりょ]する : se retenir, renoncer par discrétion.",{cell:"rv|comp"}],
  ["q-re6","re","À quoi sert "+jpS("せっかくですが")+" au début d'un refus ?",["À adoucir : « c'est gentil, mais… »",["À accepter avec joie.","Le が annonce le contraire."],["À demander le prix.","いくらですか."],["À s'excuser d'un retard.","[遅|おく]れてすみません."]],"せっかく : la peine que l'autre a prise.",{cell:"rv|comp"}],
  ["q-re7","re","Quel mot, devant "+jpS("けっこうです")+", dit « plus rien, merci » ?",["もう",["まだ","« Pas encore. »"],["また","« À nouveau. »"],["もっと","« Davantage » !"]],"もうけっこうです : cela me suffit.",{cell:"re|ch"}],
  ["n-re1","re","Une amie te tend un bonbon. Pourquoi éviter "+jpS("けっこうです")+" ?",["Entre amis, c'est froid et distant.",["C'est trop familier.","Au contraire."],["Cela veut dire « oui ».","Après une offre, c'est un refus."],["Ça ne vaut que pour les boissons.","Un objet, une aide, un service : tout cela se refuse ainsi."]],"Entre amis : [大丈夫|だいじょうぶ], ou いい. けっこうです garde ses distances.",{nuance:1,cell:"re|comp"}],
  ["n-re2","re","On t'invite au restaurant vendredi. Tu refuses :",["すみません、[金曜日|きんようび]はちょっと…。",["けっこうです。","Sec : on refuse ainsi un objet, un service."],["いりません。","« Je n'en ai pas besoin » : blessant."],["もうけっこうです。","« Cela suffit, merci » !"]],"Une invitation : excuse + ちょっと…, sans finir la phrase.",{nuance:1,cell:"rv|ch"}],
  ["n-re3","re","En visite, on se lève pour te faire un café. « Ne vous dérangez pas. »",["どうぞおかまいなく。",["それでけっこうです。","Tu acceptes ce qu'on propose."],["[間|ま]に[合|あ]っています。","Formule pour un vendeur."],["いりません。","Trop sec chez quelqu'un."]],"おかまいなく : ne vous donnez pas de peine pour moi.",{nuance:1,cell:"rv|ch"}],
  ["n-re4","re",jpS("「もうけっこう！」")+" lancé d'un ton sec :",["« Ça suffit ! »",["« Encore ! »","もっと！"],["« Avec plaisir. »","[喜|よろこ]んで."],["« C'est délicieux. »","おいしい."]],"D'un ton sec, surtout sans です, c'est de l'agacement.",{nuance:1,cell:"re|comp"}],
  ["n-re5","re","Qu'est-ce qui rend un "+jpS("けっこうです")+" plus chaleureux ?",["Un merci, puis une raison.",["いりません, juste avant.","Plus sec encore."],["Un ton plus fort.","On te croirait en colère."],["はい, juste avant.","はい fait croire à un oui."]],"ありがとうございます。でも、もう… : merci, raison, refus.",{nuance:1,cell:"re|comp"}],
  ["n-re6","re",jpS("[間|ま]に[合|あ]っています")+" répond à :",["un vendeur qui insiste",["une amie qui t'invite","Dis plutôt : ごめん、その[日|ひ]はちょっと…"],["un hôte qui te sert du thé","Dis plutôt : おかまいなく."],["un collègue en retard","Ici, « avoir ce qu'il faut », pas « être à l'heure »."]],"« J'ai déjà ce qu'il me faut » : formule contre les vendeurs.",{nuance:1,cell:"rv|comp"}],
  ["n-re7","re","Lequel de ces refus est le plus direct ?",["いりません。",["けっこうです。","Net, mais poli."],["[大丈夫|だいじょうぶ]です。","Doux."],["おかまいなく。","Prévenant."]],"Du plus doux au plus direct : [大丈夫|だいじょうぶ]です, けっこうです, いりません.",{nuance:1,cell:"rv|comp"}],

  /* ----- Thème 3 : accepter, permettre ----- */
  ["q-ac1","ac","« De l'eau, ça me suffit. »",["お[水|みず]でけっこうです。",["お[水|みず]はけっこうです。","は : « pas d'eau, merci »."],["けっこうなお[水|みず]です。","Un compliment sur l'eau."],["お[水|みず]をけっこうです。","です ne prend pas を."]],"Nom + で + けっこうです : cela me suffit.",{cell:"ac|ch"}],
  ["q-ac2","ac",jpS("[先|さき]に[帰|かえ]ってもけっこうです。"),["Vous pouvez partir avant les autres.",["Vous devez partir avant les autres.","[帰|かえ]らなければなりません."],["Partez, ça suffit !","もう[帰|かえ]ってください."],["Vous partez plutôt tôt.","けっこう[早|はや]く[帰|かえ]りますね."]],"Forme て + も + けっこうです : une permission.",{cell:"pe|comp"}],
  ["q-ac3","ac","« Inutile de vous presser. »",["[急|いそ]がなくてもけっこうです。",["[急|いそ]いでもけっこうです。","« Vous pouvez vous presser. »"],["[急|いそ]いではいけません。","Une interdiction : « défense de se presser »."],["けっこう[急|いそ]いでいます。","« Je me presse pas mal. »"]],"なくても + けっこうです : inutile de…",{cell:"pe|ch"}],
  ["q-ac4","ac",jpS("いつでもけっこうです。"),["N'importe quand me convient.",["C'est toujours très bien.","いつもいいです."],["Jamais, merci.","いつでも : « n'importe quand »."],["Quand est-ce que ça vous va ?","いつがいいですか."]],"いつ, どこ, 何 + でも + けっこうです : n'importe…",{cell:"ac|comp"}],
  ["q-ac5","ac","Le serveur : "+jpS("「こちらのお[席|せき]でよろしいですか。」")+" Oui, très bien.",["はい、けっこうです。",["いえ、けっこうです。","いえ : tu refuses la place."],["お[席|せき]はけっこうです。","は : « pas de place, merci »."],["もうけっこうです。","« Cela me suffit, plus rien. »"]],"Question en 〜でよろしいですか, réponse en けっこうです.",{cell:"ac|ch"}],
  ["q-ac6","ac","Laquelle de ces phrases donne une permission ?",["ここで[食|た]べてもけっこうです。",["ここの[料理|りょうり]はけっこうおいしい。","« Plutôt bon » : l'adverbe."],["[食|た]べ[物|もの]はけっこうです。","« Rien à manger, merci. »"],["ここで[食|た]べなければなりません。","Une obligation."]],"Forme て(も) + けっこうです.",{cell:"pe|comp"}],
  ["q-ac7","ac",jpS("[会費|かいひ]は、[千円|せんえん]でけっこうです。"),["Mille yens suffisent.",["Mille yens, c'est plutôt cher.","けっこう[高|たか]いです."],["Pas de mille yens, merci.","[千円|せんえん]はけっこうです."],["C'est mille yens par personne.","[一人|ひとり][千円|せんえん]です."]],"Somme + で + けっこうです : cette somme suffit.",{cell:"ac|comp"}],
  ["n-ac1","ac",jpS("お[水|みず]でけっこうです")+" / "+jpS("お[水|みず]がいいです")+" : la différence ?",["で : ça suffira ; が : c'est mon choix.",["で refuse, が accepte.","Les deux acceptent."],["で est familier, が est poli.","Les deux sont en です."],["Aucune différence.","Le ton n'est pas le même."]],"で : « je m'en contente ». が : « c'est ça que je veux ».",{nuance:1,cell:"ac|comp"}],
  ["n-ac2","ac","Ton hôte te demande ce que tu veux boire. Le plus aimable :",["お[茶|ちゃ]をお[願|ねが]いします。",["お[茶|ちゃ]でいいです。","« Du thé, faute de mieux. »"],["お[茶|ちゃ]はけっこうです。","« Pas de thé, merci. »"],["けっこうなお[茶|ちゃ]です。","À dire après avoir bu."]],"で peut sonner comme « je m'en contenterai » : demande avec を.",{nuance:1,cell:"ac|ch"}],
  ["n-ac3","ac","Qui dit le plus naturellement "+jpS("「[座|すわ]ってもけっこうですよ」")+" ?",["Un examinateur à un candidat.",["Un élève à son professeur.","On n'autorise pas un supérieur."],["Un enfant à son ami.","Trop formel : [座|すわ]っていいよ."],["Un employé à son directeur.","On n'autorise pas un supérieur."]],"Permettre avec けっこうです : quand c'est à toi de décider.",{nuance:1,cell:"pe|comp"}],
  ["n-ac4","ac","Quelle nuance porte "+jpS("[撮|と]ってもかまいません")+" ?",["« Ça ne me gêne pas. »",["« C'est interdit. »","[撮|と]ってはいけません."],["« C'est obligatoire. »","[撮|と]らなければなりません."],["« C'est plutôt bien pris. »","けっこうよく[撮|と]れています."]],"かまいません : pas d'objection. けっこうです : c'est très bien ainsi.",{nuance:1,cell:"pe|comp"}],
  ["n-ac5","ac","Ton chef propose une date par mail. Tu confirmes :",["その[日|ひ]で[問題|もんだい]ありません。",["その[日|ひ]でけっこうだ。","だ : bien trop sec."],["その[日|ひ]はけっこうです。","« Cette date, non merci. »"],["けっこうな[日|ひ]です。","« Une excellente journée. »"]],"Vers un supérieur, けっこうです semble donner ton feu vert : préfère [問題|もんだい]ありません.",{nuance:1,cell:"ac|ch"}],
  ["n-ac6","ac","Au guichet : "+jpS("「ここは[書|か]かなくてもけっこうです。」")+" Que fais-tu ?",["Je laisse la case vide.",["Je remplis la case.","なくても : ce n'est pas nécessaire."],["J'écris plus petit.","Rien ne parle de taille."],["Je recommence tout.","[書|か]き[直|なお]してください."]],"なくてもけっこうです : vous n'avez pas à le faire.",{nuance:1,cell:"pe|comp"}],

  /* ----- Thème 4 : oui ou non ? ----- */
  ["q-am1","am",jpS("お[砂糖|さとう]はけっこうです。"),["Pas de sucre, merci.",["Du sucre, c'est parfait.","Ce serait お[砂糖|さとう]でけっこうです."],["Il y a pas mal de sucre.","けっこう[砂糖|さとう]が[入|はい]っています."],["C'est un excellent sucre.","けっこうなお[砂糖|さとう]です."]],"は + けっこうです : je m'en passe.",{cell:"am|comp"}],
  ["q-am2","am",jpS("[現金|げんきん]でけっこうです。"),["En espèces, c'est très bien.",["Pas d'espèces, merci.","Ce serait [現金|げんきん]はけっこうです."],["J'ai pas mal d'espèces.","けっこう[現金|げんきん]があります."],["Plus d'espèces, ça suffit !","もうけっこうです."]],"で + けっこうです : cela me va.",{cell:"am|comp"}],
  ["q-am3","am","Quel petit mot annonce un refus, devant "+jpS("けっこうです")+" ?",["は",["で","[袋|ふくろ]でけっこうです : un sac me suffit."],["でも","[何|なん]でもけっこうです : n'importe quoi me va."],["ても","[帰|かえ]ってもけっこうです : vous pouvez partir."]],"Chose + は + けっこうです : non merci.",{cell:"am|ch"}],
  ["q-am4","am",jpS("「[一泊|いっぱく]、[九千円|きゅうせんえん]ですが。」「はい、それでけっこうです。」"),["Le prix est accepté.",["Le prix est refusé.","それで + けっこうです accepte."],["Le prix est jugé plutôt cher.","けっこう[高|たか]いですね."],["On demande un rabais.","もう[少|すこ]し[安|やす]くなりませんか."]],"はい + それで : deux indices d'un oui.",{cell:"am|comp"}],
  ["q-am5","am",jpS("けっこうおいしいです。"),["C'est plutôt bon.",["Non merci, c'est bon.","けっこうです, sans adjectif derrière."],["C'est très bien comme ça.","これでけっこうです."],["Ça suffit, c'était bon.","もうけっこうです."]],"Un adjectif derrière : c'est l'adverbe, ni oui ni non.",{cell:"am|comp"}],
  ["q-am6","am",jpS("「お[会計|かいけい]はご[一緒|いっしょ]でよろしいですか。」「はい、けっこうです。」"),["On paie tout ensemble.",["On paie séparément.","[別々|べつべつ]でお[願|ねが]いします."],["On refuse de payer.","〜でよろしいですか demande un accord."],["On trouve ça plutôt cher.","けっこう[高|たか]いですね."]],"Après 〜でよろしいですか, はい、けっこうです : d'accord.",{cell:"am|comp"}],
  ["n-am1","am","On te propose un dessert. Tu dis "+jpS("「デザートでけっこうです」")+". On comprend :",["« Un dessert me suffira. »",["« Pas de dessert, merci. »","Ce serait デザートは."],["« Quel beau dessert ! »","けっこうなデザートですね."],["« Le dessert était assez bon. »","けっこうおいしかったです."]],"で au lieu de は : tu viens de commander un dessert.",{nuance:1,cell:"am|comp"}],
  ["n-am2","am","Après une offre comme "+jpS("コーヒーはいかがですか")+", un "+jpS("けっこうです")+" tout seul veut dire :",["non merci",["oui, volontiers","はい、お[願|ねが]いします."],["plus tard","あとでお[願|ねが]いします."],["comme vous voulez","お[任|まか]せします."]],"Après une offre : non. Après une demande d'accord : oui.",{nuance:1,cell:"am|comp"}],
  ["n-am3","am","Fin de l'examen, le médecin dit : "+jpS("「はい、けっこうです。」"),["« C'est bon, j'ai fini. »",["« Non merci. »","Rien ne lui est proposé."],["« C'est assez grave. »","けっこう[悪|わる]いです."],["« On recommence. »","もう[一度|いちど]お[願|ねが]いします."]],"Celui qui dirige dit ainsi : « très bien, cela suffit ».",{nuance:1,cell:"am|comp"}],
  ["n-am4","am","On t'offre un café et tu le veux. Que dire pour être compris ?",["はい、お[願|ねが]いします。",["けっこうです。","Ce sera compris comme un refus."],["いいです。","Ambigu : souvent un refus."],["[大丈夫|だいじょうぶ]です。","Souvent un refus."]],"いいです, [大丈夫|だいじょうぶ]です et けっこうです sont ambigus ; お[願|ねが]いします, jamais.",{nuance:1,cell:"am|ch"}],
  ["n-am5","am","Face au démarchage, que conseillent les centres de consommateurs ?",["Un refus clair : いりません。",["Un けっこうです, sans plus.","Poli, mais il laisse une place au doute."],["Un はい、はい distrait.","Il peut passer pour un accord."],["Un [考|かんが]えておきます。","« J'y réfléchirai » laisse la porte ouverte."]],"いりません, [興味|きょうみ]ありません : des mots clairs, sans double sens.",{nuance:1,cell:"am|ch"}],
  ["n-am6","am","« Non merci » sans aucun doute possible, dans un magasin :",["いえ、いりません。",["はい、けっこうです。","はい fait croire à un oui."],["けっこうですね。","« C'est très bien, ça ! »"],["それでけっこうです。","« Cela me va. »"]],"いえ + un verbe au négatif : personne ne peut se tromper.",{nuance:1,cell:"am|ch"}],

  /* ----- Thème 5 : éloge et ironie ----- */
  ["q-lo1","lo","Tu remercies très poliment pour un cadeau :",["けっこうなお[品|しな]をありがとうございます。",["けっこうのお[品|しな]をありがとうございます。","Adjectif en な : けっこうな."],["けっこうお[品|しな]をありがとうございます。","Il qualifie le nom : けっこうな."],["お[品|しな]はけっこうです。","« Pas de cadeau, merci » !"]],"けっこうな + nom : excellent, de choix.",{cell:"lo|ch"}],
  ["q-lo2","lo",jpS("けっこうな[量|りょう]ですね。"),["Ça fait une sacrée quantité.",["C'est de bonne qualité.","[質|しつ]がいいですね."],["Ça suffit.","もうけっこうです."],["C'est la bonne dose.","ちょうどいいですね."]],"けっこうな + mot de quantité : pas mal de.",{cell:"ir|comp"}],
  ["q-lo3","lo","À la cérémonie du thé, après avoir bu, l'invité dit :",["けっこうなお[点前|てまえ]でした。",["お[茶|ちゃ]はけっこうです。","« Pas de thé, merci. »"],["けっこうおいしかったです。","« Plutôt bon » : déplacé ici."],["まあまあのお[点前|てまえ]でした。","« Passable » !"]],"お[点前|てまえ] : l'art de préparer le thé. Formule consacrée.",{cell:"lo|ch"}],
  ["q-lo4","lo",jpS("けっこうなお[住|す]まいですね。"),["Vous avez une bien belle maison.",["Votre maison est plutôt grande.","けっこう[広|ひろ]いですね."],["Vous habitez plutôt loin.","けっこう[遠|とお]いですね."],["Je ne veux pas de cette maison.","この[家|いえ]はけっこうです."]],"お[住|す]まい : la maison de l'autre. Un éloge soutenu.",{cell:"lo|comp"}],
  ["q-lo5","lo","« C'est une sacrée distance. »",["けっこうな[距離|きょり]だ。",["けっこう[距離|きょり]だ。","Il qualifie le nom : けっこうな."],["けっこうの[距離|きょり]だ。","けっこう ne prend pas の."],["[距離|きょり]はけっこうだ。","« La distance, je m'en passe. »"]],"けっこうな + nom, mais けっこう[遠|とお]い, sans な.",{cell:"ir|ch"}],
  ["q-lo6","lo","Dans un discours : "+jpS("「それはけっこうなことです。」"),["« C'est une excellente chose. »",["« C'est une affaire plutôt grave. »","けっこう[大変|たいへん]なことです."],["« Cela suffit. »","もうけっこうです."],["« C'est inutile. »","[必要|ひつよう]ありません."]],"けっこうなこと : une bonne chose, ton soutenu.",{cell:"lo|comp"}],
  ["n-lo1","lo","Tu dis que tu fais la sieste tous les jours. "+jpS("「けっこうなご[身分|みぶん]ですね。」"),["Une pique : « tu as la belle vie ! »",["Un compliment sincère.","ご[身分|みぶん], dans ce cas, est ironique."],["Une proposition.","Rien n'est proposé."],["Un refus poli.","Rien n'est refusé."]],"けっこうなご[身分|みぶん], ou いいご[身分|みぶん] : poli dans la forme, piquant au fond.",{nuance:1,cell:"ir|comp"}],
  ["n-lo2","lo","Devant une étiquette : "+jpS("「けっこうなお[値段|ねだん]ですね。」"),["« C'est bien cher. »",["« C'est donné. »","[安|やす]いですね."],["« C'est le juste prix. »","ちょうどいい[値段|ねだん]ですね."],["« Je n'en veux pas. »","これはけっこうです."]],"Une façon feutrée de dire [高|たか]い.",{nuance:1,cell:"ir|comp"}],
  ["n-lo3","lo","Tu goûtes le plat d'un ami. Le plus naturel :",["うん、おいしい！",["けっこうなお[味|あじ]ですね。","Compliment de réception : guindé entre amis."],["けっこうです。","« Non merci. »"],["けっこうな[量|りょう]だね。","« Quelle quantité ! »"]],"けっこうな + nom loue avec distance : pas entre amis.",{nuance:1,cell:"lo|ch"}],
  ["n-lo4","lo","Un client âgé te montre son jardin. Tu dis :",["けっこうなお[庭|にわ]ですね。",["けっこうきれいなお[庭|にわ]ですね。","« Plutôt joli » : tu attendais moins."],["お[庭|にわ]はけっこうです。","« Le jardin, non merci. »"],["まあまあのお[庭|にわ]ですね。","« Passable. »"]],"けっこうな[庭|にわ] : superbe. けっこうきれいな[庭|にわ] : plutôt joli.",{nuance:1,cell:"lo|ch"}],
  ["n-lo5","lo",jpS("[結構|けっこう]です")+" et "+jpS("けっこうです")+" :",["le même mot, deux écritures",["l'un accepte, l'autre refuse","L'écriture ne change pas le sens."],["l'un est une faute","Les deux sont courants."],["l'un est un verbe","C'est un adjectif en な."]],"Kanji ou kana, le sens vient du contexte.",{nuance:1,cell:"lo|comp"}],
  ["n-lo6","lo","Quelle remarque sur le prix est la plus feutrée ?",["けっこうなお[値段|ねだん]ですね。",["[高|たか]いですね。","Direct."],["けっこう[高|たか]いですね。","« Plutôt cher » : le mot est dit."],["すごく[高|たか]いですね。","Très direct."]],"けっこうなお[値段|ねだん] évite le mot « cher ».",{nuance:1,cell:"ir|ch"}]
],

champs:[
  /* ----- Thème 1 ----- */
  ["c-ad1","ad","Un ami demande si c'était bon. « Oui, plutôt ! » (avec けっこう)","うん、","よ。",[K+"おいしかった",K+"うまかった",K+"よかった",K+"いけた",K+"いけてた"],"けっこう + adjectif au passé.",{forme:"けっこう〜かった",cell:"ad|ecr",pieges:[["(けっこう|結構)な","Devant un adjectif, pas de な."],["(けっこう|結構)(だ|です)","Il manque l'adjectif : « bon », au passé."]]}],
  ["c-ad2","ad","« Hier, il y avait pas mal de monde. » (poli, avec けっこう)","[昨日|きのう]は","。",[K+"[人|ひと]がいました","[人|ひと]が"+K+"いました",K+"[人|ひと]が[多|おお]かったです","[人|ひと]が"+K+"[多|おお]かったです","[人|ひと]が"+K+"いたんです",K+"[人|ひと]がいたんです",K+"な[人|ひと]がいました",K+"な[人|ひと]でした",K+"たくさん[人|ひと]がいました",K+"たくさんの[人|ひと]がいました","[人|ひと]が"+K+"たくさんいました",K+"[混|こ]んでいました",K+"[混|こ]んでました",K+"[人|ひと]いました",K+"な[人数|にんずう]がいました",K+"な[人数|にんずう]でした",K+"な[数|かず]の[人|ひと]がいました",K+"な[人出|ひとで]でした",K+"[大勢|おおぜい]の[人|ひと]がいました","[人|ひと]が"+K+"[大勢|おおぜい]いました",K+"[多|おお]くの[人|ひと]がいました",K+"[人|ひと]が[来|き]ていました",K+"[人|ひと]が[来|き]ました",K+"[大勢|おおぜい]いました",K+"[混雑|こんざつ]していました"],"« Pas mal de » : けっこう + nom + が + verbe.",{cell:"ad|ecr",indice:"けっこう, puis « il y avait des gens ».",pieges:[["ありました","Des personnes : いました."],["(けっこう|結構)の","けっこう + nom, sans の."]]}],
  ["c-ad3","ad","Dis plutôt « plus que je ne pensais » : remplace とても.<br>"+jpS("この[本|ほん]はとても[面白|おもしろ]い。"),"この[本|ほん]は","。",[K+"[面白|おもしろ]い",K+"[面白|おもしろ]いです"],"とても : très. けっこう : plutôt, plus que prévu.",{cell:"ad|tr",pieges:[["とても","C'est とても qu'il faut remplacer."],["(けっこう|結構)な","Devant un adjectif, pas de な."]]}],
  ["c-ad4","ad","« Ce magasin n'est pas très cher. » (familier)","この[店|みせ]は","。",["あまり[高|たか]くない","あんまり[高|たか]くない","そんなに[高|たか]くない","それほど[高|たか]くない","たいして[高|たか]くない","そこまで[高|たか]くない","[大|たい]して[高|たか]くない","[余|あま]り[高|たか]くない","それ[程|ほど][高|たか]くない","そう[高|たか]くない","そんな[高|たか]くない","あんま[高|たか]くない"],"« Pas très » : あまり + négatif.",{forme:"あまり〜ない",cell:"nu|ecr",pieges:[["けっこう|結構","けっこう : « plutôt ». « Pas très » : あまり…"],["とても","« Pas très » : あまり, pas とても."],["です$","Familier : sans です."]]}],
  ["c-ad5","ad","On te demande si tu aimes cuisiner. « J'aime plutôt ça. » (けっこう, poli)","[料理|りょうり]は","。",[K+"[好|す]きなんです",K+"[好|す]きです",K+"[好|す]きなほうです",K+"[好|す]きな[方|ほう]です"],"Pour parler de soi, けっこう reste modeste.",{nuance:1,cell:"nu|ecr",pieges:[["とても|大好","Plus fort que « plutôt »."],["(けっこう|結構)です","Il manque « aimer » : [好|す]き."]]}],
  ["c-ad6","ad","Chez ton professeur : « C'est très joli ! » Quel adverbe choisir ?","","きれいです。",["とても","とっても","すごく","[本当|ほんとう]に","ほんとに","[大変|たいへん]","[非常|ひじょう]に","ものすごく","すっごく"],"Un compliment vers le haut : とても, sans surprise.",{nuance:1,cell:"nu|ecr",indice:"« Très », sans arrière-pensée.",pieges:[["けっこう|結構","« Plus joli que prévu » : blessant."],["なかなか|わりと|割と|まあまあ|かなり","Un ton de juge : dis とても."]]}],
  ["c-ad7","ad","« Ça prend pas mal de temps. » (neutre, avec けっこう)","","。",[K+"[時間|じかん]がかかる","[時間|じかん]が"+K+"かかる",K+"な[時間|じかん]がかかる",K+"[時間|じかん]がかかります","[時間|じかん]が"+K+"かかります",K+"な[時間|じかん]がかかります",K+"[時間|じかん]かかる",K+"[時間|じかん]かかります","[時間|じかん]"+K+"かかる","[時間|じかん]"+K+"かかります",K+"かかる",K+"かかります"],"けっこう + [時間|じかん]がかかる.",{cell:"ad|ecr",indice:"« Prendre du temps » : [時間|じかん]がかかる.",pieges:[["かける|かけて","Ça prend du temps : かかる."],["^(?!.*(けっこう|結構)).*たくさん","On demande けっこう."]]}],
  /* ----- Thème 2 ----- */
  ["c-re1","re","On te propose un autre café. « Non merci. » (avec けっこう)","いえ、","。",[KD,"もう"+KD,"コーヒーは"+KD,"コーヒーはもう"+KD,"もうコーヒーは"+KD,"おかわりは"+KD,"おかわりはもう"+KD,"もうおかわりは"+KD,"もうこれで"+KD,"もう"+K+"でございます","ありがとうございます。もう"+KD,"これで"+KD,"[一杯|いっぱい]で"+KD,"もう[十分|じゅうぶん]ですので、"+KD],"いえ、けっこうです : le refus poli de base.",{forme:"けっこうです",cell:"re|ecr",pieges:[["コーヒーで(けっこう|結構)","コーヒーで : « un café me suffit »."],["(けっこう|結構)だ","Poli : です."]]}],
  ["c-re2","re","À la caisse : « Pas de ticket, merci. » (avec けっこう)","レシート","。",["は"+KD],"Chose + は + けっこうです.",{forme:"〜はけっこうです",cell:"re|ecr",pieges:[["^で","で : « un ticket, c'est parfait »."],["^[がを]","On écarte une chose avec は."],["いり|要り","Correct aussi, mais on demande けっこう."]]}],
  ["c-re3","re","À table : « J'ai assez mangé, merci. » (avec もう et けっこう)","ありがとうございます。","。",["もう"+KD,"でも、もう"+KD,"いえ、もう"+KD,"もう"+KD+"。ごちそうさまでした","もうお[腹|なか]がいっぱいなので、"+KD,"お[腹|なか]がいっぱいなので、もう"+KD,"もう[十分|じゅうぶん]いただきましたので、"+KD,"もう[十分|じゅうぶん]いただきました。"+KD],"もう + けっこうです : cela me suffit.",{forme:"もう〜",cell:"re|ecr",pieges:[["まだ","まだ : « pas encore ». Ici, もう."],["^(けっこう|結構)","Ajoute もう : « désormais, assez »."]]}],
  ["c-re4","re","« C'est gentil, mais cette fois je m'abstiens. » (avec [遠慮|えんりょ])","せっかくですが、[今回|こんかい]は","。",["[遠慮|えんりょ]しておきます","[遠慮|えんりょ]します","[遠慮|えんりょ]いたします","[遠慮|えんりょ]させていただきます","[遠慮|えんりょ]させてください","ご[遠慮|えんりょ]いたします","ご[遠慮|えんりょ]させていただきます","ご[遠慮|えんりょ]します","[遠慮|えんりょ]しときます","[遠慮|えんりょ]させてもらいます","[遠慮|えんりょ]したいです","[遠慮|えんりょ]したいと[思|おも]います","[遠慮|えんりょ]いたしたいと[思|おも]います","[遠慮|えんりょ]させていただきたいと[思|おも]います","[遠慮|えんりょ]しておきたいと[思|おも]います","[遠慮|えんりょ]しておこうと[思|おも]います","ご[遠慮|えんりょ][申|もう]し[上|あ]げます"],"[遠慮|えんりょ]する : renoncer avec tact.",{cell:"rv|ecr",indice:"[遠慮|えんりょ]する, à la forme ます (ou しておきます).",pieges:[["してください$|して下さい$","[遠慮|えんりょ]してください demande à l'autre de s'abstenir."],["けっこう|結構","On demande [遠慮|えんりょ]."]]}],
  ["c-re5","re","À un vendeur : « J'ai déjà ce qu'il me faut. » (formule avec [間|ま]に[合|あ]う)","","。",["[間|ま]に[合|あ]っています","[間|ま]に[合|あ]ってます","もう[間|ま]に[合|あ]っています","もう[間|ま]に[合|あ]ってます","[間|ま]に[合|あ]っていますので","[間|ま]に[合|あ]っていますから","うちは[間|ま]に[合|あ]っています","[間|ま]に[合|あ]っております","いえ、[間|ま]に[合|あ]っています","いいえ、[間|ま]に[合|あ]っています","もう[間|ま]に[合|あ]っていますので","[間|ま]に[合|あ]ってますので","うちは[間|ま]に[合|あ]ってます","うちはもう[間|ま]に[合|あ]っています","[今|いま]は[間|ま]に[合|あ]っています"],"[間|ま]に[合|あ]っています : je n'ai besoin de rien.",{cell:"rv|ecr",indice:"[間|ま]に[合|あ]う (être suffisant), à la forme ています.",pieges:[["合います$|あいます$","L'état présent : 〜ています."],["けっこう|結構","On demande la formule avec [間|ま]に[合|あ]う."]]}],
  ["c-re6","re","Un ami te tend son parapluie. « Non, ça va ! » (familier, avec [大丈夫|だいじょうぶ])","ううん、","。",["[大丈夫|だいじょうぶ]","[大丈夫|だいじょうぶ]だ","[大丈夫|だいじょうぶ]。ありがとう","[大丈夫|だいじょうぶ]だよ。ありがとう","ありがとう。[大丈夫|だいじょうぶ]","[私|わたし]は[大丈夫|だいじょうぶ]"],"Entre amis : [大丈夫|だいじょうぶ], tout seul.",{nuance:1,cell:"rv|ecr",pieges:[["です","Entre amis : sans です."],["けっこう|結構","Trop froid entre amis."],["いら","Sec face à une gentillesse."]]}],
  ["c-re7","re","En visite : « Ne vous dérangez pas pour moi. » (かまう)","どうぞ","。",["お[構|かま]いなく","お[気遣|きづか]いなく","お[構|かま]いなさらず","お[構|かま]いなさらないでください","[構|かま]わないでください","お[気遣|きづか]いなさらず","[私|わたし]にはお[構|かま]いなく","[私|わたし]のことはお[構|かま]いなく"],"おかまいなく : ne vous occupez pas de moi.",{nuance:1,cell:"rv|ecr",indice:"お + かまい + なく.",pieges:[["かまいません","かまいません : « ça ne me gêne pas »."],["けっこう|結構","On cherche plus chaleureux : お…なく."]]}],
  /* ----- Thème 3 ----- */
  ["c-ac1","ac",jpS("「[何時|なんじ]がいいですか。」")+"<br>« N'importe quelle heure me va. » (poli)","","。",["[何時|なんじ]でも"+KD,"[何時|なんじ]でもいいです","[何時|なんじ]でも[大丈夫|だいじょうぶ]です","[何時|なんじ]でもかまいません","いつでも"+KD,"いつでもいいです","いつでも[大丈夫|だいじょうぶ]です","いつでもかまいません","[何時|なんじ]でも[問題|もんだい]ありません","いつでも[問題|もんだい]ありません"],"Interrogatif + でも + けっこうです (ou いいです).",{cell:"ac|ecr",indice:"[何時|なんじ] + でも, puis « c'est bien ».",pieges:[["何時か|なんじか","か : « une heure quelconque ». Ici でも."],["(何時|なんじ)で(けっこう|いい|結構)","Il manque も : [何時|なんじ]でも."]]}],
  ["c-ac2","ac","« Demain, inutile de venir. » ([来|く]る, avec けっこう)","[明日|あした]は","。",["[来|こ]なくても"+KD,"[来|こ]なくて"+KD,"いらっしゃらなくても"+KD,"いらっしゃらなくて"+KD,"お[越|こ]しにならなくても"+KD,"お[越|こ]しにならなくて"+KD,"おいでにならなくても"+KD,"おいでにならなくて"+KD,"[来|き]ていただかなくても"+KD,"[来|き]ていただかなくて"+KD,"お[越|こ]しいただかなくても"+KD,"お[越|こ]しいただかなくて"+KD],"[来|く]る → こない → こなくても + けっこうです.",{forme:"〜なくても",cell:"pe|ecr",pieges:[["きなく|くなく","[来|く]る fait [来|こ]ない (こない)."],["(きて|来て)も?(けっこう|結構)","« Inutile de » : [来|こ]なくて(も)."]]}],
  ["c-ac3","ac","Dis-le poliment à un visiteur, avec けっこう :<br>"+jpS("ここに[座|すわ]っていいよ。"),"ここに","。",["[座|すわ]っても"+KD,"[座|すわ]って"+KD,"お[座|すわ]りになっても"+KD,"お[座|すわ]りになって"+KD,"お[座|すわ]りいただいても"+KD,"お[座|すわ]りいただいて"+KD,"お[掛|か]けになっても"+KD,"お[掛|か]けになって"+KD,"お[掛|か]けいただいても"+KD,"お[掛|か]けいただいて"+KD,"[座|すわ]っていただいても"+KD,"[座|すわ]っていただいて"+KD],"Forme て(も) + けっこうです.",{cell:"pe|tr",pieges:[["いいです","On demande けっこう."],["座る(けっこう|結構)|すわる(けっこう|結構)","Passe par la forme て."]]}],
  ["c-ac4","ac","« C'est très bien comme ça. » (poli, avec けっこう)","","。",["これで"+KD,"このままで"+KD,"それで"+KD,"そのままで"+KD,"はい、これで"+KD,"はい、このままで"+KD,"こちらで"+KD,"[今|いま]のままで"+KD,"もうこれで"+KD],"これ, それ, このまま + で + けっこうです.",{cell:"ac|ecr",indice:"これ + で + けっこうです.",pieges:[["[れま]は(けっこう|結構)","は écarte : « ça, non merci »."],["^(けっこう|結構)です$","Seul, il peut passer pour un refus : ajoute これで."]]}],
  ["c-ac5","ac","Fais-en « inutile de… » (poli, avec けっこう) :<br>"+jpS("[住所|じゅうしょ]を[書|か]かなければなりません。"),"[住所|じゅうしょ]は","。",["[書|か]かなくても"+KD,"[書|か]かなくて"+KD,"お[書|か]きにならなくても"+KD,"お[書|か]きにならなくて"+KD,"お[書|か]きいただかなくても"+KD,"お[書|か]きいただかなくて"+KD,"[書|か]いていただかなくても"+KD,"[書|か]いていただかなくて"+KD,"ご[記入|きにゅう]いただかなくても"+KD,"ご[記入|きにゅう]いただかなくて"+KD],"Obligation → なくても + けっこうです : dispense.",{cell:"pe|tr",pieges:[["(書いて|かいて)も?(けっこう|結構)","« Inutile de » : [書|か]かなくて(も)."],["いいです","On demande けっこう."]]}],
  ["c-ac6","ac","Ton hôte propose thé ou café. « C'est du café que je voudrais. » (avec が)","コーヒー","。",["がいいです","がいいんです","が[飲|の]みたいです","の[方|ほう]がいいです","の[方|ほう]が[好|す]きです"],"が + いいです : c'est mon choix.",{nuance:1,cell:"ac|ecr",pieges:[["^で","で : « faute de mieux »."],["^は","は + けっこうです : « pas de café »."]]}],
  ["c-ac7","ac","Mail à un client : « Répondez quand vous voulez. » (いつ, avec けっこう)","お[返事|へんじ]は","。",["いつでも"+KD,"いつでも"+K+"でございます","いついただいても"+KD,"いつになっても"+KD],"いつでも + けっこうです : quand vous voulez.",{nuance:1,cell:"ac|ecr",pieges:[["いいです","Avec un client : けっこうです."],["いつも","いつも : toujours. « N'importe quand » : いつでも."]]}],
  /* ----- Thème 4 ----- */
  ["c-am1","am","Change une particule pour <b>accepter</b> :<br>"+jpS("コピーはけっこうです。"),"","。",["コピーで"+KD,"コピーでも"+KD,"はい、コピーで"+KD],"は → で : « une copie, c'est parfait ».",{cell:"am|tr",pieges:[["コピーは","は écarte encore la copie."],["コピー[がも]","La particule qui accepte : で."]]}],
  ["c-am2","am","Change une particule pour <b>refuser</b> :<br>"+jpS("ジュースでけっこうです。"),"","。",["ジュースは"+KD],"で → は : « pas de jus, merci ».",{cell:"am|tr",pieges:[["ジュースで","で : « un jus, ça me suffit »."],["ジュース[がも]","La particule qui écarte : は."]]}],
  ["c-am3","am",jpS("「カードでもいいですか。」")+"<br>« Oui, très bien. » (avec けっこう)","はい、","。",[KD,"カードで"+KD,"カードでも"+KD,"それで"+KD,"もちろん"+KD,"もちろん、カードでも"+KD,"カードで[払|はら]っても"+KD,"クレジットカードで"+KD],"Après une demande d'accord, けっこうです = oui.",{cell:"am|ecr",pieges:[["は(けっこう|結構)","は : « pas de carte, merci »."],["^(はい|もちろん)?(カードでも?)?(いいです|大丈夫)","Correct aussi, mais on demande けっこう."]]}],
  ["c-am4","am",jpS("「お[手伝|てつだ]いしましょうか。」")+"<br>« Non merci. » (avec けっこう)","いえ、","。",[KD,"もう"+KD,"お[手伝|てつだ]いは"+KD,"[手伝|てつだ]いは"+KD,"[一人|ひとり]でできますので、"+KD,"[一人|ひとり]でできますから、"+KD,KD+"。[一人|ひとり]でできます",KD+"。[一人|ひとり]でできますから","[一人|ひとり]で"+KD,"このままで"+KD,"[一人|ひとり]でできるので、"+KD,"[自分|じぶん]でできますので、"+KD,"[一人|ひとり]で[大丈夫|だいじょうぶ]ですので、"+KD,"ありがとうございます。"+KD,KD+"。ありがとうございます","[手伝|てつだ]っていただかなくても"+KD],"Après une offre, けっこうです = non.",{cell:"am|ecr",pieges:[["(手伝い|てつだい)で(けっこう|結構)","で : « un coup de main me suffit ». Pour refuser : は."],["^(?!.*(けっこう|結構)).*(いり|大丈夫|いいです)","Correct aussi, mais on demande けっこう."]]}],
  ["c-am5","am","On te harcèle de questions. « Ça suffit ! » (もう, けっこう, sans です)","","！",["もう"+K,"もう"+K+"だ"],"もうけっこう！ : ton sec, l'agacement.",{nuance:1,cell:"am|ecr",pieges:[["です","Le ton sec : sans です."],["^(けっこう|結構)","Ajoute もう : « désormais, assez »."]]}],
  ["c-am6","am","Le vendeur n'a pas compris ton けっこうです. Dis « Je n'en ai pas besoin. »","すみませんが、","。",["いりません","[必要|ひつよう]ありません","[必要|ひつよう]ないです","いらないです","いらないんです","[必要|ひつよう]ではありません","[必要|ひつよう]じゃありません","[必要|ひつよう]じゃないです","いらないという[意味|いみ]です","[必要|ひつよう]ないんです","[必要|ひつよう]はありません","いりませんので","[必要|ひつよう]ありませんので"],"いりません : aucun doute possible.",{nuance:1,cell:"am|ecr",indice:"いる (avoir besoin), au négatif poli.",pieges:[["けっこう|結構","Justement, il n'a pas compris : sois plus clair."],["いません$","Avoir besoin : いる → いりません."]]}],
  ["c-am7","am",jpS("「コーヒー、いかがですか。」")+" Accepte sans ambiguïté :","はい、","。",["お[願|ねが]いします","いただきます","お[願|ねが]いいたします","ぜひ","ください","[飲|の]みます","[飲|の]みたいです","ありがとうございます","もらいます","ぜひお[願|ねが]いします","ぜひいただきます","[喜|よろこ]んで","コーヒーをください","コーヒーをお[願|ねが]いします","ありがとうございます。いただきます","ありがとうございます。お[願|ねが]いします","コーヒー、お[願|ねが]いします","コーヒー、ください","コーヒーをいただきます","[一杯|いっぱい]お[願|ねが]いします","[一杯|いっぱい]いただきます","じゃあ、お[願|ねが]いします","[頂戴|ちょうだい]します"],"Pour dire oui : お[願|ねが]いします ou いただきます.",{nuance:1,cell:"am|ecr",indice:"« S'il vous plaît ».",pieges:[["けっこう|結構","Après une offre, on comprendra « non »."],["いいです|大丈夫","Souvent compris comme un refus."]]}],
  /* ----- Thème 5 ----- */
  ["c-lo1","lo","« Merci pour ce beau présent. » (très poli, けっこう + お[品|しな])","","をありがとうございます。",[K+"なお[品|しな]",K+"な[品|しな]",K+"なお[品物|しなもの]"],"けっこうなお[品|しな] : la formule des remerciements.",{cell:"lo|ecr",indice:"けっこう + な + お[品|しな].",pieges:[["(けっこう|結構)[のに]","Adjectif en な : けっこうな."],["(けっこう|結構)(お|品)","Il qualifie le nom : けっこうな."]]}],
  ["c-lo2","lo","Fin de la cérémonie du thé. Complète la formule (お[点前|てまえ]) :","","でした。",[K+"なお[点前|てまえ]",K+"なお[手前|てまえ]","[大変|たいへん]"+K+"なお[点前|てまえ]","とても"+K+"なお[点前|てまえ]"],"けっこうなお[点前|てまえ]でした : formule de l'invité.",{cell:"lo|ecr",indice:"けっこう + な + お[点前|てまえ] (おてまえ).",pieges:[["(けっこう|結構)(お|の)","Il qualifie le nom : けっこうな."]]}],
  ["c-lo3","lo","« Ça fait une somme rondelette. » (けっこう + [金額|きんがく])","","ね。",[K+"な[金額|きんがく]です",K+"な[額|がく]です",K+"な[金額|きんがく]だ",K+"な[額|がく]だ",K+"な[金額|きんがく]になります",K+"な[額|がく]になります",K+"な[金額|きんがく]になる",K+"な[額|がく]になる"],"けっこうな + quantité : pas mal de.",{cell:"ir|ecr",indice:"けっこう + な + [金額|きんがく] + です.",pieges:[["(けっこう|結構)(?!な)","Il qualifie le nom : けっこうな."]]}],
  ["c-lo4","lo","Rends le compliment plus soutenu, avec けっこう :<br>"+jpS("いいお[庭|にわ]ですね。"),"","ね。",[K+"なお[庭|にわ]です","[大変|たいへん]"+K+"なお[庭|にわ]です","とても"+K+"なお[庭|にわ]です",K+"なお[庭|にわ]でございます"],"いい → けっこうな, devant le nom.",{cell:"lo|tr",pieges:[["(けっこう|結構)(いい|きれい)","« Plutôt joli » : ce n'est plus un éloge."],["(けっこう|結構)(お|庭)","Il qualifie le nom : けっこうな."]]}],
  ["c-lo5","lo","« C'est une excellente chose. » (けっこう + こと)","それは","です。",[K+"なこと","[大変|たいへん]"+K+"なこと","とても"+K+"なこと"],"けっこうなこと : une bonne chose, ton soutenu.",{cell:"lo|ecr",pieges:[["(けっこう|結構)(こと|事)","Il qualifie le nom : けっこうな."],["いいこと","On demande けっこう."]]}],
  ["c-lo6","lo","Un ami dort jusqu'à midi. Taquine-le : « Tu as la belle vie ! » (けっこう, ご[身分|みぶん])","","ね。",[K+"なご[身分|みぶん]だ",K+"なご[身分|みぶん]です",K+"なご[身分|みぶん]",K+"な[御身分|ごみぶん]だ",K+"な[御身分|ごみぶん]です","[本当|ほんとう]に"+K+"なご[身分|みぶん]だ","ほんとに"+K+"なご[身分|みぶん]だ"],"けっこうなご[身分|みぶん] : une pique, polie en surface.",{nuance:1,cell:"ir|ecr",indice:"けっこう + な + ご[身分|みぶん] + だ.",pieges:[["いいご","C'est l'autre formule courante ; ici, けっこう."],["(けっこう|結構)(ご|身)","Il qualifie le nom : けっこうな."]]}],
  ["c-lo7","lo","Reste feutré : « C'est un prix… conséquent. » (けっこう, お[値段|ねだん])","これは","ね。",[K+"なお[値段|ねだん]です",K+"な[値段|ねだん]です",K+"な[御値段|おねだん]です",K+"お[値段|ねだん]がします",K+"お[値段|ねだん]します"],"けっこうなお[値段|ねだん] : « cher », sans le dire.",{nuance:1,cell:"ir|ecr",indice:"けっこう + な + お[値段|ねだん] + です.",pieges:[["高い|たかい","Justement, on évite le mot « cher »."],["(けっこう|結構)お?(値段|ねだん)(です|だ|$)","Il qualifie le nom : けっこうな."]]}]
].map(c=>{c[5]=clavier(c[5]);return c;}),

ordre:[
  ["o-ad1","ad","En fait, j'aime plutôt la cuisine.",["[実|じつ]は","[料理|りょうり]が","けっこう","[好|す]きなんです"],{consigne:"« En fait, j'aime plutôt la cuisine. » Commence par [実|じつ]は ; けっこう juste avant [好|す]き.",intrus:["けっこうな"],e:"けっこう + [好|す]き, un adjectif en な.",cell:"ad|ord"}],
  ["o-ad2","ad","L'examen était plutôt facile.",["[試験|しけん]は","けっこう","やさしかった","です"],{intrus:["けっこうに"],e:"けっこう + adjectif au passé + です.",cell:"ad|ord"}],
  ["o-ad3","ad","Cela sera peut-être plutôt difficile.",["それは","けっこう","[難|むずか]しい","かもしれません"],{consigne:"« Cela sera peut-être plutôt difficile. » Commence par それは.",e:"[難|むずか]しい + かもしれません : un non en douceur.",nuance:1,cell:"nu|ord"}],
  ["o-re1","re","C'est gentil, mais non merci.",["せっかく","ですが、","けっこう","です"],{intrus:["で"],e:"せっかくですが : on salue la peine prise, puis on refuse.",cell:"re|ord"}],
  ["o-re2","re","J'ai le ventre plein, alors non merci.",["お[腹|なか]が","いっぱい","なので、","もうけっこうです"],{e:"La raison d'abord, le refus ensuite.",cell:"re|ord"}],
  ["o-re3","re","Merci, mais je me débrouille.",["ありがとう","ございます。","でも、","[一人|ひとり]で","できますから"],{e:"Un merci et une raison : le refus se comprend tout seul.",nuance:1,cell:"rv|ord"}],
  ["o-ac1","ac","Vous pouvez laisser vos bagages ici.",["[荷物|にもつ]は","ここに","[置|お]いても","けっこうです"],{consigne:"« Vous pouvez laisser vos bagages ici. » Commence par ce dont on parle.",intrus:["[置|お]く"],e:"Forme て + も + けっこうです.",cell:"pe|ord"}],
  ["o-ac2","ac","Pas besoin d'enlever vos chaussures.",["[靴|くつ]は","[脱|ぬ]がなく","ても","けっこうです"],{intrus:["[脱|ぬ]いで"],e:"なくても + けっこうです : inutile de…",cell:"pe|ord"}],
  ["o-ac3","ac","Une carte sans photo suffit.",["[写真|しゃしん]の","ない","カードで","けっこうです"],{intrus:["カードは"],e:"で : la carte suffit. は dirait « pas de carte ».",nuance:1,cell:"ac|ord"}],
  ["o-am1","am","Je n'ai pas besoin de sac. C'est très bien comme ça.",["[袋|ふくろ]は","いりません。","このままで","けっこうです"],{intrus:["[袋|ふくろ]で"],e:"は + いりません : pas de sac. このままで + けっこうです : je suis bien ainsi.",cell:"am|ord"}],
  ["o-am2","am","Non, pas de dessert, merci.",["いえ、","デザートは","けっこう","です"],{intrus:["デザートで","はい、"],e:"いえ + は : deux indices d'un refus.",cell:"am|ord"}],
  ["o-am3","am","Oui, la semaine prochaine me convient.",["はい、","[来週|らいしゅう]で","けっこう","です"],{intrus:["[来週|らいしゅう]は"],e:"はい + で : deux indices d'un accord.",nuance:1,cell:"am|ord"}],
  ["o-lo1","lo","Merci pour le beau cadeau de l'autre jour.",["[先日|せんじつ]は","けっこうな","お[品|しな]を","ありがとう","ございました"],{intrus:["けっこうの"],e:"Il qualifie le nom お[品|しな] : けっこうな.",cell:"lo|ord"}],
  ["o-lo2","lo","De la gare, on marche une sacrée distance.",["[駅|えき]から","けっこうな","[距離|きょり]を","[歩|ある]きます"],{intrus:["けっこうに"],e:"けっこうな + nom : ici, [距離|きょり].",cell:"ir|ord"}],
  ["o-lo3","lo","D'ici, on profite d'une vue superbe.",["ここからは","けっこうな","[眺|なが]めが","[楽|たの]しめます"],{intrus:["けっこうに"],e:"けっこうな[眺|なが]め : une vue superbe, ton soutenu.",nuance:1,cell:"lo|ord"}]
],

pieges:[
  ["(けっこう|結構)い(です|$)","けっこう n'est pas un adjectif en い."]
],

carte:{lignes:"fn",colonnes:"reg"},
genres:{remplir:0,forme:0,retour:0,sens:0,prod:0,registre:0,situation:0,transformation:0,famille:0,qcm:1,champ:1,ordre:1},
dosage:{all:{ecrire:.4,qcm:.27,nuance:.23,ordre:.1}},

generateurs:[G_ADJ,G_QTE,G_DOSE,G_ORD_ADJ,G_CHOSE,G_POLI,G_REPLIQUE,G_SUFFIT,G_PERMET,G_TROIS,G_ORD_PERM,G_OUINON,G_PARTICULE,G_QUESTION,G_ORD_OUINON,G_ELOGE,G_SACRE,G_NA,G_SENS]

};
