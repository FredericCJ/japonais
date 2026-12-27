// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* =====================================================================
   Données : mots interrogatifs + か / も / でも (N5).
   Les phrases-cadres (CADRES) donnent le lexique : une entrée « か » et
   une entrée « も » par cadre, chacune avec sa phrase française.
   Les gabarits sont fabriqués par programme à partir des cadres.
   Notation des furigana : [漢字|かな]. Format : templates/grammaire/README.md.
   ===================================================================== */

/* ---- mots interrogatifs et composés ---- */
const IQ={D:"[誰|だれ]",N:"[何|なに]",W:"どこ",I:"いつ",R:"どれ",C:"どちら"};
const IQ_FR={D:"[誰|だれ]",N:"[何|なに]",W:"どこ",I:"いつ",R:"どれ",C:"どちら"};
const PA_ID={"が":"ga","を":"wo","に":"ni","と":"to","へ":"he","で":"de","":"0"};
const PA_TAG={"が":"1","を":"2","に":"3","と":"4","へ":"5","で":"6","":"0"};
const TOMBE=p=>p==="が"||p==="を"||p==="";
// か : la particule vient après (が, を tombent)
function KA(q,pa,reg){
  const b=IQ[q];
  if(TOMBE(pa)){const l=[b+"か"];if(pa) l.push(b+"か"+pa);if(q==="N"&&reg==="f") l.push("なんか");return l;}
  const l=[b+"か"+pa];
  if(q==="W"&&(pa==="に"||pa==="へ")) l.push(b+"か",b+"か"+(pa==="に"?"へ":"に"));
  return l;
}
// も : la particule vient avant (が, を tombent)
function MO(q,pa,reg){
  const b=IQ[q];
  if(TOMBE(pa)){const l=[b+"も"];if(q==="N"&&reg==="f") l.push("なんにも");return l;}
  const l=[b+pa+"も"];
  if(q==="W"&&(pa==="に"||pa==="へ")) l.push(b+(pa==="に"?"へ":"に")+"も");
  return l;
}
// でも : la particule vient avant (が, を tombent ; で ne se double pas)
function DE(q,pa){
  const b=q==="N"?"[何|なん]":IQ[q];
  if(TOMBE(pa)||pa==="で") return [b+"でも"];
  const l=[b+pa+"でも"];if(q==="W") l.push(b+"でも");return l;
}
// question ouverte (mot interrogatif + particule)
function OUVERT(q,pa){return IQ[q]+(pa||(q==="N"?"を":"が"));}

/* ---- formes du verbe ---- */
const VQ={ // question
  p:{R:["{I}ますか"],P:["{I}ましたか"]},
  f:{R:["{DIC}","{DIC}の"],P:["{TA}","{TA}の"]}};
const VNEG={ // négatif (ているの variantes seulement pour les actions)
  p:{R:["{I}ません"],P:["{I}ませんでした"],PA:["{TE}いません"]},
  f:{R:["{A}ない"],P:["{A}なかった"],PA:["{TE}ない","{TE}いない"]}};
const VAFF={p:{R:"{I}ます",P:"{I}ました"},f:{R:"{DIC}",P:"{TA}"}};
const VLAB={K:{p:{R:"〜ますか",P:"〜ましたか"},f:{R:"forme simple ?",P:"forme en た ?"}},
            M:{p:{R:"〜ません",P:"〜ませんでした"},f:{R:"〜ない",P:"〜なかった"}}};
const VHOW={K:{p:{R:"Verbe : radical en i + ますか.",P:"Verbe : radical en i + ましたか."},f:{R:"Verbe : forme du dictionnaire, intonation montante.",P:"Verbe : forme en た, intonation montante."}},
            M:{p:{R:"Verbe au négatif poli : radical en i + ません.",P:"Verbe au passé négatif poli : radical en i + ませんでした (ou て + いません)."},f:{R:"Verbe au négatif : forme ない.",P:"Verbe au passé négatif : forme なかった (ou て + ない)."}}};
const MOT_FR={D:"quelqu'un",N:"quelque chose",W:"quelque part"},NEG_FR={D:"personne",N:"rien",W:"nulle part"};
function howKA(q,pa){
  const b=IQ_FR[q];
  if(TOMBE(pa)) return b+" + か = "+MOT_FR[q]+". "+pa+" disparaît après か.";
  return b+" + か + "+pa+" : la particule "+pa+" reste et se place APRÈS か"+(q==="W"&&pa!=="で"?" (à l'oral, elle tombe souvent)":"")+".";
}
function howMO(q,pa){
  const b=IQ_FR[q];
  if(TOMBE(pa)) return b+" + も = "+NEG_FR[q]+". "+pa+" disparaît, も prend sa place.";
  return b+" + "+pa+" + も = "+NEG_FR[q]+" : la particule "+pa+" se place AVANT も.";
}
const croix=(a,b)=>a.flatMap(x=>b.map(y=>x+y));
// options de QCM sans doublon (la première, la bonne, est gardée)
const uniq=o=>{const vu=new Set();return o.filter(x=>{const t=Array.isArray(x)?x[0]:x;if(vu.has(t)) return false;vu.add(t);return true;});};

/* ---- phrases-cadres ----
   [mot, particule, contexte, verbe, classe, temps (P passé, R présent), S état / A action,
    phrase « か » en français, phrase « も » en français (null : か seulement)] */
const CADRES=[
  ["N","を","[朝|あさ]、","[食|た]べる","i","P","A","Tu as mangé quelque chose ce matin ?","Je n'ai rien mangé ce matin."],
  ["N","を","[昨日|きのう]、","[買|か]う","g","P","A","Tu as acheté quelque chose hier ?","Je n'ai rien acheté hier."],
  ["N","を","[週末|しゅうまつ]、","する","s","P","A","Tu as fait quelque chose ce week-end ?","Je n'ai rien fait ce week-end."],
  ["N","を","","[飲|の]む","g","R","A","Tu bois quelque chose ?","Je ne bois rien."],
  ["N","を","[先生|せんせい]は","[言|い]う","g","P","A","Le professeur a dit quelque chose ?","Le professeur n'a rien dit."],
  ["N","を","[昨日|きのう]の[夜|よる]、","[見|み]る","i","P","A","Tu as regardé quelque chose hier soir ?","Je n'ai rien regardé hier soir."],
  ["N","を","[今日|きょう]、[学校|がっこう]で","[習|なら]う","g","P","A","Tu as appris quelque chose à l'école aujourd'hui ?","Je n'ai rien appris à l'école aujourd'hui."],
  ["N","を","[晩|ばん]ご[飯|はん]に","[作|つく]る","g","P","A","Tu as préparé quelque chose pour le dîner ?","Je n'ai rien préparé pour le dîner."],
  ["N","を","かばんに","[入|い]れる","i","P","A","Tu as mis quelque chose dans le sac ?","Je n'ai rien mis dans le sac."],
  ["N","を","[田中|たなか]さんに","もらう","g","P","A","Tu as reçu quelque chose de Tanaka ?","Je n'ai rien reçu de Tanaka."],
  ["N","を","[彼|かれ]に","[聞|き]く","g","P","A","Tu lui as demandé quelque chose ?","Je ne lui ai rien demandé."],
  ["N","を","[休|やす]みの[日|ひ]は","する","s","R","A","Tu fais quelque chose pendant tes jours de repos ?","Je ne fais rien pendant mes jours de repos."],
  ["N","を","[夜|よる]は","[食|た]べる","i","R","A","Le soir, tu manges quelque chose ?","Le soir, je ne mange rien."],
  ["N","が","[冷蔵庫|れいぞうこ]に","ある","g","R","S","Il y a quelque chose dans le frigo ?","Il n'y a rien dans le frigo."],
  ["N","が","[箱|はこ]の[中|なか]に","ある","g","R","S","Il y a quelque chose dans la boîte ?","Il n'y a rien dans la boîte."],
  ["N","が","[机|つくえ]の[上|うえ]に","ある","g","P","S","Il y avait quelque chose sur le bureau ?","Il n'y avait rien sur le bureau."],
  ["N","が","[昨日|きのう]、","[起|お]きる","i","P","A","Il s'est passé quelque chose hier ?","Il ne s'est rien passé hier."],
  ["D","が","[部屋|へや]に","いる","i","R","S","Il y a quelqu'un dans la pièce ?","Il n'y a personne dans la pièce."],
  ["D","が","[昨日|きのう]、","[来|く]る","k","P","A","Quelqu'un est venu hier ?","Personne n'est venu hier."],
  ["D","が","[教室|きょうしつ]に","いる","i","P","S","Il y avait quelqu'un dans la salle de classe ?","Il n'y avait personne dans la salle de classe."],
  ["D","が","[電話|でんわ]に","[出|で]る","i","P","A","Quelqu'un a répondu au téléphone ?","Personne n'a répondu au téléphone."],
  ["D","が","パーティーに","[来|く]る","k","P","A","Quelqu'un est venu à la fête ?","Personne n'est venu à la fête."],
  ["D","が","[家|いえ]に","いる","i","R","S","Il y a quelqu'un à la maison ?","Il n'y a personne à la maison."],
  ["D","に","[駅|えき]で","[会|あ]う","g","P","A","Tu as croisé quelqu'un à la gare ?","Je n'ai croisé personne à la gare."],
  ["D","に","このことを","[話|はな]す","g","P","A","Tu as parlé de ça à quelqu'un ?","Je n'en ai parlé à personne."],
  ["D","に","[道|みち]を","[聞|き]く","g","P","A","Tu as demandé le chemin à quelqu'un ?","Je n'ai demandé le chemin à personne."],
  ["D","に","[昨日|きのう]、","[電話|でんわ]する","s","P","A","Tu as téléphoné à quelqu'un hier ?","Je n'ai téléphoné à personne hier."],
  ["D","に","この[写真|しゃしん]を","[見|み]せる","i","P","A","Tu as montré cette photo à quelqu'un ?","Je n'ai montré cette photo à personne."],
  ["D","と","[週末|しゅうまつ]、","[出|で]かける","i","P","A","Tu es sorti avec quelqu'un ce week-end ?","Je ne suis sorti avec personne ce week-end."],
  ["D","と","[昼|ひる]ご[飯|はん]を","[食|た]べる","i","P","A","Tu as déjeuné avec quelqu'un ?","Je n'ai déjeuné avec personne."],
  ["D","と","パーティーで","[話|はな]す","g","P","A","Tu as parlé avec quelqu'un à la fête ?","Je n'ai parlé avec personne à la fête."],
  ["D","と","[明日|あした]、","[会|あ]う","g","R","A","Tu vois quelqu'un demain ?","Je ne vois personne demain."],
  ["W","に","[週末|しゅうまつ]、","[行|い]く","g","P","A","Tu es allé quelque part ce week-end ?","Je ne suis allé nulle part ce week-end."],
  ["W","に","[明日|あした]、","[行|い]く","g","R","A","Tu vas quelque part demain ?","Je ne vais nulle part demain."],
  ["W","に","[今日|きょう]は","[出|で]かける","i","R","A","Tu sors quelque part aujourd'hui ?","Je ne sors nulle part aujourd'hui."],
  ["W","に","[辞書|じしょ]は","ある","g","R","S","Il y a un dictionnaire quelque part ?","Il n'y a de dictionnaire nulle part."],
  ["W","に","[財布|さいふ]は","ある","g","P","S","Le portefeuille, il était quelque part ?","Le portefeuille n'était nulle part."],
  ["W","に","[鍵|かぎ]は","ある","g","P","S","Les clés, elles étaient quelque part ?","Les clés n'étaient nulle part."],
  ["W","へ","[夏休|なつやす]みに","[行|い]く","g","P","A","Tu es parti quelque part pendant les vacances d'été ?","Je ne suis parti nulle part pendant les vacances d'été."],
  ["W","へ","[日曜日|にちようび]に","[出|で]かける","i","P","A","Tu es sorti quelque part dimanche ?","Je ne suis sorti nulle part dimanche."],
  ["W","で","[前|まえ]に","[会|あ]う","g","P","A","On s'est déjà vus quelque part ?",null],
  ["W","で","この[歌|うた]を","[聞|き]く","g","P","A","Tu as entendu cette chanson quelque part ?",null],
  ["W","で","[昼|ひる]ご[飯|はん]を","[食|た]べる","i","R","A","On déjeune quelque part ?",null],
  ["W","で","[少|すこ]し","[休|やす]む","g","R","A","On fait une pause quelque part ?",null]
];

/* lexique : une entrée par cadre et par forme (K = か, M = も) */
const LEX=[];
CADRES.forEach((c,i)=>{
  const [q,pa,avant,mot,cl,tps,st,fk,fm]=c,base={avant,mot,cl,q,pa,tps,st,fk,fm,cadre:i};
  LEX.push(Object.assign({},base,{T:"K",fr:fk,tags:"K"+q+PA_TAG[pa]+tps+st}));
  if(fm) LEX.push(Object.assign({},base,{T:"M",fr:fm,tags:"M"+q+PA_TAG[pa]+tps+st}));
});

/* pièges ciblés */
const PIEGES_K=[
  ["(誰|だれ|何|なに|なん|どこ)(が|を|に|と|へ|で)?でも","でも = « n'importe… ». Ici on veut « quelque… » : か."],
  ["(誰|だれ|何|なに|どこ)(が|を|に|と|へ|で)?も","も (avec un verbe négatif) = « personne, rien, nulle part ». Ici on veut « quelque… » : か."],
  ["(誰|だれ|どこ)(に|と|へ|で)か","Avec か, la particule vient APRÈS : 誰かに, 誰かと, どこかで. (Avec も, c'est l'inverse.)"],
  ["(誰|だれ|何|なに|どこ)(?!か)","Sans か, le mot reste une vraie question (« qui ? », « quoi ? », « où ? »). Pour « quelqu'un, quelque chose, quelque part », colle か."]
];
const PIEGES_M=[
  ["(誰|だれ|何|なに|なん|どこ)(に|と|へ)?か","か = « quelque… ». Pour « personne, rien, nulle part » : も + verbe négatif."],
  ["(誰|だれ|何|なに|なん|どこ)(に|と|へ)?でも","でも = « n'importe… » et va avec un verbe affirmatif. Ici : も."],
  ["(誰|だれ|どこ)も(に|と|へ)","La particule se place AVANT も : 誰にも, 誰とも, どこにも."],
  ["(何|なに|誰|だれ)をも|(何|なに|誰|だれ)がも","が et を disparaissent devant も : 何も, 誰も."],
  ["どこも","Il manque に : どこにも (どこへも). À l'oral on entend どこも行かない, mais retiens どこにも."],
  ["^(?!.*(ない|なかった|ません|ませんでした)$)","Avec も, le verbe doit être NÉGATIF : 何も食べません, jamais 何も食べます."]
];
const PIEGES_MD3=[["(誰|だれ)も(?!に)","Ce verbe se construit avec に (à quelqu'un) : 誰にも, avec に avant も."]];
const PIEGES_MD4=[["(誰|だれ)も(?!と)","« Avec personne » : 誰とも, avec と avant も."]];

/* gabarits fabriqués à partir des cadres */
const GABARITS=[];
(function(){
  const vus=new Set();
  LEX.forEach(W=>{
    const key=W.T+W.q+PA_TAG[W.pa]+W.tps+W.st;if(vus.has(key)) return;vus.add(key);
    ["p","f"].forEach(reg=>{
      const comp=W.T==="K"?KA(W.q,W.pa,reg):MO(W.q,W.pa,reg);
      const verbes=W.T==="K"?VQ[reg][W.tps]:VNEG[reg][W.tps].concat(W.tps==="P"&&W.st==="A"?VNEG[reg].PA:[]);
      const tous=croix(comp,verbes);
      const pieges=W.T==="K"?PIEGES_K:PIEGES_M.concat(W.q==="D"&&W.pa==="に"?PIEGES_MD3:W.q==="D"&&W.pa==="と"?PIEGES_MD4:[]);
      GABARITS.push([W.T+W.q+"-"+PA_ID[W.pa]+"-"+W.tps+W.st+"-"+reg, W.T==="K"?"ka":"mo", (W.T==="K"?"ka-":"mo-")+W.q, reg,
        VLAB[W.T][reg][W.tps], tous[0], (W.T==="K"?howKA(W.q,W.pa):howMO(W.q,W.pa))+" "+VHOW[W.T][reg][W.tps], "{fr}",
        {strict:true,exige:key,variantes:tous.slice(1),pieges,sens:false,retour:false,
         usage:reg==="f"?"Entre amis, en famille.":"Avec des collègues, des inconnus, au magasin."}]);
    });
  });
})();

/* « n'importe… » : [mot, particule, avant, après, sens] */
const CADRES_DE=[
  ["N","を","","[食|た]べます。","Je mange de tout."],
  ["D","が","この[仕事|しごと]は","できます。","N'importe qui peut faire ce travail."],
  ["I","","","[電話|でんわ]してください。","Appelle-moi quand tu veux."],
  ["W","で","[東京|とうきょう]なら","[買|か]えます。","À Tokyo, on peut l'acheter n'importe où."],
  ["R","","","いいですよ。","N'importe lequel, ça va (parmi plusieurs)."],
  ["C","","コーヒーと[紅茶|こうちゃ]、","いいです。","Café ou thé, l'un ou l'autre me va."],
  ["N","を","[困|こま]ったときは、","[聞|き]いてください。","Si tu as un souci, demande-moi n'importe quoi."],
  ["D","と","[彼女|かのじょ]は","すぐ[友達|ともだち]になれます。","Elle se fait vite amie avec n'importe qui."],
  ["W","に","コンビニは","あります。","Il y a des konbini partout."],
  ["I","","[週末|しゅうまつ]なら","[大丈夫|だいじょうぶ]です。","Le week-end, n'importe quand me convient."],
  ["N","を","この[犬|いぬ]は","[食|た]べます。","Ce chien mange n'importe quoi."],
  ["D","が","この[公園|こうえん]は","[入|はい]れます。","N'importe qui peut entrer dans ce parc."],
  ["W","","","[座|すわ]ってください。","Asseyez-vous où vous voulez."],
  ["N","が","","いいです。","N'importe quoi, ça me va."],
  ["R","","この[中|なか]から","[選|えら]んでください。","Choisis n'importe lequel parmi ceux-ci."],
  ["C","","[月曜|げつよう]と[火曜|かよう]、","[行|い]けます。","Lundi ou mardi : je peux venir l'un ou l'autre jour."],
  ["I","","","[遊|あそ]びに[来|き]てください。","Viens me voir quand tu veux."],
  ["D","が","この[漢字|かんじ]は","[読|よ]めます。","N'importe qui peut lire ce kanji."]
];
const LIGNE={D:"D",N:"N",W:"W",I:"I",R:"R",C:"R"};
const SUF_WHY={
  ka:"か = « quelque… » : un seul élément indéterminé.",
  mo:"も + verbe négatif = « aucun » ; avec un verbe affirmatif, « tous, les deux, partout, toujours ».",
  de:"でも = « n'importe… », sans exception, avec un verbe affirmatif."};

export default {

page:{
  id:"indefinis-n5",
  niveau:"N5",
  kanjiConnus:"",
  mur:40,
  libelleForme:"Forme du verbe"
},

themes:[
  ["ka","〜か · quelque…",1],
  ["mo","〜も · personne, rien",2],
  ["de","〜でも · n'importe…",3],
  ["pa","Particules et politesse",5]
],

// lignes de la carte de maîtrise : un composé par ligne
fonctions:{
  "ka-D":["[誰|だれ]か","« quelqu'un » ([誰|だれ]か)",null],
  "mo-D":["[誰|だれ]も〜ない","« personne » ([誰|だれ]も + négatif)",null],
  "de-D":["[誰|だれ]でも","« n'importe qui » ([誰|だれ]でも)",null],
  "ka-N":["[何|なに]か","« quelque chose » ([何|なに]か)",null],
  "mo-N":["[何|なに]も〜ない","« rien » ([何|なに]も + négatif)",null],
  "de-N":["[何|なん]でも","« n'importe quoi » ([何|なん]でも)",null],
  "ka-W":["どこか","« quelque part » (どこか)",null],
  "mo-W":["どこにも〜ない","« nulle part » (どこにも + négatif)",null],
  "de-W":["どこでも","« n'importe où » (どこでも)",null],
  "ka-I":["いつか","« un jour » (いつか)",null],
  "mo-I":["いつも · [一度|いちど]も","« toujours » et « jamais »",null],
  "de-I":["いつでも","« n'importe quand » (いつでも)",null],
  "ka-R":["どれか · どちらか","« l'un d'eux »",null],
  "mo-R":["どれも · どちらも","« aucun » ou « tous »",null],
  "de-R":["どれでも · どちらでも","« n'importe lequel »",null]
},

lexique:LEX,

gabarits:GABARITS,

variantes:{},
transformations:[],
situations:[],

// QCM rédigés : [id, thème, question, [bonne, fausses…], rappel, options]
qcm:[
  /* ---- 〜か ---- */
  ["h-ka1","ka","「[誰|だれ]か[来|き]ましたか。」 attend quelle réponse ?",["はい、[田中|たなか]さんが[来|き]ました。",["[田中|たなか]さんです。","C'est la réponse à 「[誰|だれ]が[来|き]ましたか」 (« qui ? »)."],["いいえ、[誰|だれ]か[来|き]ませんでした。","Pour « personne », c'est [誰|だれ]も + négatif."],["はい、[誰|だれ]も[来|き]ました。","も interrogatif + verbe affirmatif : impossible."]],"Question avec か = question fermée : on répond はい ou いいえ, puis on précise.",{nuance:true,cell:"ka-D|p"}],
  ["h-ka2","ka","« Je voudrais boire quelque chose de froid. »",["[何|なに]か[冷|つめ]たいものが[飲|の]みたいです。",["[何|なに]が[冷|つめ]たいものを[飲|の]みたいですか。","C'est une question (« qu'est-ce que… ? »), et elle est mal construite."],["[何|なに]も[冷|つめ]たいものが[飲|の]みたいです。","も + affirmatif : impossible."],["[冷|つめ]たい[何|なに]かが[飲|の]みたいです。","L'adjectif ne se place pas devant [何|なに]か : [何|なに]か + adjectif + もの."]],"[何|なに]か + adjectif + もの = « quelque chose de… ».",{cell:"ka-N|p"}],
  ["h-ka3","ka","Tu appelles à l'aide n'importe qui autour de toi (familier).",["[誰|だれ]か[手伝|てつだ]って！",["[誰|だれ]が[手伝|てつだ]って！","[誰|だれ]が = « qui ? » : ce n'est pas un appel."],["[誰|だれ]も[手伝|てつだ]って！","も appelle un verbe négatif."],["[誰|だれ]でも[手伝|てつだ]わない！","« N'importe qui n'aide pas » : ne veut rien dire."]],"[誰|だれ]か = quelqu'un, une personne indéterminée.",{cell:"ka-D|f"}],
  ["h-ka4","ka","« Demander à quelqu'un » : où se place に ?",["[誰|だれ]かに[聞|き]く",["[誰|だれ]にか[聞|き]く","Avec か, la particule vient après."],"[誰|だれ]か[聞|き]くに","に[誰|だれ]か[聞|き]く"],"Avec か, la particule vient après : [誰|だれ]かに. Avec も, elle vient avant : [誰|だれ]にも.",{cell:"ka-D|p"}],
  ["h-ka5","ka","「いつか[日本|にほん]に[住|す]みたいです。」 veut dire :",["Un jour, je voudrais vivre au Japon.",["Je veux toujours vivre au Japon.","Ce serait いつも."],["Quand est-ce que je veux vivre au Japon ?","Ce serait いつ, sans か."],["Je voudrais vivre au Japon n'importe quand.","Ce serait いつでも."]],"いつか = un jour (vague). いつも = toujours. いつでも = n'importe quand.",{nuance:true,cell:"ka-I|p"}],
  ["h-ka6","ka","Devant trois gâteaux : « Choisis-en un. »",["どれか[一|ひと]つ[選|えら]んでください。",["どちらか[一|ひと]つ[選|えら]んでください。","どちら : seulement pour deux choix."],["どれも[一|ひと]つ[選|えら]んでください。","どれも = tous, ou aucun avec un négatif."],["どれが[一|ひと]つ[選|えら]んでください。","どれが = « lequel ? » : question ouverte."]],"どれか : l'un d'entre eux, parmi trois ou plus.",{nuance:true,cell:"ka-R|p"}],
  ["h-ka7","ka","Entre le thé et le café : « Choisis l'un des deux. »",["どちらか[選|えら]んでください。",["どれか[選|えら]んでください。","どれ : trois choix ou plus."],["どちらも[選|えら]んでください。","どちらも = les deux."],["どちらが[選|えら]んでください。","どちらが = « lequel ? »."]],"どちらか (familier どっちか) : l'un des deux.",{nuance:true,cell:"ka-R|p"}],
  ["h-ka8","ka","Un vendeur te dit 「[何|なに]かお[探|さが]しですか。」 Il demande :",["Vous cherchez quelque chose ?",["Qu'est-ce que vous cherchez ?","Ce serait [何|なに]をお[探|さが]しですか."],"Vous ne cherchez rien ?","Vous cherchez n'importe quoi ?"],"[何|なに]か + question = « quelque chose ? », question fermée. Formule fixe des magasins.",{nuance:true,cell:"ka-N|pp"}],
  ["h-ka9","ka","Tu entres dans un bureau vide. Que dis-tu ?",["すみません、どなたかいらっしゃいますか。",["[誰|だれ]かいる？","Familier : pas avec des inconnus."],["すみません、どなたがいらっしゃいますか。","どなたが = « qui est là ? » : tu ne sais même pas s'il y a quelqu'un."],["すみません、どなたもいらっしゃいますか。","も + affirmatif : impossible ici."]],"どなたか = quelqu'un (poli), いらっしゃる = être là (respectueux).",{nuance:true,cell:"ka-D|pp"}],
  ["h-ka10","ka","Dans 「なんか[疲|つか]れた。」, なんか veut dire :",["un mot de remplissage : « je suis un peu crevé, genre »","« quelque chose est fatigué »","« rien n'est fatigué »","« pourquoi suis-je fatigué ? »"],"なんか est familier : « quelque chose », ou simple remplissage (« genre, un peu »).",{nuance:true,cell:"ka-N|f"}],
  ["h-ka11","ka","Une seule phrase est correcte :",["どこかで[会|あ]いましたか。",["どこでか[会|あ]いましたか。","Avec か, で se place après : どこかで."],["どこかを[会|あ]いましたか。","[会|あ]う ne prend pas を."],["どこもで[会|あ]いましたか。","も + question affirmative : impossible."]],"Avec か, la particule (ici で, lieu d'action) se place après : どこかで.",{cell:"ka-W|p"}],
  ["h-ka12","ka","「[質問|しつもん]がいくつかあります。」",["J'ai quelques questions.",["Combien de questions avez-vous ?","Ce serait いくつありますか, sans か."],"Je n'ai aucune question.","J'ai toutes les questions."],"いくつか = quelques-uns (いくつ = combien).",{cell:"ka-N|p"}],
  ["h-ka13","ka","« Et si on allait quelque part ce week-end ? »",["[週末|しゅうまつ]、どこか[行|い]きませんか。",["[週末|しゅうまつ]、どこに[行|い]きませんか。","« Où est-ce qu'on ne va pas ? » : ne veut rien dire."],["[週末|しゅうまつ]、どこにも[行|い]きませんか。","« Tu ne vas nulle part ? »"],["[週末|しゅうまつ]、どこでも[行|い]きませんか。","でも = « n'importe où » : bancal."]],"どこか(に) : quelque part. À l'oral, le に tombe souvent : どこか[行|い]きませんか.",{cell:"ka-W|p"}],
  ["h-ka14","ka","Le professeur demande poliment s'il y a des questions :",["[何|なに]か[質問|しつもん]はありますか。",["[何|なに]が[質問|しつもん]はありますか。","[何|なに]が : « qu'est-ce qui ? », mal construit."],["[何|なに]も[質問|しつもん]はありますか。","も + affirmatif : impossible."],["[何|なん]でも[質問|しつもん]はありますか。","でも ne convient pas ici."]],"[何|なに]か + nom + はありますか : « y a-t-il des… ? »",{cell:"ka-N|p"}],
  ["h-ka15","ka","「[誰|だれ]か[日本語|にほんご]が[分|わ]かる[人|ひと]はいませんか。」",["Il n'y a pas quelqu'un qui comprend le japonais ?",["Personne ne comprend le japonais.","Ce serait [誰|だれ]も[分|わ]かりません."],"Qui comprend le japonais ?","N'importe qui comprend le japonais."],"[誰|だれ]か + phrase + [人|ひと] : « quelqu'un qui… ». La question négative adoucit la demande.",{nuance:true,cell:"ka-D|p"}],

  /* ---- 〜も ---- */
  ["h-mo1","mo","« Personne n'est venu. »",["[誰|だれ]も[来|き]ませんでした。",["[誰|だれ]か[来|き]ませんでした。","か + négatif = « quelqu'un n'est pas venu »."],["[誰|だれ]も[来|き]ました。","も interrogatif exige un verbe négatif."],["[誰|だれ]でも[来|き]ませんでした。","でも = « n'importe qui » : ne va pas avec ce négatif."]],"[誰|だれ]も + verbe négatif = personne.",{cell:"mo-D|p"}],
  ["h-mo2","mo","« Je ne l'ai dit à personne. »",["[誰|だれ]にも[言|い]いませんでした。",["[誰|だれ]もに[言|い]いませんでした。","La particule se place avant も."],["[誰|だれ]も[言|い]いませんでした。","Sans に, [誰|だれ] devient le sujet : « personne ne l'a dit »."],["[誰|だれ]かに[言|い]いました。","= « je l'ai dit à quelqu'un »."]],"[言|い]う se construit avec に (dire à) : [誰|だれ]にも, に avant も.",{nuance:true,cell:"mo-D|p"}],
  ["h-mo3","mo","「いつも[朝|あさ]ご[飯|はん]を[食|た]べません。」 veut dire :",["D'habitude, je ne prends pas de petit-déjeuner.",["Je n'ai jamais pris de petit-déjeuner de ma vie.","« Jamais (une seule fois) » : [一度|いちど]も."],"Je prends toujours un petit-déjeuner.","Je ne mange rien, nulle part, le matin."],"いつも = toujours, d'habitude, même avec une négation. « Jamais » : [一度|いちど]も〜ない.",{nuance:true,cell:"mo-I|p"}],
  ["h-mo4","mo","« Je ne suis jamais allé à Kyoto. »",["[京都|きょうと]には[一度|いちど]も[行|い]ったことがありません。",["[京都|きょうと]にはいつも[行|い]ったことがありません。","いつも = toujours : ne marche pas ici."],["[京都|きょうと]にはいつか[行|い]ったことがありません。","いつか = un jour."],["[京都|きょうと]には[何|なに]も[行|い]ったことがありません。","[何|なに]も = rien, pas « jamais »."]],"« Jamais (pas une seule fois) » = [一度|いちど]も + négatif.",{nuance:true,cell:"mo-I|p"}],
  ["h-mo5","mo","Un client demande s'il reste quelque chose. L'employé répond, très poliment, qu'il ne reste rien :",["[申|もう]し[訳|わけ]ございません、[何|なに]もございません。",["すみません、[何|なに]もない。","Familier : jamais face à un client."],["[何|なに]もありませんよ。","Poli, mais よ sonne familier et un peu sec face à un client."],["[申|もう]し[訳|わけ]ございません、[何|なに]かございません。","か + négatif ne veut pas dire « rien »."]],"Très poli : [何|なに]もございません (ございます = ある, très poli).",{nuance:true,cell:"mo-N|pp"}],
  ["h-mo6","mo","Fin de réunion : 「[何|なに]か[質問|しつもん]はありますか。」 Ta réponse la plus naturelle :",["いいえ、[特|とく]にありません。",["[別|べつ]に。","Familier et peut sembler froid : jamais en réunion."],["いいえ、[何|なに]かありません。","か + négatif ne veut pas dire « rien »."],["はい、[何|なに]もありません。","はい + « rien » : incohérent."]],"[特|とく]に〜ない : « rien de particulier ». Réponse polie et douce.",{nuance:true,cell:"mo-N|p"}],
  ["h-mo7","mo","« Je ne suis allé nulle part. »",["どこにも[行|い]きませんでした。",["どこもに[行|い]きませんでした。","に se place avant も : どこにも."],["どこか[行|い]きませんでした。","か = quelque part."],["どこにも[行|い]きました。","も appelle un verbe négatif."]],"どこ + に + も + verbe négatif = nulle part.",{cell:"mo-W|p"}],
  ["h-mo8","mo","「どこも[高|たか]いです。」 veut dire :",["C'est cher partout.",["Ce n'est cher nulle part.","Il faudrait un négatif : どこも[高|たか]くない."],"C'est cher quelque part.","Où est-ce cher ?"],"どこも + affirmatif = partout. Avec un négatif : nulle part.",{nuance:true,cell:"mo-W|p"}],
  ["h-mo9","mo","「どれも[好|す]きじゃないです。」",["Je n'en aime aucun.","Je les aime tous.","J'en aime un.","Lequel aimes-tu ?"],"どれも + négatif = aucun (parmi trois ou plus).",{cell:"mo-R|p"}],
  ["h-mo10","mo","「どちらもおいしいです。」",["Les deux sont bons.",["Aucun des deux n'est bon.","Il faudrait un négatif : おいしくないです."],"L'un des deux est bon.","Lequel est bon ?"],"どちらも + affirmatif = les deux ; + négatif = aucun des deux.",{nuance:true,cell:"mo-R|p"}],
  ["h-mo11","mo","「[誰|だれ]もが[知|し]っている。」",["Tout le monde le sait.",["Personne ne le sait.","Il faudrait un négatif : [誰|だれ]も[知|し]らない."],"Quelqu'un le sait.","Qui le sait ?"],"[誰|だれ]もが + affirmatif (plutôt écrit) = tout le monde.",{nuance:true,cell:"mo-D|p"}],
  ["h-mo12","mo","Ton ami : 「どうしたの？」 Tu réponds « Ce n'est rien » :",["ううん、[何|なん]でもない。",["ううん、[何|なに]もない。","= « il n'y a rien » (constat d'absence)."],["ううん、[何|なに]かない。","Ne veut rien dire ici."],["ううん、[何|なに]もある。","も interrogatif + affirmatif : impossible."]],"[何|なん]でもない : expression figée, « ce n'est rien ».",{nuance:true,cell:"de-N|f"}],
  ["h-mo13","mo","Une de ces phrases est fausse. Laquelle ?",["[何|なに]も[買|か]いました。","[何|なに]も[買|か]いませんでした。","[何|なに]か[買|か]いました。","[何|なん]でも[買|か]えます。"],"[何|なに]も + verbe affirmatif n'existe pas. Pour « tout » : [全部|ぜんぶ] ou [何|なん]でも.",{cell:"mo-N|p"}],
  ["h-mo14","mo","« Je n'ai parlé avec personne. »",["[誰|だれ]とも[話|はな]しませんでした。",["[誰|だれ]もと[話|はな]しませんでした。","と se place avant も."],["[誰|だれ]かと[話|はな]しませんでした。","« Je n'ai pas parlé avec quelqu'un » : pas une négation totale."],["[誰|だれ]とも[話|はな]しました。","も appelle un verbe négatif."]],"« Avec personne » : [誰|だれ] + と + も + négatif.",{cell:"mo-D|p"}],
  ["h-mo15","mo","Laquelle est familière et insistante (« rien de rien ») ?",["なんにも[知|し]らないよ。",["[何|なに]もございません。","Très poli, pas familier."],["[何|なに]も[知|し]りません。","Poli et neutre."],["[何|なに]か[知|し]らないよ。","か + négatif : pas « rien »."]],"なんにも : forme orale et insistante de [何|なに]も.",{nuance:true,cell:"mo-N|f"}],
  ["h-mo16","mo","Pour des personnes : « Il n'y avait personne. »",["[誰|だれ]もいませんでした。",["[誰|だれ]もありませんでした。","ある sert pour les choses. Pour les personnes et les animaux : いる."],["[誰|だれ]かいませんでした。","か + négatif : pas « personne »."],["[誰|だれ]もいました。","も appelle un verbe négatif."]],"Personnes : いる → [誰|だれ]もいない. Choses : ある → [何|なに]もない.",{cell:"mo-D|p"}],

  /* ---- 〜でも ---- */
  ["h-de1","de","« Je mange de tout. »",["[何|なん]でも[食|た]べます。",["[何|なに]も[食|た]べます。","も + affirmatif : impossible."],["[何|なに]か[食|た]べます。","= « je mange quelque chose »."],["[何|なに]も[食|た]べません。","= « je ne mange rien »."]],"[何|なん]でも + affirmatif = tout, sans exception.",{cell:"de-N|p"}],
  ["h-de2","de","Un ami : 「[昼|ひる]ご[飯|はん]、[何|なに]がいい？」 Réponse souple et sympathique :",["[何|なん]でもいいよ。ラーメンはどう？",["[何|なん]でもいい。","Correct, mais seul, il peut sembler indifférent."],["[何|なに]もいいよ。","も + affirmatif : impossible."],["[何|なに]かいいよ。","Ne veut rien dire ici."]],"[何|なん]でもいい + une proposition : souple, sans paraître indifférent.",{nuance:true,cell:"de-N|f"}],
  ["h-de3","de","Au restaurant, le chef te demande ce que tu veux. La réponse la plus polie et positive :",["お[任|まか]せします。",["[何|なん]でもいい。","Familier, et sonne indifférent."],["[何|なに]もいいです。","も + affirmatif : impossible."],["どれでもいいよ。","Familier."]],"お[任|まか]せします : « je vous laisse choisir », montre de la confiance.",{nuance:true,cell:"de-N|pp"}],
  ["h-de4","de","« Appelle-moi quand tu veux. »",["いつでも[電話|でんわ]してください。",["いつも[電話|でんわ]してください。","= « appelle-moi tout le temps »."],["いつか[電話|でんわ]してください。","= « appelle-moi un jour »."],["いつに[電話|でんわ]してください。","いつ ne prend pas に."]],"いつでも = n'importe quand.",{cell:"de-I|p"}],
  ["h-de5","de","「この[仕事|しごと]は[誰|だれ]でもできます。」",["N'importe qui peut faire ce travail.","Personne ne peut faire ce travail.","Quelqu'un peut faire ce travail.","Qui peut faire ce travail ?"],"[誰|だれ]でも = n'importe qui, tout le monde.",{cell:"de-D|p"}],
  ["h-de6","de","« Il parle avec n'importe qui. » Où va と ?",["[誰|だれ]とでも[話|はな]します。",["[誰|だれ]でもと[話|はな]します。","La particule se place avant でも."],["[誰|だれ]かと[話|はな]します。","= « il parle avec quelqu'un »."],["と[誰|だれ]でも[話|はな]します。","La particule suit le mot."]],"Avec でも, la particule vient avant : [誰|だれ]とでも, どこにでも.",{cell:"de-D|p"}],
  ["h-de7","de","Un client te demande quand il peut passer. Tu l'invites chaleureusement :",["いつでもどうぞ。",["いつでもいい。","Familier et un peu sec."],["いつもどうぞ。","いつも = toujours."],["いつかどうぞ。","いつか = un jour, vague."]],"いつでもどうぞ : « quand vous voulez », invitation polie et chaleureuse.",{nuance:true,cell:"de-I|p"}],
  ["h-de8","de","Ton supérieur : 「コーヒーと[紅茶|こうちゃ]、どちらがいいですか。」 Réponse polie et formelle :",["どちらでも[結構|けっこう]です。",["どっちでもいい。","Familier."],["どちらもいいです。","= « les deux sont bien » : ne répond pas au choix."],["どちらかいいです。","Ne veut rien dire ici."]],"どちらでも[結構|けっこう]です : « l'un ou l'autre me convient », formel.",{nuance:true,cell:"de-R|pp"}],
  ["h-de9","de","Différence entre 「どちらでもいいです」 et 「どちらもいいです」 :",["« L'un ou l'autre me va » / « Les deux sont bien »","Même sens exactement","« Aucun des deux » / « Les deux »","« Lequel ? » / « L'un des deux »"],"でも = peu importe lequel. も + affirmatif = tous les deux.",{nuance:true,cell:"de-R|p"}],
  ["h-de10","de","「お[茶|ちゃ]でも[飲|の]みませんか。」 Ici, でも…",["adoucit l'invitation : « un thé, ou autre chose »","veut dire « même du thé »","veut dire « mais »","veut dire « n'importe quel thé »"],"Nom + でも dans une invitation : on propose sans insister.",{nuance:true,cell:"de-N|p"}],
  ["h-de11","de","Comment se lit 何でも ?",["なんでも","なにでも","なにも","なんも"],"[何|なん]でも se lit なんでも. [何|なに]か et [何|なに]も se lisent なにか, なにも.",{cell:"de-N|p"}],
  ["h-de12","de","« Il y a des konbini partout. »",["コンビニはどこにでもあります。",["コンビニはどこにもありません。","= « il n'y en a nulle part »."],["コンビニはどこかにあります。","= « il y en a quelque part »."],["コンビニはどこでもないです。","Ne veut rien dire ici."]],"どこにでもある : il y en a partout (に avant でも).",{cell:"de-W|p"}],
  ["h-de13","de","Annonce au public : « Tout le monde peut participer. »",["どなたでもご[参加|さんか]いただけます。",["[誰|だれ]でも[参加|さんか]できるよ。","Familier : pas pour une annonce publique."],["どなたも[参加|さんか]できません。","= « personne ne peut participer »."],["どなたかご[参加|さんか]いただけます。","= « quelqu'un peut participer »."]],"どなたでも : version polie de [誰|だれ]でも.",{nuance:true,cell:"de-D|pp"}],
  ["h-de14","de","「どこでもいいです。」",["N'importe où, ça me va.","Ce n'est bien nulle part.","Quelque part, c'est bien.","Où est-ce bien ?"],"どこでも = n'importe où.",{cell:"de-W|p"}],

  /* ---- particules et politesse ---- */
  ["h-pa1","pa","「[何|なに]か[買|か]いましたか。」 Réponse « non » correcte :",["いいえ、[何|なに]も[買|か]いませんでした。",["いいえ、[何|なに]か[買|か]いませんでした。","か + négatif ne fait pas une négation totale."],["はい、[何|なに]も[買|か]いませんでした。","はい + « rien » : incohérent."],["いいえ、[何|なん]でも[買|か]いませんでした。","でも ne va pas avec ce négatif."]],"Réponse « non » totale : いいえ + mot + も + verbe négatif.",{cell:"mo-N|p"}],
  ["h-pa2","pa","Au téléphone, poliment : « Qui êtes-vous ? »",["どちら[様|さま]ですか。",["[誰|だれ]ですか。","Brutal avec un inconnu."],["どなたかですか。","= « c'est quelqu'un ? » : ne veut rien dire."],["[誰|だれ]かですか。","Ne veut rien dire."]],"Au téléphone ou à la porte : どちら[様|さま]ですか (ou どなたですか)."],
  ["h-pa3","pa","Annonce dans un train : « Y aurait-il un médecin ? »",["どなたかお[医者|いしゃ][様|さま]はいらっしゃいませんか。",["[誰|だれ]か[医者|いしゃ]はいない？","Familier."],["どなたもお[医者|いしゃ][様|さま]はいらっしゃいません。","= « il n'y a aucun médecin »."],["どなたがお[医者|いしゃ][様|さま]ですか。","= « qui est médecin ? » : suppose qu'il y en a un."]],"どなたか + question négative polie : demande adoucie au public.",{nuance:true,cell:"ka-D|pp"}],
  ["h-pa4","pa","« Avec quelqu'un » / « avec personne » :",["[誰|だれ]かと / [誰|だれ]とも","[誰|だれ]とか / [誰|だれ]もと","[誰|だれ]かと / [誰|だれ]もと","[誰|だれ]とか / [誰|だれ]とも"],"か : la particule vient après. も : la particule vient avant.",{cell:"mo-D|p"}],
  ["h-pa5","pa","Quelles particules disparaissent derrière か, も et でも ?",["が et を","に et と","へ et で","toutes"],"が et を tombent. に, と, へ, で, から restent."],
  ["h-pa6","pa","Un ami : 「[週末|しゅうまつ]、どこか[行|い]った？」 Tu n'es allé nulle part. Réponse courte et naturelle :",["ううん、どこにも。",["ううん、どこか。","= « non, quelque part » : incohérent."],["はい、どこにも。","はい + « nulle part » : incohérent, et はい est poli."],["ううん、どこでも。","= « non, n'importe où »."]],"À l'oral familier, la réponse peut se réduire à どこにも, [誰|だれ]も, [何|なに]も.",{nuance:true,cell:"mo-W|f"}],
  ["h-pa7","pa","Un collègue : 「どちらかへお[出|で]かけですか。」 Il demande :",["Vous partez quelque part ?","Lequel des deux partez-vous ?","Vous ne partez nulle part ?","Où que vous alliez ?"],"どちらか(へ) : version polie de どこか(へ).",{nuance:true,cell:"ka-W|pp"}],
  ["h-pa8","pa","« Il y en a partout. »",["どこにでもあります。",["どこにもあります。","どこにも appelle un négatif."],["どこかにでもあります。","On ne cumule pas か et でも."],["どこでもにあります。","に se place avant でも."]],"に + でも : どこにでも.",{cell:"de-W|p"}],
  ["h-pa9","pa","「[何|なに]か[食|た]べましたか。」 Tu n'as encore rien mangé. Réponse polie la plus naturelle :",["いいえ、まだ[何|なに]も[食|た]べていません。",["いいえ、[何|なに]か[食|た]べていません。","か + négatif : pas « rien »."],["いいえ、[何|なん]でも[食|た]べていません。","でも ne va pas ici."],["いいえ、[何|なに]も[食|た]べています。","も appelle un négatif."]],"まだ + ていません : « pas encore ». [何|なに]も + négatif : rien.",{cell:"mo-N|p"}],
  ["h-pa10","pa","On sonne chez toi. Tu demandes poliment à travers la porte :",["どちら[様|さま]でしょうか。",["[誰|だれ]？","Familier, brusque."],["[誰|だれ]か？","= « quelqu'un ? »."],["どなたか？","= « quelqu'un ? »."]],"Pour demander l'identité poliment : どちら[様|さま]ですか / でしょうか.",{nuance:true}],
  ["h-pa11","pa","« Je l'ai demandé à quelqu'un » / « Je ne l'ai demandé à personne » :",["[誰|だれ]かに[聞|き]きました / [誰|だれ]にも[聞|き]きませんでした","[誰|だれ]にか[聞|き]きました / [誰|だれ]もに[聞|き]きませんでした","[誰|だれ]かに[聞|き]きました / [誰|だれ]かに[聞|き]きませんでした","[誰|だれ]に[聞|き]きましたか / [誰|だれ]も[聞|き]きました"],"か : [誰|だれ]かに. も : [誰|だれ]にも + négatif.",{cell:"mo-D|p"}],
  ["h-pa12","pa","「どなたかいらっしゃいませんか。」 est…",["une demande polie : « il n'y aurait pas quelqu'un ? »","une négation : « il n'y a personne »","une question ouverte : « qui est là ? »","un ordre : « que personne ne vienne »"],"Question négative polie = demande adoucie, pas une négation.",{nuance:true,cell:"ka-D|pp"}],
  ["h-pa13","pa","Un client demande s'il reste des places. Toutes sont prises. L'employé :",["[申|もう]し[訳|わけ]ございません、どこも[空|あ]いておりません。",["すみません、どこも[空|あ]いてない。","Familier : pas face à un client."],["[申|もう]し[訳|わけ]ございません、どこか[空|あ]いておりません。","か : « une place n'est pas libre »."],["[申|もう]し[訳|わけ]ございません、どこでも[空|あ]いております。","= « c'est libre partout »."]],"どこも (どこ sujet, sans に) + négatif : aucune place. ております : très poli.",{nuance:true,cell:"mo-W|pp"}]
],

// champs rédigés : [id, thème, consigne, avant, après, [réponses], rappel, options]
champs:[
  /* ---- 〜か ---- */
  ["c-ka1","ka","« Quelqu'un est venu. »","","[来|き]ました。",["[誰|だれ]か","[誰|だれ]かが"],"[誰|だれ] + か = quelqu'un. が tombe en général.",{cell:"ka-D|p",pieges:[["(誰|だれ)が$","[誰|だれ]が = « qui ? ». Pour « quelqu'un » : [誰|だれ]か."],["(誰|だれ)も","も + verbe affirmatif : impossible. « Quelqu'un » : か."]]}],
  ["c-ka2","ka","« Je voudrais demander à quelqu'un. »","","[聞|き]きたいです。",["[誰|だれ]かに"],"Avec か, la particule vient après : [誰|だれ]かに.",{cell:"ka-D|p",pieges:[["(誰|だれ)にか","La particule se place après か : [誰|だれ]かに."],["(誰|だれ)か$","Il manque に : on demande « à » quelqu'un."]]}],
  ["c-ka3","ka","« Un jour, je voudrais aller au Japon. »","","[日本|にほん]に[行|い]きたいです。",["いつか"],"いつか = un jour (vague).",{cell:"ka-I|p",pieges:[["いつも","いつも = toujours. « Un jour » : いつか."],["いつでも","いつでも = n'importe quand. « Un jour » : いつか."]]}],
  ["c-ka4","ka","« Choisis-en un » (parmi plusieurs).","","[一|ひと]つ[選|えら]んでください。",["どれか"],"どれか : l'un d'entre eux, parmi trois ou plus.",{cell:"ka-R|p",pieges:[["どちらか|どっちか","どちら = deux choix seulement. Parmi plusieurs : どれか."],["どれでも","どれでも = n'importe lequel : possible, mais ici on veut « l'un d'eux » : どれか."]]}],
  ["c-ka5","ka","« J'ai envie de manger quelque chose de sucré. »","","[甘|あま]いものが[食|た]べたいです。",["[何|なに]か"],"[何|なに]か + adjectif + もの : « quelque chose de… ».",{cell:"ka-N|p"}],
  ["c-ka6","ka","« Tu n'aurais pas vu ma clé quelque part ? » (poli)","[私|わたし]の[鍵|かぎ]を","[見|み]ませんでしたか。",["どこかで"],"On voit « quelque part » (lieu d'action) : どこかで, で après か.",{cell:"ka-W|p",pieges:[["どこか$","Il manque で : lieu d'action, どこかで."],["どこでか","で se place après か : どこかで."]]}],
  ["c-ka7","ka","Version polie de [誰|だれ]か, en entrant dans un magasin vide :","すみません、","いらっしゃいますか。",["どなたか"],"どなた = version polie de [誰|だれ]. どなたか = quelqu'un (poli).",{nuance:true,cell:"ka-D|pp",pieges:[["(誰|だれ)か","Correct mais pas poli. Pour des inconnus : どなたか."]]}],
  ["c-ka8","ka","« Lundi ou mardi : viens l'un des deux jours. »","[月曜|げつよう]か[火曜|かよう]、","[来|き]てください。",["どちらか","どっちか"],"どちらか : l'un des deux.",{cell:"ka-R|p",pieges:[["どれか","どれ = trois choix ou plus. Entre deux : どちらか."]]}],
  ["c-ka9","ka","Version polie de どこか : « Vous partez quelque part ? »","","へお[出|で]かけですか。",["どちらか"],"どちらか(へ) : version polie de どこか.",{nuance:true,cell:"ka-W|pp",pieges:[["どこか","Correct mais neutre. La version polie de どこ est どちら."]]}],

  /* ---- 〜も ---- */
  ["c-mo1","mo","« Il n'y a rien dans le frigo. » (familier)","[冷蔵庫|れいぞうこ]に","",["[何|なに]もない","なんにもない"],"[何|なに]も + ない : il n'y a rien.",{cell:"mo-N|f",pieges:[["(何|なに|なん)か","か = quelque chose. Pour « rien » : [何|なに]も + ない."],["ある$","も appelle un verbe négatif : ない."],["ありません$","Le sens est bon, mais on demande le familier : ない."]]}],
  ["c-mo2","mo","« Je n'ai rencontré personne. » (poli, avec [会|あ]う)","","",["[誰|だれ]にも[会|あ]いませんでした","[誰|だれ]にも[会|あ]っていません"],"[会|あ]う + に : [誰|だれ]にも + négatif.",{cell:"mo-D|p",pieges:[["(誰|だれ)も(会|あ)","[会|あ]う se construit avec に : [誰|だれ]にも."],["(誰|だれ)もに","La particule se place avant も : [誰|だれ]にも."]]}],
  ["c-mo3","mo","« Je ne vais nulle part. » (familier)","","",["どこにも[行|い]かない","どこへも[行|い]かない"],"どこ + に + も + forme ない.",{cell:"mo-W|f",pieges:[["どこも","Il manque に : どこにも."],["どこか","か = quelque part."],["ません$","Le sens est bon, mais on demande le familier : 〜ない."]]}],
  ["c-mo4","mo","« Je n'y suis jamais allé. »","","[行|い]ったことがありません。",["[一度|いちど]も"],"« Jamais » = [一度|いちど]も + négatif.",{cell:"mo-I|p",pieges:[["いつも","いつも = toujours. « Jamais » : [一度|いちど]も."]]}],
  ["c-mo5","mo","Réponds poliment et en douceur à 「[何|なに]か[質問|しつもん]はありますか。」","いいえ、","",["[特|とく]にありません","[特|とく]にないです"],"[特|とく]に〜ない : « rien de particulier », la réponse polie et douce.",{nuance:true,cell:"mo-N|p",indice:"Un adverbe qui veut dire « en particulier », puis ありません.",pieges:[["(何|なに)も","Correct mais un peu abrupt. Pour adoucir : [特|とく]に."]]}],
  ["c-mo6","mo","« Aucun des deux n'est cher. »","","[高|たか]くないです。",["どちらも","どっちも"],"どちらも + négatif : aucun des deux.",{cell:"mo-R|p",pieges:[["どれも","どれ = trois ou plus. Pour deux : どちらも."]]}],
  ["c-mo7","mo","« Personne n'était là. » (familier)","","",["[誰|だれ]もいなかった"],"Personnes : いる → いなかった. [誰|だれ]も + négatif.",{cell:"mo-D|f",pieges:[["(誰|だれ)もな","Pour des personnes, c'est いる → いない. ない (de ある) sert pour les choses."],["(誰|だれ)も(いた|いる)$","も appelle un verbe négatif."]]}],
  ["c-mo8","mo","« Je n'ai rien compris. » (poli)","","",["[何|なに]も[分|わ]かりませんでした"],"[何|なに]も + négatif poli au passé.",{cell:"mo-N|p",pieges:[["(何|なに)か","か = quelque chose. « Rien » : [何|なに]も."]]}],
  ["c-mo9","mo","Le vendeur, très poli : « Il ne nous reste plus rien. »","[申|もう]し[訳|わけ]ございません、","",["[何|なに]もございません"],"Très poli : ございます remplace ある. [何|なに]もございません.",{nuance:true,cell:"mo-N|pp",pieges:[["ありません$","Correct et poli, mais un employé face à un client dit ございません."]]}],

  /* ---- 〜でも ---- */
  ["c-de1","de","« N'importe qui peut entrer. »","","[入|はい]れます。",["[誰|だれ]でも"],"[誰|だれ]でも = n'importe qui.",{cell:"de-D|p",pieges:[["(誰|だれ)も","[誰|だれ]も + affirmatif ne convient pas ici. « N'importe qui » : [誰|だれ]でも."],["(誰|だれ)か","[誰|だれ]か = quelqu'un. « N'importe qui » : [誰|だれ]でも."]]}],
  ["c-de2","de","« Je mange de tout. »","","[食|た]べます。",["[何|なん]でも"],"[何|なん]でも (なんでも) = tout, n'importe quoi.",{cell:"de-N|p",pieges:[["なにでも","Lecture : [何|なん]でも se lit なんでも."],["(何|なに)も","[何|なに]も appelle un négatif (rien)."]]}],
  ["c-de3","de","« Viens quand tu veux. »","","[来|き]てください。",["いつでも"],"いつでも = n'importe quand.",{cell:"de-I|p",pieges:[["いつも","いつも = toujours."],["いつか","いつか = un jour."]]}],
  ["c-de4","de","« L'un ou l'autre me convient. » (poli et formel)","","",["どちらでも[結構|けっこう]です","どちらでも[構|かま]いません"],"どちらでも + [結構|けっこう]です ou [構|かま]いません : formel.",{nuance:true,cell:"de-R|pp",pieges:[["どっち","どっち est familier. Formel : どちら."],["どちらも","どちらも = les deux."],["いいです$","Correct, mais pas assez formel ici : [結構|けっこう]です."]]}],
  ["c-de5","de","« Il peut parler avec n'importe qui. »","[彼|かれ]は","[話|はな]せます。",["[誰|だれ]とでも"],"La particule se place avant でも : [誰|だれ]とでも.",{cell:"de-D|p",pieges:[["(誰|だれ)でもと","La particule se place avant でも : [誰|だれ]とでも."],["(誰|だれ)でも$","Il manque と (avec)."]]}],
  ["c-de6","de","« Ce n'est rien. » (familier, pour rassurer)","ううん、","",["[何|なん]でもない"],"[何|なん]でもない : expression figée, « ce n'est rien ».",{nuance:true,cell:"de-N|f",pieges:[["(何|なに)もない","[何|なに]もない = il n'y a rien. « Ce n'est rien » : [何|なん]でもない."]]}],
  ["c-de7","de","« Prends n'importe lequel » (parmi plusieurs).","","[取|と]ってください。",["どれでも"],"どれでも = n'importe lequel, parmi trois ou plus.",{cell:"de-R|p",pieges:[["どちらでも","どちら : pour deux choix seulement."]]}],
  ["c-de8","de","Au restaurant, au chef : « Je vous laisse choisir. »","","",["お[任|まか]せします"],"お[任|まか]せします : très poli, positif.",{nuance:true,cell:"de-N|pp",indice:"お + [任|まか]せ + します."}],
  ["c-de9","de","« On peut l'acheter n'importe où. »","","[買|か]えます。",["どこでも"],"どこでも = n'importe où.",{cell:"de-W|p",pieges:[["どこにも","どこにも appelle un négatif (nulle part)."],["どこか","どこか = quelque part."]]}],

  /* ---- particules et politesse ---- */
  ["c-pa1","pa","Réponds « non » (poli) : 「[誰|だれ]かに[会|あ]いましたか。」","いいえ、","",["[誰|だれ]にも[会|あ]いませんでした","[誰|だれ]にも[会|あ]っていません"],"Réponse « non » : [誰|だれ] + に + も + négatif.",{cell:"mo-D|p",pieges:[["(誰|だれ)かに","On ne garde pas か dans la réponse négative : [誰|だれ]にも."],["(誰|だれ)もに","La particule se place avant も : [誰|だれ]にも."]]}],
  ["c-pa2","pa","Réponds « non » (familier) : 「どこか[行|い]った？」","ううん、","",["どこにも[行|い]かなかった","どこにも[行|い]ってない","どこにも[行|い]っていない","どこへも[行|い]かなかった","どこにも","どこへも"],"Familier : どこにも + なかった, ou simplement どこにも.",{cell:"mo-W|f",pieges:[["どこも","Il manque に : どこにも."],["どこか","On ne garde pas か dans la réponse négative."]]}],
  ["c-pa3","pa","Particule : « Je l'ai dit à quelqu'un. »","[誰|だれ]か","[言|い]いました。",["に"],"Avec か, la particule vient après : [誰|だれ]かに.",{cell:"ka-D|p"}],
  ["c-pa4","pa","Particules : « Je ne l'ai dit à personne. »","[誰|だれ]","[言|い]いませんでした。",["にも"],"Avec も, la particule vient avant : [誰|だれ]にも.",{cell:"mo-D|p",pieges:[["^もに$","La particule passe avant も : にも."],["^も$","Il manque に (dire à quelqu'un)."]]}],
  ["c-pa5","pa","Particules : « Je peux le demander à n'importe qui. »","[誰|だれ]","[聞|き]けます。",["にでも"],"Avec でも, la particule vient avant : [誰|だれ]にでも.",{cell:"de-D|p",pieges:[["^でもに$","La particule passe avant でも : にでも."]]}],
  ["c-pa6","pa","Réécris poliment pour un client : 「[誰|だれ]か[来|き]ましたか。」","","いらっしゃいましたか。",["どなたか"],"どなたか : quelqu'un (poli). いらっしゃる remplace [来|く]る.",{nuance:true,cell:"ka-D|pp",pieges:[["(誰|だれ)","[誰|だれ] n'est pas poli : どなた."]]}],
  ["c-pa7","pa","Réponds « non » (poli, sans adoucir) : 「[何|なに]か[質問|しつもん]はありますか。」","いいえ、","",["[何|なに]もありません","[何|なに]もないです"],"[何|なに]も + ありません.",{cell:"mo-N|p",pieges:[["(何|なに)か","On ne garde pas か dans la réponse négative."]]}],
  ["c-pa8","pa","Particules : « Il y en a partout. »","どこ","あります。",["にでも"],"Lieu d'existence に, puis でも : どこにでも.",{cell:"de-W|p",pieges:[["^にも$","にも + affirmatif ne va pas : « nulle part » demande un négatif."]]}]
],

// phrases à remettre en ordre : [id, thème, sens, [morceaux], options]
ordre:[
  ["r-ka1","ka","Tu as mangé quelque chose ?",["[何|なに]か","[食|た]べ","ました","か"],{intrus:["も"],e:"[何|なに]か : quelque chose. も donnerait une négation."}],
  ["r-ka2","ka","J'ai demandé à quelqu'un.",["[誰|だれ]か","に","[聞|き]き","ました"],{e:"Avec か, に vient après : [誰|だれ]かに."}],
  ["r-ka3","ka","On ne s'est pas déjà vus quelque part ?",["[前|まえ]に","どこか","で","[会|あ]い","ません","でした","か"]],
  ["r-ka4","ka","Je voudrais quelque chose de froid.",["[何|なに]か","[冷|つめ]たい","もの","が","ほしいです"]],
  ["r-mo1","mo","Je ne l'ai dit à personne.",["[誰|だれ]","に","も","[言|い]い","ません","でした"],{intrus:["か"],e:"Avec も, に vient avant : [誰|だれ]にも."}],
  ["r-mo2","mo","Il n'y a rien dans la boîte.",["[箱|はこ]の[中|なか]に","[何|なに]","も","ありません"]],
  ["r-mo3","mo","Je ne suis allé nulle part ce week-end.",["[週末|しゅうまつ]は","どこ","に","も","[行|い]きませんでした"]],
  ["r-mo4","mo","Je n'ai jamais mangé de natto.",["[納豆|なっとう]を","[一度|いちど]","も","[食|た]べたことがありません"],{intrus:["いつ"]}],
  ["r-de1","de","N'importe qui peut faire ce travail.",["この[仕事|しごと]は","[誰|だれ]","でも","できます"],{intrus:["か"]}],
  ["r-de2","de","Appelle-moi n'importe quand.",["いつ","でも","[電話|でんわ]して","ください"]],
  ["r-de3","de","Il peut parler avec n'importe qui.",["[彼|かれ]は","[誰|だれ]","と","でも","[話|はな]せます"],{e:"Avec でも, と vient avant : [誰|だれ]とでも."}],
  ["r-de4","de","L'un ou l'autre me convient.",["どちら","でも","[結構|けっこう]","です"]],
  ["r-pa1","pa","Non, je n'ai rien acheté.",["いいえ、","[何|なに]","も","[買|か]い","ませんでした"],{intrus:["か"]}],
  ["r-pa2","pa","Il n'y aurait pas quelqu'un ? (poli)",["どなた","か","いらっしゃい","ません","か"]],
  ["r-pa3","pa","Je n'y suis allé avec personne.",["[誰|だれ]","と","も","[行|い]き","ませんでした"]],
  ["r-pa4","pa","Il y a des konbini partout.",["コンビニは","どこ","に","でも","あります"]]
],

// erreurs fréquentes reconnues partout
pieges:[
  ["なにでも","Lecture : [何|なん]でも se lit なんでも."],
  ["(何|なに|誰|だれ)をも","を disparaît devant も : [何|なに]も, pas [何|なに]をも."]
],

// carte : un composé par ligne, le registre en colonne
carte:{lignes:"fn",colonnes:"reg"},

genres:{remplir:1,forme:.15,retour:0,sens:0,prod:0,registre:0,situation:0,transformation:0,famille:0,qcm:1,champ:1,ordre:1},

generateurs:[
  /* 1. Répondre « non » à une question en か (phrase complète) */
  {id:"g-non",t:"pa",cat:"ecrire",poids:2.5,fabrique:(O,deja)=>{
    const W=O.pioche(w=>w.T==="K"&&w.fm,deja);if(!W) return null;
    const reg=O.rnd(2)?"p":"f",F=O.formes(W);
    const question=W.avant+O.fill(KA(W.q,W.pa,reg)[0]+VQ[reg][W.tps][0],F)+(reg==="p"?"。":"？");
    const verbes=VNEG[reg][W.tps].concat(W.tps==="P"&&W.st==="A"?VNEG[reg].PA:[]);
    const tpls=croix(MO(W.q,W.pa,reg),verbes);
    const reps=[].concat(...tpls.map(t=>O.fillAll(t,F)||[]));
    const all=reps.concat(W.avant?reps.map(r=>W.avant+r):[]);
    return {type:"champ",q:"Réponds « non », en phrase complète ("+(reg==="p"?"poli":"familier")+") :<br><span class=\"jp\">"+O.rb(question)+"</span><br><span class=\"fr\">« "+W.fk+" »</span>",
      avant:reg==="p"?"いいえ、":"ううん、",apres:"",rep:all,
      e:"Réponse « non » totale : "+howMO(W.q,W.pa)+" "+VHOW.M[reg][W.tps]+" On ne garde pas か : « "+W.fm+" »",
      indice:howMO(W.q,W.pa),cell:"mo-"+W.q+"|"+reg,
      pieges:PIEGES_M.concat([["(誰|だれ|何|なに|どこ)(に|と|へ)?か","On ne garde pas か dans la réponse : か + négatif voudrait dire « il y a quelque chose que je n'ai pas… »."]])};
  }},
  /* 2. Question fermée (か) ou question ouverte ? */
  {id:"g-ouvert",t:"ka",cat:"nuance",poids:1.5,fabrique:(O,deja)=>{
    const W=O.pioche(w=>w.T==="K",deja);if(!W) return null;
    const F=O.formes(W),v=VQ.p[W.tps][0],S=c=>W.avant+O.fill(c+v,F)+"。";
    const o=[S(KA(W.q,W.pa,"p")[0]),
      [S(OUVERT(W.q,W.pa)),"Question ouverte (« qui ? quoi ? où ? ») : on attend une information, pas oui ou non."],
      [S(TOMBE(W.pa)?IQ[W.q]+"も":IQ[W.q]+W.pa+"も"),"も appelle un verbe négatif : une question affirmative avec も ne se dit pas."],
      [S(DE(W.q,W.pa)[0]),"でも = « n'importe… » : ce n'est pas le sens demandé."]];
    return {type:"qcm",q:"Quelle phrase dit : « "+W.fk+" »",o:uniq(o),e:howKA(W.q,W.pa)+" Question avec か = question fermée (oui ou non).",nuance:true,cell:"ka-"+W.q+"|p"};
  }},
  /* 3. Négation totale : quelle phrase ? */
  {id:"g-mo-qcm",t:"mo",cat:"qcm",poids:2,fabrique:(O,deja)=>{
    const W=O.pioche(w=>w.T==="M",deja);if(!W) return null;
    const reg=O.rnd(2)?"p":"f",F=O.formes(W),neg=VNEG[reg][W.tps][0],aff=VAFF[reg][W.tps],S=t=>W.avant+O.fill(t,F)+"。";
    const mo=MO(W.q,W.pa,reg)[0],ka=KA(W.q,W.pa,reg)[0];
    const o=[S(mo+neg),[S(mo+aff),"Avec も, le verbe doit être négatif."],[S(ka+neg),"か + négatif = « il y a quelque chose / quelqu'un que… pas » : ce n'est pas une négation totale."]];
    if(!TOMBE(W.pa)) o.push([S(IQ[W.q]+"も"+W.pa+neg),"La particule se place AVANT も : "+IQ[W.q]+W.pa+"も."]);
    else o.push([S(DE(W.q,W.pa)[0]+neg),"でも = « n'importe… », avec un verbe affirmatif."]);
    return {type:"qcm",o:uniq(o),q:"Quelle phrase dit : « "+W.fr+" » ("+(reg==="p"?"poli":"familier")+")",e:howMO(W.q,W.pa)+" "+VHOW.M[reg][W.tps],cell:"mo-"+W.q+"|"+reg};
  }},
  /* 4. か, も ou でも ? (choisir le composé qui manque) */
  {id:"g-trio",t:"pa",cat:"qcm",poids:2.5,fabrique:(O,deja)=>{
    const deCadre=O.rnd(3)===0;let fr,avant,apres,q,pa,bon;
    if(deCadre){
      const c=CADRES_DE[O.rnd(CADRES_DE.length)];[q,pa,avant,apres,fr]=c;bon="de";
      if(q==="W"&&pa==="で"){pa="";}
    }else{
      const W=O.pioche(w=>w.pa!=="で",deja);if(!W) return null;
      const F=O.formes(W);q=W.q;pa=W.pa;fr=W.fr;avant=W.avant;bon=W.T==="K"?"ka":"mo";
      apres=O.fill((W.T==="K"?VQ.p[W.tps][0]:VNEG.p[W.tps][0]),F)+"。";
    }
    const formes={ka:KA(q,pa,"p")[0],mo:TOMBE(pa)?IQ[q]+"も":IQ[q]+pa+"も",de:DE(q,pa)[0]};
    if(q==="I") formes.mo="いつも";
    const o=[formes[bon]].concat(["ka","mo","de"].filter(k=>k!==bon).map(k=>[formes[k],SUF_WHY[k]]));
    return {type:"qcm",q:"« "+fr+" »<br><span class=\"jp\">"+O.rb(avant)+"＿＿"+O.rb(apres)+"</span><br>Quel mot va dans le trou ?",o:uniq(o),
      e:SUF_WHY[bon],cell:bon+"-"+LIGNE[q]+"|p"};
  }},
  /* 5. Choisir la bonne réponse à une question en か */
  {id:"g-reponse",t:"pa",cat:"nuance",poids:1.5,fabrique:(O,deja)=>{
    const W=O.pioche(w=>w.T==="K"&&w.fm,deja);if(!W) return null;
    const F=O.formes(W),neg=VNEG.p[W.tps][0],S=t=>O.fill(t,F)+"。";
    const mo=MO(W.q,W.pa,"p")[0],ka=KA(W.q,W.pa,"p")[0];
    const question=W.avant+O.fill(ka+VQ.p[W.tps][0],F)+"。";
    const o=["いいえ、"+S(mo+neg),["いいえ、"+S(ka+neg),"か + négatif n'est pas une négation totale."],["はい、"+S(mo+neg),"はい + « personne / rien / nulle part » : incohérent."],["いいえ、"+S(DE(W.q,W.pa)[0]+neg),"でも va avec un verbe affirmatif."]];
    return {type:"qcm",q:"<span class=\"jp\">「"+O.rb(question)+"」</span><br>Réponse « non » correcte :",o:uniq(o),e:"Réponse négative totale : « "+W.fm+" » "+howMO(W.q,W.pa),nuance:true,cell:"mo-"+W.q+"|p"};
  }},
  /* 6. N'importe… : compléter avec でも */
  {id:"g-de",t:"de",cat:"ecrire",poids:2.5,fabrique:(O)=>{
    const c=CADRES_DE[O.rnd(CADRES_DE.length)];const [q,pa,avant,apres,fr]=c;
    const reps=DE(q,pa);
    return {type:"champ",q:"« "+fr+" »",avant,apres,rep:reps,e:"Mot interrogatif + でも = « n'importe… »"+(TOMBE(pa)||pa==="で"?".":", avec la particule "+pa+" AVANT でも."),
      indice:"Quel mot interrogatif ? Puis でも"+(TOMBE(pa)||pa==="で"?".":", avec "+pa+" avant."),cell:"de-"+LIGNE[q]+"|p",
      pieges:[["(か)$","か = « quelque… ». « N'importe… » : でも."],["(?<!で)も$","も = « tous » ou, avec un négatif, « aucun ». « N'importe… » : でも."],["でも(に|と)$","La particule se place AVANT でも."],["なにでも","Lecture : なんでも."]]};
  }},
  /* 7. Compléter le composé (か ou も) dans une phrase */
  {id:"g-trou-ka",t:"ka",cat:"ecrire",poids:2,fabrique:(O,deja)=>{
    const W=O.pioche(w=>w.T==="K",deja);if(!W) return null;
    const reg=O.rnd(2)?"p":"f",F=O.formes(W);
    const apres=O.fill(W.T==="K"?VQ[reg][W.tps][0]:VNEG[reg][W.tps][0],F)+(W.T==="K"?(reg==="p"?"。":"？"):"。");
    const reps=W.T==="K"?KA(W.q,W.pa,reg):MO(W.q,W.pa,reg);
    return {type:"champ",q:"« "+W.fr+" »<br>Écris seulement le mot qui manque.",avant:W.avant,apres,rep:reps,
      e:W.T==="K"?howKA(W.q,W.pa):howMO(W.q,W.pa),indice:W.T==="K"?"« Quelque… » : か. Et la particule ?":"« Personne, rien, nulle part » : も. Et la particule ?",
      cell:(W.T==="K"?"ka-":"mo-")+W.q+"|"+reg,pieges:W.T==="K"?PIEGES_K.slice(0,3):PIEGES_M.slice(0,5)};
  }},
  {id:"g-trou-mo",t:"mo",cat:"ecrire",poids:2,fabrique:(O,deja)=>{
    const W=O.pioche(w=>w.T==="M",deja);if(!W) return null;
    const reg=O.rnd(2)?"p":"f",F=O.formes(W);
    const apres=O.fill(W.T==="K"?VQ[reg][W.tps][0]:VNEG[reg][W.tps][0],F)+(W.T==="K"?(reg==="p"?"。":"？"):"。");
    const reps=W.T==="K"?KA(W.q,W.pa,reg):MO(W.q,W.pa,reg);
    return {type:"champ",q:"« "+W.fr+" »<br>Écris seulement le mot qui manque.",avant:W.avant,apres,rep:reps,
      e:W.T==="K"?howKA(W.q,W.pa):howMO(W.q,W.pa),indice:W.T==="K"?"« Quelque… » : か. Et la particule ?":"« Personne, rien, nulle part » : も. Et la particule ?",
      cell:(W.T==="K"?"ka-":"mo-")+W.q+"|"+reg,pieges:W.T==="K"?PIEGES_K.slice(0,3):PIEGES_M.slice(0,5)};
  }}
]
};
