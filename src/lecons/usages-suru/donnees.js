// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* =====================================================================
   Données de la page « Tous les usages de する ».
   - tables des générateurs : FAIRE (le « faire » français), ACTIVITES, QUI (に, と ou を devant la personne), ACCIDENTS, ETATS, SENS, IMPRESSIONS, PORTER,
     TRAITS, CHANGER, FORMULES, DOU (どう, そう, こう), DECIDER, PRIX, SERVICES ;
   - exercices rédigés : qcm, champs, ordre, par thème.
   Carte de maîtrise : une ligne par notion, une colonne par type d'exercice.
   Réglage « Aide » masqué : la phrase entière est à écrire dans les champs fabriqués, avec les mots de la consigne ; ses
   autres fins naturelles sont acceptées (EGAL).
   Outils communs : ../outils-usages.js. Format : GUIDE.md.
   ===================================================================== */
import {SURU,YARU,met,pick,tire,choix,uniq,jpS,frS,de,cap,trou,reJ,champVerbe,choixVerbe,graphies} from "../outils-usages.js";

/* ---------- petits outils de cette page ---------- */
const g=m=>[m,"g"],i=m=>[m,"i"];
// chaque réponse aussi sous sa forme parlée (ている → てる, でいた → でた) et avec les graphies du clavier (下さい, 綺麗)
const oral=l=>uniq(l.concat(l.map(r=>r.replace(/([てで])(?!いただ)い(?=[るたまなん])/g,"$1"))).flatMap(graphies).flatMap(r=>[r,r.replace(/きれい/g,"[綺麗|きれい]")]));
// aide masquée : la consigne donne les mots à employer (m), sans la particule à trouver
const mots=s=>s.replace(/[をに]$/,"").replace(/に(?=\[)/g,"・");
// [motif, remplacement…] : chaque réponse juste qui contient le motif en donne une de plus par remplacement
const EGAL=[
  [/なければなりません$/,"なければいけません","ないといけません","なくてはいけません","なくてはなりません","なければならない","なければいけない","ないといけない","なくてはいけない"],
  [/たいです$/,"たい","たいんです","たいと[思|おも]います"],[/つもりです$/,"つもりだ","つもり"],[/([てで])ください$/,"$1もらえますか","$1いただけますか","$1くれますか"],
  [/もいいですか$/,"もいい","もよろしいですか","も[大丈夫|だいじょうぶ]ですか","いいですか"],[/ほうがいいです$/,"ほうがいい","ほうがいいと[思|おも]います"],
  [/ことがあります$/,"ことがある"],[/れました$/,"れた","れてしまいました","れちゃいました"],[/^\[夜\|よる\]、/,"[夜|よる]は"],[/を(?=[^を]+ないように)/,"は"],
  [/の\[掃除\|そうじ\]を(?=[しす])/,"を[掃除|そうじ]"],[/に(けが|やけど)を/,"を$1"],[/を(?=[しす])/,""],[/^((?:この|あの|\[弟|\[妹|\[娘|\[今日)[^は]*)は/,"$1"],
  [/^(?=\[(写真|席|時間))/,"お"],[/^ふた(?=を)/,"[蓋|ふた]"],[/ください/,"[下|くだ]さい"],[/こと(?=[がに])/,"[事|こと]"],[/ほうが/,"[方|ほう]が"]
];
const libre=(O,e,m)=>{
  if(O.masque()){if(m) e.q+="<br>"+jpS(m);e.rep=uniq(EGAL.reduce((l,[a,...b])=>l.concat(l.filter(x=>a.test(x)).flatMap(x=>b.map(y=>x.replace(a,y)))),e.rep));}
  return e;
};
const ecris=(O,x)=>libre(O,trou(O,{...x,rep:oral(x.rep)}),x.m);
// « ses chaussures » : mes, tes ou vos, selon qui parle dans la phrase
const SIEN={M:"vos votre votre",J:"mes mon ma",E:"mes mon ma",T:"tes ton ta"};
const tien=e=>{const l=(SIEN[e.q.match(/« (.)/)[1]]||"ses son sa").split(" ");e.q=e.q.replace(/\b(ses|son|sa)\b/g,m=>l[["ses","son","sa"].indexOf(m)]);return e;};
const champ=(O,L)=>tien(libre(O,champVerbe(O,L),L.v===SURU?L.o:mots(L.o)));

/* ---------- thème 1 : le « faire » français, et le verbe japonais qui va avec ---------- */
const TSUKURU=g("[作|つく]る"),MIRU=i("[見|み]る"),KAU=g("[買|か]う"),IKU=g("[行|い]く"),ARAU=g("[洗|あら]う"),FAB="[作|つく]る : fabriquer.",FAUX="Avec ce nom, する sonne faux.";
const FAIRE=[
  {o:"[写真|しゃしん]を",v:g("[撮|と]る"),fr:"faire une photo",pat:"te tai perm oub tsu",e:"Une photo se « prend » : [撮|と]る.",faux:[[SURU,FAUX],[TSUKURU,FAB],[MIRU,"[見|み]る : regarder."]]},
  {o:"ケーキを",v:TSUKURU,aussi:[g("[焼|や]く")],fr:"faire un gâteau",pat:"te tai oub tsu koto",e:"Un gâteau se fabrique : [作|つく]る.",faux:[[SURU,FAUX],[i("[食|た]べる"),"[食|た]べる : manger."],[KAU,"[買|か]う : acheter."]]},
  {o:"コーヒーを",v:i("いれる"),aussi:[i("[入|い]れる"),i("[淹|い]れる"),TSUKURU],fr:"faire du café",pat:"te tai oub tsu",e:"Le café et le thé se « versent » : いれる.",faux:[[SURU,FAUX],[g("[飲|の]む"),"[飲|の]む : boire."],[KAU,"[買|か]う : acheter."]]},
  {o:"[変|へん]な[夢|ゆめ]を",v:MIRU,fr:"faire un rêve bizarre",pat:"koto",e:"Un rêve se « voit » : [見|み]る.",faux:[[SURU,FAUX],[TSUKURU,FAB],[i("[寝|ね]る"),"[寝|ね]る : dormir, sans を."]]},
  {o:"[自転車|じてんしゃ]に",v:g("[乗|の]る"),fr:"faire du vélo",pat:"tai perm tsu",e:"On « monte » sur un vélo : に[乗|の]る.",faux:[[SURU,"[自転車|じてんしゃ]にする : choisir le vélo."],[IKU,"[行|い]く : aller quelque part."],[g("[走|はし]る"),"[走|はし]る : courir, rouler ([自転車|じてんしゃ]で)."]]},
  {o:"お[皿|さら]を",v:ARAU,fr:"faire la vaisselle",pat:"te obl oub hou tsu",e:"La vaisselle se lave : [洗|あら]う.",faux:[[SURU,FAUX],[KAU,"[買|か]う : acheter."],[g("[割|わ]る"),"[割|わ]る : casser !"]]},
  {o:"[列|れつ]に",v:g("[並|なら]ぶ"),fr:"faire la queue",pat:"te obl",e:"Faire la queue : ([列|れつ]に)[並|なら]ぶ.",faux:[[SURU,"[列|れつ]にする : mettre en rang."],[i("[並|なら]べる"),"[並|なら]べる : ranger des choses en ligne."],[IKU,"[行|い]く : aller quelque part."]]},
  {o:"[車|くるま]に[気|き]を",v:i("つける"),aussi:[i("[付|つ]ける")],fr:"faire attention aux voitures",pat:"te obl hou",e:"Faire attention à : 〜に[気|き]をつける.",faux:[[SURU,FAUX],[g("つく"),"[気|き]がつく : remarquer."],[g("[持|も]つ"),"L'attention se « pose » : つける."]]},
  {o:"[買|か]い[物|もの]を",v:SURU,fr:"faire des courses",pat:"te tai obl oub tsu",e:"[買|か]い[物|もの]をする : ici, c'est bien する.",faux:[[KAU,"[買|か]い[物|もの] contient déjà [買|か]う."],[TSUKURU,FAB],[IKU,"On dit [買|か]い[物|もの]に[行|い]く."]]},
  {o:"[部屋|へや]の[掃除|そうじ]を",v:SURU,aussi:[YARU],fr:"faire le ménage dans la chambre",pat:"te tai obl oub hou tsu",e:"[掃除|そうじ]をする : ici, c'est bien する.",faux:[[ARAU,"[洗|あら]う : laver à l'eau."],[TSUKURU,FAB],[g("[使|つか]う"),"[使|つか]う : utiliser."]]},
  {o:"[昼寝|ひるね]を",v:SURU,fr:"faire la sieste",pat:"tai perm hou tsu",e:"[昼寝|ひるね]をする : ici, c'est bien する.",faux:[[i("[寝|ね]る"),"[昼寝|ひるね] contient déjà [寝|ね]る."],[TSUKURU,FAB],[MIRU,"[見|み]る : regarder."]]}
];
const G_FAIRE={id:"g-faire",t:"fa",cat:"ecrire",poids:1.8,cells:["fr|ecr"],fabrique:(O,deja)=>champ(O,tire(O,FAIRE,deja))};
const G_FAIRE_Q={id:"g-faire-q",t:"fa",cat:"qcm",poids:1.2,cells:["fr|ch"],fabrique:(O,deja)=>choixVerbe(O,tire(O,FAIRE,deja))};
// XをNする = XのNをする
const ACTIVITES=[["[日本語|にほんご]","[勉強|べんきょう]","étudier le japonais"],["ホテル","[予約|よやく]","réserver l'hôtel"],["[部屋|へや]","[掃除|そうじ]","nettoyer la chambre"],["[漢字|かんじ]","[練習|れんしゅう]","s'exercer aux kanji"],
  ["[旅行|りょこう]","[計画|けいかく]","planifier un voyage"],["[資料|しりょう]","コピー","photocopier les documents"],["パソコン","[修理|しゅうり]","réparer l'ordinateur"],["[会議|かいぎ]","[準備|じゅんび]","préparer la réunion"]];
const G_DOUBLE={id:"g-double",t:"fa",cat:"nuance",poids:1.2,cells:["fa|ch"],fabrique:(O,deja)=>{
  const [o,n,fr]=tire(O,ACTIVITES,deja);
  return {type:"qcm",q:"Une seule phrase est correcte à l'écrit : "+frS(cap(fr)),o:[O.rnd(2)?o+"を"+n+"する":o+"の"+n+"をする",[o+"を"+n+"をする","Deux を pour un seul verbe."],[o+"が"+n+"する","が désignerait celui qui agit."],[o+"を"+n+"がする","がする : un bruit, une odeur."]],
    e:"XをNする ou XのNをする, jamais deux を."};
}};

// [personne, particule, verbe, français, fausses particules et pourquoi] ; une particule juste dans un autre sens n'est donnée pour fausse
// que si le français l'écarte, et jamais と avec [電話|でんわ]する, メールする, [相談|そうだん]する (à deux : juste aussi)
const RECOIT="La personne reçoit ce que tu fais : に.",ADEUX="On le fait à deux : と.",OBJET="La personne est l'objet du geste : を.",CALQUE="Calque du français. ",LIEU="で : le lieu, ou le moyen.";
const QUI=[
  ["[友達|ともだち]","に","[電話|でんわ]します","J'appelle un ami.",[["を",CALQUE+RECOIT],["が","« Un ami appelle. »"],["で",LIEU]]],
  ["[先生|せんせい]","に","[質問|しつもん]します","Je pose une question au professeur.",[["を","を irait avec la question : [質問|しつもん]をする."],["が","« Le professeur pose une question. »"],["で",LIEU]]],
  ["[母|はは]","に","メールします","J'écris un mail à ma mère.",[["を",RECOIT],["が","« Ma mère écrit un mail. »"],["で",LIEU]]],
  ["[隣|となり]の[人|ひと]","に","[挨拶|あいさつ]します","Je salue mon voisin.",[["を",CALQUE+RECOIT],["が","« Mon voisin salue. »"],["で",LIEU]]],
  ["[先輩|せんぱい]","に","[相談|そうだん]します","Au travail, je demande conseil à quelqu'un de plus ancien que moi.",[["を",RECOIT],["が","« C'est cette personne qui demande conseil. »"],["で",LIEU]]],
  ["[彼女|かのじょ]","と","[結婚|けっこん]します","Je vais l'épouser.",[["を",CALQUE+ADEUX],["に","に : vers la personne. "+ADEUX],["が","« Elle va se marier. »"]]],
  ["[弟|おとうと]","と","けんかします","Je me dispute avec mon petit frère.",[["を",ADEUX],["に","に : vers la personne. "+ADEUX],["が","« Mon petit frère se dispute. »"]]],
  ["[社長|しゃちょう]","と","[握手|あくしゅ]します","Je serre la main du directeur.",[["を",ADEUX],["が","« Le directeur serre une main. »"],["で",LIEU]]],
  ["[友達|ともだち]","を","[招待|しょうたい]します","J'invite un ami.",[["に","に : la fête où tu l'invites, パーティーに."],["と","« J'invite quelqu'un, avec un ami. »"],["で",LIEU]]],
  ["[友達|ともだち]","を","[紹介|しょうかい]します","Je vous présente un ami.",[["に","« Je présente quelqu'un à un ami. »"],["と","« Je présente quelqu'un, avec un ami. »"],["で",LIEU]]],
  ["お[客|きゃく]さん","を","[案内|あんない]します","Je guide les clients.",[["と","« Je guide, avec les clients. »"],["が","« Les clients guident. »"],["で",LIEU]]]
];
const G_QUI={id:"g-qui",t:"fa",cat:"qcm",poids:1.4,cells:["qu|ch"],fabrique:(O,deja)=>{
  const [p,part,v,fr,faux]=tire(O,QUI,deja);
  return {type:"qcm",q:"Quelle particule ? "+frS(fr)+"<br>"+jpS(p+"＿＿"+v+"。"),o:[part].concat(faux),e:part==="に"?RECOIT:part==="と"?ADEUX:OBJET};
}};

/* ---------- thème 2 : ce qui arrive, mots d'état ---------- */
const KAKU=g("かく"),ACCIDENTS=[["[足|あし]にけがを",SURU,"Je me suis fait mal au pied."],["[手|て]にやけどを",SURU,"Je me suis brûlé la main."],["[先週|せんしゅう]、[風邪|かぜ]を",g("[引|ひ]く"),"J'ai attrapé un rhume la semaine dernière."],["[走|はし]って[汗|あせ]を",KAKU,"J'ai transpiré en courant."],
  ["[電車|でんしゃ]に[忘|わす]れ[物|もの]を",SURU,"J'ai oublié quelque chose dans le train."],["[三回|さんかい][続|つづ]けてくしゃみを",SURU,"J'ai éternué trois fois de suite."],["[今朝|けさ]、[寝坊|ねぼう]を",SURU,"Ce matin, j'ai eu une panne de réveil."],
  ["[株|かぶ]で[損|そん]を",SURU,"J'ai perdu de l'argent en Bourse."],["バスの[中|なか]でいびきを",KAKU,"J'ai ronflé dans le bus."],["みんなの[前|まえ]で[恥|はじ]を",KAKU,"J'ai perdu la face devant tout le monde."]];
const G_ACCIDENT={id:"g-accident",t:"ev",cat:"ecrire",poids:1.8,cells:["ev|ecr"],fabrique:(O,deja)=>{
  const [o,v,fr]=tire(O,ACCIDENTS,deja),poli=O.rnd(2),te=met(v,"{TE}"),E=v===SURU?"Ce qui t'arrive : する, même sans le vouloir.":v===KAKU?"[汗|あせ], いびき, [恥|はじ] vont avec かく.":"Le rhume a son verbe à lui : [風邪|かぜ]をひく.";
  return ecris(O,{q:(poli?"Poli":"Familier")+" : "+frS(fr),debut:o,m:o.replace(/を$/,""),rep:poli?[met(v,"{I}ました"),met(v,"{TA}んです"),te+"しまいました",te.slice(0,-1)+"ちゃいました"]:[met(v,"{TA}"),te+"しまった",te.slice(0,-1)+"ちゃった"],fin:"。",e:E,indice:"Trois verbes possibles : する, ひく (rhume), かく (sueur, ronflement, honte).",
    pieges:v===SURU?[["かい[てた]|かきま","かく : sueur, ronflement, honte. Ici, する."],["ひい[てた]|ひきま","ひく : le rhume. Ici, する."],["なりま|なった","なる : devenir. Ici, する."]]:[["(^|を)(し|する)",E]]});
}};
// [mot, sens, scène, mots trop proches pour servir de fausse réponse]
const ETATS=[
  ["びっくりする","sursauter, être surpris","Un chat te saute dessus dans le noir.","ドキドキする"],["がっかりする","être déçu","Le concert que tu attendais est annulé.","うんざりする いらいらする びっくりする"],
  ["ほっとする","être soulagé","Tu retrouves enfin ton portefeuille.","すっきりする"],["いらいらする","s'énerver","Vingt minutes que tu attends, et la file n'avance pas.","うんざりする がっかりする ぼうっとする じっとする"],
  ["わくわくする","avoir hâte, être tout excité","Demain, premier voyage au Japon : tu ne tiens plus en place.","ドキドキする"],["のんびりする","ne rien faire, tranquille","Un dimanche sans projet, au soleil dans l'herbe.","ほっとする すっきりする ぼうっとする じっとする"],
  ["すっきりする","se sentir mieux, l'esprit clair","Tu as enfin vidé ta boîte de réception.","ほっとする のんびりする"],["うんざりする","en avoir assez","On te raconte la même histoire pour la dixième fois.","いらいらする がっかりする ぼうっとする"],
  ["ぼうっとする","être dans la lune","Tu fixes la fenêtre sans penser à rien.","のんびりする じっとする"],["ドキドキする","avoir le cœur qui bat","Dans une minute, tu parles devant cent personnes.","わくわくする びっくりする"],
  ["じっとする","ne pas bouger","On te retire une écharde : surtout, reste immobile.","ぼうっとする のんびりする"]
];
const G_ETAT={id:"g-etat",t:"ev",cat:"nuance",poids:1.6,cells:["et|ch"],fabrique:(O,deja)=>{
  const x=tire(O,ETATS,deja);
  return {type:"qcm",q:x[2]+" Quel mot va avec la scène ?",o:choix(O,x[0],ETATS.filter(y=>y!==x&&!x[3].includes(y[0])).map(y=>[y[0],"« "+cap(y[1])+". »"])),e:x[0]+" : "+x[1]+"."};
}};

/* ---------- thème 3 : 〜がする, et les expressions en 気 ---------- */
// [ce qui se perçoit, français, 1 : un malaise (があります se dit aussi)]
const SENS=[["いいにおい","Ça sent bon."],["コーヒーのにおい","Ça sent le café."],["[焦|こ]げたにおい","Ça sent le brûlé."],["[変|へん]な[音|おと]","On entend un drôle de bruit."],["[足音|あしおと]","On entend des pas."],["[子供|こども]の[声|こえ]","On entend des voix d'enfants."],
  ["レモンの[味|あじ]","Ça a un goût de citron."],["[寒気|さむけ]","J'ai des frissons.",1],["[吐|は]き[気|け]","J'ai la nausée.",1],["めまい","J'ai la tête qui tourne.",1],["[頭痛|ずつう]","J'ai mal à la tête.",1]];
const G_SENS={id:"g-sens",t:"se",cat:"ecrire",poids:1.5,cells:["se|ecr"],fabrique:(O,deja)=>{
  const [s,fr,mal]=tire(O,SENS,deja),poli=O.rnd(2);
  return ecris(O,{q:"Avec "+jpS(s)+" et する ("+(poli?"poli":"familier")+") : "+frS(fr),debut:s,rep:(poli?["がします","がするんです","がしています","がしているんです"]:["がする","がしている"]).concat(mal?[poli?"があります":"がある"]:[]),fin:"。",e:"Ce qu'on perçoit : 〜がする.",
    indice:"La particule qui dit que ça vient tout seul, puis する.",pieges:[["を(し|す)","Personne n'agit : が, pas を."],["(き|聞)こえ","Possible pour un son, mais ici avec する."]].concat(mal?[]:[["が(ある|あり)","« Il y a » : ici, on dit 〜がする."]])});
}};
const G_SENS_Q={id:"g-sens-q",t:"se",cat:"qcm",poids:1,cells:["se|ch"],fabrique:(O,deja)=>{
  const [s,fr]=tire(O,SENS,deja);
  return {type:"qcm",q:"Quelle phrase dit : "+frS(fr)+" ?",o:[s+"がします。",[s+"をします。","Personne n'agit : が, pas を."],[s+"にします。","にする : choisir, changer en."],[s+"がやります。","やる demande quelqu'un qui agit."]],e:"Bruit, voix, odeur, goût, malaise : 〜がする."};
}};
const KIG=["[気|き]がする","[気|き]がする : avoir l'impression que…","(気|き)が[しす]"],KIN=["[気|き]になる","〜が[気|き]になる : ça m'intrigue, ça me tracasse.","(気|き)にな"],KIS=["[気|き]にする","〜を[気|き]にする : se faire du souci pour.","(気|き)に[しす]"],KIT=["[気|き]をつける","〜に[気|き]をつける : faire attention à.","(気|き)をつけ"],KII=["[気|き]に[入|い]る","〜が[気|き]に[入|い]る : ça me plaît."];
const SOIN=["使|つか","遣|つか"].flatMap(k=>["う","います"].map(f=>"[気|き]を["+k+"]"+f)); // [気|き]を[使|つか]う, juste aussi
// [début, français, expression attendue, autres réponses justes…]
const IMPRESSIONS=[["[誰|だれ]かに[見|み]られている","J'ai l'impression qu'on me regarde.",KIG],["[今日|きょう]は[雨|あめ]が[降|ふ]らない","J'ai l'impression qu'il ne pleuvra pas aujourd'hui.",KIG],["[何|なに]か[忘|わす]れた","J'ai l'impression d'avoir oublié quelque chose.",KIG],
  ["[試験|しけん]の[結果|けっか]が","Le résultat de l'examen me trotte dans la tête.",KIN],["[隣|となり]の[音|おと]が","Le bruit d'à côté me gêne.",KIN],["[話|はなし]の[続|つづ]きが","J'aimerais bien connaître la suite de l'histoire.",KIN],
  ["[小|ちい]さい[失敗|しっぱい]を","Se tracasser pour une petite erreur.",KIS,"[気|き]に[病|や]む","[気|き]に[病|や]みます"],["[人|ひと]の[目|め]を","Se soucier du regard des autres.",KIS],["[体重|たいじゅう]を","Se préoccuper de son poids.",KIS],
  ["[車|くるま]に","Faire attention aux voitures.",KIT],["[言葉|ことば]に","Faire attention à ses mots.",KIT,...SOIN,"[気|き]を[配|くば]る","[気|き]を[配|くば]ります"],["[体|からだ]に","Prendre soin de sa santé.",KIT,...SOIN]];
const G_KI={id:"g-ki",t:"se",cat:"nuance",poids:1.5,cells:["ki|ch"],fabrique:(O,deja)=>{
  const [a,fr,bon]=tire(O,IMPRESSIONS,deja);
  return {type:"qcm",q:"Quelle fin ? "+frS(fr)+"<br>"+jpS(a+"＿＿＿。"),o:[bon[0]].concat(bon===KIG?[KIS,KIT,KII]:[KIG,KIN,KIS,KIT].filter(x=>x!==bon)),e:bon[1]};
}};
const G_KI_E={id:"g-ki-e",t:"se",cat:"ecrire",poids:1.1,cells:["ki|ecr"],fabrique:(O,deja)=>{
  const [a,fr,bon,...autres]=tire(O,IMPRESSIONS,deja),b=bon[0],p=b.replace("する","します").replace("なる","なります").replace("つける","つけます");
  return ecris(O,{q:"Avec une expression en [気|き] : "+frS(fr),debut:a,m:a+"…",rep:[b,p].concat(bon===KIG?["","ような"].flatMap(y=>["する","します","するんです","している","しています"].map(f=>y+"[気|き]が"+f)):bon===KIN?["[気|き]になっている","[気|き]になっています","[気|き]になるんです"]:bon===KIT?["[気|き]を[付|つ]ける","[気|き]を[付|つ]けます"]:[],autres),fin:"。",e:bon[1],
    indice:"が → [気|き]になる ; を → [気|き]にする ; に → [気|き]をつける ; après une phrase → [気|き]がする.",pieges:[KIG,KIN,KIS,KIT].filter(x=>x!==bon).map(x=>[x[2],x[1]])});
}};

/* ---------- thème 4 : accessoires, apparence ---------- */
const KIRU=i("[着|き]る"),HAKU=g("はく"),KABURU=g("かぶる"),KAKERU=i("かける"),TSUKERU=i("つける"),HAZUSU=g("[外|はず]す"),TORU=g("[取|と]る"),NUGU=g("[脱|ぬ]ぐ"),KESU=[g("[消|け]す"),"[消|け]す : éteindre, effacer."];
const METTRE=[TSUKERU,i("[着|つ]ける"),i("[付|つ]ける")],SHIME=[i("しめる"),i("[締|し]める"),...METTRE],HAKU2=[g("[履|は]く"),g("[穿|は]く")];
const PW={ki:[KIRU,"[着|き]る : ce qu'on enfile par le haut."],ha:[HAKU,"はく : pieds et jambes."],kb:[KABURU,"かぶる : sur la tête."],su:[SURU,"する : cravate, gants, bague, masque, écharpe."],ka:[KAKERU,"かける : les lunettes. Un manteau : l'accrocher."]};
const PORTER=[
  ["ネクタイを",SURU,[...SHIME,g("[結|むす]ぶ")],"mettre une cravate","Accessoire : する (ou [締|し]める).","ki ha kb"],["マスクを",SURU,[...METTRE,KAKERU],"mettre un masque","Accessoire : する (ou つける).","ki ha"],["[手袋|てぶくろ]を",SURU,[...METTRE,i("はめる"),HAKU],"mettre des gants","Accessoire : する (ou はめる).","ki kb"],
  ["マフラーを",SURU,[g("[巻|ま]く"),...METTRE,KAKERU],"mettre une écharpe","Accessoire : する (ou [巻|ま]く, enrouler).","ki ha kb"],["シートベルトを",SURU,[...SHIME,KAKERU],"attacher sa ceinture (en voiture)","シートベルトをする, [締|し]める ou つける.","ki ha kb"],
  ["コートを",KIRU,[g("[羽織|はお]る")],"mettre un manteau","Un manteau : [着|き]る.","su ha ka"],["[指輪|ゆびわ]を",SURU,[...METTRE,i("はめる")],"mettre une bague","Accessoire : する (ou はめる).","ki ha kb"],["[靴下|くつした]を",HAKU,HAKU2,"mettre des chaussettes","Chaussettes, chaussures, pantalon : はく.","su ki kb"],
  ["ズボンを",HAKU,HAKU2,"mettre un pantalon","Pantalon, jupe, chaussures : はく.","su ki kb"],["[帽子|ぼうし]を",KABURU,[g("[被|かぶ]る")],"mettre un chapeau","Sur la tête : かぶる.","su ki ha"],["[眼鏡|めがね]を",KAKERU,[i("[掛|か]ける"),SURU,...METTRE],"mettre ses lunettes","Lunettes : かける.","ki ha kb"],
  ["ふたを",SURU,[i("[閉|し]める"),i("[締|し]める"),i("[閉|と]じる"),i("[被|かぶ]せる"),...METTRE],"mettre le couvercle","Un couvercle : する (ou [閉|し]める).","ki ha kb"],
  ["[靴|くつ]を",NUGU,[],"enlever ses chaussures","Vêtements, chaussures : [脱|ぬ]ぐ.","",[[HAZUSU,"[外|はず]す : ce qui est fixé (cravate, montre)."],[HAKU,"はく : mettre, le contraire."],KESU]],
  ["ネクタイを",HAZUSU,[TORU,g("[解|ほど]く")],"enlever sa cravate","Ce qui est fixé : [外|はず]す (ou [取|と]る).","",[[NUGU,"[脱|ぬ]ぐ : ce qu'on a enfilé (vêtements, chaussures, chapeau)."],[SURU,"する : mettre, le contraire."],KESU]]
].map(([o,v,aussi,fr,e,f,x])=>({o,v,aussi,fr,e,faux:x||f.split(" ").map(k=>PW[k]).concat(f==="ki ha"||f==="ki kb"?[[f==="ki kb"?NUGU:TORU,"Ce serait enlever."]]:[]),pat:"te tai obl hou oub tsu"}));
const G_PORTER={id:"g-porter",t:"ap",cat:"ecrire",poids:1.6,cells:["ac|ecr"],fabrique:(O,deja)=>champ(O,tire(O,PORTER,deja))};
const G_PORTER_Q={id:"g-porter-q",t:"ap",cat:"qcm",poids:1.1,cells:["ac|ch"],fabrique:(O,deja)=>tien(choixVerbe(O,tire(O,PORTER,deja)))};
// [qui, partie, adjectif devant un nom, le même en fin de phrase, français, 1 : 〜があります se dit aussi]
const TRAITS=[["この[猫|ねこ]","[目|め]","[青|あお]い","","Ce chat a les yeux bleus."],["この[犬|いぬ]","[耳|みみ]","[長|なが]い","","Ce chien a de longues oreilles.",1],["[弟|おとうと]","[顔|かお]","[丸|まる]い","","Mon petit frère a le visage rond."],["[妹|いもうと]","[声|こえ]","きれいな","きれいだ","Ma petite sœur a une belle voix."],
  ["この[建物|たてもの]","[形|かたち]","[変|へん]な","[変|へん]だ","Ce bâtiment a une drôle de forme."],["このかばん","[色|いろ]","[明|あか]るい","","Ce sac est d'une couleur claire.",1],["[娘|むすめ]","[髪|かみ]","[長|なが]い","","Ma fille a les cheveux longs."],["あの[山|やま]","[形|かたち]","[面白|おもしろ]い","","Cette montagne a une forme amusante."]];
const G_TRAIT={id:"g-trait",t:"ap",cat:"ecrire",poids:1.3,cells:["ap|ecr","ap|tr"],fabrique:(O,deja,cible)=>{
  const [q,n,a,fin,fr]=tire(O,TRAITS,deja),tr=cible?cible==="ap|tr":O.rnd(2),x={fin:"。",e:"Un trait : adjectif + nom + をしている.",indice:"する à la forme ている, avec を.",pieges:[["を(します|する)$","Un trait dure : している."],["(が|も)?(ある|あり)","« Avoir » un trait : をしている."],["着て|きてい","[着|き]る : les vêtements."]]};
  return Object.assign(ecris(O,tr?{...x,q:"Même idée, avec をしている :<br>"+jpS(q+"は"+n+"が"+(fin||a)+"。"),debut:q+"は",rep:[a+n+"をしている",a+n+"をしています"]}
    :{...x,q:"Avec をしている (poli) : "+frS(fr),debut:q+"は"+a+n,m:q+"・"+a+n,rep:["をしています","をしているんです"],pieges:[["をして(い)?る$","Au poli : しています."]].concat(x.pieges)}),{cell:tr?"ap|tr":"ap|ecr"});
}};
const G_TRAIT_Q={id:"g-trait-q",t:"ap",cat:"nuance",poids:1.3,cells:["ap|ch"],fabrique:(O,deja)=>{
  const [q,n,a,,fr,avoir]=tire(O,TRAITS,deja),d=q+"は"+a+n;
  return {type:"qcm",q:"Quelle phrase fait le portrait : "+frS(fr)+" ?",o:[d+"をしています。",[d+"をします。","します : une action, pas un trait."],avoir?[d+"になります。","なる : devenir."]:[d+"があります。","Calque du français « avoir »."],[d+"がしています。","がする : un bruit, une odeur, un goût."]],e:"Un trait : adjectif + nom + をしている."};
}};

/* ---------- thème 5 : changer, choisir, traiter ---------- */
// [objet, mot, le même devant する et なる, quelqu'un agit, ça change]
const CHANGER=[["[部屋|へや]","[明|あか]るい","[明|あか]るく","J'ai éclairé la pièce.","La pièce est devenue claire."],["[音|おと]","[小|ちい]さい","[小|ちい]さく","J'ai baissé le son.","Le son a baissé."],["[部屋|へや]","[暖|あたた]かい","[暖|あたた]かく","J'ai chauffé la pièce.","La pièce s'est réchauffée."],
  ["[値段|ねだん]","[安|やす]い","[安|やす]く","J'ai baissé le prix.","Le prix a baissé."],["[字|じ]","[大|おお]きい","[大|おお]きく","J'ai agrandi les lettres.","Les lettres sont devenues plus grandes."],["カレー","[辛|から]い","[辛|から]く","J'ai rendu le curry épicé.","Le curry est devenu épicé."],
  ["スカート","[短|みじか]い","[短|みじか]く","J'ai raccourci la jupe.","La jupe a raccourci."],["[部屋|へや]","きれい","きれいに","J'ai rendu la pièce propre.","La pièce est devenue propre."],["[説明|せつめい]","[簡単|かんたん]","[簡単|かんたん]に","J'ai simplifié l'explication.","L'explication est devenue simple."],
  ["ケーキ","[半分|はんぶん]","[半分|はんぶん]に","J'ai coupé le gâteau en deux.","Il ne reste que la moitié du gâteau."]];
const G_CHANGER={id:"g-changer",t:"ch",cat:"ecrire",poids:1.8,cells:["ch|ecr"],fabrique:(O,deja)=>{
  const [o,a,k,s,n]=tire(O,CHANGER,deja),agit=O.rnd(2),fin=[agit?"した":"なった"],poli=O.rnd(2);
  if(poli) fin.splice(0,1,agit?"しました":"なりました",agit?"したんです":"なったんです");
  return ecris(O,{q:(poli?"Poli":"Familier")+", avec "+jpS(o)+" et "+jpS(a)+" : "+frS(agit?s:n),debut:o,rep:[agit?"を":"が","は"].flatMap(p=>fin.map(f=>p+k+f)),fin:"。",e:agit?"Quelqu'un agit : を + 〜く／〜に + する.":"Ça change : が + 〜く／〜に + なる.",
    indice:(agit?"Quelqu'un agit : を… する.":"Ça change tout seul : が… なる.")+" い → く ; nom ou な → に.",pieges:[["いく(し|な)|(る|さ|き|か|す|ら)いに","い devient く."],["きれく","きれい est un adjectif en な : きれいに."],...agit?[["なり|なっ","なる : ça change tout seul. Ici, quelqu'un agit : する."],["が","Quelqu'un agit sur quelque chose : を."]]:[["[くに]し","する : quelqu'un agit. Ici, ça change : なる."],["を","なる ne prend pas を : が."]]]});
}};
const G_CHANGER_Q={id:"g-changer-q",t:"ch",cat:"nuance",poids:1.2,cells:["ch|ch"],fabrique:(O,deja)=>{
  const [o,,k,s,n]=tire(O,CHANGER,deja),agit=O.rnd(2),S=o+"を"+k+"しました。",N=o+"が"+k+"なりました。";
  return {type:"qcm",q:"Quelle phrase dit : "+frS(agit?s:n)+" ?",o:[agit?S:N,agit?[N,"なる : ça change, sans qu'on dise qui agit."]:[S,"する : quelqu'un agit."],[o+"が"+k+"しました。","する agit sur un objet : を."],[o+"を"+k+"なりました。","なる ne prend pas を."]],e:"する : quelqu'un change la chose (を). なる : la chose change (が)."};
}};
// [scène, formule juste, fausses, rappel]
const FORMULES=[
  ["On t'invite à un concert le mois prochain. Tu réponds :","[楽|たの]しみにしています。",[["[大切|たいせつ]にしています。","« J'en prends soin. »"],["[気|き]にしています。","« Ça me tracasse. »"],["ばかにしています。","« Je trouve ça ridicule » (méprisant)."]],"[楽|たの]しみにする : attendre avec plaisir."],
  ["On rit de ton accent et ça te blesse :","ばかにしないで。",[["[楽|たの]しみにしないで。","« Ne t'en réjouis pas d'avance. »"],["[静|しず]かにしないで。","« Ne fais pas silence. »"],["[大切|たいせつ]にしないで。","« N'en prends pas soin. »"]],"ばかにする : se moquer, mépriser."],
  ["Chez toi, on te demande : « Je peux lire ces livres ? »","ご[自由|じゆう]にどうぞ。",[["お[大事|だいじ]にどうぞ。","お[大事|だいじ]に : à un malade."],["お[静|しず]かにどうぞ。","« En silence ! »"],["お[楽|たの]しみにどうぞ。","[楽|たの]しみに : attendre avec plaisir."]],"[自由|じゆう]にする : faire comme on veut. ご[自由|じゆう]にどうぞ : allez-y, servez-vous."],
  ["Tu quittes quelqu'un qui a la grippe :","お[大事|だいじ]に。",[["お[静|しず]かに。","« Silence, s'il vous plaît. »"],["ご[自由|じゆう]に。","« Faites comme vous voulez. »"],["お[楽|たの]しみに。","« À bientôt pour la suite ! »"]],"[大事|だいじ]にする : prendre soin de. À un malade : お[大事|だいじ]に."],
  ["Tu offres la vieille montre de ta famille :","[大切|たいせつ]にしてね。",[["[静|しず]かにしてね。","« Ne fais pas de bruit. »"],["[気|き]にしてね。","« Fais-toi du souci. »"],["[自由|じゆう]にしてね。","« Fais comme tu veux. »"]],"[大切|たいせつ]にする : prendre soin de, chérir."],
  ["Ton frère te taquine depuis une heure. « Ça suffit ! »","いい[加減|かげん]にして！",[["[大事|だいじ]にして！","« Prends-en soin ! »"],["あとにして！","« Plus tard ! »"],["[好|す]きにして！","« Fais comme tu veux ! »"]],"いい[加減|かげん]にする : arrêter d'exagérer."],
  ["Tu es au téléphone, quelqu'un veut te parler. « Plus tard, s'il te plaît. »","あとにして。",[["いい[加減|かげん]にして。","« Ça suffit. »"],["[静|しず]かにして。","« Fais moins de bruit. »"],["[一人|ひとり]にして。","« Laisse-moi seul. »"]],"あとにする : remettre à plus tard."],
  ["On te demande où mettre le canapé, et ça t'est égal. « Fais comme tu veux. »","[好|す]きにしていいよ。",[["[静|しず]かにしていいよ。","« Tu peux faire silence. »"],["[半分|はんぶん]にしていいよ。","« Tu peux le couper en deux. »"],["あとにしていいよ。","« Tu peux le faire plus tard. »"]],"[好|す]きにする : faire à son idée."],
  ["Tu plaisantais, mais ton ami te croit. « Ne le prends pas au sérieux ! »","[本気|ほんき]にしないで！",[["ばかにしないで！","« Ne te moque pas ! »"],["[一人|ひとり]にしないで！","« Ne me laisse pas seul ! »"],["[楽|たの]しみにしないで！","« Ne t'en réjouis pas d'avance ! »"]],"[本気|ほんき]にする : prendre au sérieux."],
  ["Panne de courant, il fait noir, tu as peur. « Reste, ne me laisse pas ! »","[一人|ひとり]にしないで！",[["[本気|ほんき]にしないで！","« Ne le prends pas au sérieux ! »"],["[気|き]にしないで！","« Ne t'en fais pas ! »"],["[静|しず]かにしないで！","« Ne fais pas silence ! »"]],"[一人|ひとり]にする : laisser seul."],
  ["Un nom que tu entends partout en ce moment :","[最近|さいきん]、よく[耳|みみ]にする。",[["[最近|さいきん]、よく[口|くち]にする。","« Je le dis souvent. »"],["[最近|さいきん]、よく[気|き]にする。","« Je m'en soucie souvent. »"],["[最近|さいきん]、よく[手|て]にする。","« Je l'ai souvent en main. »"]],"[耳|みみ]にする : entendre, entendre parler de."]
];
const G_FORMULE={id:"g-formule",t:"ch",cat:"nuance",poids:1.2,cells:["cx|ch"],fabrique:(O,deja)=>{const [q,bon,faux,e]=tire(O,FORMULES,deja);return {type:"qcm",q,o:[bon].concat(faux),e};}};

/* ---------- thème 6 : que faire, décider, essayer ---------- */
// constructions : d décision, r règle, e effort, n effort négatif, t tentative, c capacité nouvelle ; u : ことになりました se dit
const DEC={
  d:{l:"de",j:["{DIC}ことにしました","{DIC}ことにしたんです","{DIC}ことに[決|き]めました","{DIC}と[決|き]めました","{DIC}ことを[決|き]めました"],fr:f=>"J'ai décidé "+de(f)+".",e:"Décider de : verbe + ことにする.",p:["ことにします$","« J'ai décidé » : c'est fait, au passé."]},
  r:{l:"de",j:["{DIC}ことにしています","{DIC}ことにしているんです","{DIC}ことに[決|き]めています"],fr:f=>"J'ai pour règle "+de(f)+".",e:"Une règle qu'on se donne : 〜ことにしている.",p:["ようにし","Un effort. La règle : 〜ことにしている."]},
  e:{l:"es",j:["{DIC}ようにしています","{DIC}ようにしているんです","{DIC}ように[心|こころ]がけています","{DIC}ように[努力|どりょく]しています"],fr:f=>"Je fais l'effort "+de(f)+".",e:"Un effort régulier : 〜ようにしている.",p:["ことにし","Une règle. L'effort : 〜ようにしている."]},
  n:{l:"es",j:["{A}ないようにしています","{A}ないようにしているんです","{A}ないように[気|き]をつけています","{A}ないように[気|き]を[付|つ]けています","{A}ないように[心|こころ]がけています"],fr:f=>"Je fais l'effort de ne pas "+f+".",e:"Un effort pour éviter : 〜ないようにしている.",p:["ことにし","Une règle. L'effort : 〜ないようにしている."]},
  t:{l:"es",j:["{VOL}としました","{VOL}としたんです"],fr:f=>"J'ai essayé "+de(f)+" (en vain).",e:"Tenter, sans réussir : volitif + とする.",p:["[てで]みま","〜てみる : le faire pour voir. Ici, c'est raté : 〜ようとする."]},
  c:{l:"es",j:["{POT}","{DIC}ことができる"].flatMap(p=>[p+"ようになりました",p+"ようになったんです"]),fr:f=>"Maintenant, j'arrive à "+f+".",e:"Une capacité nouvelle : potentiel + ようになる.",p:["ようにし","ようにする : faire en sorte. Le résultat : ようになる."]}
};
const DECIDER=[["[毎日|まいにち]",g("[歩|ある]く"),"marcher tous les jours","dreu"],["[野菜|やさい]を",i("[食|た]べる"),"manger des légumes","dre"],["[階段|かいだん]を",g("[使|つか]う"),"prendre l'escalier","dreu"],["[日記|にっき]を",g("[書|か]く"),"tenir un journal","dreu"],["[日本語|にほんご]で",g("[話|はな]す"),"parler en japonais","dreuc"],
  ["お[酒|さけ]を",g("[飲|の]む"),"boire d'alcool","n"],["[夜|よる]、メールを",g("[読|よ]む"),"lire mes mails le soir","n"],["",g("[引|ひ]っ[越|こ]す"),"déménager","du"],["[会社|かいしゃ]を",i("やめる"),"quitter l'entreprise","dut"],["",g("[泳|およ]ぐ"),"nager","c"],
  ["[自転車|じてんしゃ]に",g("[乗|の]る"),"faire du vélo","dct"],["[窓|まど]を",i("[開|あ]ける"),"ouvrir la fenêtre","t"],["[電車|でんしゃ]に",g("[乗|の]る"),"monter dans le train","t"],["[猫|ねこ]を",g("[洗|あら]う"),"laver le chat","t"]];
const G_DECIDER={id:"g-decider",t:"de",cat:"ecrire",poids:2,cells:["de|ecr","es|ecr"],fabrique:(O,deja,cible)=>{
  const k=pick(O,Object.keys(DEC).filter(x=>!cible||DEC[x].l===cible.slice(0,2))),D=DEC[k],[o,v,fr]=tire(O,DECIDER.filter(x=>x[3].includes(k)),deja);
  return Object.assign(ecris(O,{q:"Avec "+jpS(o+v[0])+(k==="c"?" et なる":"")+" (poli) : "+frS(D.fr(fr)),debut:o,rep:D.j.map(j=>met(v,j)),fin:"。",e:D.e,indice:D.e,
    pieges:[D.p,["([るくすむぶつぐい]|[^よ]う)に(し|す)","Il faut こと ou よう entre le verbe et にする."],["ことになり","〜ことになる : c'est décidé, pas forcément par toi."],["[るくすむぶつぐ]とし","Avant とする, le volitif : 〜よう, 〜おう."]]}),{cell:D.l+"|ecr"});
}};
const LU=[["{DIC}ことにしました",f=>"J'ai décidé "+de(f)+".","ことにする : je décide."],["{DIC}ことになりました",f=>"Je vais "+f+" : c'est ce qui a été décidé.","ことになる : c'est décidé, sans qu'on dise par qui."],["{DIC}ようにしています",f=>"Je fais l'effort "+de(f)+".","ようにしている : un effort régulier."],["{VOL}としました",f=>"J'ai essayé "+de(f)+".","volitif + とする : tenter."],["{DIC}つもりです",f=>"J'ai l'intention "+de(f)+".","つもり : l'intention."]];
// une tentative est un moment précis : ni « tous les jours », ni « tenir un journal » avec 〜ようとする
const G_DECIDER_Q={id:"g-decider-q",t:"de",cat:"nuance",poids:1.5,cells:["de|comp","es|comp"],fabrique:(O,deja,cible)=>{
  const n=(cible==="es|comp"?2:cible?0:2*O.rnd(2))+O.rnd(2),[o,v,fr]=tire(O,DECIDER.filter(x=>[/d/,/u/,/e/,/[dt]/][n].test(x[3])&&!(n===3&&/毎日|日記/.test(x[0]))),deja),[j,f,e]=LU[n];
  return {type:"qcm",q:"Que veut dire "+jpS(o+met(v,j)+"。")+" ?",o:choix(O,f(fr),LU.filter((x,k)=>k!==n).map(x=>[x[1](fr),x[2]])),e,cell:n<2?"de|comp":"es|comp"};
}};

// どう, そう, こう + する : [scène, formule juste, rappel, formules possibles aussi dans cette scène, jamais données pour fausses]
const DOU=[
  ["Ton ami boite et grimace de douleur. Tu lui demandes ce qui lui arrive :","どうしたの？","どうした : il s'est passé quelque chose.",""],
  ["Le dernier train est parti, te voilà seul sur le quai :","どうしよう。","どうしよう : pris au dépourvu, on se demande que faire.","どうする？ どうすればいいですか。"],
  ["Il pleut, adieu le pique-nique. Tu demandes à tes amis ce qu'on fait :","どうする？","どうする : un choix à faire.","どうしよう。 どうすればいいですか。"],
  ["On te propose de commander des pizzas. Bonne idée :","そうしよう。","そうする : faire ce qui vient d'être dit.",""],
  ["Tu montres à un enfant comment tenir ses baguettes :","こうするんだよ。","こうする : faire comme ceci, en montrant.",""],
  ["Devant la machine à tickets, tu demandes de l'aide à un employé :","どうすればいいですか。","どうすればいい : on demande comment faire.",""],
  ["Tu écris à quelqu'un que tu n'as pas vu depuis un an :","[最近|さいきん]、どうしてる？","どうしてる : comment vas-tu, que deviens-tu ?","どうしたの？"]
];
const G_DOU={id:"g-dou",t:"de",cat:"nuance",poids:1.3,cells:["do|ch"],fabrique:(O,deja)=>{
  const x=tire(O,DOU,deja);
  return {type:"qcm",q:x[0],o:choix(O,x[1],DOU.filter(y=>y!==x&&!x[3].includes(y[1])).map(y=>[y[1],y[2]])),e:x[2]};
}};

/* ---------- thème 7 : prix, durée, grammaire ---------- */
const PRIX=[["このかばん","ce sac"],["この[時計|とけい]","cette montre"],["この[自転車|じてんしゃ]","ce vélo"],["このコート","ce manteau"],["この[絵|え]","ce tableau"]],SOMMES=[["[三万円|さんまんえん]","30 000 yens"],["[五万円|ごまんえん]","50 000 yens"],["[十万円|じゅうまんえん]","100 000 yens"]];
const G_PRIX={id:"g-prix",t:"pt",cat:"ecrire",poids:1.1,cells:["pt|ecr"],fabrique:(O,deja)=>{
  const [j,fr]=tire(O,PRIX,deja),[s,n]=pick(O,SOMMES),k=O.rnd(4);
  const [q,e,...rep]=[["Combien coûte "+fr+" ?","Demander un prix : いくらする ?","いくらしますか","いくらするんですか","いくらぐらいしますか","いくらくらいしますか","いくらぐらいするんですか","いくらくらいするんですか","どのくらいするんですか","どのくらいしますか","どのぐらいしますか","どれくらいしますか","どれぐらいしますか"],[cap(fr)+" a coûté "+n+".","Prix + する, sans を ni が.","しました","したんです","もしました","もしたんです"],
    [cap(fr)+" coûte "+n+", rien que ça !","Prix + も + する : c'est beaucoup.","もします","もするんです"],[cap(fr)+" coûte environ "+n+".","Prix + ぐらい + する.","ぐらいします","くらいします","ほどします","ほどするんです","ぐらいするんです","くらいするんです"]][k];
  return ecris(O,{q:"Avec する (poli) : "+frS(q),debut:j+"は"+(k?s:""),m:j+"・"+(k?s:"いくら"),rep,fin:k?"。":"",e,indice:e,pieges:[["[円んら](を|が)","Prix + する : ni を ni が."],["(円|えん|くら)です(か)?$","です se dit aussi ; ici, avec する."],["やり|やる","Un prix n'agit pas : する."]]});
}};
// [préfixe, radical ou nom, objet, verbe, français, autres réponses justes…]
const SERVICES=[["お","[持|も]ち","かばんを",g("[持|も]つ"),"Je vous porte votre sac."],["お","[送|おく]り","[駅|えき]まで",g("[送|おく]る"),"Je vous raccompagne à la gare."],["お","[呼|よ]び","タクシーを",g("[呼|よ]ぶ"),"Je vous appelle un taxi."],["お","[調|しら]べ","[時間|じかん]を",i("[調|しら]べる"),"Je vérifie l'heure."],
  ["お","[取|と]り","[席|せき]を",TORU,"Je vous réserve une place.","お[取|と]りしておきます"],["お","[見|み]せ","[写真|しゃしん]を",i("[見|み]せる"),"Je vous montre la photo.","ご[覧|らん]に[入|い]れます","お[目|め]にかけます"],["ご","[案内|あんない]","[町|まち]を",["[案内|あんない]する","s"],"Je vous fais visiter la ville."],["ご","[説明|せつめい]","メニューを",["[説明|せつめい]する","s"],"Je vous explique le menu."],["ご","[連絡|れんらく]","[明日|あした]",["[連絡|れんらく]する","s"],"Je vous contacterai demain.","ご[連絡|れんらく][差|さ]し[上|あ]げます","ご[連絡|れんらく]を[差|さ]し[上|あ]げます"]];
const G_SERVICE={id:"g-service",t:"pt",cat:"ecrire",poids:1.2,cells:["pt|ecr"],fabrique:(O,deja)=>{
  const [p,r,o,v,fr,...autres]=tire(O,SERVICES,deja);
  return ecris(O,{q:"À un client, humble, avec "+jpS(o+v[0])+" : "+frS(fr),debut:o,rep:["します","[致|いた]します","しましょう","しましょうか","[致|いた]しましょうか","させていただきます"].map(x=>p+r+x).concat(p==="ご"?[r+"[致|いた]します",r+"させていただきます"]:[],autres),fin:"。",e:"Humble : お + radical + する ; ご + nom d'origine chinoise + する.",
    indice:p==="お"?"お + radical (forme ます) + する.":"ご + nom + する.",pieges:[["になり","お〜になる honore l'autre : jamais pour tes propres gestes."],[(p==="お"?"ご":"お")+reJ(r),p==="お"?"Verbe japonais : お.":"Nom d'origine chinoise : ご."],["てや[りる]","〜てやる : de haut en bas, blessant."],["(^|[^ご])"+reJ(met(v,"{I}ます"))+"$","Poli, mais pas humble : ajoute "+p+"."]]});
}};
const G_SERVICE_Q={id:"g-service-q",t:"pt",cat:"nuance",poids:1.3,cells:["pt|ch"],fabrique:(O,deja)=>{
  const [p,r,o,v,fr]=tire(O,SERVICES,deja);
  return {type:"qcm",q:"À un client : "+frS(fr),o:[o+p+r+"します。",[o+p+r+"になります。","お〜になる honore l'autre : jamais pour tes propres gestes."],[o+met(v,"{TE}")+"やります。","〜てやる : de haut en bas, blessant."],[o+v[0]+"よ。","Familier : entre amis."]],e:"C'est toi qui agis, humble : "+p+"〜する (ou "+p+"〜いたします)."};
}};

/* =====================================================================
   La leçon
   ===================================================================== */
export default {

page:{
  id:"usages-suru",   // clé de sauvegarde : ne plus la changer
  niveau:"N5",        // furigana au-delà des kanji N5
  kanjiConnus:"",
  mur:40,
  libelleForme:"Aide (début et fin de phrase)",
  libelles:{carteAxes:{fn:"notions",reg:"types d'exercice",t:"thèmes",gabarit:"formes",famille:"familles"}}
},

themes:[
  ["fa","Faire une activité",1],
  ["ev","Ce qui t'arrive",2],
  ["se","Sentir, entendre : 〜がする",3],
  ["ap","Apparence et accessoires",4],
  ["ch","Changer et choisir",5],
  ["de","Que faire, décider, essayer",6],
  ["pt","Prix, durée, grammaire",7]
],

fonctions:{
  fa:["Activités","[勉強|べんきょう]する, [予約|よやく]をする, [医者|いしゃ]をしている",null],
  fr:["« Faire » sans する","[写真|しゃしん]を[撮|と]る, [並|なら]ぶ, [夢|ゆめ]を[見|み]る, [寒|さむ]い",null],
  qu:["Avec quelqu'un","[友達|ともだち]に[電話|でんわ]する, [彼女|かのじょ]と[結婚|けっこん]する, [友達|ともだち]を[招待|しょうたい]する",null],
  ev:["Ce qui arrive","けがをする, [忘|わす]れ[物|もの]をする, [汗|あせ]をかく",null],
  et:["Mots d'état","びっくりする, ゆっくりする, しっかりする",null],
  se:["〜がする","[音|おと]がする, においがする, [寒気|さむけ]がする",null],
  ki:["Avec 気","[気|き]がする, [気|き]にする, [気|き]になる, [気|き]をつける",null],
  ap:["Apparence","[青|あお]い[目|め]をしている, [変|へん]な[形|かたち]をしている",null],
  ac:["Porter, enlever","マスクをする, [着|き]る, はく, [外|はず]す",null],
  ch:["Changer","[短|みじか]くする, きれいにする ; なる",null],
  cx:["Choisir, traiter","コーヒーにする, [大切|たいせつ]にする",null],
  de:["Décider","ことにする, ことになる",null],
  es:["Veiller, essayer","ようにする, ようになる, ようとする",null],
  do:["どう, そう, こう + する","どうする？, どうした？, どうしよう, そうしよう",null],
  pt:["Prix, grammaire","[一万円|いちまんえん]する, たりする, お〜する, ふりをする",null]
},
registres:{comp:"comprendre",ecr:"écrire",tr:"transformer",ch:"choisir",ord:"ordre"},

lexique:[],gabarits:[],variantes:{},transformations:[],situations:[],

qcm:[
  /* ----- thème 1 ----- */
  ["q-fa1","fa",jpS("これ、コピーしてもらえますか。"),["Vous pouvez me photocopier ça ?",["Je vous photocopie ça ?","コピーしましょうか."],["C'est une photocopie ?","コピーですか."],["Je peux garder la copie ?","もらってもいいですか."]],"Mot anglais + する : コピーする, チェックする, キャンセルする.",{cell:"fa|comp"}],
  ["q-fa2","fa","Tu sors de chez toi. « Il fait froid ! »",["[寒|さむ]い！",["[寒|さむ]いをする！","Le temps qu'il fait : un simple adjectif."],["[寒|さむ]くする！","[寒|さむ]くする : refroidir quelque chose."],["[寒|さむ]いがする！","がする veut un nom : [寒気|さむけ]がする."]],"Il fait froid, chaud, beau : [寒|さむ]い, [暑|あつ]い, いい[天気|てんき]だ.",{cell:"fr|ch"}],
  ["q-fa3","fa","À la caisse : « Ça fait 1 000 yens. »",["[千円|せんえん]です。",["[千円|せんえん]をします。","Prix + する, sans を, veut dire « coûter »."],["[千円|せんえん]を[作|つく]ります。","[作|つく]る : fabriquer."],["[千円|せんえん]がします。","がする : un bruit, une odeur."]],"À la caisse : 〜[円|えん]です, ou 〜[円|えん]になります (dit par le vendeur).",{nuance:1,cell:"fr|ch"}],
  ["q-fa4","fa","« Mon frère a épousé une collègue. »",["[兄|あに]は[同僚|どうりょう]と[結婚|けっこん]した。",["[兄|あに]は[同僚|どうりょう]を[結婚|けっこん]した。","Calque du français. On se marie à deux : と."],["[兄|あに]は[同僚|どうりょう]に[結婚|けっこん]した。","に : vers la personne. On se marie à deux : と."],["[兄|あに]は[同僚|どうりょう]で[結婚|けっこん]した。","で : le lieu, ou le moyen."]],"Se marier avec : 〜と[結婚|けっこん]する.",{cell:"qu|ch"}],
  ["n-fa1","fa","« Faire une cuisine simple. » Laquelle est correcte à l'écrit ?",["[簡単|かんたん]な[料理|りょうり]をする。",["[簡単|かんたん]な[料理|りょうり]する。","Un nom décrit garde son を."],["[簡単|かんたん]の[料理|りょうり]をする。","Adjectif en な : [簡単|かんたん]な."],["[簡単|かんたん]な[料理|りょうり]がする。","がする : un bruit, une odeur."]],"[料理|りょうり]する devient 〜な[料理|りょうり]をする dès qu'on décrit [料理|りょうり].",{nuance:1,cell:"fa|ch"}],
  ["n-fa2","fa","Tu demandes à quelqu'un ce qu'il fait dans la vie :",["お[仕事|しごと]は[何|なに]をしていますか。",["お[仕事|しごと]は[何|なに]をしますか。","Un métier dure : しています."],["お[仕事|しごと]は[何|なに]がありますか。","« Quels emplois y a-t-il ? »"],["お[仕事|しごと]は[何|なに]にしますか。","にする : choisir."]],"Le métier est une activité qui dure : 〜をしている.",{nuance:1,cell:"fa|ch"}],
  ["n-fa3","fa",jpS("[教師|きょうし]です")+" / "+jpS("[教師|きょうし]をしています")+" : la 2ᵉ…",["parle du métier qu'on exerce.",["est moins polie.","Les deux ont le même niveau de politesse."],["veut dire « je voudrais enseigner ».","Ce serait [教師|きょうし]になりたいです."],["est une faute.","Les deux se disent."]],"です dit ce qu'on est, をしている ce qu'on fait chaque jour.",{nuance:1,cell:"fa|comp"}],
  ["n-fa4","fa","Un seul de ces « faire » se dit avec する. Lequel ?",["faire une promenade",["faire un gâteau","ケーキを[作|つく]る."],["faire la queue","[並|なら]ぶ."],["faire du café","コーヒーをいれる."]],"[散歩|さんぽ]をする. Fabriquer : [作|つく]る. Préparer une boisson : いれる.",{nuance:1,cell:"fr|comp"}],
  ["n-fa5","fa","Les voisins font du bruit. Tu en parles au gardien :",["[隣|となり]がうるさいんです。",["[隣|となり]が[音|おと]をするんです。","[音|おと]をする sonne faux : [音|おと]を[立|た]てる."],["[隣|となり]をうるさくするんです。","C'est toi qui rendrais les voisins bruyants."],["[隣|となり]がうるさいをするんです。","Un adjectif ne prend pas をする."]],"Faire du bruit : [音|おと]を[立|た]てる, うるさくする. On dit surtout うるさい.",{nuance:1,cell:"fr|ch"}],

  /* ----- thème 2 ----- */
  ["q-ev1","ev",jpS("ああ、びっくりした！"),["Oh, tu m'as fait peur !",["Oh, j'ai bien dormi !","よく[寝|ね]た！"],["Oh, quel soulagement !","ほっとした！"],["Oh, j'ai fini !","[終|お]わった！"]],"びっくりする : sursauter, être surpris.",{cell:"et|comp"}],
  ["q-ev2","ev",jpS("バスに[忘|わす]れ[物|もの]をした。"),["J'ai oublié quelque chose dans le bus.",["J'ai raté le bus.","バスに[乗|の]り[遅|おく]れた."],["J'ai trouvé un objet dans le bus.","[忘|わす]れ[物|もの]を[見|み]つけた."],["J'ai oublié de prendre le bus.","[乗|の]るのを[忘|わす]れた."]],"[忘|わす]れ[物|もの]をする : laisser un objet derrière soi.",{cell:"ev|comp"}],
  ["n-ev1","ev","Des amis arrivent chez toi. Tu veux qu'ils se sentent à l'aise :",["ゆっくりしていってね。",["ゆっくり[行|い]ってね。","« Allez-y lentement. »"],["ゆっくり[帰|かえ]ってね。","« Rentrez lentement. »"],["びっくりしていってね。","びっくりする : être surpris."]],"ゆっくりする : prendre son temps. 〜ていく : avant de repartir.",{nuance:1,cell:"et|ch"}],
  ["n-ev2","ev",jpS("しっかりした[人|ひと]")+", c'est quelqu'un…",["sur qui on peut compter.",["de très décontracté.","のんびりした[人|ひと]."],["de très grand.","[背|せ]の[高|たか]い[人|ひと]."],["qui parle fort.","[声|こえ]の[大|おお]きい[人|ひと]."]],"しっかりした : solide, sérieux, fiable.",{nuance:1,cell:"et|comp"}],
  ["n-ev3","ev","Pourquoi びっくりした, au passé, sur le moment même ?",["Le sursaut vient d'avoir lieu.",["C'est la forme polie.","Poli : びっくりしました."],["On parle forcément d'hier.","On le dit à l'instant même."],["びっくりする n'existe pas.","Il existe, pour une habitude ou l'avenir."]],"びっくりした, ほっとした, がっかりした : l'émotion vient de naître.",{nuance:1,cell:"et|comp"}],
  ["n-ev4","ev","Tu arrives en retard au travail. La vraie raison :",["すみません、[寝坊|ねぼう]しました。",["すみません、[寝坊|ねぼう]になりました。","[寝坊|ねぼう]する, pas [寝坊|ねぼう]になる."],["すみません、よく[寝|ね]ました。","« J'ai bien dormi. »"],["すみません、[寝坊|ねぼう]をかきました。","かく : sueur, ronflement, honte."]],"[寝坊|ねぼう](を)する : ne pas se réveiller à l'heure.",{nuance:1,cell:"ev|ch"}],
  ["n-ev5","ev","Tu tousses. Au médecin, le plus naturel :",["せきが[出|で]るんです。",["せきをするんです。","をする décrit l'acte. Un symptôme « sort » : [出|で]る."],["せきになるんです。","なる : devenir."],["せきをひくんです。","ひく : le rhume."]],"せき, くしゃみ, [熱|ねつ] + が[出|で]る : ça vient malgré toi.",{nuance:1,cell:"ev|ch"}],
  ["n-ev6","ev",jpS("ゆっくりする")+" / "+jpS("ゆっくり[歩|ある]く")+" : la 1ʳᵉ veut dire…",["se détendre.",["parler lentement.","ゆっくり[話|はな]す."],["marcher lentement.","C'est la 2ᵉ."],["ralentir la voiture.","スピードを[落|お]とす."]],"ゆっくり + verbe : lentement, ou à son aise. ゆっくりする : prendre du repos.",{nuance:1,cell:"et|comp"}],
  ["n-ev7","ev","Ton ami a du chagrin et ne veut voir personne. Tu dis aux autres :",["そっとしておこう。",["じっとしていよう。","« Restons immobiles. »"],["びっくりさせよう。","« Faisons-lui une surprise. »"],["ゆっくりしていこう。","« Restons encore un peu. »"]],"そっとしておく : laisser tranquille.",{nuance:1,cell:"et|ch"}],
  ["n-ev8","ev",jpS("しっかりして！")+", à quelqu'un qui panique :",["Ressaisis-toi !",["Dépêche-toi !","[急|いそ]いで！"],["Tais-toi !","[静|しず]かにして！"],["Repose-toi !","ゆっくり[休|やす]んで！"]],"しっかりする : tenir bon. しっかりしている : être sérieux, fiable.",{nuance:1,cell:"et|comp"}],
  ["n-ev9","ev",jpS("[旅行|りょこう]で[怖|こわ]い[思|おも]いをした。"),["J'ai vécu un moment effrayant en voyage.",["J'ai peur de voyager.","[旅行|りょこう]が[怖|こわ]い."],["J'ai fait peur à quelqu'un en voyage.","[人|ひと]を[怖|こわ]がらせた."],["Je trouve que voyager est effrayant.","[怖|こわ]いと[思|おも]う."]],"〜[思|おも]いをする : vivre un moment, avec ce qu'on y ressent.",{nuance:1,cell:"ev|comp"}],

  /* ----- thème 3 ----- */
  ["q-se1","se",jpS("[隣|となり]の[部屋|へや]で[人|ひと]の[声|こえ]がする。"),["On entend des voix à côté.",["Quelqu'un te parle.","[話|はな]しかけられた."],["Il faut parler à côté.","[話|はな]さなければならない."],["Il n'y a personne à côté.","[誰|だれ]もいない."]],"[声|こえ]がする : une voix se fait entendre.",{cell:"se|comp"}],
  ["q-se2","se","« Ne t'en fais pas. »",["[気|き]にしないで。",["[気|き]がしないで。","[気|き]がする : avoir l'impression."],["[気|き]をつけないで。","« Ne fais pas attention. »"],["[気|き]にならないで。","[気|き]になる ne se commande pas."]],"[気|き]にする : se faire du souci.",{cell:"ki|ch"}],
  ["n-se1","se","De ta chambre, de la musique au loin :",["[音楽|おんがく]が[聞|き]こえる。",["[音楽|おんがく]をする。","« Je fais de la musique. »"],["[音楽|おんがく]を[聞|き]こえる。","[聞|き]こえる prend が."],["[音楽|おんがく]が[聞|き]く。","[聞|き]く : écouter, avec を."]],"[聞|き]こえる : le son arrive jusqu'à toi. [聞|き]く : tu écoutes.",{nuance:1,cell:"se|ch"}],
  ["n-se2","se","Au garage : « Ma voiture fait un drôle de bruit. »",["[車|くるま]から[変|へん]な[音|おと]がするんです。",["[車|くるま]が[変|へん]な[音|おと]をするんです。","[音|おと]をする sonne faux : [音|おと]がする."],["[車|くるま]を[変|へん]な[音|おと]にするんです。","にする : rendre, choisir."],["[車|くるま]に[変|へん]な[音|おと]をかけるんです。","かける : poser, accrocher."]],"L'endroit d'où ça vient : から. Le bruit : が.",{nuance:1,cell:"se|ch"}],
  ["n-se3","se",jpS("[前|まえ]に[会|あ]ったような[気|き]がします。")+" Le ton ?",["Prudent : ce n'est pas certain.",["Sûr : j'en ai la preuve.","Ce serait [前|まえ]に[会|あ]いました."],["Fâché : tu m'as oublié.","Aucun reproche ici."],["Pressé : dépêche-toi.","[急|いそ]いでください."]],"〜ような[気|き]がする : une impression, dite avec prudence.",{nuance:1,cell:"ki|comp"}],
  ["n-se4","se","« Attention à la marche ! »",["[足元|あしもと]に[気|き]をつけて！",["[足元|あしもと]が[気|き]になって！","[気|き]になる ne se commande pas."],["[足元|あしもと]の[気|き]がして！","[気|き]がする : avoir l'impression."],["[足元|あしもと]に[気|き]が[入|い]って！","[気|き]に[入|い]る : plaire."]],"〜に[気|き]をつける : faire attention à.",{nuance:1,cell:"ki|ch"}],
  ["n-se5","se",jpS("[頭痛|ずつう]がする")+" et "+jpS("[頭|あたま]が[痛|いた]い")+" :",["même sens, la 2ᵉ plus courante.",["la 1ʳᵉ parle d'une blessure.","[頭|あたま]にけがをした."],["la 2ᵉ est impolie.","Elle est neutre ; [痛|いた]いです est poli."],["la 1ʳᵉ sonne faux.","Elle est correcte, un peu plus soignée."]],"[頭痛|ずつう], [寒気|さむけ], [吐|は]き[気|け], めまい + がする.",{nuance:1,cell:"se|comp"}],
  ["n-se6","se",jpS("このにおい、[気|き]になる。")+" veut dire…",["Cette odeur me dérange.",["Cette odeur me plaît.","[気|き]に[入|い]った, ou [好|す]き."],["Je sens une odeur.","においがする."],["Je fais attention à mon odeur.","においに[気|き]をつける."]],"[気|き]になる : on n'arrive pas à ne pas y penser.",{nuance:1,cell:"ki|comp"}],

  /* ----- thème 4 ----- */
  ["q-ap1","ap","« Tu peux enlever ton masque. »",["マスクを[外|はず]してもいいよ。",["マスクを[脱|ぬ]いでもいいよ。","[脱|ぬ]ぐ : ce qu'on a enfilé (vêtements, chaussures, chapeau)."],["マスクを[消|け]してもいいよ。","[消|け]す : éteindre, effacer."],["マスクをしてもいいよ。","する : mettre, le contraire."]],"Ce qui est fixé : [外|はず]す, ou [取|と]る.",{cell:"ac|ch"}],
  ["q-ap2","ap",jpS("[疲|つか]れた[顔|かお]をしているね。"),["Tu as une mine fatiguée.",["Tu t'es blessé au visage.","[顔|かお]にけがをした."],["Tu t'es lavé le visage ?","[顔|かお]を[洗|あら]った？"],["Tu me fatigues.","[君|きみ]といると[疲|つか]れる."]],"〜[顔|かお]をしている : avoir l'air, d'après le visage.",{cell:"ap|comp"}],
  ["q-ap3","ap","« Un chat aux yeux bleus »",["[青|あお]い[目|め]をした[猫|ねこ]",["[青|あお]い[目|め]をする[猫|ねこ]","Devant un nom : した ou している."],["[青|あお]い[目|め]がする[猫|ねこ]","がする : bruit, odeur, goût."],["[青|あお]い[目|め]にした[猫|ねこ]","にする : rendre, choisir."]],"Devant un nom, un trait se dit avec した.",{cell:"ap|ch"}],
  ["n-ap1","ap","À la gare, on te cherche. « J'ai une écharpe rouge. »",["[赤|あか]いマフラーをしています。",["[赤|あか]いマフラーをします。","« Je vais mettre… » Porter : している."],["[赤|あか]いマフラーを[着|き]ています。","[着|き]る : manteau, chemise."],["[赤|あか]いマフラーにしています。","にする : choisir."]],"する : mettre. している : porter.",{nuance:1,cell:"ac|ch"}],
  ["n-ap2","ap","Une collègue semble triste. Tu en parles à quelqu'un :",["[悲|かな]しそうな[顔|かお]をしています。",["[悲|かな]しいです。","« Je suis triste » : c'est toi qui parles de toi."],["[悲|かな]しそうな[顔|かお]がしています。","Le trait prend を."],["[悲|かな]しそうな[顔|かお]にしています。","Ce serait exprès."]],"Le cœur des autres ne se voit pas : on décrit leur visage.",{nuance:1,cell:"ap|ch"}],
  ["n-ap3","ap",jpS("[目|め]が[青|あお]い")+" / "+jpS("[青|あお]い[目|め]をしている")+" : la 2ᵉ…",["décrit une allure.",["veut dire « regarder méchamment ».","Ce n'est pas une action."],["parle d'une maladie.","Un simple trait physique."],["est réservée aux animaux.","Elle vaut aussi pour les gens et les choses."]],"〜は〜が : la phrase la plus simple. 〜をしている : on décrit une allure.",{nuance:1,cell:"ap|comp"}],
  ["n-ap4","ap","Dans l'entrée d'une maison japonaise, on te demande :",["[靴|くつ]を[脱|ぬ]いでください。",["[靴|くつ]を[外|はず]してください。","[外|はず]す : ce qui est fixé, comme une montre."],["[靴|くつ]をはいてください。","« Mettez vos chaussures. »"],["[靴|くつ]をしてください。","Les chaussures vont avec はく."]],"はく pour mettre, [脱|ぬ]ぐ pour enlever.",{nuance:1,cell:"ac|ch"}],
  ["n-ap5","ap",jpS("[変|へん]な[顔|かお]をしないで。")+" veut dire…",["Arrête de faire des grimaces.",["Tu as une drôle de tête.","[変|へん]な[顔|かお]をしている, « avoir l'air »."],["Ne regarde pas mon visage.","[顔|かお]を[見|み]ないで."],["Lave-toi le visage.","[顔|かお]を[洗|あら]って."]],"する : la tête change, par jeu ou par réaction. している : la tête qu'on a en ce moment.",{nuance:1,cell:"ap|comp"}],

  /* ----- thème 5 ----- */
  ["q-ch1","ch","Chez le coiffeur : « Plus court, s'il vous plaît. »",["もっと[短|みじか]くしてください。",["もっと[短|みじか]いにしてください。","Adjectif en い : い → く."],["もっと[短|みじか]くなってください。","« Devenez plus court ! »"],["もっと[短|みじか]いをしてください。","Adjectif en い : い → く."]],"Rendre court : [短|みじか]い → [短|みじか]くする.",{cell:"ch|ch"}],
  ["q-ch2","ch","« La chambre est devenue propre. »",["[部屋|へや]がきれいになった。",["[部屋|へや]がきれくなった。","きれい est un adjectif en な."],["[部屋|へや]をきれいにした。","« J'ai rendu la chambre propre. »"],["[部屋|へや]をきれいになった。","なる ne prend pas を."]],"きれい, [嫌|きら]い finissent en い, mais ce sont des adjectifs en な.",{cell:"ch|ch"}],
  ["q-ch3","ch",jpS("[音|おと]をもう[少|すこ]し[小|ちい]さくしてもらえますか。"),["Vous pourriez baisser un peu le son ?",["Vous entendez ce petit bruit ?","[小|ちい]さい[音|おと]が[聞|き]こえますか."],["Le son a baissé, non ?","[小|ちい]さくなりましたね."],["Vous pourriez parler plus fort ?","もっと[大|おお]きい[声|こえ]で."]],"[小|ちい]さい → [小|ちい]さくする : rendre plus petit, baisser.",{cell:"ch|comp"}],
  ["q-ch4","ch",jpS("この[漫画|まんが]を[映画|えいが]にするそうだ。"),["Il paraît qu'on va tirer un film de ce manga.",["Il paraît que ce manga parle de cinéma.","[映画|えいが]の[話|はなし]だ."],["Il paraît que le film est mieux que le manga.","[映画|えいが]のほうがいい."],["Il paraît que ce manga ressemble à un film.","[映画|えいが]みたいだ."]],"A を B にする : faire de A un B.",{cell:"ch|comp"}],
  ["n-ch1","ch",jpS("[何|なに]にする？")+" / "+jpS("[何|なに]をする？")+" : la 2ᵉ demande…",["quelle activité on va faire.",["quel plat on choisit.","C'est [何|なに]にする？"],["pourquoi on le fait.","どうして？"],["ce qui s'est passé.","どうした？"]],"に : on choisit. を : on fait.",{nuance:1,cell:"cx|comp"}],
  ["n-ch2","ch","Ton amie commande un plat qui te tente. Tu l'imites :",["じゃ、[私|わたし]もそれにする。",["じゃ、[私|わたし]もそれをする。","« Je le ferai aussi. »"],["じゃ、[私|わたし]もそれになる。","« Je deviendrai cela. »"],["じゃ、[私|わたし]もそれがする。","がする : un bruit, une odeur."]],"Se décider pour un plat : 〜にする.",{nuance:1,cell:"cx|ch"}],
  ["n-ch3","ch","Un ami t'écrit "+jpS("お[茶|ちゃ]しない？")+" Il te propose…",["d'aller dans un café.",["d'apprendre la cérémonie du thé.","[茶道|さどう]をする."],["de lui offrir du thé.","お[茶|ちゃ]をくれる？"],["de ne plus boire de thé.","お[茶|ちゃ]をやめる."]],"お[茶|ちゃ]する, familier : se poser dans un café.",{nuance:1,cell:"cx|comp"}],
  ["n-ch4","ch","Le quartier s'est animé ces dernières années. Tu constates :",["この[町|まち]、にぎやかになったね。",["この[町|まち]、にぎやかにしたね。","Qui a agi ? Ici, ça a changé tout seul."],["この[町|まち]、にぎやかくなったね。","Adjectif en な : に."],["この[町|まち]、にぎやかがしたね。","がする : un bruit, une odeur."]],"On constate un changement : なる.",{nuance:1,cell:"ch|ch"}],
  ["n-ch5","ch","Au magasin, ton choix est fait. Tu dis au vendeur :",["これにします。",["これをします。","をする : faire une activité."],["これになります。","になる : devenir, ou formule de vendeur."],["これがします。","がする : un bruit, une odeur."]],"これにします : mon choix est fait. これがいいです : je le préfère.",{nuance:1,cell:"cx|ch"}],
  ["n-ch6","ch",jpS("その[話|はなし]は[初|はじ]めて[耳|みみ]にした。"),["Je n'en avais jamais entendu parler.",["Je l'ai dit à voix basse.","[小|ちい]さい[声|こえ]で[言|い]った."],["J'ai fait semblant de ne pas entendre.","[聞|き]こえないふりをした."],["J'en ai eu mal aux oreilles.","[耳|みみ]が[痛|いた]くなった."]],"[耳|みみ]にする : entendre, entendre parler de. [口|くち]にする : dire, ou manger.",{nuance:1,cell:"cx|comp"}],

  /* ----- thème 6 ----- */
  ["q-de1","de","« J'ai décidé d'arrêter le café. »",["コーヒーをやめることにしました。",["コーヒーをやめるにしました。","Verbe + こと + にする."],["コーヒーをやめることをしました。","Décider : ことに + する."],["コーヒーをやめたことにしました。","« J'ai fait comme si j'avais arrêté. »"]],"Décider de faire : forme du dictionnaire + ことにする.",{cell:"de|ch"}],
  ["q-de2","de","« J'ai tiré sur la porte, elle est restée fermée. »",["ドアを[開|あ]けようとした。",["ドアを[開|あ]けるとした。","Volitif + とする : [開|あ]けよう."],["ドアを[開|あ]けてみた。","« J'ai ouvert, pour voir » : elle s'est ouverte."],["ドアを[開|あ]けることにした。","« J'ai décidé d'ouvrir. »"]],"Tenter, sans réussir : volitif + とする.",{cell:"es|ch"}],
  ["q-de3","de",jpS("[猫|ねこ]が[薬|くすり]を[飲|の]もうとしない。"),["Le chat refuse son médicament.",["Le chat a failli boire le médicament.","[飲|の]むところだった."],["Le chat n'a plus de médicament.","[薬|くすり]がない."],["Le chat veut son médicament.","[飲|の]みたがっている."]],"〜ようとしない : refuser, ne pas vouloir.",{cell:"es|comp"}],
  ["q-de4","de","Ton amie est toute pâle. Tu lui demandes :",["どうしたの？",["どうするの？","« Tu vas faire quoi ? » : un choix à venir."],["どうして？","« Pourquoi ? »"],["どうなるの？","« Que va-t-il se passer ? »"]],"Il s'est passé quelque chose : どうした, au passé.",{cell:"do|ch"}],
  ["q-de5","de",jpS("この[荷物|にもつ]、どうする？"),["On fait quoi de ce bagage ?",["Pourquoi ce bagage ?","どうして？"],["Qu'est-il arrivé à ce bagage ?","どうしたの？"],["Il est à qui, ce bagage ?","[誰|だれ]の？"]],"どうする : que faire de…, un choix à faire.",{cell:"do|comp"}],
  ["n-de1","de","Ton entreprise t'envoie à Osaka. Tu l'annonces à tes voisins :",["[転勤|てんきん]することになりました。",["[転勤|てんきん]することにしました。","ことにした : tu l'as choisi toi-même."],["[転勤|てんきん]しようとしました。","« J'ai essayé d'être muté. »"],["[転勤|てんきん]するようにしました。","ようにする : faire en sorte."]],"Décidé par d'autres, ou par les circonstances : ことになる.",{nuance:1,cell:"de|ch"}],
  ["n-de2","de","On annonce son mariage avec "+jpS("〜ことになりました")+". Pourquoi ?",["C'est plus modeste.",["On y a été forcé.","Aucune contrainte : une formule d'annonce."],["Ce n'est pas encore sûr.","Au contraire, c'est décidé."],["C'est plus familier.","C'est plus soigné."]],"なる efface celui qui décide : un ton discret, pour annoncer.",{nuance:1,cell:"de|comp"}],
  ["n-de3","de",jpS("[食|た]べないことにしている")+" / "+jpS("[食|た]べないようにしている")+" : la 2ᵉ…",["est un effort, pas toujours tenu.",["est une interdiction.","[食|た]べてはいけない."],["parle d'une seule fois.","ている : une habitude, dans les deux."],["est plus polie.","Même niveau de politesse."]],"ことに : une règle, tenue. ように : on fait de son mieux.",{nuance:1,cell:"es|comp"}],
  ["n-de4","de","Le médecin te conseille de dormir plus. Tu promets :",["[早|はや]く[寝|ね]るようにします。",["[早|はや]く[寝|ね]ようとします。","« Je vais tenter » : bizarre comme promesse."],["[早|はや]く[寝|ね]ることになります。","« Il sera décidé que je me coucherai tôt. »"],["[早|はや]く[寝|ね]たようにします。","« Comme si j'avais dormi. »"]],"Promettre de faire un effort : 〜ようにします.",{nuance:1,cell:"es|ch"}],
  ["n-de5","de","Règlement d'un dortoir : "+jpS("[十時|じゅうじ]に[閉|し]めることになっています。"),["C'est la règle de la maison.",["C'est une habitude à moi.","Ce serait ことにしています."],["C'est un souhait.","[閉|し]めてほしいです."],["C'est arrivé une fois.","[一度|いちど][閉|し]めました."]],"〜ことになっている : une règle, ou un projet déjà fixé.",{nuance:1,cell:"de|comp"}],
  ["n-de6","de",jpS("どうしよう、[財布|さいふ]がない！")+" Qui parle…",["ne sait pas quoi faire.",["demande ce que tu as.","どうしたの？"],["demande pourquoi.","どうして？"],["accepte ton idée.","そうしよう."]],"どうしよう : pris au dépourvu, on se demande que faire.",{nuance:1,cell:"do|comp"}],
  ["n-de7","de","« On rentre en taxi ? » te propose un ami. Bonne idée :",["うん、そうしよう。",["うん、どうしよう。","« Que faire ? » : tu hésites encore."],["うん、そうだろう。","« C'est sans doute vrai. »"],["うん、そうなった。","« Ça s'est passé comme ça. »"]],"Dire oui à une idée : そうしよう, そうしましょう.",{nuance:1,cell:"do|ch"}],
  ["n-de8","de",jpS("[久|ひさ]しぶり。[最近|さいきん]、どうしてる？"),["Comment vas-tu, ces temps-ci ?",["Pourquoi es-tu là ?","どうしてここにいるの？"],["Que vas-tu faire ?","どうするの？"],["Qu'est-ce qui ne va pas ?","どうしたの？"]],"どうしてる, de どうしている : ce que tu deviens. どうして, seul ou devant une phrase : pourquoi.",{nuance:1,cell:"do|comp"}],

  /* ----- thème 7 ----- */
  ["q-pt1","pt","« Au bout d'un moment, la pluie a cessé. »",["しばらくすると、[雨|あめ]がやんだ。",["しばらくやると、[雨|あめ]がやんだ。","Le temps n'agit pas : する."],["しばらくがすると、[雨|あめ]がやんだ。","Durée + する, sans が."],["しばらくにすると、[雨|あめ]がやんだ。","Durée + する, sans に."]],"Durée + する : le temps passe.",{cell:"pt|ch"}],
  ["q-pt2","pt","« Je peux le faire. » : le potentiel de する",["できます。",["しられます。","Cette forme n'existe pas pour する."],["されます。","される : passif, ou respect."],["させます。","させる : faire faire."]],"する n'a pas de potentiel à lui : できる.",{cell:"pt|ch"}],
  ["q-pt3","pt",jpS("[明日|あした][晴|は]れたとしたら、どこへ[行|い]く？"),["Disons qu'il fait beau demain : on va où ?",["Il a fait beau hier, tu as fait quoi ?","[昨日|きのう]は[晴|は]れたね。[何|なに]をした？"],["Quand il fait beau, où vas-tu ?","[晴|は]れたら、いつもどこへ[行|い]く？"],["Il fera beau demain, c'est sûr.","[明日|あした]は[晴|は]れるよ."]],"〜としたら : on pose une hypothèse.",{cell:"pt|comp"}],
  ["q-pt4","pt",jpS("[謝|あやま]りさえすれば、[許|ゆる]してくれるよ。"),["Il suffit de t'excuser, on te pardonnera.",["Même si tu t'excuses, c'est trop tard.","[謝|あやま]っても、もう[遅|おそ]い."],["Tu ne t'es même pas excusé !","[謝|あやま]りもしなかった."],["Tu n'as pas à t'excuser.","[謝|あやま]らなくてもいい."]],"Radical + さえすれば : il suffit de.",{cell:"pt|comp"}],
  ["q-pt5","pt",jpS("[行|い]くとしても、[来月|らいげつ]だ。"),["Même si j'y vais, ce sera le mois prochain.",["J'ai décidé d'y aller le mois prochain.","[来月|らいげつ][行|い]くことにした."],["Je suis obligé d'y aller le mois prochain.","[来月|らいげつ][行|い]かなければならない."],["J'essaierai d'y aller le mois prochain.","[来月|らいげつ][行|い]くようにする."]],"〜としても : même en supposant que.",{cell:"pt|comp"}],
  ["n-pt1","pt",jpS("このかばん、[三万円|さんまんえん]もするの？")+" Le ton ?",["Étonné : c'est cher.",["Content : c'est bon marché.","[三万円|さんまんえん]しかしないの？"],["Neutre : on lit l'étiquette.","[三万円|さんまんえん]ですね."],["Pressé : il faut payer.","[早|はや]く[払|はら]って."]],"Prix + もする : autant que ça ! Prix + です : neutre.",{nuance:1,cell:"pt|comp"}],
  ["n-pt2","pt","Une amie te montre son nouveau vélo. Combien ça lui a coûté ?",["それ、いくらした？",["それ、いくらをした？","Prix + する, sans を."],["それ、いくらがした？","Prix + する, sans が."],["それ、いくらで[売|う]る？","« Tu le vends combien ? »"]],"いくらした？ : entre proches. À d'autres, la question est indiscrète.",{nuance:1,cell:"pt|ch"}],
  ["n-pt3","pt","« Je fais faire le ménage aux enfants. »",["[子供|こども]に[掃除|そうじ]をさせる。",["[子供|こども]に[掃除|そうじ]をする。","Tu ne fais pas faire : tu fais."],["[子供|こども]に[掃除|そうじ]をされる。","Passif : tu le subis."],["[子供|こども]に[掃除|そうじ]をできる。","できる : pouvoir."]],"Faire faire : させる. Il y a déjà un を : celui qui agit prend に.",{nuance:1,cell:"pt|ch"}],
  ["n-pt4","pt",jpS("お[持|も]ちします")+" / "+jpS("お[持|も]ちになります")+" : qui porte ?",["Moi, puis l'autre.",["L'autre, puis moi.","お〜する : c'est moi. お〜になる : c'est l'autre."],["Moi, les deux fois.","お〜になる honore l'autre."],["L'autre, les deux fois.","お〜する abaisse celui qui parle."]],"お〜する : humble, c'est moi qui agis. お〜になる : respect, c'est l'autre qui agit.",{nuance:1,cell:"pt|comp"}],
  ["n-pt5","pt","Tu as vu un collègue pénible, tu as fait comme si de rien n'était :",["[気|き]がつかないふりをした。",["[気|き]がつかないようにした。","« J'ai fait en sorte de ne pas remarquer. »"],["[気|き]がつかなくなった。","« Je ne remarque plus rien. »"],["[気|き]がつかなくてもいい。","« Pas besoin de remarquer. »"]],"Faire semblant : 〜ふりをする.",{nuance:1,cell:"pt|ch"}],
  ["n-pt6","pt","« Il faut trente minutes pour aller à la gare. »",["[駅|えき]まで[三十分|さんじゅっぷん]かかる。",["[駅|えき]まで[三十分|さんじゅっぷん]する。","する : le temps passe. Un trajet : かかる."],["[駅|えき]まで[三十分|さんじゅっぷん]になる。","になる : devenir."],["[駅|えき]まで[三十分|さんじゅっぷん]がする。","がする : un bruit, une odeur."]],"かかる : le temps, l'argent qu'il faut. 〜すると : au bout de…",{nuance:1,cell:"pt|ch"}],
  ["n-pt7","pt",jpS("[友達|ともだち]として[言|い]うけど、やめたほうがいいよ。"),["Je te le dis en ami : laisse tomber.",["Je vais dire à un ami de laisser tomber.","[友達|ともだち]に[言|い]う."],["C'est un ami qui te dit de laisser tomber.","[友達|ともだち]がそう[言|い]っている."],["Si tu étais mon ami, tu laisserais tomber.","[友達|ともだち]だったら…"]],"Nom + として : en tant que.",{nuance:1,cell:"pt|comp"}],
  ["n-pt8","pt","Quelqu'un a jeté ta lettre sans même la lire. Tu t'en plains :",["[読|よ]みもしないで[捨|す]てたんだよ。",["[読|よ]んだりして[捨|す]てたんだよ。","« Lue, entre autres, puis jetée. »"],["[読|よ]んだふりをして[捨|す]てたんだよ。","« En faisant semblant de l'avoir lue. »"],["[読|よ]むことにして[捨|す]てたんだよ。","« Après avoir décidé de la lire. »"]],"Radical + もしない : ne même pas…",{nuance:1,cell:"pt|ch"}],
  ["n-pt9","pt","On est en janvier et il fait doux. Tu t'en étonnes :",["[冬|ふゆ]にしては[暖|あたた]かいね。",["[冬|ふゆ]として[暖|あたた]かいね。","として : en tant que."],["[冬|ふゆ]だから[暖|あたた]かいね。","« C'est l'hiver, donc il fait doux » : illogique."],["[冬|ふゆ]にすると[暖|あたた]かいね。","にする : choisir. « Pour l'hiver » : にしては."]],"Nom + にしては : compte tenu de, contre toute attente.",{nuance:1,cell:"pt|ch"}],
  ["n-pt10","pt","Dans le journal : "+jpS("[会社|かいしゃ]は「[問題|もんだい]ない」としている。"),["L'entreprise affirme qu'il n'y a pas de problème.",["L'entreprise a réglé son problème.","[問題|もんだい]がなくなった."],["L'entreprise cherche s'il y a un problème.","[問題|もんだい]がないか[調|しら]べている."],["L'entreprise voudrait n'avoir aucun problème.","[問題|もんだい]がなければいい."]],"Dans la presse, 〜としている : telle est la position officielle de quelqu'un.",{nuance:1,cell:"pt|comp"}]
],

champs:[
  /* ----- thème 1 ----- */
  ["c-fa1","fa","« J'ai réservé l'hôtel. » (poli)","ホテルを","。",["[予約|よやく]しました","[予約|よやく]したんです","[予約|よやく]しておきました","[予約|よやく]してあります","[取|と]りました","[取|と]ったんです","[取|と]っておきました","[予約|よやく]いたしました","[予約|よやく][致|いた]しました","[予約|よやく]しときました"],"ホテルを[予約|よやく]する : する se colle au nom.",{cell:"fa|ecr",indice:"« Réservation » ([予約|よやく]) + する, au passé poli.",pieges:[["をし","Il y a déjà un を : [予約|よやく]しました."]]}],
  ["c-fa2","fa","« Mon frère travaille comme cuisinier. » (avec する, poli)","[兄|あに]は[料理人|りょうりにん]","。",["をしています","をしているんです","をしております","の[仕事|しごと]をしています","の[仕事|しごと]をしているんです"],"Métier + をしている.",{forme:"〜をしている",cell:"fa|ecr",pieges:[["^です$","です se dit aussi ; ici, avec する."],["をします$","Un métier dure : しています."],["^を(やって|や[りる])|^として(働|はたら)","Se dit aussi ; ici, avec する."]]}],
  ["c-fa3","fa","« Vous pouvez me prendre en photo ? »","[写真|しゃしん]を","もらえますか。",["[撮|と]って","[一枚|いちまい][撮|と]って"],"Une photo se « prend » : [撮|と]る.",{cell:"fr|ecr",indice:"[撮|と]る (godan), à la forme て.",pieges:[["^して$","Une photo se « prend » : [撮|と]る."],["とて|撮て","[撮|と]る → [撮|と]って."]]}],
  ["c-fa4","fa","« On fait la queue ici ? » (poli)","ここに","か。",["[並|なら]ぶんです","[並|なら]びます","[並|なら]べばいいです","[並|なら]んだらいいです","[並|なら]べばいいんです","[並|なら]んだらいいんです","[並|なら]ぶのです","[並|なら]んでもいいです","[並|なら]んでいます","[並|なら]んでいるんです","[並|なら]んだほうがいいです","[並|なら]ばないといけません","[並|なら]ばなければいけません","[並|なら]ばないといけないんです"],"Faire la queue : [並|なら]ぶ.",{cell:"fr|ecr",indice:"« Se mettre en rang » : [並|なら]ぶ.",pieges:[["^し(ます|て)|^するん","Faire la queue : [並|なら]ぶ, sans する."],["(並|なら)べ(ます|る|て)","[並|なら]べます : « je range », ou « on peut faire la queue ». Ici, [並|なら]ぶ."]]}],
  ["c-fa5","fa","Tu te cognes. « Aïe, ça fait mal ! » (un seul mot)","","！",["[痛|いた]い","[痛|いた]っ","[痛|いた]いっ","いてっ","いてて","いててて","いたた","いたたた","いってー","いってえ","いったー","いったい","いてえ","いてー","いたーい","あいたっ","あいたた","イタッ","イテッ"],"« Ça fait mal » : l'adjectif [痛|いた]い, tout seul.",{nuance:1,cell:"fr|ecr",indice:"Un simple adjectif en い.",pieges:[["する|して|した","« Ça fait mal » : un adjectif, sans する."]]}],
  ["c-fa6","fa","« Hier, j'ai appelé ma mère. » ([電話|でんわ], poli)","[昨日|きのう]、[母|はは]","。",["に[電話|でんわ]しました","に[電話|でんわ]をしました","に[電話|でんわ]をかけました","に[電話|でんわ]かけました","に[電話|でんわ]したんです","に[電話|でんわ]をしたんです","へ[電話|でんわ]しました","へ[電話|でんわ]をしました","へ[電話|でんわ]をかけました","に[電話|でんわ]をかけたんです","に[電話|でんわ]いたしました","に[電話|でんわ]をいたしました"],"Appeler quelqu'un : 〜に[電話|でんわ]する.",{cell:"qu|ecr",indice:"Ta mère reçoit l'appel : quelle particule ? Puis [電話|でんわ]する, au passé poli.",pieges:[["^を","Calque du français. Elle reçoit l'appel : に."],["^が","« Ma mère a appelé. »"],["^と","« Au téléphone avec ma mère. » L'appeler : に."],["^(に|へ).*((?<!ま)した|かけた)$","Juste, mais familier. Poli : [電話|でんわ]しました."]]}],
  /* ----- thème 2 ----- */
  ["c-ev1","ev","On surgit derrière toi. « Tu m'as fait peur ! » (avec する)","ああ、","！",["びっくりした","びっくりしちゃった","びっくりしました","びっくりしたな","びっくりしたなあ","びっくりさせないで","どきっとした","ドキッとした","ドキッとしました","ビックリした","ビックリしました","びっくりしたじゃない","びっくりしたじゃないか","びっくりするじゃない","びっくりするじゃないか","びっくりするなあ","びっくりさせるな"],"Sur le moment, au passé : びっくりした.",{cell:"et|ecr",indice:"Le mot de la surprise : びっ…",pieges:[["びっくりする$","Le sursaut vient d'avoir lieu : au passé."],["びっくりを","Mot d'état + する, sans を."],["(驚|おどろ)","[驚|おどろ]く se dit aussi ; ici, avec する."]]}],
  ["c-ev2","ev","« J'ai éternué toute la journée. » (poli)","[一日中|いちにちじゅう]くしゃみを","。",["していました","しました","していたんです","したんです","し[続|つづ]けました","し[続|つづ]けていました","しっぱなしでした"],"くしゃみをする. On dit aussi くしゃみが[出|で]る.",{cell:"ev|ecr",indice:"Éternuer va avec する, comme bâiller.",pieges:[["かい|かき","かく : sueur, ronflement."],["ひい|ひき","ひく : le rhume."]]}],
  ["c-ev3","ev","« Mon père ronfle. » (poli)","[父|ちち]はいびきを","。",["かきます","かいています","かくんです","かいているんです"],"Ronfler : いびきをかく.",{nuance:1,cell:"ev|ecr",indice:"Le même verbe que pour la sueur ([汗|あせ]).",pieges:[["^し(ます|て)","Ronfler ne va pas avec する : かく."]]}],
  ["c-ev4","ev","« J'étais à l'heure, quel soulagement ! » (avec する)","[間|ま]に[合|あ]って","。",["ほっとした","ほっとしました","ほっとしている","ほっとしています","[安心|あんしん]した","[安心|あんしん]しました","ホッとした","ホッとしました","[一安心|ひとあんしん]しました","[一安心|ひとあんしん]した"],"ほっとする : être soulagé.",{cell:"et|ecr",indice:"ほっと + する, au passé.",pieges:[["ほっとを","Mot d'état + する, sans を."],["びっくり","びっくりする : être surpris."],["よかった|(助|たす)か","Très naturel aussi, mais ici avec する : ほっと…"]]}],
  ["c-ev5","ev","À un collègue fatigué : « Reposez-vous bien ce week-end. »","[週末|しゅうまつ]はゆっくり","。",["してください","[休|やす]んでください","お[休|やす]みください","なさってください","[過|す]ごしてください","お[過|す]ごしください","お[休|やす]みになってください","したほうがいいです","[休|やす]んだほうがいいです","[体|からだ]を[休|やす]めてください","[休|やす]まれてください"],"ゆっくりする : prendre du repos.",{nuance:1,cell:"et|ecr",pieges:[["^を","ゆっくり + する, sans を."],["^に?なって","ゆっくりする, pas なる."]]}],
  ["c-ev6","ev","À quelqu'un que tu soignes : « Ne bouge pas ! » (じっと…, familier)","","！",["じっとしていて","じっとしてて","じっとして","じっとしていなさい","じっとしてなさい","じっとしていろ","じっとしてろ","じっとしろ","じっとしなさい","じっとしてください","じっとしていてください","じっとしててください","じっとしててくれ","じっとしていてくれ","じっとしててくれる","じっとしていてくれる","じっとしててちょうだい","じっとしていてちょうだい","じっとしていよう","じっとしてよう","じっとしよう"],"じっとする : ne pas bouger.",{cell:"et|ecr",indice:"じっと + する, à la forme ている, puis て : « reste immobile ».",pieges:[["じっとを","Mot d'état + する, sans を."],["(動|うご)","Se dit aussi ; ici, avec じっと."],["じっとしない(で|$)","じっとする veut déjà dire « ne pas bouger » : じっとしていて."]]}],
  /* ----- thème 3 ----- */
  ["c-se1","se","« Tu n'entends pas un drôle de bruit ? » (familier, する)","ねえ、[変|へん]な[音|おと]","？",["しない","がしない","していない","がしていない","しなかった","がしなかった","がする","がしている","する","している"],"[音|おと]がする ; entre amis, が tombe souvent.",{cell:"se|ecr",indice:"[音|おと]がする, à la forme ない.",pieges:[["^を","Un bruit se perçoit : が."],["(聞|き)こえない","Possible aussi, mais ici avec する."]]}],
  ["c-se2","se","« J'ai la nausée depuis ce matin. » (poli)","[今朝|けさ]から[吐|は]き[気|け]","。",["がします","がするんです","がしています","があります","があるんです","がしているんです","が[続|つづ]いています","が[続|つづ]いているんです","がひどいんです"],"Un malaise : 〜がする.",{cell:"se|ecr",pieges:[["^を","On ne le fait pas exprès : が."],["^です","Nom + がする : [吐|は]き[気|け]がします."]]}],
  ["c-se3","se","« J'ai l'impression d'avoir déjà vu ce film. » (familier, avec [気|き])","この[映画|えいが]、[前|まえ]に[見|み]た","。",["[気|き]がする","ような[気|き]がする","ことがある[気|き]がする","ことがあるような[気|き]がする","[気|き]がします","ような[気|き]がします","[気|き]がするな","[気|き]がするなあ","[気|き]がするんだけど","ような[気|き]がするな","ような[気|き]がするなあ","ような[気|き]がするんだけど"],"Phrase + [気|き]がする : avoir l'impression.",{cell:"ki|ecr",indice:"[気|き] + la particule de [音|おと]がする.",pieges:[["(気|き)にする","[気|き]にする : se faire du souci pour."],["(気|き)になる","[気|き]になる : ça me tracasse."]]}],
  ["c-se4","se","« Le résultat me tracasse. » (avec [気|き])","[結果|けっか]が","。",["[気|き]になる","[気|き]になります","[気|き]になっている","[気|き]になっています","[気|き]になるんだ","[気|き]になるんです","[気|き]になるなあ","[気|き]になって[仕方|しかた]がない","[気|き]になってしょうがない","[気|き]がかりだ","[気|き]がかりです"],"La chose + が + [気|き]になる.",{cell:"ki|ecr",indice:"Avec が : [気|き]に + le verbe « devenir ».",pieges:[["(気|き)に(する|し)","[気|き]にする prend を : [結果|けっか]を[気|き]にする."],["(気|き)がする","[気|き]がする : avoir l'impression."]]}],
  ["c-se5","se","« Ne te soucie pas de ce que disent les autres. » (avec [気|き])","[人|ひと]が[言|い]うことは","。",["[気|き]にしないで","[気|き]にしないでください","[気|き]にしなくていい","[気|き]にしなくてもいい","[気|き]にするな","[気|き]にしないほうがいい","[気|き]にしなくていいです","[気|き]にしなくても[大丈夫|だいじょうぶ]","[気|き]にすることはない","[気|き]にする[必要|ひつよう]はない","[気|き]にすることない","[気|き]にする[必要|ひつよう]ない","[気|き]にしないでいい","[気|き]にしなくて[大丈夫|だいじょうぶ]","[気|き]にすんな","[気|き]にしちゃだめ"],"[気|き]にする : se faire du souci.",{nuance:1,cell:"ki|ecr",pieges:[["(気|き)になら","[気|き]になる ne se commande pas : [気|き]にしないで."],["(気|き)をつけ","[気|き]をつける : faire attention."]]}],
  /* ----- thème 4 ----- */
  ["c-ap1","ap","« J'ai vu un oiseau d'une couleur étrange. »","[不思議|ふしぎ]な[色|いろ]を","[鳥|とり]を[見|み]た。",["した","している","していた"],"Devant un nom : 〜をした, 〜をしている.",{cell:"ap|ecr",indice:"Un trait, devant un nom : する au passé, ou ている.",pieges:[["^する$","Un trait : した ou している."],["^の$","の suffirait sans を. Ici : をした."]]}],
  ["c-ap2","ap","« Aujourd'hui, je ne porte pas de cravate. » (poli)","[今日|きょう]はネクタイを","。",["していません","していないんです","していないです","つけていません","しめていません","[締|し]めていません","[着|つ]けていません","[付|つ]けていません","しておりません"],"Porter : している. Ne pas porter : していない.",{cell:"ac|ecr",pieges:[["(着|き)て","[着|き]る : manteau, chemise."],["^しません$","« Je ne mettrai pas ». Porter : していません."]]}],
  ["c-ap3","ap","« Enlevez vos gants, s'il vous plaît. »","[手袋|てぶくろ]を","。",["[取|と]ってください","[外|はず]してください","[脱|ぬ]いでください","お[取|と]りください","お[外|はず]しください","[外|はず]していただけますか","[外|はず]してもらえますか","[取|と]っていただけますか","[取|と]ってもらえますか","[脱|ぬ]いでいただけますか","お[脱|ぬ]ぎください"],"Accessoire : [取|と]る, [外|はず]す. Pour des gants, [脱|ぬ]ぐ se dit aussi.",{cell:"ac|ecr",indice:"« Prendre » ([取|と]る) ou « détacher » ([外|はず]す), forme て + ください.",pieges:[["^してください","してください : « mettez-les »."],["(消|け)して","[消|け]す : éteindre."]]}],
  ["c-ap4","ap","« Ne fais pas cette tête ! » (familier)","そんな[顔|かお]","！",["しないで","をしないで","するな","をするな","をしないでください","しないでください","すんな","をすんな","はやめて","やめて","しないの","はしないで","しないでくれ","しちゃだめ"],"[顔|かお]をする : faire une tête.",{nuance:1,cell:"ap|ecr",pieges:[["(作|つく)","Faire une tête : [顔|かお]をする."],["ないでいて|していない","する suffit : しないで."]]}],
  ["c-ap5","ap","« Ma sœur portait de jolies chaussures. » (poli)","[姉|あね]はかわいい[靴|くつ]を","。",["はいていました","[履|は]いていました","はいていたんです"],"Chaussures : はく. Porter : はいている.",{nuance:1,cell:"ac|ecr",indice:"Le verbe des pieds et des jambes, à la forme ていました.",pieges:[["^してい|^して","する : accessoires. Chaussures : はく."],["(着|き)てい","[着|き]る : ce qu'on enfile par le haut."],["(はき|履き)ました","« Elle a mis ». Porter : はいていました."]]}],
  /* ----- thème 5 ----- */
  ["c-ch1","ch","« Tu peux éclairer un peu plus la pièce ? » ([明|あか]るい)","[部屋|へや]をもう[少|すこ]し","？",["[明|あか]るくしてくれる","[明|あか]るくしてくれない","[明|あか]るくしてもらえる","[明|あか]るくしてもらえない","[明|あか]るくして","[明|あか]るくできる","[明|あか]るくしてくれますか","[明|あか]るくしてくれませんか","[明|あか]るくしてもらえますか","[明|あか]るくしてもらえませんか","[明|あか]るくしてちょうだい","[明|あか]るくできない","[明|あか]るくしてもらっていい","[明|あか]るくしてもらってもいい","[明|あか]るくしていただけますか"],"[明|あか]るい → [明|あか]るくする : rendre plus clair.",{cell:"ch|ecr",indice:"い → く, puis する à la forme て + くれる.",pieges:[["いに","[明|あか]るい → [明|あか]るく."],["なって","なる : ça change tout seul. Ici : する."]]}],
  ["c-ch2","ch","Au magasin, tu te décides : « Bon, je prends celui-ci. » (avec する, poli)","じゃ、これ","。",["にします","にしておきます","にしようと[思|おも]います","にすることにします","にいたします","に[致|いた]します","にしときます","にしたいと[思|おも]います"],"Mon choix est fait : 〜にします.",{cell:"cx|ecr",pieges:[["^をし","Choisir : に, pas を."],["^をくだ|^をお","« Donnez-moi ». Ici, ton choix : にします."],["^になり","なる : devenir."]]}],
  ["c-ch3","ch","« J'attends le concert avec impatience. » ([楽|たの]しみ, poli)","コンサートを","。",["[楽|たの]しみにしています","[楽|たの]しみにしております","とても[楽|たの]しみにしています","すごく[楽|たの]しみにしています","[楽|たの]しみにしているんです","[楽|たの]しみに[待|ま]っています"],"〜を[楽|たの]しみにする : attendre avec plaisir.",{cell:"cx|ecr",indice:"[楽|たの]しみに + する, à la forme ています.",pieges:[["(楽|たの)しみです","Avec が : 〜が[楽|たの]しみです. Avec を : [楽|たの]しみにしています."],["(楽|たの)しんで","[楽|たの]しむ : s'amuser, sur le moment."]]}],
  ["c-ch4","ch","« Il s'est mis à faire froid d'un coup. » : する ou なる ? (poli)","[急|きゅう]に[寒|さむ]く","。",["なりました","なってきました","なったんです","なってしまいました","なってきたんです"],"Personne n'agit : なる.",{nuance:1,cell:"ch|ecr",pieges:[["しました","Personne n'a refroidi le temps : なる."]]}],
  ["c-ch5","ch","Au théâtre : « Silence, s'il vous plaît. » ([静|しず]か)","","。",["[静|しず]かにしてください","お[静|しず]かに","お[静|しず]かにお[願|ねが]いします","[静|しず]かにお[願|ねが]いします","お[静|しず]かにしてください","[静|しず]かにして","[静|しず]かにしてもらえますか","[静|しず]かにしていただけますか","お[静|しず]かに[願|ねが]います","[静|しず]かにしていてください","[静|しず]かにしていただけませんか","[静|しず]かにしてもらえませんか","[静|しず]かにしてくれませんか","[静|しず]かにお[願|ねが]いいたします","お[静|しず]かにお[願|ねが]いいたします"],"[静|しず]かにする : faire silence.",{cell:"ch|ecr",indice:"[静|しず]か + に + する, avec ください.",pieges:[["(静|しず)かく","Adjectif en な : [静|しず]かに."],["(静|しず)かに?なって","« Devenez calmes » : sonne faux ; [静|しず]かにして."]]}],
  ["c-ch6","ch","À un enfant qui exagère : « Ça suffit, maintenant ! » (いい[加減|かげん])","もう、","！",["いい[加減|かげん]にしなさい","いい[加減|かげん]にして","いい[加減|かげん]にしろ","いい[加減|かげん]にしてください","いい[加減|かげん]にしな","いい[加減|かげん]にしてくれ","いい[加減|かげん]にしてちょうだい","いい[加減|かげん]にしないか","いい[加減|かげん]になさい","いい[加減|かげん]にやめなさい","いい[加減|かげん]やめなさい","いい[加減|かげん]にやめて","いい[加減|かげん]やめて"],"いい[加減|かげん]にする : arrêter d'exagérer.",{cell:"cx|ecr",indice:"Même construction que [静|しず]かにする, à l'impératif.",pieges:[["(加減|かげん)(を|が|で)","いい[加減|かげん]<b>に</b> + する."],["^(?!.*(加減|かげん)).*やめ","Se dit aussi ; ici, avec いい[加減|かげん]."],["にな(?!さ)","なる : ça change tout seul. Ici : する."]]}],
  /* ----- thème 6 ----- */
  ["c-de1","de","« J'ai décidé d'apprendre la guitare. » (poli)","ギターを[習|なら]う","。",["ことにしました","ことにしたんです","ことに[決|き]めました","と[決|き]めました","ことを[決|き]めました","ことに[決|き]めたんです","と[決|き]めたんです"],"Décider de : 〜ことにする.",{cell:"de|ecr",pieges:[["^にし","Entre le verbe et に : こと."],["ことになり","ことになる : c'est décidé, pas forcément par toi."],["ことをし","Décider : ことに + する."],["ことにします","« J'ai décidé » : c'est fait, au passé."]]}],
  ["c-de2","de","Annonce : « Il est décidé que je travaillerai à Kyoto. » (poli)","[京都|きょうと]で[働|はたら]く","。",["ことになりました","ことになったんです","ことに[決|き]まりました","ことが[決|き]まりました","ことになっています","こととなりました","ことが[決|き]まったんです","ことが[決|き]まっています"],"C'est décidé : 〜ことになる.",{nuance:1,cell:"de|ecr",pieges:[["ことにし","ことにする : ta propre décision."],["^にな","Entre le verbe et に : こと."],["ようにな","ようになる : en venir à, y arriver."]]}],
  ["c-de3","de","« Je fais attention à ne pas être en retard. » (する, poli)","[遅刻|ちこく]しない","。",["ようにしています","ようにします","ようにしているんです","ようにしております","ように[注意|ちゅうい]しています","ように[注意|ちゅうい]します"],"Veiller à : 〜ようにする.",{cell:"es|ecr",pieges:[["ことにし","ことにしている : une règle. L'effort : ように…"],["ように(気|き)","Possible, mais ici avec する."]]}],
  ["c-de4","de","« J'allais sortir quand il s'est mis à pleuvoir. »","[出|で]かけ","したら、[雨|あめ]が[降|ふ]ってきた。",["ようと"],"Volitif + とする : être sur le point de.",{cell:"es|ecr",indice:"Le volitif de [出|で]かける, puis と.",pieges:[["ると$","Volitif : [出|で]かけよう + と."],["よう$","Il manque と : 〜ようとする."]]}],
  ["c-de5","de","« Le bébé refuse de dormir. » ([寝|ね]る, familier)","[赤|あか]ちゃんが","。",["[寝|ね]ようとしない","[寝|ね]ようとしません","[寝|ね]てくれない","[寝|ね]たがらない","なかなか[寝|ね]ようとしない","なかなか[寝|ね]てくれない","[寝|ね]ようとしてくれない","[寝|ね]るのを[嫌|いや]がる","[寝|ね]るのを[嫌|いや]がっている","[寝|ね]ようとしないの","[寝|ね]ようとしないんだ","[全然|ぜんぜん][寝|ね]ようとしない","[寝|ね]てくれないの","[寝|ね]てくれないんだ","[寝|ね]てくれません","[全然|ぜんぜん][寝|ね]てくれない"],"〜ようとしない : refuser de.",{nuance:1,cell:"es|ecr",indice:"Volitif de [寝|ね]る + と + しない.",pieges:[["(寝|ね)るとしない","Volitif : [寝|ね]よう."],["^(寝|ね)ない$","« Il ne dort pas ». Refuser : [寝|ね]ようとしない."]]}],
  ["c-de6","de","Un enfant pleure : « Qu'est-ce qui t'arrive ? » (どう…, familier)","","？",["どうしたの","どうした","どうかしたの","どうかした","どうしちゃったの","どうしたんだ","どうしたんだい","どうしたん","どうしたのかな","どうしちゃった","どうしちゃったのかな","どうしてしまったの","どしたの"],"Il s'est passé quelque chose : どうした.",{cell:"do|ecr",indice:"どう + する, au passé.",pieges:[["しました|(ん|の)ですか|(され|なさ)","Juste, mais poli. À un enfant : どうしたの？"],["どうしてい?る","« Comment vas-tu ? » Ici : どうしたの？"],["どうして(?!しま)","どうして : pourquoi."],["どうする|どうなる","Il s'est passé quelque chose : au passé."],["(何|なに|なん)[がか]?あった","Se dit aussi ; ici, avec どう."]]}],
  ["c-de7","de","Tu as perdu ton passeport. « Que faire ? » (どう…)","パスポートがない。","！",["どうしよう","どうしましょう","どうしようか","どうしようかな","どうする","どうしたらいい","どうすればいい","どうしたらいいの","どうすればいいの","どうしたらいいんだ","どうすればいいんだ","どうしたらいいんだろう","どうすればいいんだろう","どうしたらいいでしょう","どうすればいいでしょう","どうしたらいいですか","どうすればいいですか","どうしたらいいんですか","どうすればいいんですか","どうしようかなあ","どうしましょうか","どうしたらいいかな","どうすればいいかな","どうしたらいいのかな","どうすればいいのかな","どうしたらいいでしょうか","どうすればいいでしょうか","どうしたらいいんでしょう","どうすればいいんでしょう","どうしたらいいんでしょうか","どうすればいいんでしょうか","どうしたらいいのだろう","どうすればいいのだろう","どうしたらいいんだろうか","どうすればいいんだろうか","どうしたものか"],"Pris au dépourvu : どうしよう.",{nuance:1,cell:"do|ecr",indice:"どう + する, au volitif.",pieges:[["どうした$|どうしたの","« Qu'est-ce qui t'arrive ? » Que faire : どうしよう."],["どうして$","どうして : pourquoi."]]}],
  ["c-de8","de","Au restaurant, une collègue propose la table près de la fenêtre. « Oui, faisons ça. » (そう…, poli)","はい、","。",["そうしましょう","そうします","そうしてください","そうさせてください","そうさせていただきます","そうしましょうか","そうしたいです","そうお[願|ねが]いします","そうですね、そうしましょう","そうですね、そうします","ぜひそうしましょう","そう[致|いた]しましょう","そう[致|いた]します","そうしたいと[思|おも]います","そうしようと[思|おも]います","そうしようと[思|おも]っています"],"Dire oui à une idée : そうしましょう.",{cell:"do|ecr",indice:"そう + する, au volitif poli.",pieges:[["^(はい)?そうです$","« C'est exact. » Dire oui à une idée : そうしましょう."],["なり","そうなる : ça se passe ainsi, sans toi. Ici : する."],["そうしよう(?!と(思|おも))","Entre amis. Poli : そうしましょう."],["^お?(願|ねが)い","Au serveur, oui. À ta collègue : そうしましょう."]]}],
  /* ----- thème 7 ----- */
  ["c-pt1","pt","« Dans trois jours, c'est les vacances ! » (avec する)","あと[三日|みっか]","、[夏休|なつやす]みだ！",["したら","すれば","すると","もしたら","もすれば","もすると"],"Durée + する : une fois ce temps passé.",{cell:"pt|ecr",indice:"« Quand trois jours auront passé » : する + たら.",pieges:[["^がし|^をし|^にし","Durée + する, sans が, を ni に."],["やったら|やれば","Le temps n'agit pas : する."],["^で$|^(経|た)(ったら|てば|つと)$","Se dit aussi ; ici, avec する."]]}],
  ["c-pt2","pt","« Je vous aide ? » (humble, [手伝|てつだ]う)","","。",["お[手伝|てつだ]いしましょうか","お[手伝|てつだ]いします","お[手伝|てつだ]い[致|いた]しましょうか","お[手伝|てつだ]い[致|いた]します","お[手伝|てつだ]いしますか","お[手伝|てつだ]いしましょう","お[手伝|てつだ]いさせてください","[何|なに]かお[手伝|てつだ]いしましょうか","[何|なに]かお[手伝|てつだ]いできることはありますか","お[手伝|てつだ]いできることはありますか","[何|なに]かお[手伝|てつだ]いすることはありますか","[何|なに]かお[手伝|てつだ]いできますか","お[手伝|てつだ]いさせていただけますか","[何|なに]かお[手伝|てつだ]いいたしましょうか"],"Humble : お + radical + する.",{cell:"pt|ecr",indice:"お + [手伝|てつだ]い + する (しましょうか).",pieges:[["になり","お〜になる honore l'autre."],["^(手伝|てつだ)い?ま","Poli, mais pas humble : お〜する."],["あげ|やり","Proposer son aide de haut en bas : évite."]]}],
  ["c-pt3","pt","« Supposons qu'il pleuve demain. On fait quoi ? »","[明日|あした][雨|あめ]だ","、どうする？",["としたら","とすると","とすれば","ったら","った[場合|ばあい]","として","ったとしたら","ったとすると"],"〜としたら : on pose une hypothèse.",{nuance:1,cell:"pt|ecr",indice:"と + する, à la forme たら.",pieges:[["^したら","Il manque と : 〜としたら."],["^から","から : parce que."]]}],
  ["c-pt4","pt","« Le week-end, je lis, je fais des courses… » (poli)","[週末|しゅうまつ]は[本|ほん]を[読|よ]んだり、","。",["[買|か]い[物|もの]をしたりします","[買|か]い[物|もの]したりします","[買|か]い[物|もの]をしたりしています","[買|か]い[物|もの]したりしています","[買|か]い[物|もの]に[行|い]ったりします","[買|か]い[物|もの]に[行|い]ったりしています","[買|か]い[物|もの]に[出|で]かけたりします","[買|か]い[物|もの]に[出|で]かけたりしています","お[買|か]い[物|もの]をしたりします","お[買|か]い[物|もの]に[行|い]ったりします","[買|か]い[物|もの]をしたりして[過|す]ごします","[買|か]い[物|もの]に[行|い]ったりして[過|す]ごします"],"〜たり〜たりする : des exemples, sans ordre.",{cell:"pt|ecr",indice:"[買|か]い[物|もの]をする à la forme た + り, puis する.",pieges:[["ったり$|したり$","Il manque する à la fin."],["をします$|物します$","Deuxième たり : [買|か]い[物|もの]をしたり…"],["(を|物|もの)して","て met les actions dans l'ordre. Des exemples : たり."]]}],
  ["c-pt5","pt","« Je fais manger des légumes à mon enfant. »","[子供|こども]に[野菜|やさい]を","。",["[食|た]べさせる","[食|た]べさせます","[食|た]べさせている","[食|た]べさせています"],"Faire faire : 〜させる.",{nuance:1,cell:"pt|ecr",indice:"[食|た]べる + させる.",pieges:[["^(食|た)べ(る|ます)$","C'est toi qui mangerais."],["^する|^させる","Le verbe entier : [食|た]べ + させる."],["(食|た)べられ","Passif ou potentiel. Faire faire : させる."]]}],
  ["c-pt6","pt","« Il pleut, on n'y peut rien. » (しょう…)","[雨|あめ]だから、","。",["しょうがない","しようがない","しょうがないな","しょうがないです","しようがないです","しょうがありません","しようがありません","[仕方|しかた]がありません","[仕方|しかた]ありません","[仕方|しかた]がない","[仕方|しかた]ない","[仕方|しかた]がないです","どうしようもない","どうしようもないです","しょうがないなあ","しょうがないんです","しょうがないんだ","しょうがないでしょう","しょうがないさ","しょうがないや","[仕様|しよう]がない","[仕様|しよう]がありません","[仕方|しかた]ないです","[仕方|しかた]がないな","[仕方|しかた]ないな","[仕方|しかた]がないなあ","[仕方|しかた]がないんです","どうしようもありません","どうにもならない","どうにもできない"],"しょうがない, de しようがない : il n'y a pas moyen de faire.",{cell:"pt|ecr",indice:"しよう (« moyen de faire ») + が + ない, en plus court.",pieges:[["しょうもない","しょうもない : nul, sans intérêt."]]}],
  ["c-pt7","pt","« Ma sœur travaille comme guide. » (として, poli)","[姉|あね]はガイド","。",["として[働|はたら]いています","として[働|はたら]いているんです","として[働|はたら]いております","として[仕事|しごと]をしています","として[仕事|しごと]しています","として[勤|つと]めています","として[働|はたら]いているのです","として[勤務|きんむ]しています","として[仕事|しごと]をしております","として[仕事|しごと]をしているんです","として[活動|かつどう]しています"],"Nom + として : en tant que.",{nuance:1,cell:"pt|ecr",indice:"として + [働|はたら]く, à la forme ています.",pieges:[["^を(し|や)|^の(仕事|しごと)","ガイドをしています, ガイドの[仕事|しごと]をしています : juste aussi ; ici, avec として."],["^です","« Elle est guide. » Ici : として, puis [働|はたら]く."],["^で","で : le lieu. « Comme » : として."],["^として(働|はたら)きます","Un métier dure : 〜ています."]]}]
].map(c=>(c[5]=oral(c[5]),c)),

ordre:[
  ["o-fa1","fa","Ma mère travaille à mi-temps dans une librairie.",["[母|はは]は","[本屋|ほんや]で","パートを","して","います"],{consigne:"« Ma mère travaille à mi-temps dans une librairie. » Dans l'ordre : qui, où, quoi, verbe.",e:"Travail + をしている.",cell:"fa|ord"}],
  ["o-fa2","fa","On fait la queue devant le restaurant.",["レストランの","[前|まえ]に","[並|なら]んで","います"],{intrus:["[列|れつ]を","して"],e:"Faire la queue : [並|なら]ぶ, sans する.",cell:"fr|ord"}],
  ["o-fa3","fa","Posez vos questions au professeur.",["[質問|しつもん]は","[先生|せんせい]に","して","ください"],{consigne:"« Posez vos questions au professeur. » Commence par les questions.",intrus:["[先生|せんせい]を"],e:"À qui : に.",cell:"qu|ord"}],
  ["o-ev1","ev","J'étais dans la lune et j'ai raté ma station.",["ぼうっと","して","いて","[駅|えき]を","[乗|の]り[過|す]ごした"],{e:"ぼうっとする : être dans la lune.",cell:"et|ord"}],
  ["o-ev2","ev","J'ai attrapé un rhume et je tousse.",["[風邪|かぜ]を","ひいて","せきが","[出|で]ます"],{intrus:["して","します"],e:"[風邪|かぜ]をひく ; せきが[出|で]る.",cell:"ev|ord"}],
  ["o-se1","se","Une bonne odeur vient de la cuisine.",["[台所|だいどころ]から","いい","においが","します"],{consigne:"« Une bonne odeur vient de la cuisine. » Commence par l'endroit.",intrus:["においを"],e:"D'où : から. L'odeur : が.",cell:"se|ord"}],
  ["o-se2","se","J'ai l'impression d'avoir oublié quelque chose.",["[何|なに]か","[忘|わす]れた","ような","[気|き]が","する"],{intrus:["[気|き]に"],e:"〜ような[気|き]がする : une impression.",cell:"ki|ord"}],
  ["o-ap1","ap","Ce gâteau a la forme d'un chat.",["このケーキは","[猫|ねこ]の","[形|かたち]を","して","います"],{intrus:["[形|かたち]が","あり"],e:"Nom + の[形|かたち]をしている : avoir la forme de.",cell:"ap|ord"}],
  ["o-ap2","ap","La personne au ruban rouge est ma nièce.",["[赤|あか]いリボンを","している","[人|ひと]が","[姪|めい]","です"],{consigne:"« La personne au ruban rouge est ma nièce. » Commence par le ruban.",e:"Accessoire + をしている + nom.",cell:"ac|ord"}],
  ["o-ch1","ch","J'ai transformé la chambre en bureau.",["[寝室|しんしつ]を","[仕事部屋|しごとべや]","に","しました"],{consigne:"« J'ai transformé la chambre en bureau. » Commence par la chambre.",intrus:["なりました"],e:"AをBにする : changer A en B.",cell:"ch|ord"}],
  ["o-ch2","ch","Je prends le même plat qu'elle.",["[彼女|かのじょ]と","[同|おな]じ","ものに","します"],{intrus:["ものを"],e:"Choisir : 〜にする.",cell:"cx|ord"}],
  ["o-de1","de","J'ai décidé d'acheter un vélo.",["[自転車|じてんしゃ]を","[買|か]う","ことに","しました"],{intrus:["ことを"],e:"Verbe + ことにする.",cell:"de|ord"}],
  ["o-de2","de","J'ai essayé de dormir, mais je n'ai pas pu.",["[寝|ね]よう","と","した","けど、","[寝|ね]られなかった"],{intrus:["[寝|ね]る"],e:"Volitif + とする : tenter.",cell:"es|ord"}],
  ["o-de3","de","Que faut-il faire pour aller à la gare ?",["[駅|えき]へ","[行|い]くには、","どう","すれば","いいですか"],{intrus:["する"],e:"どうすればいい : comment faire ?",cell:"do|ord"}],
  ["o-pt1","pt","Le dimanche, je fais la lessive, la cuisine…",["[日曜日|にちようび]は","[洗濯|せんたく]したり、","[料理|りょうり]したり","します"],{consigne:"« Le dimanche, je fais la lessive, la cuisine… » Garde cet ordre.",intrus:["[料理|りょうり]して"],e:"〜たり、〜たりする : des exemples.",cell:"pt|ord"}],
  ["o-pt2","pt","J'ai fait semblant de ne pas le savoir.",["それを","[知|し]らない","ふり","を","しました"],{intrus:["ように"],e:"〜ふりをする : faire semblant.",cell:"pt|ord"}]
],

pieges:[
  ["をを","Un seul を."],
  ["するます","ます suit le radical : します."]
],

carte:{lignes:"fn",colonnes:"reg"},
genres:{remplir:0,forme:0,retour:0,sens:0,prod:0,registre:0,situation:0,transformation:0,famille:0,qcm:1,champ:1,ordre:1},
dosage:{all:{ecrire:.42,qcm:.28,nuance:.2,ordre:.1}},

generateurs:[G_FAIRE,G_FAIRE_Q,G_DOUBLE,G_QUI,G_ACCIDENT,G_ETAT,G_SENS,G_SENS_Q,G_KI,G_KI_E,G_PORTER,G_PORTER_Q,G_TRAIT,G_TRAIT_Q,G_CHANGER,G_CHANGER_Q,G_FORMULE,G_DECIDER,G_DECIDER_Q,G_DOU,G_PRIX,G_SERVICE,G_SERVICE_Q]

};
