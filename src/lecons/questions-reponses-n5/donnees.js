// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* =====================================================================
   Données : paires question-réponse (N5), sur tous les points déjà vus
   (conjugaison, modalités, 何か/何も/何でも, まだ/もう).
   Chaque « paire » (PAIRES) décrit une question, ses bonnes réponses,
   les mauvaises réponses typiques (avec leur explication) et les mauvaises
   questions (pour l'exercice réponse → question). Six générateurs par paire :
   question → réponse (QCM, champ, ordre), réponse → question (QCM, champ),
   et choix selon la personne (registre).
   Dans les modèles : « / » sépare les morceaux (remise en ordre), le premier
   morceau en 「、」 ou 「。」 est le début de réponse (はい、いいえ、…).
   Jetons : ceux du moteur ({I} {TE} {A} {TA} {DIC} {CH} {VOL}), plus {N} (nom),
   {KA} {MO} {OU} {OUI} (phrases-cadres), {PV} {PN} {PQ} {FV} {FN} {FQ} (temps).
   Notation des furigana : [漢字|かな]. Format : templates/grammaire/README.md.
   ===================================================================== */

/* ---------- outils ---------- */
const voy=s=>/^[aeiouyéèêâîôh]/i.test(s);
const deFr=s=>(voy(s)?"d'":"de ")+s;
const sp=s=>s?" "+s:"";
const inf=W=>W.v+sp(W.c);
const prA=(W,adv)=>W.pr+sp(adv)+sp(W.c);
const prN=W=>(voy(W.pr)?"n'":"ne ")+W.pr+" pas"+sp(W.cn!=null?W.cn:W.c);
const pcA=(W,adv)=>W.aux+" "+(adv?adv+" ":"")+W.pp+sp(W.c);
const pcN=(W,adv)=>"n'"+W.aux+" pas "+(adv?adv+" ":"")+W.pp+sp(W.cn!=null?W.cn:W.c);
const reJ=s=>String(s).replace(/\[([^|\]]+)\|([^\]]+)\]|([.*+?^${}()|\\[\]])/g,(m,b,r,x)=>x?"\\"+x:"(?:"+b+"|"+r+")");
const PCT=/[\s。、．.,!！?？〜~「」『』（）()＿_・…\/]/g;
const net=s=>String(s).replace(PCT,"").replace(/(よね|よ|ね)$/,"");
const pick=(O,a)=>a[O.rnd(a.length)];
const uniqT=o=>{const vu=new Set();return o.filter(x=>{const t=net(Array.isArray(x)?x[0]:x);if(vu.has(t)) return false;vu.add(t);return true;});};
const dur=()=>typeof S!=="undefined"&&S.set&&String(S.set.hint)==="0"; // « traduction masquée »
const PERS={p:["Ton chef","Une collègue","Ton professeur","Un voisin","Une collègue d'un autre service"],
            f:["Un ami","Ta sœur","Une amie","Ton colocataire"],
            pp:["Un client","La cliente d'un magasin","Le directeur, devant un client"]};
const REGNOM={p:"poli",f:"familier",pp:"très poli"};
const TEMPS={X:{PV:"{I}ました",PN:"{I}ません/でした",PQ:"{I}ましたか",FV:"{TA}",FN:"{A}なかった",FQ:"{TA}"},
             Y:{PV:"{I}ます",PN:"{I}ません",PQ:"{I}ますか",FV:"{DIC}",FN:"{A}ない",FQ:"{DIC}"}};

/* ---------- lexique ----------
   v infinitif, c complément français, cn complément après une négation (« de café »),
   pr présent (tu), pp participe, aux (as / es), of offre, im demande.
   Étiquettes : a action simple, p permission, o obligation, s offre d'aide, j invitation,
   h conseil, r demande, m accompli (もう), c en cours (まだ〜ている), k départ (もう〜ますか),
   N nom, X / Y phrases-cadres (passé / présent). */
const LEX=[
  {avant:"コーヒーを",mot:"[飲|の]む",cl:"g",v:"boire",c:"du café",cn:"de café",pr:"bois",pp:"bu",aux:"as",tags:"aj"},
  {avant:"お[酒|さけ]を",mot:"[飲|の]む",cl:"g",v:"boire",c:"de l'alcool",cn:"d'alcool",pr:"bois",pp:"bu",aux:"as",tags:"a"},
  {avant:"[肉|にく]を",mot:"[食|た]べる",cl:"i",v:"manger",c:"de la viande",cn:"de viande",pr:"manges",pp:"mangé",aux:"as",tags:"a"},
  {avant:"[朝|あさ]ご[飯|はん]を",mot:"[食|た]べる",cl:"i",v:"prendre",c:"le petit-déjeuner",pr:"prends",pp:"pris",aux:"as",tags:"am"},
  {avant:"[昼|ひる]ご[飯|はん]を",mot:"[食|た]べる",cl:"i",v:"déjeuner",c:"",pr:"déjeunes",pp:"déjeuné",aux:"as",tags:"amj"},
  {avant:"[新聞|しんぶん]を",mot:"[読|よ]む",cl:"g",v:"lire",c:"le journal",pr:"lis",pp:"lu",aux:"as",tags:"am"},
  {avant:"テレビを",mot:"[見|み]る",cl:"i",v:"regarder",c:"la télé",pr:"regardes",pp:"regardé",aux:"as",tags:"a"},
  {avant:"[映画|えいが]を",mot:"[見|み]る",cl:"i",v:"voir",c:"un film",cn:"de film",pr:"vois",pp:"vu",aux:"as",tags:"j"},
  {avant:"[手紙|てがみ]を",mot:"[書|か]く",cl:"g",v:"écrire",c:"la lettre",pr:"écris",pp:"écrit",aux:"as",tags:"am"},
  {avant:"レポートを",mot:"[書|か]く",cl:"g",v:"écrire",c:"le rapport",pr:"écris",pp:"écrit",aux:"as",tags:"mo"},
  {avant:"[宿題|しゅくだい]を",mot:"する",cl:"s",v:"faire",c:"les devoirs",cn:"tes devoirs",pr:"fais",pp:"fait",aux:"as",tags:"am"},
  {avant:"[切符|きっぷ]を",mot:"[買|か]う",cl:"g",v:"acheter",c:"les billets",pr:"achètes",pp:"acheté",aux:"as",tags:"amo"},
  {avant:"[銀行|ぎんこう]に",mot:"[行|い]く",cl:"g",v:"aller",c:"à la banque",pr:"vas",pp:"allé",aux:"es",tags:"a"},
  {avant:"[病院|びょういん]に",mot:"[行|い]く",cl:"g",v:"aller",c:"à l'hôpital",pr:"vas",pp:"allé",aux:"es",tags:"ho"},
  {avant:"[薬|くすり]を",mot:"[飲|の]む",cl:"g",v:"prendre",c:"le médicament",pr:"prends",pp:"pris",aux:"as",tags:"hom"},
  {avant:"[早|はや]く",mot:"[寝|ね]る",cl:"i",v:"dormir",c:"tôt",pr:"dors",pp:"dormi",aux:"as",tags:"h"},
  {avant:"[家|いえ]に",mot:"[帰|かえ]る",cl:"g",v:"rentrer",c:"à la maison",pr:"rentres",pp:"rentré",aux:"es",tags:"ak"},
  {avant:"[先|さき]に",mot:"[帰|かえ]る",cl:"g",v:"partir",c:"en premier",pr:"pars",pp:"parti",aux:"es",tags:"p"},
  {avant:"[写真|しゃしん]を",mot:"[撮|と]る",cl:"g",v:"prendre",c:"une photo",cn:"de photo",pr:"prends",pp:"pris",aux:"as",of:"Je vous prends en photo ?",tags:"ps"},
  {avant:"[窓|まど]を",mot:"[開|あ]ける",cl:"i",v:"ouvrir",c:"la fenêtre",pr:"ouvres",pp:"ouvert",aux:"as",of:"J'ouvre la fenêtre ?",im:"Ouvre la fenêtre, s'il te plaît.",tags:"psr"},
  {avant:"ここに",mot:"[座|すわ]る",cl:"g",v:"m'asseoir",c:"ici",tags:"p"},
  {avant:"たばこを",mot:"[吸|す]う",cl:"g",v:"fumer",c:"",tags:"p"},
  {avant:"この[傘|かさ]を",mot:"[借|か]りる",cl:"i",v:"emprunter",c:"ce parapluie",tags:"p"},
  {avant:"[部屋|へや]に",mot:"[入|はい]る",cl:"g",v:"entrer",c:"dans la pièce",tags:"p"},
  {avant:"[電話|でんわ]を",mot:"[使|つか]う",cl:"g",v:"utiliser",c:"le téléphone",tags:"p"},
  {avant:"[少|すこ]し",mot:"[休|やす]む",cl:"g",v:"faire",c:"une petite pause",pr:"fais",pp:"fait",aux:"as",tags:"pj"},
  {avant:"[名前|なまえ]を",mot:"[書|か]く",cl:"g",v:"écrire",c:"mon nom",tags:"o"},
  {avant:"[靴|くつ]を",mot:"[脱|ぬ]ぐ",cl:"g",v:"enlever",c:"mes chaussures",tags:"o"},
  {avant:"[明日|あした]も",mot:"[来|く]る",cl:"k",v:"venir",c:"demain aussi",tags:"o"},
  {avant:"",mot:"[予約|よやく]する",cl:"s",v:"réserver",c:"",pr:"réserves",pp:"réservé",aux:"as",tags:"ohm"},
  {avant:"[日本語|にほんご]で",mot:"[話|はな]す",cl:"g",v:"parler",c:"en japonais",tags:"o"},
  {avant:"[今日|きょう]",mot:"[払|はら]う",cl:"g",v:"payer",c:"aujourd'hui",tags:"o"},
  {avant:"[早|はや]く",mot:"[起|お]きる",cl:"i",v:"me lever",c:"tôt",tags:"o"},
  {avant:"[荷物|にもつ]を",mot:"[持|も]つ",cl:"g",v:"porter",c:"les bagages",of:"Je porte tes bagages ?",tags:"s"},
  {avant:"",mot:"[手伝|てつだ]う",cl:"g",v:"aider",c:"",of:"Je t'aide ?",tags:"s"},
  {avant:"[電気|でんき]を",mot:"[消|け]す",cl:"g",v:"éteindre",c:"la lumière",of:"J'éteins la lumière ?",im:"Éteins la lumière, s'il te plaît.",tags:"sr"},
  {avant:"[地図|ちず]を",mot:"[書|か]く",cl:"g",v:"dessiner",c:"un plan",of:"Je te dessine un plan ?",tags:"s"},
  {avant:"タクシーを",mot:"[呼|よ]ぶ",cl:"g",v:"appeler",c:"un taxi",of:"J'appelle un taxi ?",im:"Appelle un taxi, s'il te plaît.",tags:"sr"},
  {avant:"ここに[名前|なまえ]を",mot:"[書|か]く",cl:"g",v:"écrire",c:"ton nom ici",im:"Écris ton nom ici, s'il te plaît.",tags:"r"},
  {avant:"[少|すこ]し",mot:"[待|ま]つ",cl:"g",v:"attendre",c:"un peu",im:"Attends un peu, s'il te plaît.",tags:"r"},
  {avant:"もう[一度|いちど]",mot:"[言|い]う",cl:"g",v:"répéter",c:"",im:"Répète, s'il te plaît.",tags:"r"},
  {avant:"[海|うみ]に",mot:"[行|い]く",cl:"g",v:"aller",c:"à la mer",pr:"vas",pp:"allé",aux:"es",tags:"j"},
  {avant:"[少|すこ]し",mot:"[歩|ある]く",cl:"g",v:"marcher",c:"un peu",pr:"marches",pp:"marché",aux:"as",tags:"j"},
  {avant:"メールを",mot:"[送|おく]る",cl:"g",v:"envoyer",c:"le mail",pr:"envoies",pp:"envoyé",aux:"as",tags:"m"},
  {avant:"[部屋|へや]を",mot:"[掃除|そうじ]する",cl:"s",v:"ranger",c:"ta chambre",pr:"ranges",pp:"rangé",aux:"as",tags:"m"},
  {avant:"あの[会社|かいしゃ]で",mot:"[働|はたら]く",cl:"g",pr:"travailles",c:"dans cette entreprise",tags:"c"},
  {avant:"[東京|とうきょう]に",mot:"[住|す]む",cl:"g",pr:"habites",c:"à Tokyo",tags:"c"},
  {avant:"ピアノを",mot:"[習|なら]う",cl:"g",pr:"apprends",c:"le piano",tags:"c"},
  {avant:"[日本語|にほんご]を",mot:"[勉強|べんきょう]する",cl:"s",pr:"étudies",c:"le japonais",tags:"c"},
  {avant:"バスを",mot:"[待|ま]つ",cl:"g",pr:"attends",c:"le bus",tags:"c"},
  {avant:"",mot:"[寝|ね]る",cl:"i",pr:"vas",c:"dormir",tags:"k"},
  {avant:"",mot:"[出|で]かける",cl:"i",pr:"sors",c:"",tags:"k"},
  {avant:"[会社|かいしゃ]に",mot:"[行|い]く",cl:"g",pr:"vas",c:"au bureau",tags:"k"},
  /* noms */
  {avant:"",mot:"[学生|がくせい]",cl:"n",qf:"Tu es étudiant ?",tags:"N"},
  {avant:"",mot:"[日本人|にほんじん]",cl:"n",qf:"Vous êtes japonais ?",tags:"N"},
  {avant:"",mot:"[会社員|かいしゃいん]",cl:"n",qf:"Vous êtes employé de bureau ?",tags:"N"},
  {avant:"",mot:"[先生|せんせい]",cl:"n",qf:"Vous êtes professeur ?",tags:"N"},
  {avant:"",mot:"[医者|いしゃ]",cl:"n",qf:"Vous êtes médecin ?",tags:"N"},
  {avant:"",mot:"[田中|たなか]さん",cl:"n",qf:"Vous êtes M. Tanaka ?",tags:"N"},
  {avant:"",mot:"お[一人|ひとり]",cl:"n",qf:"Vous êtes seul ? (au restaurant)",tags:"N"},
  {avant:"",mot:"[初|はじ]めて",cl:"n",qf:"C'est la première fois ?",tags:"N"},
  {avant:"[明日|あした]は",mot:"[休|やす]み",cl:"n",qf:"Demain, tu es en congé ?",tags:"N"},
  {avant:"",mot:"フランス[人|じん]",cl:"n",qf:"Vous êtes français ?",tags:"N"},
  /* phrases-cadres : 何か / 誰か / どこか (X passé, Y présent) */
  {avant:"[昨日|きのう]、",mot:"[買|か]う",cl:"g",ka:"[何|なに]か",mo:"[何|なに]も",ou:"[何|なに]を",oui:"[本|ほん]を",mox:"[何|なに]をも",moxw:"を disparaît devant も : [何|なに]も, jamais [何|なに]をも.",ouf:["どこで","どうして"],fk:"Tu as acheté quelque chose hier ?",fo:"Qu'est-ce que tu as acheté hier ?",fy:"J'ai acheté un livre.",fn:"Je n'ai rien acheté.",tags:"X"},
  {avant:"[今朝|けさ]、",mot:"[食|た]べる",cl:"i",ka:"[何|なに]か",mo:"[何|なに]も",ou:"[何|なに]を",oui:"パンを",mox:"[何|なに]をも",moxw:"を disparaît devant も : [何|なに]も, jamais [何|なに]をも.",ouf:["どこで","[誰|だれ]と"],fk:"Tu as mangé quelque chose ce matin ?",fo:"Qu'est-ce que tu as mangé ce matin ?",fy:"J'ai mangé du pain.",fn:"Je n'ai rien mangé.",tags:"X"},
  {avant:"[週末|しゅうまつ]、",mot:"する",cl:"s",ka:"[何|なに]か",mo:"[何|なに]も",ou:"[何|なに]を",oui:"テニスを",mox:"[何|なに]をも",moxw:"を disparaît devant も : [何|なに]も, jamais [何|なに]をも.",ouf:["どこで","[誰|だれ]と"],fk:"Tu as fait quelque chose ce week-end ?",fo:"Qu'est-ce que tu as fait ce week-end ?",fy:"J'ai joué au tennis.",fn:"Je n'ai rien fait.",tags:"X"},
  {avant:"パーティーで",mot:"[飲|の]む",cl:"g",ka:"[何|なに]か",mo:"[何|なに]も",ou:"[何|なに]を",oui:"ジュースを",mox:"[何|なに]をも",moxw:"を disparaît devant も : [何|なに]も, jamais [何|なに]をも.",ouf:["いつ","[誰|だれ]と"],fk:"Tu as bu quelque chose à la fête ?",fo:"Qu'est-ce que tu as bu à la fête ?",fy:"J'ai bu du jus de fruits.",fn:"Je n'ai rien bu.",tags:"X"},
  {avant:"[昨日|きのう]、",mot:"[来|く]る",cl:"k",ka:"[誰|だれ]か",mo:"[誰|だれ]も",ou:"[誰|だれ]が",oui:"[田中|たなか]さんが",mox:"[誰|だれ]がも",moxw:"が disparaît devant も : [誰|だれ]も.",ouf:["[何|なん][時|じ]に","[何|なん]で"],fk:"Quelqu'un est venu hier ?",fo:"Qui est venu hier ?",fy:"M. Tanaka est venu.",fn:"Personne n'est venu.",tags:"X"},
  {avant:"[駅|えき]で",mot:"[会|あ]う",cl:"g",ka:"[誰|だれ]かに",mo:"[誰|だれ]にも",ou:"[誰|だれ]に",oui:"[先生|せんせい]に",mox:"[誰|だれ]もに",moxw:"La particule se place AVANT も : [誰|だれ]にも.",ouf:["いつ","[何|なん][時|じ]に"],fk:"Tu as croisé quelqu'un à la gare ?",fo:"Qui as-tu croisé à la gare ?",fy:"J'ai croisé mon professeur.",fn:"Je n'ai croisé personne.",tags:"X"},
  {avant:"[週末|しゅうまつ]、",mot:"[出|で]かける",cl:"i",ka:"[誰|だれ]かと",mo:"[誰|だれ]とも",ou:"[誰|だれ]と",oui:"[友達|ともだち]と",mox:"[誰|だれ]もと",moxw:"La particule se place AVANT も : [誰|だれ]とも.",ouf:["どこに","[何|なん]で"],fk:"Tu es sorti avec quelqu'un ce week-end ?",fo:"Avec qui es-tu sorti ce week-end ?",fy:"Je suis sorti avec des amis.",fn:"Je ne suis sorti avec personne.",tags:"X"},
  {avant:"このことを",mot:"[話|はな]す",cl:"g",ka:"[誰|だれ]かに",mo:"[誰|だれ]にも",ou:"[誰|だれ]に",oui:"[母|はは]に",mox:"[誰|だれ]もに",moxw:"La particule se place AVANT も : [誰|だれ]にも.",ouf:["いつ","どこで"],fk:"Tu as parlé de ça à quelqu'un ?",fo:"À qui as-tu parlé de ça ?",fy:"J'en ai parlé à ma mère.",fn:"Je n'en ai parlé à personne.",tags:"X"},
  {avant:"[夏休|なつやす]みに",mot:"[行|い]く",cl:"g",ka:"どこか",kav:["どこかに","どこかへ"],mo:"どこにも",mov:["どこへも"],ou:"どこに",oui:"[京都|きょうと]に",mox:"どこも",moxw:"Il manque に : どこにも (« nulle part » avec un verbe de déplacement).",ouf:["[誰|だれ]と","[何|なん]で"],fk:"Tu es parti quelque part pendant les vacances d'été ?",fo:"Où es-tu parti pendant les vacances d'été ?",fy:"Je suis allé à Kyoto.",fn:"Je ne suis allé nulle part.",tags:"X"},
  {avant:"[日曜日|にちようび]に",mot:"[出|で]かける",cl:"i",ka:"どこか",kav:["どこかに","どこかへ"],mo:"どこにも",mov:["どこへも"],ou:"どこに",oui:"[公園|こうえん]に",mox:"どこも",moxw:"Il manque に : どこにも (« nulle part » avec un verbe de déplacement).",ouf:["[誰|だれ]と","[何|なん][時|じ]に"],fk:"Tu es sorti quelque part dimanche ?",fo:"Où es-tu allé dimanche ?",fy:"Je suis allé au parc.",fn:"Je ne suis allé nulle part.",tags:"X"},
  {avant:"[冷蔵庫|れいぞうこ]に",mot:"ある",cl:"g",ka:"[何|なに]か",mo:"[何|なに]も",ou:"[何|なに]が",oui:"[牛乳|ぎゅうにゅう]が",mox:"[何|なに]がも",moxw:"が disparaît devant も : [何|なに]も.",ouf:["いくつ"],fk:"Il y a quelque chose dans le frigo ?",fo:"Qu'est-ce qu'il y a dans le frigo ?",fy:"Il y a du lait.",fn:"Il n'y a rien.",tags:"Y"},
  {avant:"[部屋|へや]に",mot:"いる",cl:"i",ka:"[誰|だれ]か",mo:"[誰|だれ]も",ou:"[誰|だれ]が",oui:"[田中|たなか]さんが",mox:"[誰|だれ]がも",moxw:"が disparaît devant も : [誰|だれ]も.",ouf:["[何|なん][人|にん]"],fk:"Il y a quelqu'un dans la pièce ?",fo:"Qui est dans la pièce ?",fy:"M. Tanaka est là.",fn:"Il n'y a personne.",tags:"Y"},
  {avant:"かばんに",mot:"ある",cl:"g",ka:"[何|なに]か",mo:"[何|なに]も",ou:"[何|なに]が",oui:"[財布|さいふ]が",mox:"[何|なに]がも",moxw:"が disparaît devant も : [何|なに]も.",ouf:["いくつ"],fk:"Il y a quelque chose dans le sac ?",fo:"Qu'est-ce qu'il y a dans le sac ?",fy:"Il y a un portefeuille.",fn:"Il n'y a rien.",tags:"Y"}
];

/* ---------- les paires ----------
   q : questions {p:[…], f:[…]} (la première est affichée, les autres acceptées)
   ans : réponses {k, lab, p, f, pp} ; ch:false = pas de champ ; rq:false = pas d'exercice réponse → question
   faux : mauvaises réponses {p, f, why}
   qf : mauvaises questions {p, f, why, sauf:[réponses pour lesquelles elle ne sert pas]} */
const PAIRES=[
/* ===== Thème 1 : oui, non ===== */
{id:"on-pr",t:"on",fn:"on-pr",tag:"a",poids:1,
 q:{p:["{I}ますか。"],f:["{DIC}？","{DIC}の？"]},
 qfr:W=>"Tu "+prA(W)+" ?",
 ans:[{k:"oui",lab:"oui",p:["はい、/{I}ます。","ええ、{I}ます"],f:["うん、/{DIC}。"]},
      {k:"non",lab:"non",p:["いいえ、/{I}ません。","いいえ、{A}ないです"],f:["ううん、/{A}ない。"]}],
 faux:[{p:"いいえ、/{I}ません/でした。",f:"ううん、/{A}なかった。",why:"C'est le passé. La question est au présent : réponds au présent (〜ません, 〜ない)."},
       {p:"はい、/{I}ません。",f:"うん、/{A}ない。",why:"Après une question affirmative, はい annonce « oui » : la suite ne peut pas être négative."},
       {p:"いいえ、/{I}ます。",f:"ううん、/{DIC}。",why:"いいえ (« non ») suivi d'un verbe affirmatif : la réponse se contredit."},
       {p:"はい、/そうです。",why:"そうです confirme une phrase en です (un nom). À une question avec un verbe, on reprend le verbe : はい、〜ます."},
       {p:"はい、/{I}ました。",f:"うん、/{TA}。",why:"C'est le passé, alors que la question est au présent."}],
 qf:[{p:"{I}ましたか。",f:"{TA}？",why:"Question au passé : la réponse serait 〜ました ou 〜ませんでした."},
     {p:"いつ{I}ますか。",f:"いつ{DIC}？",why:"Question ouverte (いつ = quand) : on répond par un moment, jamais par はい ou いいえ."},
     {p:"{TE}もいいですか。",f:"{TE}もいい？",why:"Demande de permission : on répond どうぞ, いいですよ ou ちょっと…, pas en reprenant le verbe."}],
 e:"Question fermée au présent : はい／うん + 〜ます／forme simple, いいえ／ううん + 〜ません／〜ない. On reprend le verbe, sans sujet ni complément."},

{id:"on-pa",t:"on",fn:"on-pa",tag:"a",poids:1,
 q:{p:["{I}ましたか。"],f:["{TA}？","{TA}の？"]},
 qfr:W=>"Tu "+pcA(W)+" ?",
 ans:[{k:"oui",lab:"oui",p:["はい、/{I}ました。","ええ、{I}ました"],f:["うん、/{TA}。"]},
      {k:"non",lab:"non",p:["いいえ、/{I}ません/でした。","いいえ、{TE}いません","いいえ、{A}なかったです"],f:["ううん、/{A}なかった。","ううん、{TE}ない","ううん、{TE}いない"]}],
 faux:[{p:"いいえ、/{I}ません。",f:"ううん、/{A}ない。",why:"〜ません, 〜ない = je ne le fais pas (habitude, futur). Pour un fait passé : 〜ませんでした, 〜なかった."},
       {p:"はい、/{I}ません/でした。",f:"うん、/{A}なかった。",why:"Question affirmative : はい annonce « oui », la suite ne peut pas être négative."},
       {p:"いいえ、/{I}ました。",f:"ううん、/{TA}。",why:"いいえ suivi d'un verbe affirmatif : contradiction."},
       {p:"はい、/{I}ます。",f:"うん、/{DIC}。",why:"Présent : la question porte sur le passé (ましたか)."}],
 qf:[{p:"{I}ますか。",f:"{DIC}？",why:"Question au présent : la réponse serait 〜ます ou 〜ません."},
     {p:"いつ{I}ましたか。",f:"いつ{TA}？",why:"いつ (quand) attend un moment, pas はい ou いいえ."},
     {p:"{I}ませんか。",why:"〜ませんか est une invitation (« ça te dit de… ? ») : on répond いいですね ou ちょっと…."}],
 e:"Question au passé : はい、〜ました／いいえ、〜ませんでした (familier : うん、〜た／ううん、〜なかった). Le temps de la réponse suit celui de la question."},

{id:"on-no",t:"on",fn:"on-no",tag:"N",poids:.8,
 q:{p:["{N}ですか。"],f:["{N}？","{N}なの？"]},
 qfr:W=>W.qf,
 ans:[{k:"oui",lab:"oui",p:["はい、/そうです。","はい、{N}です","ええ、そうです"],f:["うん、/そう。","うん、そうだよ","うん、{N}","うん、そうなの"],ch:false},
      {k:"non",lab:"non (en reprenant le nom)",p:["いいえ、/{N}じゃ/ありません。","いいえ、{N}ではありません","いいえ、{N}じゃないです","いいえ、{N}ではないです"],f:["ううん、/{N}じゃ/ない。","ううん、{N}じゃないよ"]},
      {k:"chi",lab:"non (sans reprendre le nom)",p:["いいえ、/[違|ちが]います。","いいえ、ちがいます"],f:["ううん、/[違|ちが]う。"],ch:false}],
 faux:[{p:"いいえ、/そうです。",f:"ううん、/そう。",why:"いいえ puis そうです (« c'est bien ça ») : contradiction."},
       {p:"はい、/{N}じゃ/ありません。",f:"うん、/{N}じゃ/ない。",why:"はい annonce « oui », puis tu nies : contradiction."},
       {p:"いいえ、/{N}じゃ/ありません/でした。",f:"ううん、/{N}じゃ/なかった。",why:"Passé : la question est au présent."},
       {p:"いいえ、/{N}/ません。",why:"ません est une terminaison de verbe. Pour un nom : 〜じゃありません."}],
 qf:[{p:"{N}でしたか。",f:"{N}だった？",why:"Question au passé : la réponse serait …でした, …じゃありませんでした."},
     {p:"それは[何|なん]ですか。",f:"それ、[何|なに]？",why:"Question ouverte (何 = quoi) : on donne l'information, pas はい ou いいえ."},
     {p:"[何|なに]を[食|た]べますか。",f:"[何|なに][食|た]べる？",why:"Question ouverte avec un verbe : ni はい, ni そうです."}],
 e:"Question sur un nom (〜ですか) : はい、そうです, ou いいえ、〜じゃありません / いいえ、違います. そう remplace le nom."},

/* ===== Thème 2 : permission, obligation, interdiction ===== */
{id:"pe-te",t:"pe",fn:"pe-te",tag:"p",poids:1.2,
 q:{p:["{TE}もいいですか。","{TE}もかまいませんか","{TE}も[大丈夫|だいじょうぶ]ですか","{TE}もよろしいですか"],f:["{TE}もいい？","{TE}いい？"]},
 qfr:W=>"Je peux "+inf(W)+" ?",
 ans:[{k:"oui",lab:"oui, vas-y",p:["はい、/どうぞ。","はい、いいです","はい、[大丈夫|だいじょうぶ]です","ええ、どうぞ","どうぞ","はい、{TE}もいいです","はい、かまいません"],f:["うん、/いいよ。","うん、いい","うん、どうぞ","うん、{TE}もいい"],ch:false},
      {k:"doux",lab:"non, gentiment",p:["すみません、/ちょっと…。"],f:["ごめん、/ちょっと…。"],ch:false,rq:false},
      {k:"non",lab:"non, c'est interdit",p:["いいえ、/{TE}は/いけません。","いいえ、{TE}はだめです","いいえ、{A}ないでください","すみません、{TE}はいけません","いいえ、だめです","すみません、{A}ないでください"],f:["ううん、/{CH}/だめ。","ううん、{TE}はだめ","ううん、{A}ないで","ううん、だめ","ううん、{CH}いけない","だめ"]}],
 faux:[{p:"いいえ、/{A}なくても/いいです。",f:"ううん、/{A}なくても/いい。",why:"〜なくてもいい = « pas besoin de… ». Ça répond à « est-ce que je dois… ? », pas à « est-ce que je peux… ? »."},
       {p:"はい、/{TE}は/いけません。",f:"うん、/{CH}/だめ。",why:"はい annonce « oui, tu peux », puis « c'est interdit » : contradiction."},
       {p:"いいえ、/{TE}も/いいです。",f:"ううん、/{TE}も/いい。",why:"いいえ puis « tu peux » : contradiction."},
       {p:"はい、/{A}なければ/なりません。",f:"うん、/{A}なきゃ/だめ。",why:"Il demande la permission, pas s'il est obligé : répondre par une obligation n'a pas de sens."},
       {p:"はい、/わかりました。",f:"うん、/わかった。",why:"わかりました répond à une demande ou à un ordre (〜てください). Pour accorder une permission : どうぞ."}],
 qf:[{p:"{A}なければなりませんか。",f:"{A}なきゃいけない？",why:"« Est-ce que je dois… ? » : on répond はい、〜なければなりません ou いいえ、〜なくてもいいです."},
     {p:"{TE}ください。",f:"{TE}くれる？",why:"C'est une demande : on répond はい、わかりました."},
     {p:"{I}ましょうか。",f:"{VOL}か？",why:"C'est une offre (« je le fais pour toi ? ») : on répond お願いします ou 大丈夫です."}],
 e:"〜てもいいですか (puis-je ?) → oui : はい、どうぞ / いいですよ. Non, gentiment : すみません、ちょっと…. Non, c'est la règle : いいえ、〜てはいけません / 〜ないでください."},

{id:"pe-ob",t:"pe",fn:"pe-ob",tag:"o",poids:1.3,
 q:{p:["{A}なければなりませんか。","{A}なければいけませんか","{A}なきゃいけませんか","{A}ないといけませんか","{A}なくてはいけませんか","{A}なくてはなりませんか"],f:["{A}なきゃいけない？","{A}なきゃだめ？","{A}ないといけない？","{A}なくちゃいけない？","{A}なければならない？","{A}なきゃ？","{A}ないとだめ？"]},
 qfr:W=>"Je dois "+inf(W)+" ?",
 ans:[{k:"oui",lab:"oui, il faut",p:["はい、/{A}なければ/なりません。","はい、{A}なければいけません","はい、{A}ないといけません","はい、お[願|ねが]いします","はい、{TE}ください"],f:["うん、/{A}なきゃ/だめ。","うん、{A}なきゃいけない","うん、{A}ないと","うん、{A}なきゃ","うん、{A}ないとだめ"]},
      {k:"non",lab:"non, pas besoin",p:["いいえ、/{A}なくても/いいです。","いいえ、{A}なくても[大丈夫|だいじょうぶ]です","いいえ、{A}なくてもかまいません","いいえ、[大丈夫|だいじょうぶ]です","いいえ、{A}なくていいです"],f:["ううん、/{A}なくても/いい。","ううん、{A}なくていい","ううん、{A}なくても[大丈夫|だいじょうぶ]","ううん、[大丈夫|だいじょうぶ]"]}],
 faux:[{p:"いいえ、/{TE}は/いけません。",f:"ううん、/{CH}/だめ。",why:"てはいけません = « c'est interdit ». Le contraire de « il faut », c'est « pas besoin » : 〜なくてもいいです."},
       {p:"いいえ、/{A}なければ/なりません。",f:"ううん、/{A}なきゃ/だめ。",why:"いいえ puis « il faut » : contradiction."},
       {p:"はい、/{A}なくても/いいです。",f:"うん、/{A}なくても/いい。",why:"はい (« oui, il faut ») puis « pas besoin » : contradiction."},
       {p:"いいえ、/{TE}も/いいです。",f:"ううん、/{TE}も/いい。",why:"てもいい = « tu peux le faire » : ça répond à « puis-je ? », pas à « dois-je ? »."}],
 qf:[{p:"{TE}もいいですか。",f:"{TE}もいい？",why:"« Puis-je… ? » : on répond どうぞ ou 〜てはいけません, pas par une obligation."},
     {p:"{A}なくてもいいですか。",f:"{A}なくてもいい？",why:"« Pas besoin de… ? » : « oui » serait はい、〜なくてもいいです, « non » serait いいえ、〜なければなりません. Les はい / いいえ s'inversent."},
     {p:"{TE}はいけませんか。",f:"{CH}だめ？",why:"« C'est interdit ? » : on répond はい (c'est interdit) ou いいえ、〜てもいいです."}],
 e:"〜なければなりませんか (dois-je ?) → oui : はい、〜なければなりません. Non : いいえ、〜なくてもいいです (pas besoin). Jamais てはいけません, qui veut dire « interdit »."},

{id:"pe-na",t:"pe",fn:"pe-na",tag:"o",poids:1.2,
 q:{p:["{A}なくてもいいですか。","{A}なくても[大丈夫|だいじょうぶ]ですか","{A}なくてもかまいませんか","{A}なくていいですか"],f:["{A}なくてもいい？","{A}なくていい？","{A}なくても[大丈夫|だいじょうぶ]？"]},
 qfr:W=>"Pas besoin "+deFr(inf(W))+" ?",
 ans:[{k:"oui",lab:"oui, pas besoin",p:["はい、/{A}なくても/いいです。","はい、[大丈夫|だいじょうぶ]です","はい、いいです","はい、{A}なくても[大丈夫|だいじょうぶ]です","はい、かまいません","はい、{A}なくていいです"],f:["うん、/{A}なくても/いい。","うん、いいよ","うん、[大丈夫|だいじょうぶ]","うん、{A}なくていい"]},
      {k:"non",lab:"non, il faut le faire",p:["いいえ、/{A}なければ/なりません。","いいえ、{A}なければいけません","いいえ、{A}ないといけません","すみません、{TE}ください","いいえ、{TE}ください","いいえ、{A}なくてはいけません"],f:["ううん、/{A}なきゃ/だめ。","ううん、{A}なきゃいけない","ううん、{A}ないと","ううん、{A}なきゃ","ううん、{TE}","ううん、{A}ないとだめ"]}],
 faux:[{p:"いいえ、/{A}なくても/いいです。",f:"ううん、/{A}なくても/いい。",why:"いいえ (« si, il faut ») puis « pas besoin » : contradiction."},
       {p:"いいえ、/{TE}は/いけません。",f:"ううん、/{CH}/だめ。",why:"てはいけません interdit de le faire : c'est l'inverse de ce qu'on veut dire. « Non, il faut le faire » : 〜なければなりません."},
       {p:"はい、/{A}なければ/なりません。",f:"うん、/{A}なきゃ/だめ。",why:"はい confirme « pas besoin », puis « il faut » : contradiction."}],
 qf:[{p:"{A}なければなりませんか。",f:"{A}なきゃいけない？",why:"« Dois-je… ? » : « oui » = はい、〜なければなりません, « non » = いいえ、〜なくてもいいです. Ici les はい / いいえ sont inversés."},
     {p:"{TE}もいいですか。",f:"{TE}もいい？",why:"« Puis-je… ? » : on répond どうぞ ou 〜てはいけません."},
     {p:"{TE}はいけませんか。",f:"{CH}だめ？",why:"« C'est interdit ? » : la réponse parlerait d'interdiction, pas de « pas besoin ».",sauf:["non"]}],
 e:"〜なくてもいいですか (pas besoin ?) → oui : はい、〜なくてもいいです. Non : いいえ、〜なければなりません, ou plus doux : すみません、〜てください."},

{id:"pe-ik",t:"pe",fn:"pe-ik",tag:"p",poids:1,
 q:{p:["{TE}はいけませんか。","{TE}はだめですか"],f:["{CH}だめ？","{TE}はだめ？","{CH}いけない？"]},
 qfr:W=>"Je n'ai pas le droit "+deFr(inf(W))+" ?",
 ans:[{k:"si",lab:"si, tu peux (ce n'est pas interdit)",p:["いいえ、/{TE}も/いいです。","いいえ、いいです","いいえ、[大丈夫|だいじょうぶ]です","いいえ、どうぞ","いいえ、{TE}も[大丈夫|だいじょうぶ]です","いいえ、かまいません"],f:["ううん、/{TE}も/いい。","ううん、いいよ","ううん、[大丈夫|だいじょうぶ]","ううん、{TE}いい"]},
      {k:"non",lab:"non, tu ne peux pas (c'est bien interdit)",p:["はい、/{TE}は/いけません。","はい、だめです","はい、すみません","はい、{TE}はだめです"],f:["うん、/{CH}/だめ。","うん、だめ","うん、{TE}はだめ","うん、{CH}いけない"]}],
 faux:[{p:"はい、/{TE}も/いいです。",f:"うん、/{TE}も/いい。",why:"La question est négative (« c'est interdit ? »). はい confirme « c'est interdit » : はい + てもいい se contredit. Pour « si, tu peux » : いいえ、〜てもいいです."},
       {p:"いいえ、/{TE}は/いけません。",f:"ううん、/{CH}/だめ。",why:"Réflexe français (« non, tu ne peux pas »). En japonais, いいえ nie la question « c'est interdit ? » et veut dire « ce n'est pas interdit ». Pour confirmer l'interdiction : はい、〜てはいけません."},
       {p:"いいえ、/{A}なくても/いいです。",f:"ううん、/{A}なくても/いい。",why:"« Pas besoin de… » ne répond pas à « est-ce interdit ? »."}],
 qf:[{p:"{TE}もいいですか。",f:"{TE}もいい？",why:"Question affirmative « puis-je ? » : « oui » = はい、どうぞ, « non » = いいえ、〜てはいけません. Ici, les はい / いいえ ne collent pas."},
     {p:"{A}なければなりませんか。",f:"{A}なきゃいけない？",why:"« Dois-je… ? » : on répond par l'obligation ou par « pas besoin »."},
     {p:"{TE}ください。",f:"{TE}くれる？",why:"Une demande : はい、わかりました."}],
 e:"〜てはいけませんか (« c'est interdit ? ») est une question négative : はい = « oui, c'est interdit » ; いいえ = « non, ce n'est pas interdit, tu peux »."},

/* ===== Thème 3 : demande, offre, invitation, conseil ===== */
{id:"de-ku",t:"de",fn:"de-ku",tag:"r",poids:.9,
 q:{p:["{TE}ください。","{TE}くださいませんか","{TE}くれませんか","{TE}もらえませんか"],f:["{TE}。","{TE}くれる？","{TE}くれない？","{TE}もらえる？"],pp:["{TE}いただけませんか。"]},
 qfr:W=>W.im,
 ans:[{k:"ok",lab:"d'accord",p:["はい、/わかりました。","はい、[分|わ]かりました","わかりました","[分|わ]かりました","はい"],pp:["はい、/かしこまりました。","かしこまりました","[承知|しょうち]しました","はい、[承知|しょうち]しました","はい、[承知|しょうち]いたしました"],f:["うん、/わかった。","うん、いいよ","わかった","いいよ","うん"]},
      {k:"non",lab:"désolé, pas maintenant",p:["すみません、/[今|いま]は/ちょっと…。"],f:["ごめん、/[今|いま]は/ちょっと…。"],ch:false,rq:false}],
 faux:[{p:"はい、/どうぞ。",f:"うん、/どうぞ。",why:"どうぞ accorde une permission ou offre quelque chose. À une demande, on répond わかりました."},
       {p:"はい、/{TE}も/いいです。",f:"うん、/{TE}も/いい。",why:"On ne te demande pas la permission : on te demande de le faire."},
       {p:"はい、/お[願|ねが]いします。",f:"うん、/お[願|ねが]い。",why:"お願いします accepte une offre ou fait une demande. Ici, c'est toi qu'on sollicite : わかりました."}],
 qf:[{p:"{TE}もいいですか。",f:"{TE}もいい？",why:"Demande de permission : on répond どうぞ."},
     {p:"{I}ましょうか。",f:"{VOL}か？",why:"Offre d'aide : on répond お願いします ou 大丈夫です."},
     {p:"{I}ませんか。",f:"{A}ない？",why:"Invitation : on répond いいですね ou ちょっと…."}],
 e:"À une demande (〜てください, 〜てくれる？) : わかりました (poli), かしこまりました (client, chef, très poli), わかった / いいよ (ami)."},

{id:"de-of",t:"de",fn:"de-of",tag:"s",poids:1.1,
 q:{p:["{I}ましょうか。"],f:["{VOL}か？"]},
 qfr:W=>W.of,
 ans:[{k:"ok",lab:"oui, volontiers",p:["ありがとうございます。/お[願|ねが]い/します。","お[願|ねが]いします","はい、お[願|ねが]いします","ええ、お[願|ねが]いします","すみません、お[願|ねが]いします","じゃ、お[願|ねが]いします","はい、{TE}ください","ありがとうございます"],pp:["ありがとうございます。/よろしく/お[願|ねが]いします。","よろしくお[願|ねが]いします","すみません、よろしくお[願|ねが]いします"],f:["ありがとう。/お[願|ねが]い。","うん、お[願|ねが]い","ありがとう","うん、ありがとう","お[願|ねが]い"]},
      {k:"non",lab:"non merci",p:["いいえ、/[大丈夫|だいじょうぶ]です。","いいえ、[結構|けっこう]です","[大丈夫|だいじょうぶ]です","ありがとうございます、でも[大丈夫|だいじょうぶ]です","いえ、[大丈夫|だいじょうぶ]です"],f:["ううん、/[大丈夫|だいじょうぶ]。","いいよ、[大丈夫|だいじょうぶ]","[大丈夫|だいじょうぶ]","ありがとう、でも[大丈夫|だいじょうぶ]"]}],
 faux:[{p:"ええ、/{I}ましょう。",f:"うん、/{VOL}。",why:"〜ましょう accepte une proposition de faire quelque chose ENSEMBLE. Ici on propose de le faire POUR toi : お願いします."},
       {p:"はい、/わかりました。",f:"うん、/わかった。",why:"わかりました répond à un ordre ou à une demande, pas à une offre d'aide."},
       {p:"いいえ、/{I}ません。",f:"ううん、/{A}ない。",why:"On ne te demande pas si TU le fais : quelqu'un t'offre son aide. Pour refuser : いいえ、大丈夫です."}],
 qf:[{p:"{TE}もいいですか。",f:"{TE}もいい？",why:"Demande de permission : on répond どうぞ.",sauf:["non"]},
     {p:"{TE}ください。",f:"{TE}。",why:"Demande : on répond わかりました."},
     {p:"{I}ましたか。",f:"{TA}？",why:"Question sur le passé : はい、〜ました / いいえ、〜ませんでした."}],
 e:"〜ましょうか (offre : « je le fais pour toi ? ») → accepter : (ありがとうございます、) お願いします. Refuser : いいえ、大丈夫です / 結構です."},

{id:"de-in",t:"de",fn:"de-in",tag:"j",poids:1.1,
 q:{p:["{I}ませんか。","[一緒|いっしょ]に{I}ませんか","{I}ましょう","{I}ましょうか","[一緒|いっしょ]に{I}ましょう"],f:["{A}ない？","[一緒|いっしょ]に{A}ない？","{VOL}","{VOL}か？"]},
 qfr:W=>"Ça te dit "+deFr(inf(W))+" ?",
 ans:[{k:"ok",lab:"oui, avec plaisir",p:["ええ、/{I}ましょう。","はい、{I}ましょう","ええ、いいですね","いいですね","はい、いいですね","ええ、ぜひ","ぜひ","いいですね、{I}ましょう","ええ、いいですね、{I}ましょう"],f:["うん、/{VOL}。","うん、いいね","いいね","いいね、{VOL}","うん、いいね、{VOL}"]},
      {k:"non",lab:"non (refus poli)",p:["すみません、/ちょっと…。","すみません、[今日|きょう]はちょっと","ちょっと"],f:["ごめん、/ちょっと…。","ごめん、[今日|きょう]はちょっと"],ch:false,rq:false}],
 faux:[{p:"いいえ、/{I}ません。",f:"ううん、/{A}ない。",why:"Refus beaucoup trop sec, comme si tu répondais à une vraie question négative. Une invitation se refuse avec ちょっと… (et une excuse)."},
       {p:"はい、/{I}ません。",f:"うん、/{A}ない。",why:"Ici 〜ませんか est une invitation, pas une question négative : はい、〜ません ne veut rien dire."},
       {p:"はい、/どうぞ。",f:"うん、/どうぞ。",why:"どうぞ autorise l'autre à faire quelque chose seul. Pour accepter une invitation : いいですね, 〜ましょう."},
       {p:"はい、/お[願|ねが]いします。",why:"お願いします accepte une offre de service. Pour une activité ensemble : いいですね, 〜ましょう."}],
 qf:[{p:"{I}ましたか。",f:"{TA}？",why:"Question sur le passé : はい、〜ました / いいえ、〜ませんでした."},
     {p:"{TE}もいいですか。",f:"{TE}もいい？",why:"Demande de permission : どうぞ."},
     {p:"{TE}ください。",f:"{TE}。",why:"Demande : わかりました."}],
 e:"〜ませんか (poli) / 〜ない？ (familier) = invitation. Accepter : ええ、〜ましょう / いいですね (うん、〜よう / いいね). Refuser : すみません、ちょっと…."},

{id:"de-ho",t:"de",fn:"de-ho",tag:"h",poids:1,
 q:{p:["{TA}ほうがいいですか。","{TA}ほうがいいでしょうか"],f:["{TA}ほうがいい？"]},
 qfr:W=>"Je ferais mieux "+deFr(inf(W))+" ?",
 ans:[{k:"oui",lab:"oui, c'est mieux",p:["はい、/{TA}ほうが/いいです。","はい、{TA}ほうがいいと[思|おも]います","ええ、{TA}ほうがいいです","ええ、{TA}ほうがいいと[思|おも]います"],f:["うん、/{TA}ほうが/いい。","うん、{TA}ほうがいいと[思|おも]う"]},
      {k:"non",lab:"non, pas besoin",p:["いいえ、/{A}なくても/いいです。","いいえ、{A}なくても[大丈夫|だいじょうぶ]です","いいえ、[大丈夫|だいじょうぶ]です","いいえ、{A}なくてもいいと[思|おも]います"],f:["ううん、/{A}なくても/いい。","ううん、{A}なくていい","ううん、[大丈夫|だいじょうぶ]"]}],
 faux:[{p:"いいえ、/{A}なかった/ほうが/いいです。",f:"ううん、/{A}なかった/ほうが/いい。",why:"Forme impossible : le conseil négatif se construit avec ない + ほうがいい, jamais なかった."},
       {p:"はい、/{A}ない/ほうが/いいです。",f:"うん、/{A}ない/ほうが/いい。",why:"はい approuve, puis tu conseilles l'inverse : contradiction."},
       {p:"いいえ、/{TA}ほうが/いいです。",f:"ううん、/{TA}ほうが/いい。",why:"いいえ puis « tu ferais mieux de le faire » : contradiction."}],
 qf:[{p:"{TE}もいいですか。",f:"{TE}もいい？",why:"Permission : on répond どうぞ ou 〜てはいけません."},
     {p:"{A}なくてもいいですか。",f:"{A}なくてもいい？",why:"« Pas besoin de… ? » : « oui » = はい、〜なくてもいいです. Les はい / いいえ ne collent pas."},
     {p:"{I}ましょうか。",f:"{VOL}か？",why:"Offre d'aide : お願いします."}],
 e:"〜たほうがいいですか (je ferais mieux ?) → oui : はい、〜たほうがいいです (plus doux : 〜と思います). Non : いいえ、〜なくてもいいです."},

/* ===== Thème 4 : quelqu'un, rien, n'importe ===== */
{id:"in-ka",t:"in",fn:"in-ka",tag:"XY",poids:1.6,
 q:{p:["{KA}{PQ}。"],f:["{KA}{FQ}？","{KA}{FQ}の？"]},
 qfr:W=>W.fk,
 ans:[{k:"oui",lab:"oui (en donnant l'information)",p:["はい、/{OUI}/{PV}。"],f:["うん、/{OUI}/{FV}。"],fr:W=>W.fy},
      {k:"non",lab:"non (rien, personne, nulle part)",p:["いいえ、/{MO}/{PN}。","いいえ、{MO}"],f:["ううん、/{MO}/{FN}。","ううん、{MO}"],fr:W=>W.fn}],
 faux:[{p:"いいえ、/{KA}/{PN}。",f:"ううん、/{KA}/{FN}。",why:"On ne garde pas か dans la réponse « non » : か + négatif = « il y a quelque chose (quelqu'un) que… pas ». Pour « rien, personne, nulle part » : も."},
       {p:"はい、/{MO}/{PN}。",f:"うん、/{MO}/{FN}。",why:"はい annonce « oui », puis も + négatif dit « rien, personne » : contradiction."},
       {p:"いいえ、/{MO}/{PV}。",f:"ううん、/{MO}/{FV}。",why:"も (« rien, personne, nulle part ») exige un verbe négatif."},
       {p:"いいえ、/{MOX}/{PN}。",f:"ううん、/{MOX}/{FN}。",why:"{MOXW}"}],
 qf:[{p:"{OU}{PQ}。",f:"{OU}{FQ}？",why:"Question ouverte (何を, 誰が, どこに…) : on donne l'information directement, sans はい ni いいえ."},
     {p:"{MO}{FN}んですか。",f:"{MO}{FN}の？",why:"Question négative (« tu n'as rien… ? ») : pour « non, rien », on confirme avec はい."},
     {p:"{KA}{PQX}。",f:"{KA}{FQX}？",why:"Le temps ne correspond pas à celui de la réponse."}],
 e:"[何|なに]か / [誰|だれ]か / どこか + question = question fermée. Oui : はい + l'information. Non : いいえ + [何|なに]も / [誰|だれ]も / どこにも + négatif (か disparaît, la particule passe avant も)."},

{id:"in-ou",t:"in",fn:"in-ou",tag:"XY",poids:1.2,
 q:{p:["{OU}{PQ}。"],f:["{OU}{FQ}？","{OU}{FQ}の？"]},
 qfr:W=>W.fo,
 ans:[{k:"info",lab:"l'information",p:["{OUI}/{PV}。"],f:["{OUI}/{FV}。"],fr:W=>W.fy,re:false},
      {k:"rien",lab:"rien, personne, nulle part",p:["{MO}/{PN}。"],f:["{MO}/{FN}。"],fr:W=>W.fn,re:false}],
 faux:[{p:"はい、/{OUI}/{PV}。",f:"うん、/{OUI}/{FV}。",why:"Question ouverte (何を, 誰が, どこに…) : on donne l'information directement. はい répond seulement à une question fermée (何か, 誰か…)."},
       {p:"いいえ、/{MO}/{PN}。",f:"ううん、/{MO}/{FN}。",why:"いいえ ne répond pas à une question ouverte. Tu peux dire « rien » sans いいえ."},
       {p:"{KA}/{PV}。",f:"{KA}/{FV}。",why:"[何|なに]か, [誰|だれ]か = « quelque chose, quelqu'un » : ça ne donne pas l'information demandée."}],
 qf:[{p:"{KA}{PQ}。",f:"{KA}{FQ}？",why:"Avec か, c'est une question fermée : la réponse commencerait par はい ou いいえ.",sauf:["rien"]},
     {p:"{OUF0}{PQ}。",f:"{OUF0}{FQ}？",why:"Ce mot interrogatif demande une autre information que celle de la réponse."},
     {p:"{OUF1}{PQ}。",f:"{OUF1}{FQ}？",why:"Ce mot interrogatif demande une autre information que celle de la réponse.",si:W=>W.ouf&&W.ouf.length>1},
     {p:"{OU}{PQX}。",f:"{OU}{FQX}？",why:"Le temps ne correspond pas à celui de la réponse."}],
 e:"Question ouverte (mot interrogatif + particule) : on répond directement par l'information, sans はい ni いいえ. La particule de la question se retrouve dans la réponse : [誰|だれ]が → [田中|たなか]さんが."},

/* ===== Thème 5 : まだ et もう ===== */
{id:"mm-mo",t:"mm",fn:"mm-mo",tag:"m",poids:1.6,
 q:{p:["もう{I}ましたか。"],f:["もう{TA}？","もう{TA}の？"]},
 qfr:W=>"Tu "+pcA(W,"déjà")+" ?",
 ans:[{k:"oui",lab:"oui, c'est fait",p:["はい、/もう/{I}ました。","はい、{I}ました","ええ、もう{I}ました"],f:["うん、/もう/{TA}。","うん、{TA}"]},
      {k:"court",lab:"non, pas encore (réponse courte)",p:["いいえ、/まだです。","まだです","いいえ、まだ{TE}いません"],f:["ううん、/まだ。","まだ","ううん、まだ{TE}ない","ううん、まだ{TE}いない"]},
      {k:"long",lab:"non, pas encore (avec le verbe)",p:["いいえ、/まだ/{TE}/いません。"],f:["ううん、/まだ/{TE}/ない。","ううん、まだ{TE}いない"]}],
 faux:[{p:"いいえ、/まだ/{I}ません/でした。",f:"ううん、/まだ/{A}なかった。",why:"Le piège n°1 : « pas encore » ne se met pas au passé. L'état « pas fait » dure encore : まだ〜ていません, ou simplement まだです."},
       {p:"いいえ、/もう/{I}ません。",f:"ううん、/もう/{A}ない。",why:"もう + négatif = « ne plus » : ça ne répond pas à « déjà ? »."},
       {p:"はい、/まだです。",f:"うん、/まだ。",why:"はい (« oui, c'est fait ») puis まだ (« pas encore ») : contradiction."},
       {p:"いいえ、/まだ/{I}ました。",why:"まだ + passé affirmatif ne veut rien dire ici."}],
 qf:[{p:"まだ{TE}いますか。",f:"まだ{TE}る？",why:"« Tu es encore en train de… ? » : « oui » = はい、まだ〜ています, « non » = いいえ、もう〜ていません."},
     {p:"もう{I}ますか。",f:"もう{DIC}の？",why:"Non-passé (« tu le fais déjà, maintenant ? ») : la réponse serait はい、もう〜ます ou いいえ、まだ〜ません.",sauf:["court","long"]},
     {p:"まだ{TE}いませんか。",f:"まだ{TE}ないの？",why:"Question négative (« pas encore ? ») : « oui, c'est fait » = いいえ、もう〜ました ; « pas encore » = はい、まだです."},
     {p:"いつ{I}ましたか。",f:"いつ{TA}？",why:"いつ attend un moment, pas はい ou いいえ.",sauf:["oui"]}],
 e:"もう〜ましたか (déjà fait ?) → oui : はい、もう〜ました. Non : いいえ、まだです / いいえ、まだ〜ていません. Jamais まだ〜ませんでした."},

{id:"mm-ma",t:"mm",fn:"mm-ma",tag:"c",poids:1.1,
 q:{p:["まだ{TE}いますか。"],f:["まだ{TE}る？","まだ{TE}いる？","まだ{TE}るの？"]},
 qfr:W=>"Tu "+prA(W,"encore")+" ?",
 ans:[{k:"oui",lab:"oui, encore",p:["はい、/まだ/{TE}/います。","はい、{TE}います","ええ、まだ{TE}います"],f:["うん、/まだ/{TE}る。","うん、まだ{TE}いる","うん、{TE}る"]},
      {k:"non",lab:"non, plus maintenant",p:["いいえ、/もう/{TE}/いません。"],f:["ううん、/もう/{TE}/ない。","ううん、もう{TE}いない"]}],
 faux:[{p:"いいえ、/まだ/{TE}/いません。",f:"ううん、/まだ/{TE}/ない。",why:"まだ〜ていません = « pas encore » (ça n'a pas commencé). Pour « plus maintenant » : もう〜ていません."},
       {p:"はい、/もう/{TE}/います。",f:"うん、/もう/{TE}る。",why:"もう〜ています = « déjà » : ça ne répond pas à « encore ? »."},
       {p:"いいえ、/もう/{I}ません/でした。",why:"Passé : la question porte sur maintenant. « Ne plus » au présent : もう〜ていません."}],
 qf:[{p:"もう{I}ましたか。",f:"もう{TA}？",why:"« Déjà fait ? » : « oui » = はい、もう〜ました, « non » = いいえ、まだです."},
     {p:"もう{TE}いますか。",f:"もう{TE}る？",why:"もう〜ていますか = « c'est déjà le cas ? » : la réponse « non » serait いいえ、まだ〜ていません."},
     {p:"{TE}もいいですか。",f:"{TE}もいい？",why:"Permission : どうぞ / 〜てはいけません."}],
 e:"まだ〜ていますか (encore ?) → oui : はい、まだ〜ています. Non : いいえ、もう〜ていません (plus maintenant). まだ〜ていません voudrait dire « pas encore »."},

{id:"mm-ka",t:"mm",fn:"mm-ka",tag:"k",poids:.9,
 q:{p:["もう{I}ますか。"],f:["もう{DIC}の？","もう{DIC}？"]},
 qfr:W=>"Tu "+prA(W,"déjà")+" ?",
 ans:[{k:"oui",lab:"oui, j'y vais",p:["はい、/もう/{I}ます。","はい、{I}ます","ええ、もう{I}ます"],f:["うん、/もう/{DIC}。","うん、{DIC}"]},
      {k:"non",lab:"non, pas encore",p:["いいえ、/まだ/{I}ません。"],f:["ううん、/まだ/{A}ない。"]}],
 faux:[{p:"いいえ、/まだ/{TE}/いません。",f:"ううん、/まだ/{TE}/ない。",why:"まだ〜ていません constate qu'une action attendue n'a pas encore eu lieu. Pour une décision (« je ne pars pas encore ») : まだ〜ません."},
       {p:"いいえ、/もう/{I}ません。",f:"ううん、/もう/{A}ない。",why:"もう + négatif = « ne plus » (je n'y vais plus jamais)."},
       {p:"いいえ、/まだ/{I}ません/でした。",f:"ううん、/まだ/{A}なかった。",why:"Passé impossible : on parle de ce que tu vas faire maintenant."}],
 qf:[{p:"もう{I}ましたか。",f:"もう{TA}？",why:"Passé (« tu l'as déjà fait ? ») : « non » = いいえ、まだです."},
     {p:"まだ{TE}いますか。",f:"まだ{TE}る？",why:"« Encore en train de… ? » : はい、まだ〜ています / いいえ、もう〜ていません."},
     {p:"{TE}もいいですか。",f:"{TE}もいい？",why:"Permission : どうぞ."}],
 e:"もう〜ますか (« tu pars déjà ? ») → oui : はい、もう〜ます. Non : いいえ、まだ〜ません (décision, futur proche)."},

/* ===== Thème 6 : questions négatives ===== */
{id:"qn-pr",t:"qn",fn:"qn-ne",tag:"a",poids:1.5,
 q:{p:["{A}ないんですか。","{A}ないのですか"],f:["{A}ないの？","{A}ないんだ？"]},
 qfr:W=>"Tu "+prN(W)+" ?",
 ans:[{k:"conf",lab:"c'est exact, je ne le fais pas",p:["はい、/{I}ません。","ええ、{I}ません","はい、{A}ないです"],f:["うん、/{A}ない。"],con:W=>"C'est exact : tu ne "+W.pr+" pas"+sp(W.cn!=null?W.cn:W.c)+"."},
      {k:"si",lab:"si, je le fais",p:["いいえ、/{I}ます。"],f:["ううん、/{DIC}。"],con:W=>"Mais si : tu "+W.pr+sp(W.c)+"."}],
 faux:[{p:"いいえ、/{I}ません。",f:"ううん、/{A}ない。",why:"Réflexe français (« non, je ne … pas »). En japonais, はい / いいえ disent si la question est juste. « Tu ne … pas ? » → « c'est exact » = はい、〜ません."},
       {p:"はい、/{I}ます。",f:"うん、/{DIC}。",why:"Pour « si », on dit que la question est fausse : いいえ、〜ます."},
       {p:"はい、/{I}ません/でした。",f:"うん、/{A}なかった。",why:"Passé : la question est au présent."}],
 qf:[{p:"{I}ますか。",f:"{DIC}？",why:"Question affirmative : はい + négatif se contredirait, いいえ + affirmatif aussi."},
     {p:"{I}ませんか。",why:"En poli, 〜ませんか est une invitation : on répond いいですね ou ちょっと…, pas はい、〜ません."},
     {p:"{I}ましたか。",f:"{TA}？",why:"Question au passé : la réponse serait au passé."}],
 e:"Question négative (〜ないんですか, 〜ないの？) : はい = « ce que tu dis est exact » → はい、〜ません. いいえ = « c'est faux » → いいえ、〜ます (« si »). C'est l'inverse du réflexe français."},

{id:"qn-pa",t:"qn",fn:"qn-ne",tag:"a",poids:1.2,
 q:{p:["{A}なかったんですか。"],f:["{A}なかったの？"]},
 qfr:W=>"Tu "+pcN(W)+" ?",
 ans:[{k:"conf",lab:"c'est exact, je ne l'ai pas fait",p:["はい、/{I}ません/でした。","はい、{A}なかったです","ええ、{I}ませんでした"],f:["うん、/{A}なかった。"],con:W=>"C'est exact : tu "+pcN(W)+"."},
      {k:"si",lab:"si, je l'ai fait",p:["いいえ、/{I}ました。"],f:["ううん、/{TA}。"],con:W=>"Mais si : tu "+pcA(W)+"."}],
 faux:[{p:"いいえ、/{I}ません/でした。",f:"ううん、/{A}なかった。",why:"Réflexe français. La question est négative : « c'est exact, je ne l'ai pas fait » = はい、〜ませんでした."},
       {p:"はい、/{I}ました。",f:"うん、/{TA}。",why:"Pour « si », on contredit la question : いいえ、〜ました."},
       {p:"はい、/{I}ません。",f:"うん、/{A}ない。",why:"Présent : la question porte sur le passé."}],
 qf:[{p:"{I}ましたか。",f:"{TA}？",why:"Question affirmative : はい + négatif se contredirait, いいえ + affirmatif aussi."},
     {p:"{A}ないんですか。",f:"{A}ないの？",why:"Présent : la réponse serait 〜ません / 〜ます."},
     {p:"{I}ませんか。",why:"Invitation : on répond いいですね ou ちょっと…."}],
 e:"〜なかったんですか → « c'est exact » : はい、〜ませんでした. « Si » : いいえ、〜ました."},

{id:"qn-mm",t:"qn",fn:"qn-ne",tag:"m",poids:1.1,
 q:{p:["まだ{TE}いないんですか。","まだ{TE}いませんか"],f:["まだ{TE}ないの？","まだ{TE}いないの？"]},
 qfr:W=>"Tu "+pcN(W,"encore")+" ?",
 ans:[{k:"conf",lab:"c'est exact, pas encore",p:["はい、/まだです。","はい、まだ{TE}いません","ええ、まだです"],f:["うん、/まだ。","うん、まだ{TE}ない"],ch:false},
      {k:"si",lab:"si, c'est déjà fait",p:["いいえ、/もう/{I}ました。","いいえ、{I}ました"],f:["ううん、/もう/{TA}。","ううん、{TA}"],con:W=>"Mais si : tu "+pcA(W,"déjà")+"."}],
 faux:[{p:"いいえ、/まだです。",f:"ううん、/まだ。",why:"Réflexe français. La question est négative (« pas encore ? ») : pour confirmer, はい、まだです."},
       {p:"はい、/もう/{I}ました。",f:"うん、/もう/{TA}。",why:"Pour dire « si, c'est fait », on contredit la question : いいえ、もう〜ました."},
       {p:"はい、/まだ/{I}ません/でした。",why:"まだ〜ませんでした ne se dit pas pour « pas encore »."}],
 qf:[{p:"もう{I}ましたか。",f:"もう{TA}？",why:"Question affirmative : « pas encore » = いいえ、まだです ; « oui, c'est fait » = はい、もう〜ました."},
     {p:"いつ{I}ましたか。",f:"いつ{TA}？",why:"いつ attend un moment, pas はい ou いいえ."},
     {p:"{TE}もいいですか。",f:"{TE}もいい？",why:"Permission : どうぞ / 〜てはいけません."}],
 e:"まだ〜ていないんですか (« pas encore ? ») → « c'est exact » : はい、まだです. « Si, c'est fait » : いいえ、もう〜ました."}
];

/* ---------- remplissage des modèles ---------- */
const PREF=/^(はい|いいえ|うん|ううん|ええ|いえ|すみません|ごめん|ありがとうございます|ありがとう)[、。]/;
function sub(t,W,ten,i){ // jetons propres à cette page
  ten=ten||TEMPS.X;
  const T2=ten===TEMPS.X?TEMPS.Y:TEMPS.X;
  return t.replace(/\{PQX\}/g,T2.PQ).replace(/\{FQX\}/g,T2.FQ).replace(/\{(PV|PN|PQ|FV|FN|FQ)\}/g,(m,k)=>ten[k])
    .replace(/\{N\}/g,W.mot).replace(/\{KA\}/g,i&&W.kav?[W.ka].concat(W.kav)[i%(W.kav.length+1)]:W.ka||"").replace(/\{MO\}/g,W.mo||"")
    .replace(/\{MOXW\}/g,W.moxw||"").replace(/\{MOX\}/g,W.mox||"").replace(/\{OUF0\}/g,(W.ouf||[])[0]||"").replace(/\{OUF1\}/g,(W.ouf||[])[1]||"")
    .replace(/\{OUI\}/g,W.oui||"").replace(/\{OU\}/g,W.ou||"");
}
const tenOf=W=>W.tags.includes("Y")?TEMPS.Y:TEMPS.X;
function rend(O,t,W,F,i){return O.fill(sub(t,W,tenOf(W),i),F);}            // avec les « / »
const aff=s=>s.replace(/\//g,"");                                           // texte affiché
const morceaux=s=>s.split("/").filter(Boolean);
function decoupe(s){const m=aff(s).match(PREF);return m?{pre:m[0],corps:aff(s).slice(m[0].length)}:{pre:"",corps:aff(s)};}
// toutes les écritures acceptées d'une réponse (sans son début), avec ou sans le complément
function ecritures(O,liste,W,F){
  const out=[];
  liste.forEach(t=>{
    const n=W.kav?W.kav.length+1:1;
    for(let i=0;i<n;i++){
      const s=rend(O,t,W,F,i),{corps}=decoupe(s),c=corps.replace(/[。？]$/,"");
      out.push(c);
      if(W.avant&&!W.ka&&/\{(I|TE|A|TA|DIC|CH|VOL|N)\}/.test(t)){out.push(W.avant+c);const m=c.match(/^(もう|まだ)/);if(m) out.push(m[0]+W.avant+c.slice(m[0].length));}
      if(W.avant&&W.ka) out.push(W.avant+c);
      if(W.mov) W.mov.forEach(v=>{if(c.includes(W.mo)) out.push(c.replace(W.mo,v));});
    }
  });
  return [...new Set(out.map(x=>x.replace(/(よね|よ|ね)$/,"")).filter(Boolean))];
}
// idem, avec le début (はい、いいえ…) à écrire soi-même
function avecDebut(O,liste,W,F){
  const pres=[...new Set(liste.map(t=>decoupe(rend(O,t,W,F)).pre))];
  return [].concat(...pres.map(p=>ecritures(O,liste.filter(t=>decoupe(rend(O,t,W,F)).pre===p),W,F).map(c=>p+c)));
}
function piegesDe(O,P,W,F,reg,preAttendu){
  return P.faux.filter(f=>f[reg]).map(f=>{
    const s=rend(O,f[reg],W,F),{pre,corps}=decoupe(s);
    const p=pre?(net(pre)===net(preAttendu)?"(?:"+reJ(net(pre))+")?":"(?:"+reJ(net(pre))+")"):"";
    const av=W.avant&&!W.ka?"(?:"+reJ(net(W.avant))+")?":"";
    return ["^"+p+av+reJ(net(corps))+"$",sub(f.why,W)];
  });
}
const regsDe=P=>["p","f"].filter(r=>P.ans.some(a=>a[r]));
const regAu=(O,P)=>{const r=regsDe(P);return r.length>1?(O.rnd(5)<3?"p":"f"):r[0];};
const question=(O,P,W,F,reg)=>W.avant+aff(rend(O,P.q[reg][0],W,F));
const qfrHtml=(P,W)=>"<br><span class=\"fr\">« "+P.qfr(W)+" »</span>";
const bulle=(qui,jp)=>"<span class=\"fr\">"+qui+" :</span> <span class=\"jp\">「"+jp+"」</span>";
const piocheP=(O,P,deja)=>O.pioche(w=>[...P.tag].some(c=>w.tags.includes(c)),deja);
const consigneDe=(a,W,reg)=>(a.con?a.con(W)+" Réponds":a.fr?"Réponds : « "+a.fr(W)+" »":"Réponds « "+a.lab+" »")+" ("+REGNOM[reg]+").";
const cellDe=(P,col)=>P.fn+"|"+col;

/* ---------- les six générateurs d'une paire ---------- */
function generateursDe(P){
  const G=[];
  // 1. question → réponse (QCM)
  G.push({id:P.id+"-qr",t:P.t,cat:"qcm",poids:1.3*P.poids,cells:[cellDe(P,"qr")],fabrique:(O,deja)=>{
    const W=piocheP(O,P,deja);if(!W) return null;
    const reg=regAu(O,P),F=O.formes(W),as=P.ans.filter(a=>a[reg]),a=pick(O,as);
    const faux=O.shuffle(P.faux.filter(f=>f[reg])).slice(0,3).map(f=>[aff(rend(O,f[reg],W,F)),sub(f.why,W)]);
    const o=uniqT([aff(rend(O,a[reg][0],W,F))].concat(faux));if(o.length<3) return null;
    return {type:"qcm",q:bulle(pick(O,PERS[reg]),question(O,P,W,F,reg))+(dur()?"":qfrHtml(P,W))+"<br>"+(a.fr?"Tu veux dire : « "+a.fr(W)+" »":"Tu veux répondre « "+a.lab+" »")+". Quelle réponse est juste ?",o,e:P.e};
  }});
  // 2. réponse → question (QCM)
  G.push({id:P.id+"-rq",t:P.t,cat:"qcm",poids:1.2*P.poids,cells:[cellDe(P,"rq")],fabrique:(O,deja)=>{
    const W=piocheP(O,P,deja);if(!W) return null;
    const reg=regAu(O,P),F=O.formes(W),as=P.ans.filter(a=>a[reg]&&a.rq!==false),a=pick(O,as);if(!a) return null;
    const qf=O.shuffle(P.qf.filter(x=>x[reg]&&!(x.sauf||[]).includes(a.k)&&(!x.si||x.si(W)))).slice(0,3).map(x=>[W.avant+aff(rend(O,x[reg],W,F)),sub(x.why,W)]);
    const o=uniqT([question(O,P,W,F,reg)].concat(qf));if(o.length<3) return null;
    return {type:"qcm",q:"Voici la réponse :<br><span class=\"jp\">「"+aff(rend(O,a[reg][0],W,F))+"」</span><br>Quelle question l'a amenée ?",o,e:P.e};
  }});
  // 3. question → réponse (champ)
  if(P.ans.some(a=>a.ch!==false)) G.push({id:P.id+"-ch",t:P.t,cat:"ecrire",poids:1.4*P.poids,cells:[cellDe(P,"qr")],fabrique:(O,deja)=>{
    const W=piocheP(O,P,deja);if(!W) return null;
    const reg=regAu(O,P),F=O.formes(W),as=P.ans.filter(a=>a[reg]&&a.ch!==false),a=pick(O,as);if(!a) return null;
    const {pre}=decoupe(rend(O,a[reg][0],W,F));
    const rep=ecritures(O,a[reg].filter(t=>decoupe(rend(O,t,W,F)).pre===pre),W,F);
    const libre=a.con; // question négative : はい / いいえ à écrire soi-même
    const pieges=piegesDe(O,P,W,F,reg,libre?"":pre);
    return {type:"champ",q:bulle(pick(O,PERS[reg]),question(O,P,W,F,reg))+(dur()?"":qfrHtml(P,W))+"<br>"+consigneDe(a,W,reg)+(libre?" Commence par はい / いいえ (ou うん / ううん).":""),
      avant:libre?"":pre,apres:"",rep:libre?avecDebut(O,a[reg],W,F):rep,
      e:P.e,indice:P.e,pieges};
  }});
  // 4. réponse → question (champ : écrire la question)
  if(P.ans.some(a=>a.rq!==false)) G.push({id:P.id+"-chq",t:P.t,cat:"ecrire",poids:1.1*P.poids,cells:[cellDe(P,"rq")],fabrique:(O,deja)=>{
    const W=piocheP(O,P,deja);if(!W) return null;
    const reg=regAu(O,P),F=O.formes(W),as=P.ans.filter(a=>a[reg]&&a.rq!==false),a=pick(O,as);if(!a) return null;
    const rep=ecritures(O,P.q[reg],W,F);
    const pieges=P.qf.filter(x=>x[reg]).map(x=>{const c=aff(rend(O,x[reg],W,F));return ["^"+(W.avant?"(?:"+reJ(net(W.avant))+")?":"")+reJ(net(c))+"$",sub(x.why,W)];});
    return {type:"champ",q:"Réponse ("+REGNOM[reg]+") : <span class=\"jp\">「"+aff(rend(O,a[reg][0],W,F))+"」</span><br>Écris la question qui l'a amenée : <span class=\"fr\">« "+P.qfr(W)+" »</span>",
      avant:"",apres:"",rep,e:P.e,indice:"La question attendue : "+aff(rend(O,P.q[reg][0],W,{DIC:"〜",A:"〜",I:"〜",TE:"〜て",TA:"〜た",CH:"〜ちゃ",VOL:"〜よう"})).replace(/〜+/g,"〜")+" "+P.e,pieges};
  }});
  // 5. selon la personne (registre)
  if(regsDe(P).length>1) G.push({id:P.id+"-re",t:P.t,cat:"nuance",poids:.9*P.poids,cells:[cellDe(P,"re")],fabrique:(O,deja)=>{
    const W=piocheP(O,P,deja);if(!W) return null;
    const as=P.ans.filter(a=>a.p&&a.f&&a.re!==false),a=pick(O,as);if(!a) return null;
    const ctx=a.pp&&O.rnd(3)===0?"pp":O.rnd(2)?"p":"f",F=O.formes(W);
    const qreg=ctx==="pp"?(P.q.pp?"pp":"p"):ctx;
    const R=r=>aff(rend(O,a[r][0],W,F));
    const WHY={f:"Forme familière : pour un ami ou la famille, pas pour quelqu'un à qui l'on parle poliment.",p:ctx==="f"?"Forme polie : correcte, mais distante entre amis. On répond dans le registre de la question.":"Forme polie normale : correcte, mais face à un client on monte d'un cran.",pp:"Très poli (langage d'accueil, de service) : trop formel ici."};
    const o=[R(ctx)];["pp","p","f"].filter(r=>r!==ctx&&a[r]).forEach(r=>o.push([R(r),WHY[r]]));
    const f=P.faux.filter(x=>x[qreg==="pp"?"p":qreg]);if(f.length){const x=pick(O,f);o.push([aff(rend(O,x[qreg==="pp"?"p":qreg],W,F)),sub(x.why,W)]);}
    const oo=uniqT(o);if(oo.length<3) return null;
    return {type:"qcm",q:bulle(pick(O,PERS[ctx]),W.avant+aff(rend(O,P.q[qreg][0],W,F)))+(dur()?"":qfrHtml(P,W))+"<br>Tu réponds « "+a.lab+" ». Quelle réponse convient le mieux à cette personne ?",o:oo,
      e:"On répond dans le registre de la question : familier à un ami, poli à un collègue ou un inconnu, très poli à un client. "+P.e,nuance:true};
  }});
  // 6. remettre la réponse en ordre (si une réponse a au moins trois morceaux)
  if(P.ans.some(a=>["p","f"].some(r=>a[r]&&morceaux(a[r][0]).length>=3))) G.push({id:P.id+"-or",t:P.t,cat:"ordre",poids:.8*P.poids,cells:[cellDe(P,"qr")],fabrique:(O,deja)=>{
    const W=piocheP(O,P,deja);if(!W) return null;
    const reg=regAu(O,P),F=O.formes(W),as=P.ans.filter(a=>a[reg]&&morceaux(rend(O,a[reg][0],W,F)).length>=3),a=pick(O,as);if(!a) return null;
    const ch=morceaux(rend(O,a[reg][0],W,F)).map(x=>x.replace(/[。？]$/,""));
    const intrus=[];O.shuffle(P.faux.filter(f=>f[reg])).forEach(f=>{morceaux(rend(O,f[reg],W,F)).map(x=>x.replace(/[。？]$/,"")).forEach(x=>{if(!intrus.length&&!ch.includes(x)) intrus.push(x);});});
    return {type:"ordre",consigne:bulle(pick(O,PERS[reg]),question(O,P,W,F,reg))+(dur()?"":qfrHtml(P,W))+"<br>Remets la réponse « "+a.lab+" » en ordre ("+REGNOM[reg]+"). Un morceau ne sert à rien.",
      fr:a.lab,ch,intrus,e:P.e,indice:"Commence par はい / いいえ (ou うん / ううん…), puis l'adverbe s'il y en a un, puis le verbe et sa terminaison."};
  }});
  return G;
}

/* ---------- « n'importe… » : 何がいい → 何でもいい ---------- */
// [mot interrogatif poli, familier, réponse でも polie, familière, sens français de la question]
const DEMOTS=[["[何|なに]","[何|なに]","[何|なん]でも","[何|なん]でも","Qu'est-ce qui te ferait plaisir\u00a0?"],
  ["いつ","いつ","いつでも","いつでも","Quand est-ce que ça t'arrange\u00a0?"],
  ["どこ","どこ","どこでも","どこでも","Où est-ce que tu veux aller\u00a0?"],
  ["どれ","どれ","どれでも","どれでも","Lequel tu veux (parmi plusieurs)\u00a0?"],
  ["どちら","どっち","どちらでも","どっちでも","Lequel des deux tu préfères\u00a0?"]];
const FAUX_DE=d=>[d[0]==="[何|なに]"?[d[0]+"もいいです。","も + affirmatif ne veut pas dire « n'importe » : on dit "+d[2]+"いいです."]:[d[0]+"がいいです。","Tu renvoies la question au lieu d'y répondre."],
  [d[0]+"かいいです。","か = « quelque… » : ce n'est pas « n'importe »."],
  ["はい、いいです。","Question ouverte (mot interrogatif) : pas de はい."],
  [d[0]==="いつ"?"いつもいいです。":"いいえ、"+d[0]+"もよくないです。",d[0]==="いつ"?"いつも = toujours.":"Tu dis que rien ne te va : l'inverse."]];
const GEN_DE=[
  {id:"in-de-qr",t:"in",cat:"qcm",poids:1.2,cells:["in-de|qr"],fabrique:O=>{
    const d=pick(O,DEMOTS),reg=O.rnd(5)<3?"p":"f";
    const q=reg==="p"?d[0]+"がいいですか。":d[1]+"がいい？",bon=reg==="p"?d[2]+"いいです。":d[3]+"いいよ。";
    return {type:"qcm",q:bulle(pick(O,PERS[reg]),q)+(dur()?"":"<br><span class=\"fr\">«\u00a0"+d[4]+"\u00a0»</span>")+"<br>Tout te va. Quelle réponse est juste\u00a0?",o:uniqT([bon].concat(O.shuffle(FAUX_DE(d)).slice(0,3))),
      e:"Mot interrogatif + でもいい = « n'importe… me va » : [何|なん]でも, いつでも, どこでも, どれでも, どちらでも (familier どっちでも)."};}},
  {id:"in-de-ch",t:"in",cat:"ecrire",poids:1.2,cells:["in-de|qr"],fabrique:O=>{
    const d=pick(O,DEMOTS),reg=O.rnd(5)<3?"p":"f";
    const q=reg==="p"?d[0]+"がいいですか。":d[1]+"がいい？";
    const rep=reg==="p"?[d[2]+"いいです",d[2]+"[大丈夫|だいじょうぶ]です",d[2]+"かまいません",d[2]+"[結構|けっこう]です"]:[d[3]+"いい",d[3]+"[大丈夫|だいじょうぶ]",d[2]+"いい"];
    return {type:"champ",q:bulle(pick(O,PERS[reg]),q)+(dur()?"":"<br><span class=\"fr\">«\u00a0"+d[4]+"\u00a0»</span>")+"<br>Réponds « n'importe… me va » ("+REGNOM[reg]+").",avant:"",apres:"",rep,
      e:"Mot interrogatif + でもいい.",indice:"Reprends le mot interrogatif de la question, ajoute でも, puis いい"+(reg==="p"?"です.":"."),
      pieges:[["(?<!で)もいい","も + affirmatif ne veut pas dire « n'importe » : でも."],["かいい","か = « quelque… » : ici でも."],["^はい","Question ouverte : pas de はい."],["なにでも","Lecture : なんでも."]]};}},
  {id:"in-de-re",t:"in",cat:"nuance",poids:.9,cells:["in-de|re"],fabrique:O=>{
    const d=pick(O,DEMOTS.filter(x=>x[0]==="どちら"||x[0]==="[何|なに]"||x[0]==="いつ"));
    const ctx=O.rnd(3)===0?"pp":O.rnd(2)?"p":"f";
    const q={pp:d[0]+"がよろしいですか。",p:d[0]+"がいいですか。",f:d[1]+"がいい？"}[ctx];
    const R={pp:d[2]+"[結構|けっこう]です。",p:d[2]+"いいです。",f:d[3]+"いいよ。"};
    const W={pp:"Très poli (結構です, かまいません) : trop formel ici.",p:ctx==="f"?"Poli : correct, mais distant entre amis.":"Poli normal : face à un client, on monte d'un cran (結構です).",f:"Familier : pas pour cette personne."};
    const o=[R[ctx]].concat(["pp","p","f"].filter(r=>r!==ctx).map(r=>[R[r],W[r]]));
    return {type:"qcm",q:bulle(pick(O,PERS[ctx]),q)+"<br>Tout te va. Quelle réponse convient le mieux à cette personne\u00a0?",o:uniqT(o),nuance:true,
      e:"どちらでも結構です / かまいません : formel. 〜でもいいです : poli. どっちでもいい : familier. Seul, 何でもいい peut sembler indifférent : ajoute une idée."};}}
];

/* ---------- l'objet LECON ---------- */
const LECON={
page:{
  id:"questions-reponses-n5",
  niveau:"N5",
  kanjiConnus:"",
  mur:40,
  libelleForme:"Traduction française"
},

themes:[
  ["on","Oui, non : reprendre le verbe",1],
  ["pe","Permission et obligation",2],
  ["de","Demande, offre, invitation",3],
  ["in","Quelque chose ? Qui ? Quoi ?",4],
  ["mm","まだ et もう",5],
  ["qn","Questions négatives",6]
],

// lignes de la carte de maîtrise : une paire question-réponse par ligne
fonctions:{
  "on-pr":["〜ますか → はい / いいえ","Répondre oui ou non au présent",null],
  "on-pa":["〜ましたか → 〜ませんでした","Répondre oui ou non au passé",null],
  "on-no":["〜ですか → そうです","Une question sur un nom",null],
  "pe-te":["〜てもいいですか","Demander la permission",null],
  "pe-ob":["〜なければなりませんか","Demander si c'est obligatoire",null],
  "pe-na":["〜なくてもいいですか","Demander si on peut s'en passer",null],
  "pe-ik":["〜てはいけませんか","Demander si c'est interdit",null],
  "de-ku":["〜てください","Une demande",null],
  "de-of":["〜ましょうか (offre)","Une offre d'aide",null],
  "de-in":["〜ませんか (invitation)","Une invitation",null],
  "de-ho":["〜たほうがいいですか","Demander un conseil",null],
  "in-ka":["[何|なに]か, [誰|だれ]か → [何|なに]も","Quelque chose ? Non, rien",null],
  "in-ou":["[何|なに]を, [誰|だれ]が → l'information","Question ouverte",null],
  "in-de":["[何|なに]がいい → [何|なん]でも","N'importe lequel",null],
  "mm-mo":["もう〜ましたか → まだです","Déjà ? Pas encore",null],
  "mm-ma":["まだ〜ていますか → もう〜ていません","Encore ? Plus maintenant",null],
  "mm-ka":["もう〜ますか → まだ〜ません","Tu pars déjà ?",null],
  "qn-ne":["〜ないんですか → はい、〜ません","Questions négatives",null]
},
// colonnes de la carte : le sens de l'exercice
registres:{qr:"question → réponse",rq:"réponse → question",re:"selon la personne"},

lexique:LEX,
gabarits:[],
variantes:{},
transformations:[],
situations:[],

// QCM rédigés : [id, thème, question, [bonne, fausses…], rappel, options]
qcm:[
  /* oui / non */
  ["q-on1","on","<span class=\"jp\">「[昨日|きのう]、[映画|えいが]を[見|み]ましたか。」</span><br>Réponse « oui » la plus naturelle :",["はい、[見|み]ました。",["はい、[私|わたし]は[昨日|きのう][映画|えいが]を[見|み]ました。","Juste, mais lourd : en japonais, on ne répète ni le sujet ni le complément. はい、見ました suffit."],["はい、そうです。","そうです confirme un nom (学生ですか). À une question avec un verbe, on reprend le verbe."],["はい、[見|み]ます。","Présent : la question est au passé."]],"Réponse courte : はい + le verbe, au temps de la question. Le reste est déjà connu.",{nuance:true,cell:"on-pa|qr"}],
  ["q-on2","on","Laquelle de ces questions ne se répond PAS par はい ou いいえ ?",["[何|なに]を[食|た]べましたか。",["[何|なに]か[食|た]べましたか。","何か = quelque chose : question fermée, はい ou いいえ."],["もう[食|た]べましたか。","Question fermée : はい、もう食べました / いいえ、まだです."],["[食|た]べてもいいですか。","Question fermée : はい、どうぞ / すみません、ちょっと…."]],"Un mot interrogatif seul (何を, 誰が, どこに, いつ) = question ouverte : on répond par l'information.",{nuance:true,cell:"in-ou|qr"}],
  ["q-on3","on","Un collègue : <span class=\"jp\">「コーヒー、[飲|の]みますか。」</span> Il t'en propose. Tu refuses poliment :",["いいえ、[大丈夫|だいじょうぶ]です。",["いいえ、[飲|の]みません。","Grammaticalement juste, mais sec : on dirait que tu n'en bois jamais. Pour décliner une offre : 大丈夫です / 結構です."],["いいえ、[飲|の]みませんでした。","Passé : la question est au présent."],["はい、[大丈夫|だいじょうぶ]です。","はい brouille le message : on ne sait plus si tu acceptes. Pour refuser : いいえ、大丈夫です."]],"Une question en 〜ますか peut être une offre. Pour refuser : いいえ、大丈夫です (ou 結構です, plus formel). Pour accepter : はい、お願いします.",{nuance:true,cell:"on-pr|re"}],
  ["q-on4","on","<span class=\"jp\">「どうでしたか。」</span> (comment c'était ?) — réponse juste :",["[楽|たの]しかったです。",["はい、[楽|たの]しかったです。","どう = comment : question ouverte, pas de はい."],["はい、そうでした。","Question ouverte : on décrit, on ne confirme pas."],["いいえ、[楽|たの]しくありません。","Question ouverte et passé : ni いいえ, ni présent."]],"どう (comment) : on répond directement par une description, au temps de la question.",{cell:"in-ou|qr"}],
  ["q-on5","on","Ton ami : <span class=\"jp\">「[明日|あした]、[来|く]る？」</span> Réponse naturelle « oui » :",["うん、[行|い]く。",["うん、[来|く]る。","Erreur classique : on « vient » vers celui qui parle. Toi, tu « vas » chez lui : 行く."],["はい、[来|き]ます。","Deux problèmes : registre poli avec un ami, et 来る au lieu de 行く."],["うん、そう。","À une question avec un verbe, on reprend le verbe."]],"来る (venir) dans la question devient 行く (aller) dans la réponse : chacun parle depuis sa place.",{nuance:true,cell:"on-pr|qr"}],
  ["q-on6","on","<span class=\"jp\">「[学生|がくせい]ですか。」</span> Tu es employé de bureau. Réponse naturelle :",["いいえ、[会社員|かいしゃいん]です。",["いいえ、[会社員|かいしゃいん]じゃありません。","Tu nies d'être employé : l'inverse de ce que tu veux dire."],["はい、[会社員|かいしゃいん]です。","はい confirmerait « oui, étudiant »."],["いいえ、そうです。","Contradiction."]],"Pour corriger : いいえ + la bonne information (〜です). Plus court : いいえ、違います.",{cell:"on-no|qr"}],
  /* permission */
  ["q-pe1","pe","Au musée, un visiteur : <span class=\"jp\">「ここで[写真|しゃしん]を[撮|と]ってもいいですか。」</span> Le gardien refuse, poliment :",["すみません、[写真|しゃしん]はちょっと…。",["いいえ、[撮|と]らなくてもいいです。","« Pas besoin de prendre de photo » : ça ne répond pas à « puis-je ? »."],["はい、[撮|と]ってはいけません。","はい (« oui, tu peux ») puis « interdit » : contradiction."],["いいえ、[撮|と]ってもいいです。","いいえ puis « tu peux » : contradiction."]],"Refus poli : すみません、〜はちょっと…. Le refus net (いいえ、撮ってはいけません) est correct, mais il sonne comme un règlement.",{nuance:true,cell:"pe-te|re"}],
  ["q-pe2","pe","<span class=\"jp\">「[今日|きょう][払|はら]わなければなりませんか。」</span> Réponds : « non, demain ça va aussi ».",["いいえ、[明日|あした]でもいいです。",["いいえ、[明日|あした]もいいです。","も = aussi, mais avec un nom + いい, on dit でもいい (« … convient aussi »)."],["いいえ、[明日|あした]ではいけません。","« Demain, c'est interdit » : le contraire."],["はい、[明日|あした]でもいいです。","はい confirmerait « il faut payer aujourd'hui »."]],"Nom + でもいいです = « … convient aussi ». Réponse type pour proposer une autre option.",{nuance:true,cell:"pe-ob|qr"}],
  ["q-pe3","pe","<span class=\"jp\">「ペンで[書|か]かなければなりませんか。」</span> → <span class=\"jp\">「いいえ、[鉛筆|えんぴつ]でもいいです。」</span> Que veut dire la réponse ?",["Non, au crayon ça va aussi.",["Non, il ne faut pas écrire au crayon.","Ce serait 鉛筆で書いてはいけません."],["Non, il faut écrire au crayon.","Ce serait 鉛筆で書かなければなりません."],["Oui, au crayon aussi.","いいえ, pas はい."]],"でもいい : « … ça va aussi ». On propose une autre option permise.",{cell:"pe-ob|rq"}],
  ["q-pe4","pe","<span class=\"jp\">「[靴|くつ]を[脱|ぬ]がなくてもいいですか。」</span> (Je peux garder mes chaussures ?) Chez toi, il faut les enlever. Réponse la plus naturelle :",["すみません、[脱|ぬ]いでください。",["いいえ、[脱|ぬ]いではいけません。","Le contraire : « tu n'as pas le droit de les enlever »."],["はい、[脱|ぬ]がなくてもいいです。","« Oui, pas besoin » : tu dis l'inverse de ce que tu veux."],["いいえ、[脱|ぬ]がなくてもいいです。","いいえ puis « pas besoin » : contradiction."]],"« Non, il faut » se dit いいえ、〜なければなりません, mais entre personnes, on préfère une demande douce : すみません、〜てください.",{nuance:true,cell:"pe-na|re"}],
  ["q-pe5","pe","Laquelle de ces questions est une question négative, où はい veut dire « oui, c'est interdit » ?",["[入|はい]ってはいけませんか。",["[入|はい]ってもいいですか。","Question affirmative : はい = « oui, tu peux »."],["[入|はい]らなければなりませんか。","Question affirmative sur l'obligation."],["[入|はい]りませんか。","Invitation (« tu n'entres pas avec nous ? »)."]],"〜てはいけませんか est négative : はい confirme l'interdiction, いいえ la lève.",{cell:"pe-ik|qr"}],
  /* demande, offre, invitation */
  ["q-de1","de","À la konbini : <span class=\"jp\">「[袋|ふくろ]はご[利用|りよう]ですか。」</span> (Vous voulez un sac ?) Tu n'en veux pas :",["いいえ、[大丈夫|だいじょうぶ]です。",["いいえ、[利用|りよう]しません。","Compréhensible, mais sec et inhabituel. La formule : 大丈夫です."],["はい、[大丈夫|だいじょうぶ]です。","Ambigu : はい fait croire que tu acceptes."],["いいえ、どうぞ。","どうぞ = « allez-y » : ça n'a pas de sens ici."]],"Offre du vendeur → accepter : はい、お願いします. Refuser : いいえ、大丈夫です (ou 大丈夫です seul).",{nuance:true,cell:"de-of|re"}],
  ["q-de2","de","À la konbini : <span class=\"jp\">「[温|あたた]めますか。」</span> (Je vous le réchauffe ?) Tu acceptes :",["はい、お[願|ねが]いします。",["はい、[温|あたた]めます。","Tu dirais que c'est TOI qui réchauffes."],["はい、どうぞ。","どうぞ autorise l'autre à faire quelque chose pour lui-même."],["はい、わかりました。","わかりました répond à une demande, pas à une offre de service."]],"Une offre de service (même sans ましょうか) s'accepte avec お願いします.",{nuance:true,cell:"de-of|qr"}],
  ["q-de3","de","Un collègue : <span class=\"jp\">「[今晩|こんばん]、[飲|の]みに[行|い]きませんか。」</span> Tu ne peux pas. Réponse polie :",["すみません、[今晩|こんばん]はちょっと…。",["いいえ、[行|い]きません。","Trop sec : on refuse une invitation avec ちょっと… et une excuse."],["はい、[行|い]きません。","〜ませんか est une invitation : はい、行きません n'a pas de sens."],["いいえ、[行|い]きませんでした。","Passé."]],"Refus d'invitation : すみません、(今晩は) ちょっと…. On laisse la phrase en suspens, c'est la politesse.",{nuance:true,cell:"de-in|re"}],
  ["q-de4","de","<span class=\"jp\">「[荷物|にもつ]、[持|も]ちましょうか。」</span> Quelle réponse accepte l'offre ?",["すみません、お[願|ねが]いします。",["ええ、[持|も]ちましょう。","〜ましょう = « faisons-le ensemble » : ici il propose de le faire pour toi."],["はい、[持|も]ちます。","Tu dirais que tu le portes toi-même."],["はい、わかりました。","Réponse à une demande, pas à une offre."]],"〜ましょうか avec un service (porter, aider, ouvrir) = offre → お願いします.",{cell:"de-of|qr"}],
  ["q-de5","de","<span class=\"jp\">「そろそろ[帰|かえ]りましょうか。」</span> (On rentre ?) Quelle réponse accepte ?",["ええ、[帰|かえ]りましょう。",["お[願|ねが]いします。","お願いします accepte une offre de service. Ici, c'est « on y va ensemble ? »."],["はい、[帰|かえ]りません。","Contradiction."],["はい、どうぞ。","どうぞ = « vas-y, toi » : tu le laisserais partir seul."]],"〜ましょうか avec une action commune (partir, manger, faire une pause) = « on le fait ? » → ええ、〜ましょう.",{nuance:true,cell:"de-in|qr"}],
  ["q-de6","de","Ton chef : <span class=\"jp\">「この[書類|しょるい]、コピーしてください。」</span> Réponse la plus adaptée :",["はい、わかりました。",["うん、わかった。","Familier : pas avec ton chef."],["はい、どうぞ。","どうぞ accorde une permission."],["はい、お[願|ねが]いします。","C'est toi qui rends le service."]],"Demande d'un supérieur : はい、わかりました (ou かしこまりました, plus formel).",{nuance:true,cell:"de-ku|re"}],
  ["q-de7","de","Ton ami : <span class=\"jp\">「[病院|びょういん]に[行|い]ったほうがいい？」</span> Tu penses que oui. Réponse naturelle :",["うん、[行|い]ったほうがいいと[思|おも]う。",["うん、[行|い]かなかったほうがいい。","Forme impossible."],["はい、[行|い]ったほうがいいです。","Juste, mais poli avec un ami."],["うん、[行|い]かないほうがいい。","Tu conseilles le contraire."]],"Conseil adouci : 〜たほうがいいと思う (je pense que tu ferais mieux de…).",{cell:"de-ho|re"}],
  /* indéfinis */
  ["q-in1","in","Fin de réunion, ton chef : <span class=\"jp\">「[何|なに]か[質問|しつもん]はありますか。」</span> Tu n'en as pas. Réponse la plus douce :",["いいえ、[特|とく]にありません。",["いいえ、[何|なに]もありません。","Correct, mais net, presque abrupt. [特|とく]に adoucit."],["いいえ、[何|なに]かありません。","か + négatif : ce n'est pas « rien »."],["はい、[何|なに]もありません。","はい + « rien » : contradiction."]],"Réponse type au travail : いいえ、特にありません (rien de particulier).",{nuance:true,cell:"in-ka|re"}],
  ["q-in2","in","Un ami t'invite au restaurant : <span class=\"jp\">「[何|なに]がいい？」</span> Tu n'as pas de préférence. Réponse aimable :",["[何|なん]でもいいよ。",["[何|なに]もいい。","も + affirmatif ne marche pas ici. « N'importe » : でも."],["[何|なに]かいい。","か = quelque chose : pas le sens voulu."],["うん、いいよ。","Question ouverte : pas de うん."]],"[何|なん]でもいい = « n'importe quoi me va ». Attention au ton : seul, ça peut sonner indifférent. Ajoute une idée : 何でもいいけど、ラーメンはどう？",{nuance:true,cell:"in-de|qr"}],
  ["q-in3","in","<span class=\"jp\">「いつがいいですか。」</span> Tu es libre tout le temps :",["いつでもいいです。",["いつもいいです。","いつも = toujours."],["いつかいいです。","いつか = un jour."],["はい、いいです。","Question ouverte : pas de はい."]],"Mot interrogatif + でもいい : いつでも, どこでも, 何でも, どれでも.",{cell:"in-de|qr"}],
  ["q-in4","in","Un client : <span class=\"jp\">「どちらがよろしいですか。」</span> Les deux te conviennent. Très poli :",["どちらでも[結構|けっこう]です。",["どっちでもいい。","Familier."],["どちらもいいです。","« Les deux sont bien » : pas tout à fait « l'un ou l'autre me va »."],["どれでもいいです。","どれ : trois choix ou plus."]],"どちらでも結構です / かまいません : formel. どっちでもいい : entre amis.",{nuance:true,cell:"in-de|re"}],
  ["q-in5","in","Ton ami a l'air soucieux. Tu demandes <span class=\"jp\">「どうしたの？」</span>. Il répond « ce n'est rien » :",["ううん、[何|なん]でもない。",["ううん、[何|なに]もない。","« Il n'y a rien » (dans un frigo, un sac) : pas « ce n'est rien »."],["ううん、[何|なに]かない。","か + négatif : pas le sens."],["うん、[何|なん]でもない。","Ici on répond ううん (non, ce n'est rien)."]],"[何|なん]でもない : expression figée, « ce n'est rien ».",{nuance:true,cell:"in-de|qr"}],
  ["q-in6","in","<span class=\"jp\">「[誰|だれ]が[来|き]ましたか。」</span> Réponse juste :",["[田中|たなか]さんが[来|き]ました。",["[田中|たなか]さんは[来|き]ました。","Pour répondre à 誰が, on garde が : l'information nouvelle se marque avec が."],["はい、[田中|たなか]さんが[来|き]ました。","Question ouverte : pas de はい."],["[誰|だれ]か[来|き]ました。","Ne donne pas l'information demandée."]],"La particule de la question passe dans la réponse : 誰が → 〜が, 何を → 〜を, どこに → 〜に.",{cell:"in-ou|qr"}],
  ["q-in7","in","Un collègue : <span class=\"jp\">「[何|なに]か[飲|の]みますか。」</span> Tu acceptes et précises :",["じゃ、お[茶|ちゃ]をお[願|ねが]いします。",["はい、[何|なに]か[飲|の]みます。","Tu répètes la question sans répondre."],["お[茶|ちゃ]でもいいです。","でもいい sonne « faute de mieux, du thé fera l'affaire » : un peu impoli."],["はい、[何|なん]でも[飲|の]みません。","Ça ne veut rien dire."]],"Offre ouverte (何か〜ますか) → じゃ、〜をお願いします. Pour refuser : いいえ、大丈夫です.",{nuance:true,cell:"in-ka|qr"}],
  /* まだ / もう */
  ["q-mm1","mm","Au restaurant : <span class=\"jp\">「ご[注文|ちゅうもん]はお[決|き]まりですか。」</span> Tu n'as pas encore choisi :",["すみません、まだです。",["いいえ、まだ[決|き]まりませんでした。","まだ + passé négatif : le piège. « Pas encore » = まだです."],["いいえ、もう[決|き]まりません。","もう + négatif = « ne plus »."],["はい、まだです。","はい (« oui, j'ai choisi ») puis まだ : contradiction."]],"Réponse type : すみません、まだです (on peut ajouter もう少し待ってください).",{nuance:true,cell:"mm-mo|re"}],
  ["q-mm2","mm","Chez quelqu'un : <span class=\"jp\">「もう[一杯|いっぱい]どうですか。」</span> (Encore un verre ?) Tu refuses poliment :",["いいえ、もう[結構|けっこう]です。",["いいえ、まだ[結構|けっこう]です。","まだ = encore, pas encore : ici on veut « ça suffit, plus maintenant »."],["はい、もう[結構|けっこう]です。","はい fait croire que tu acceptes."],["いいえ、もう[飲|の]みませんでした。","Passé, et sec."]],"もう結構です / もう大丈夫です = « ça suffit, merci ». Ici もう marque le seuil atteint.",{nuance:true,cell:"mm-ma|re"}],
  ["q-mm3","mm","<span class=\"jp\">「まだ[寒|さむ]いですか。」</span> Il ne fait plus froid :",["いいえ、もう[寒|さむ]くないです。",["いいえ、まだ[寒|さむ]くないです。","まだ〜ない = pas encore (il ne fait pas encore froid)."],["いいえ、もう[寒|さむ]いです。","もう + affirmatif = « déjà » : contradiction avec いいえ."],["はい、もう[寒|さむ]くないです。","はい confirmerait « encore froid »."]],"まだ (encore) → « non » avec もう + négatif (plus maintenant).",{cell:"mm-ma|qr"}],
  ["q-mm4","mm","Ton chef : <span class=\"jp\">「[報告書|ほうこくしょ]、もう[書|か]いた？」</span> Tu ne l'as pas fini. Meilleure réponse :",["すみません、まだです。[明日|あした]までに[出|だ]します。",["うん、まだ。","Familier avec ton chef, et un まだ seul inquiète."],["いいえ、まだ[書|か]きませんでした。","Le piège まだ〜ませんでした."],["いいえ、もう[書|か]きません。","« Je ne l'écris plus » : grave contresens."]],"Au travail : まだです + un délai. Même si le chef parle en familier, tu réponds poliment.",{nuance:true,cell:"mm-mo|re"}],
  ["q-mm5","mm","<span class=\"jp\">「もう[大丈夫|だいじょうぶ]ですか。」</span> (après une maladie) Tu es guéri :",["はい、もう[大丈夫|だいじょうぶ]です。",["はい、まだ[大丈夫|だいじょうぶ]です。","まだ大丈夫 = « ça tient encore » : autre sens."],["いいえ、もう[大丈夫|だいじょうぶ]です。","いいえ puis « ça va maintenant » : contradiction."],["はい、[大丈夫|だいじょうぶ]でした。","Passé : tu parles de maintenant."]],"もう + état = « désormais » : もう大丈夫です.",{cell:"mm-mo|qr"}],
  /* questions négatives */
  ["q-qn1","qn","<span class=\"jp\">「[誰|だれ]も[来|こ]なかったんですか。」</span> Effectivement, personne n'est venu :",["はい、[誰|だれ]も[来|き]ませんでした。",["いいえ、[誰|だれ]も[来|き]ませんでした。","Réflexe français. La question est négative : « c'est exact » = はい."],["はい、[誰|だれ]か[来|き]ませんでした。","か + négatif : ce n'est pas « personne »."],["いいえ、[誰|だれ]も[来|き]ました。","も + affirmatif : impossible."]],"Question négative → はい confirme : はい、誰も来ませんでした. Pour « si, quelqu'un est venu » : いいえ、田中さんが来ました.",{nuance:true,cell:"qn-ne|qr"}],
  ["q-qn2","qn","<span class=\"jp\">「[誰|だれ]も[来|こ]なかったんですか。」</span> En fait, Tanaka est venu :",["いいえ、[田中|たなか]さんが[来|き]ました。",["はい、[田中|たなか]さんが[来|き]ました。","はい confirmerait « personne n'est venu »."],["いいえ、[誰|だれ]も[来|き]ませんでした。","Tu confirmes « personne » : il faut はい."],["いいえ、[田中|たなか]さんは[来|き]ませんでした。","Ça ne contredit pas la question."]],"Contredire une question négative : いいえ + ce qui s'est vraiment passé.",{cell:"qn-ne|qr"}],
  ["q-qn3","qn","Une collègue, gentiment : <span class=\"jp\">「[寒|さむ]くないですか。」</span> Tu n'as pas froid, tout va bien :",["はい、[大丈夫|だいじょうぶ]です。",["いいえ、[寒|さむ]くないです。","Réflexe français : いいえ voudrait dire « si, j'ai froid »… puis tu dis le contraire."],["いいえ、[大丈夫|だいじょうぶ]です。","いいえ annonce « si, j'ai froid » : message brouillé."],["はい、[寒|さむ]いです。","はい confirme « pas froid », puis « j'ai froid » : contradiction."]],"〜くないですか (tu n'as pas… ?) : « non, ça va » = はい、大丈夫です. « Si, un peu » = いいえ、ちょっと寒いです.",{nuance:true,cell:"qn-ne|re"}],
  ["q-qn4","qn","<span class=\"jp\">「お[昼|ひる]、[一緒|いっしょ]に[食|た]べませんか。」</span> Tu acceptes :",["ええ、[食|た]べましょう。",["はい、[食|た]べません。","Ce n'est pas une question négative mais une invitation."],["いいえ、[食|た]べます。","Logique de question négative : mais 〜ませんか poli = invitation."],["いいえ、[食|た]べません。","Refus sec."]],"〜ませんか poli = invitation, pas question négative. Pour une vraie question négative : 〜ないんですか.",{nuance:true,cell:"qn-ne|rq"}],
  ["q-qn5","qn","Laquelle est une vraie question négative (« tu ne manges pas ? »), et pas une invitation ?",["[食|た]べないんですか。",["[食|た]べませんか。","En poli, c'est presque toujours une invitation (« ça te dit de manger ? »)."],["[食|た]べましょうか。","Proposition : « on mange ? »."],["[食|た]べてもいいですか。","Demande de permission."]],"Question négative polie : 〜ないんですか (ou 〜ないのですか). 〜ませんか = invitation.",{cell:"qn-ne|rq"}],
  ["q-qn6","qn","Un ami : <span class=\"jp\">「パーティー、[行|い]かないの？」</span> Tu n'y vas pas, tu as un empêchement :",["うん、ちょっと[用事|ようじ]があって…。",["ううん、[行|い]かない。","ううん dit « faux, j'y vais » puis « je n'y vais pas » : contradiction."],["ううん、ちょっと[用事|ようじ]があって…。","ううん annoncerait « si, j'y vais »."],["うん、[行|い]く。","うん confirme « je n'y vais pas » puis « j'y vais »."]],"うん confirme la question négative, puis on donne une raison (〜て…), sans finir la phrase : c'est poli.",{nuance:true,cell:"qn-ne|re"}]
],

// champs rédigés : [id, thème, consigne, avant, après, [réponses], rappel, options]
champs:[
  ["c-on1","on","<span class=\"jp\">「[日本語|にほんご]が[分|わ]かりますか。」</span> Réponds « un peu » (poli), en reprenant le verbe.","","",["[少|すこ]し[分|わ]かります","はい、[少|すこ]し[分|わ]かります","ええ、[少|すこ]し[分|わ]かります","[少|すこ]しだけ[分|わ]かります","はい、[少|すこ]しだけ[分|わ]かります"],"[少|すこ]し + verbe : « un peu ».",{cell:"on-pr|qr",pieges:[["(分|わ)かりません$","« Un peu » : 少し分かります (affirmatif). 少しも分かりません = pas du tout."]]}],
  ["c-on2","on","Ton ami : <span class=\"jp\">「[明日|あした]、うちに[来|く]る？」</span> Réponds « oui » (familier).","うん、","",["[行|い]く"],"On va chez quelqu'un : 行く, même s'il a dit 来る.",{nuance:true,cell:"on-pr|qr",pieges:[["(来|く)る$","Chez lui, tu « vas » : 行く. 来る, c'est venir vers celui qui parle."],["(行|い)きます$","Le sens est bon, mais on te parle en familier : 行く."]]}],
  ["c-on3","on","<span class=\"jp\">「[学生|がくせい]ですか。」</span> Tu es employé de bureau (会社員). Corrige poliment.","いいえ、","",["[会社員|かいしゃいん]です"],"いいえ + la bonne information.",{cell:"on-no|qr",pieges:[["じゃありません$","Là tu nies d'être employé. Donne la bonne information : 会社員です."]]}],
  ["c-on4","on","<span class=\"jp\">「[昨日|きのう]、どこに[行|い]きましたか。」</span> Réponds : au parc (公園).","","",["[公園|こうえん]に[行|い]きました","[公園|こうえん]へ[行|い]きました","[公園|こうえん]です"],"Question ouverte : on donne l'information, la particule に reste, pas de はい.",{cell:"in-ou|qr",pieges:[["^はい","Question ouverte (どこ) : pas de はい."],["(行|い)きます$","Passé : 行きました."]]}],
  ["c-pe1","pe","<span class=\"jp\">「ペンで[書|か]かなければなりませんか。」</span> Réponds « non, au crayon (鉛筆) ça va aussi » (poli).","いいえ、","",["[鉛筆|えんぴつ]でもいいです","[鉛筆|えんぴつ]でも[大丈夫|だいじょうぶ]です","[鉛筆|えんぴつ]でもかまいません","[鉛筆|えんぴつ]で[書|か]いてもいいです","[鉛筆|えんぴつ]でも[書|か]いてもいいです"],"Nom + でもいいです : « … convient aussi ».",{nuance:true,cell:"pe-ob|qr",pieges:[["(鉛筆|えんぴつ)もいい","Avec un nom : でもいい, pas もいい."]]}],
  ["c-pe2","pe","<span class=\"jp\">「[靴|くつ]を[脱|ぬ]がなくてもいいですか。」</span> Chez toi, il faut les enlever. Réponds par une demande douce.","すみません、","",["[脱|ぬ]いでください"],"Plutôt que なければなりません, une demande : 〜てください.",{nuance:true,cell:"pe-na|qr",pieges:[["(脱|ぬ)いではいけません","Le contraire : interdit de les enlever."],["(脱|ぬ)がないでください","Le contraire : « ne les enlève pas »."]]}],
  ["c-pe3","pe","Au bureau : <span class=\"jp\">「お[手洗|てあら]いを[借|か]りてもいいですか。」</span> Réponds « oui, je vous en prie » (poli).","はい、","",["どうぞ"],"Permission accordée : どうぞ.",{cell:"pe-te|qr",pieges:[["お(願|ねが)い","お願いします accepte une offre. Pour autoriser : どうぞ."]]}],
  ["c-de1","de","À la konbini : <span class=\"jp\">「[温|あたた]めますか。」</span> Accepte.","はい、","",["お[願|ねが]いします"],"Offre de service → お願いします.",{cell:"de-of|qr",pieges:[["(温|あたた)めます","Tu dirais que tu réchauffes toi-même."],["どうぞ","どうぞ autorise l'autre à faire quelque chose pour lui-même."]]}],
  ["c-de2","de","À la konbini : <span class=\"jp\">「[袋|ふくろ]はご[利用|りよう]ですか。」</span> Refuse poliment.","いいえ、","",["[大丈夫|だいじょうぶ]です","[結構|けっこう]です"],"Refuser une offre : 大丈夫です / 結構です.",{cell:"de-of|qr"}],
  ["c-de3","de","Une collègue : <span class=\"jp\">「[今晩|こんばん]、[飲|の]みに[行|い]きませんか。」</span> Accepte avec enthousiasme (poli).","ええ、","",["[行|い]きましょう","いいです","いいですね、[行|い]きましょう","ぜひ","ぜひ[行|い]きましょう"],"Invitation acceptée : いいですね, 〜ましょう.",{cell:"de-in|qr",pieges:[["(行|い)きます$","Possible, mais on accepte une invitation avec 〜ましょう ou いいですね."],["(行|い)きません","Ce n'est pas une question négative : c'est une invitation."]]}],
  ["c-de4","de","Un client : <span class=\"jp\">「これ、[明日|あした]までにお[願|ねが]いします。」</span> Réponds « bien, Monsieur » (très poli).","","",["かしこまりました","はい、かしこまりました","[承知|しょうち]しました","はい、[承知|しょうち]しました","[承知|しょうち]いたしました","はい、[承知|しょうち]いたしました"],"Face à un client : かしこまりました.",{nuance:true,cell:"de-ku|re",pieges:[["(分|わ)かりました$","Correct, mais face à un client on dit かしこまりました."]]}],
  ["c-in1","in","Ton chef : <span class=\"jp\">「[何|なに]か[質問|しつもん]はありますか。」</span> Tu n'en as pas : réponds en douceur.","いいえ、","",["[特|とく]にありません","[特|とく]にないです"],"[特|とく]に〜ない : « rien de particulier ».",{nuance:true,cell:"in-ka|re",pieges:[["(何|なに)もありません","Correct, mais un peu abrupt. 特に adoucit."]]}],
  ["c-in2","in","<span class=\"jp\">「いつがいいですか。」</span> Tu es libre tout le temps (poli).","","",["いつでもいいです","いつでも[大丈夫|だいじょうぶ]です","いつでもかまいません","いつでも[結構|けっこう]です"],"いつでも = n'importe quand.",{cell:"in-de|qr",pieges:[["いつも","いつも = toujours."],["いつか","いつか = un jour."]]}],
  ["c-in3","in","Un ami : <span class=\"jp\">「どっちがいい？」</span> Les deux te vont (familier).","","",["どっちでもいい","どちらでもいい"],"どっちでもいい : l'un ou l'autre me va.",{cell:"in-de|qr",pieges:[["どっちもいい|どちらもいい","« Les deux sont bien » : ici on veut « l'un ou l'autre me va » : でも."],["です$","On te parle en familier."]]}],
  ["c-in4","in","<span class=\"jp\">「[誰|だれ]が[来|き]ましたか。」</span> Réponds : M. Tanaka (田中さん).","","",["[田中|たなか]さんが[来|き]ました","[田中|たなか]さんです"],"Réponse à 誰が : 〜が来ました (ou 〜です).",{cell:"in-ou|qr",pieges:[["さんは","Après 誰が, l'information nouvelle se marque avec が."],["^はい","Question ouverte : pas de はい."]]}],
  ["c-mm1","mm","Au restaurant : <span class=\"jp\">「ご[注文|ちゅうもん]はお[決|き]まりですか。」</span> Pas encore (poli, court).","すみません、","",["まだです"],"まだです : la réponse courte et naturelle.",{cell:"mm-mo|qr",pieges:[["ませんでした","まだ + passé négatif : le piège. « Pas encore » = まだです."]]}],
  ["c-mm2","mm","<span class=\"jp\">「まだ[時間|じかん]がありますか。」</span> Il n'y en a plus (poli).","いいえ、","",["もうありません","もうないです"],"Plus maintenant : もう + négatif.",{cell:"mm-ma|qr",pieges:[["まだ","まだ + négatif = pas encore. « Plus » : もう."]]}],
  ["c-mm3","mm","Chez quelqu'un : <span class=\"jp\">「もう[一杯|いっぱい]どうですか。」</span> Refuse poliment (« ça suffit, merci »).","いいえ、","",["もう[結構|けっこう]です","もう[大丈夫|だいじょうぶ]です","[結構|けっこう]です","[大丈夫|だいじょうぶ]です"],"もう結構です : ça suffit, merci.",{nuance:true,cell:"mm-ma|re",pieges:[["まだ","まだ = encore. Ici : もう (le seuil est atteint)."]]}],
  ["c-qn1","qn","<span class=\"jp\">「[何|なに]も[食|た]べないんですか。」</span> C'est exact, tu ne manges rien (poli). Commence par はい ou いいえ.","","",["はい、[何|なに]も[食|た]べません","ええ、[何|なに]も[食|た]べません","はい、[何|なに]も"],"Question négative : はい confirme.",{nuance:true,cell:"qn-ne|qr",pieges:[["^いいえ","Réflexe français. はい = « c'est exact »."],["^(はい|ええ)$","Complète : はい、何も食べません."]]}],
  ["c-qn2","qn","Une collègue : <span class=\"jp\">「[寒|さむ]くないですか。」</span> Tu as un peu froid (poli). Commence par はい ou いいえ.","","",["いいえ、ちょっと[寒|さむ]いです","いいえ、[少|すこ]し[寒|さむ]いです","いいえ、[寒|さむ]いです"],"Pour « si », on contredit : いいえ、ちょっと寒いです.",{nuance:true,cell:"qn-ne|qr",pieges:[["^はい","はい confirmerait « je n'ai pas froid »."]]}],
  ["c-qn3","qn","Un ami : <span class=\"jp\">「パーティー、[行|い]かないの？」</span> Si, tu y vas (familier). Commence par うん ou ううん.","","",["ううん、[行|い]く","ううん、[行|い]くよ"],"Contredire : ううん + affirmatif.",{cell:"qn-ne|qr",pieges:[["^うん","うん confirmerait « je n'y vais pas »."],["(行|い)きます","On te parle en familier : 行く."]]}]
],

// phrases à remettre en ordre (rédigées)
ordre:[
  ["r-on1","on","",["はい、","[見|み]","ました"],{consigne:"<span class=\"jp\">「[映画|えいが]を[見|み]ましたか。」</span><br>Remets la réponse « oui » en ordre.",intrus:["です"]}],
  ["r-pe1","pe","",["いいえ、","[鉛筆|えんぴつ]","でも","いいです"],{consigne:"<span class=\"jp\">「ペンで[書|か]かなければなりませんか。」</span><br>« Non, au crayon ça va aussi. »",intrus:["は"]}],
  ["r-de1","de","",["すみません、","[今晩|こんばん]は","ちょっと…"],{consigne:"<span class=\"jp\">「[今晩|こんばん]、[飲|の]みに[行|い]きませんか。」</span><br>Refuse poliment.",intrus:["いいえ、"]}],
  ["r-in1","in","",["いいえ、","[特|とく]に","ありません"],{consigne:"<span class=\"jp\">「[何|なに]か[質問|しつもん]はありますか。」</span><br>« Non, rien de particulier. »",intrus:["か"]}],
  ["r-mm1","mm","",["すみません、","まだ","[書|か]いて","いません"],{consigne:"<span class=\"jp\">「[報告書|ほうこくしょ]、もう[書|か]きましたか。」</span><br>« Désolé, je ne l'ai pas encore écrit. »",intrus:["でした"]}],
  ["r-qn1","qn","",["はい、","[誰|だれ]","も","[来|き]ませんでした"],{consigne:"<span class=\"jp\">「[誰|だれ]も[来|こ]なかったんですか。」</span><br>« C'est exact, personne n'est venu. »",intrus:["か"]}]
],

// erreurs fréquentes reconnues partout
pieges:[
  ["まだ.*ませんでした$","« Pas encore » ne se met pas au passé : まだ〜ていません, ou まだです."],
  ["なかったほうが","Conseil négatif : ない + ほうがいい, jamais なかった."]
],

carte:{lignes:"fn",colonnes:"reg"},

genres:{remplir:0,forme:0,retour:0,sens:0,prod:0,registre:0,situation:0,transformation:0,famille:0,qcm:1,champ:1,ordre:1},
dosage:{all:{ecrire:.42,qcm:.3,nuance:.2,ordre:.08}},

generateurs:[].concat(...PAIRES.map(generateursDe),GEN_DE)
};
