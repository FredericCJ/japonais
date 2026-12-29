// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* =====================================================================
   Données de la page « Tous les usages de やる ».
   Sept thèmes : faire, donner, 〜てやる, ouvert ou à l'affiche, réactions et formules, mots formés, familier et risqué.
   Tables des générateurs : ARTS et AUX (faire), DONS (donner), SERVICES, DEFIS et VALEURS (〜てやる), LIEUX et VOIX
   (ouvert), REAC et FORMULES (réactions), MOTS (mots formés), RECRIRE et POUR_QUI (registre).
   Choisir entre する et やる : page suru-yaru. Outils communs : ../outils-usages.js. Format : GUIDE.md.
   ===================================================================== */
import {met,pick,tire,choix,jpS,frS,trou} from "../outils-usages.js";

/* trou() pour une phrase entière. Aide masquée, tout est à écrire : l'exercice donne alors les noms à employer (« mots ») et accepte
   d'autres débuts naturels (« autres »), « 私は » en tête (« je »), d'autres phrases (« plus »), et les graphies 3年, 子ども. */
const net=s=>s.replace(/[。！？\s]+$/,"").replace(/(よね|よ|ね)$/,"");
const CHIFFRES={一:1,三:3,五:5,七:7,十:10};
const graphie=s=>s.replace(/\[([一三五七十])([年時度回人番位])\|[^\]]+\]/g,(m,n,c)=>CHIFFRES[n]+c).replaceAll("[子供|こども]","[子|こ]ども");
function trouV(O,{autres=[],plus=[],je,mots,...x}){
  const t=trou(O,x);
  if(!O.masque()) return t;
  if(mots) t.q+="<br>"+jpS(mots);
  const D=[x.debut||"",...autres],debuts=je?D.concat(D.map(d=>"[私|わたし]は"+d)):D;
  t.rep=[...new Set(t.rep.concat(debuts.flatMap(d=>x.rep.map(r=>net(d+r+(x.fin||"")))),plus).flatMap(r=>[r,graphie(r)]))];
  return t;
}
const noms=d=>d.replace(/([をに]|まで)$/,"").replace(/\](に|を|の)/g,"]、"); // les noms d'un début de phrase, sans les particules
const ICI="Juste aussi ; ici, réponds avec やる.";
// un する à la place de やる ; mais やってみることにします est juste : aucun や… dans la réponse
const SURU_ICI="^(?!.*や[っらりるれろ])(.*[をはうにで])?(し(た|て|ま|な)|する|すれ|さ[せれ])";
const PAS_SURU=[SURU_ICI,"On demande やる ici, pas する."],OUVERT=[SURU_ICI,"Un commerce ouvert : やる, pas する."];
const A_VENIR=["やりますか?$","やります annonce une ouverture à venir ; les horaires habituels : やっています."];
const KURE=["くれ","くれる : on me donne à moi."];
const TEIRU=["やっています","やってます","やっているんです","やってるんです"];
const LAISSE=["やらせてください","やらせてくださいませんか","やらせてもらえませんか","やらせてもらえますか","やらせていただけませんか","やらせていただけますか","やらせてくれませんか","やらせていただけないでしょうか","やらせてもらえないでしょうか"];

/* ---------- 1. faire ---------- */
const ARTS=[["[柔道|じゅうどう]","du judo"],["[空手|からて]","du karaté"],["[剣道|けんどう]","du kendo"],["[合気道|あいきどう]","de l'aïkido"],["[書道|しょどう]","de la calligraphie"],
  ["ダンス","de la danse"],["[陶芸|とうげい]","de la poterie"],["[将棋|しょうぎ]","du shōgi"],["ヨガ","du yoga"],["[釣|つ]り","de la pêche"]];
const TEMPS=[["[三年|さんねん]","trois ans"],["[十年|じゅうねん]","dix ans"],["[半年|はんとし]","six mois"],["[五年|ごねん]","cinq ans"]];
const G_DUREE={id:"g-duree",t:"fa",cat:"ecrire",poids:1.5,cells:["du|ecr"],fabrique:(O,deja)=>{
  const [n,fr]=tire(O,ARTS,deja),[d,dfr]=pick(O,TEMPS),o=n+"を",sans=fr.replace(/^(du|de la) /,"de ").replace(/^de l'/,"d'");
  const [f,debut,autres,rep,e,indice,...p]=[
    ["Je fais "+fr+" depuis "+dfr+".",o+d,[d+o,o+d+"[間|かん]",d+"[間|かん]"+o,"もう"+d+o,o+"もう"+d,o+d+"[前|まえ]から",d+"[前|まえ]から"+o,n+"は"+d,n+"はもう"+d],[...TEIRU,"やっております"],
      "Une activité qui dure encore : 〜をやっている.","Ça continue aujourd'hui : やる, à la forme ています.",["やりました$","Ça continue : 〜ています."],["やって(い)?まし","Au passé, ce serait fini."]],
    ["Enfant, je faisais "+fr+".","[子供|こども]の[時|とき]、"+o,["[子供|こども]の[時|とき]に"+o,"[子供|こども]の[頃|ころ]"+o,"[子供|こども]の[頃|ころ]に"+o,"[子供|こども]の[時|とき]は"+o,"[子供|こども]の[頃|ころ]は"+o,"[小|ちい]さい[時|とき]"+o],["やっていました","やってました","やっていたんです","やってたんです","やっておりました"],
      "Une activité qui a duré, puis s'est arrêtée : 〜をやっていた.","Une habitude du passé : やる, à la forme ていました.",["やりました$","Une période, pas une seule fois : 〜ていました."],["やって(い)?ます","C'est du passé : 〜ていました."]],
    ["J'ai déjà fait "+fr+", une fois.","[一度|いちど]、"+o,[o+"[一度|いちど]","[一度|いちど]だけ"+o,o+"[一度|いちど]だけ","[一回|いっかい]"+o,o+"[一回|いっかい]","[一回|いっかい]だけ"+o,o+"[一回|いっかい]だけ"],["やったことがあります","やったことあります","やったことがあるんです","やったことあるんです","やったことはあります","やってみたことがあります","やってみました","やりました"],
      "Une expérience, même d'une seule fois : 〜たことがある.","« J'ai déjà… » : やった + ことがあります.",["やること","L'expérience demande la forme た : やったこと."],["やって(い)?(た|まし)","Une seule fois : やったことがある."]],
    ["Je ne fais plus "+sans+".",n+"は、もう",["もう"+n+"は","もう"+o,o+"もう"],["やっていません","やってません","やっていないんです","やってないんです","やっていないです","やってないです","やっておりません"],
      "« Ne plus » : もう + négatif de やっている.","もう + 〜ていません.",["やりません$","« J'ai arrêté » est un état : 〜ていません."],["やめ",ICI]]
  ][O.rnd(4)];
  return trouV(O,{q:"Traduis (poli, avec やる) : "+frS(f),mots:n,je:1,debut,autres,rep,fin:"。",e,indice,pieges:[PAS_SURU,...p]});
}};
const TRAVAUX=[["[準備|じゅんび]","les préparatifs"],["[計算|けいさん]","les calculs"],["[翻訳|ほんやく]","la traduction"],["[掃除|そうじ]","le ménage"],["[片付|かたづ]け","le rangement"],["[書類|しょるい]の[整理|せいり]","le tri des papiers"]];
/* x : ce qui précède la tâche (y : variantes, aide masquée) ; je : le sujet est « je » ; p, s : la forme neutre et son sens (QCM) ; non : sens trop proche, jamais proposé ; pg : pièges */
const AUX=[
  {x:"",y:["[先|さき]に","[前|まえ]もって"],je:1,fr:n=>"Je fais "+n+" à l'avance.",rep:["やっておきます","やっときます"],e:"〜ておく : on le fait d'avance, pour la suite.",p:"やっておいた",s:"Je l'ai fait d'avance."},
  {x:"[兄|あに]が",y:["[兄|あに]は","[兄|あに]が[私|わたし]のために"],fr:n=>"Mon grand frère a fait "+n+" pour moi.",rep:["やってくれました","やってくれたんです"],e:"〜てくれる : quelqu'un agit pour moi.",p:"やってくれた",s:"Quelqu'un l'a fait pour moi.",non:"Quelqu'un l'a fait, à ma demande.",pg:[["もら","Avec [兄|あに]が, le sujet est celui qui agit : 〜てくれる."]]},
  {x:"[私|わたし]に",y:[""],fr:n=>"Laissez-moi faire "+n+".",rep:LAISSE,e:"やらせる : laisser faire. やらせて + ください : laissez-moi faire.",p:"やらせてもらった",s:"On m'a laissé le faire.",pg:[["やって","« Faites-le-moi » : ici, c'est toi qui agis."]]},
  {x:"[一人|ひとり]で",y:["[自分|じぶん]で"],je:1,fr:n=>"Je vais essayer de faire "+n+" sans aide.",rep:["やってみます","やってみようと[思|おも]います","やってみましょう","やってみることにします"],e:"〜てみる : essayer, pour voir.",p:"やってみた",s:"J'ai essayé de le faire."},
  {x:"[今日中|きょうじゅう]に",y:["[今日|きょう]"],je:1,fr:n=>"J'en finis avec "+n+" aujourd'hui.",rep:["やってしまいます","やっちゃいます"],e:"〜てしまう : en finir complètement.",p:"やってしまった",s:"C'est fini, une bonne fois."},
  {x:"[毎日|まいにち]、",je:1,fr:n=>"Tous les jours, on m'impose de faire "+n+".",rep:["やらされています","やらされてます","やらされます","やらされているんです","やらされてるんです","やらせられています","やらせられてます","やらせられます"],e:"やらされる : être forcé de faire.",p:"やらされた",s:"On m'a imposé de le faire."},
  {x:"[友達|ともだち]に",je:1,fr:n=>"J'ai fait faire "+n+" par un ami.",rep:["やってもらいました","やってもらったんです"],e:"〜てもらう : obtenir que quelqu'un le fasse.",p:"やってもらった",s:"Quelqu'un l'a fait, à ma demande.",non:"Quelqu'un l'a fait pour moi.",pg:[["やらせ","やらせる sonne comme un ordre ; à un ami : 〜てもらう."]]}
];
const G_AUX={id:"g-aux",t:"fa",cat:"ecrire",poids:1.3,cells:["fa|ecr"],fabrique:(O,deja)=>{
  const A=tire(O,AUX,deja),[n,fr]=pick(O,TRAVAUX);
  return trouV(O,{q:"Traduis (poli, avec やる) : "+frS(A.fr(fr)),mots:n,je:A.je,debut:A.x+n+"を",autres:[A.x,...(A.y||[])].flatMap(x=>[x+n+"を",n+"を"+x,n+"は"+x]),rep:A.rep,fin:"。",e:A.e,indice:A.e,
    pieges:[PAS_SURU,["やて","Forme て de やる : やって."],...(A.pg||[]),["([^し]た|[るくて]|[^ょ]う)$","Poli : ます, ました, ください."]]});
}};
const G_AUXSENS={id:"g-aux-sens",t:"fa",cat:"nuance",poids:1.2,cells:["fa|comp"],fabrique:(O,deja)=>{
  const A=tire(O,AUX,deja),[n]=pick(O,TRAVAUX);
  return {type:"qcm",q:jpS("「"+n+"を"+A.p+"。」")+" Que s'est-il passé ?",o:choix(O,A.s,AUX.filter(x=>x!==A&&x.s!==A.non).map(x=>[x.s,"Ce serait "+x.p+"."])),e:A.e};
}};

/* ---------- 2. donner ---------- */
/* sens ; à qui ; quoi ; « Un ami m'a donné… » quand le cadeau peut aussi venir vers moi */
const DONS=[
  ["bas","[庭|にわ]の[木|き]","aux arbres du jardin","[水|みず]","de l'eau"],["bas","[犬|いぬ]","au chien","えさ","à manger"],["bas","[猫|ねこ]","au chat","ミルク","du lait"],
  ["bas","[金魚|きんぎょ]","au poisson rouge","えさ","à manger"],["bas","[鳥|とり]","à l'oiseau","パン","du pain"],["bas","[弟|おとうと]","à mon petit frère","お[小遣|こづか]い","de l'argent de poche"],
  ["egal","[友達|ともだち]","à un ami","お[土産|みやげ]","un souvenir","Un ami"],["egal","[同僚|どうりょう]","à un collègue","チョコレート","du chocolat","Un collègue"],["egal","クラスメート","à un camarade de classe","[写真|しゃしん]","une photo","Un camarade de classe"],
  ["haut","[先生|せんせい]","au professeur","お[花|はな]","des fleurs","Le professeur"],["haut","[社長|しゃちょう]","au patron","お[酒|さけ]","du saké","Le patron"],["haut","お[客|きゃく]さま","à un client","カタログ","un catalogue"]
];
const VERS_MOI=["や[りっ]|あげ","Le cadeau vient vers moi : ni やる ni あげる."];
const SENS={ // réponses, explication, pièges
  bas:[["やりました","あげました","やったんです","あげたんです","[与|あた]えました"],"Vers une plante, un animal, un plus jeune : やる, ou あげる, plus doux.",[KURE,["差し|さし","[差|さ]し[上|あ]げる monte vers un supérieur."],["(^|を)し","する ne veut jamais dire « donner »."]]],
  egal:[["あげました","あげたんです"],"Vers un égal : あげる.",[["や[りっ]","やる rabaisse un égal : あげる."],KURE,["差し|さし","Trop respectueux pour un égal : あげる."]]],
  haut:[["[差|さ]し[上|あ]げました","[差|さ]し[上|あ]げたんです","お[渡|わた]ししました"],"Vers un supérieur, avec respect : [差|さ]し[上|あ]げる.",[["や[りっ]","De haut en bas : très impoli ici."],["(^|を)(あ|上)げ","Correct, mais sans respect particulier : [差|さ]し[上|あ]げる."],["くださ","くださる : c'est l'autre qui donne."]]],
  moi:[["くれました","くれたんです"],"On me donne : くれる.",[VERS_MOI,["くださ","くださる est pour un supérieur : くれる suffit."],["もら","もらう : le sujet serait celui qui reçoit."]]],
  moiH:[["くださいました","くださったんです"],"Un supérieur me donne : くださる.",[VERS_MOI,["くれ","Juste, mais sans le respect demandé : くださる."],["もら|いただ","もらう, いただく : le sujet serait celui qui reçoit."]]]
};
const G_DON={id:"g-don",t:"do",cat:"ecrire",poids:1.6,cells:["do|ecr"],fabrique:(O,deja)=>{
  const [s,a,af,o,of,qui]=tire(O,DONS,deja),moi=!!qui&&O.rnd(3)===0,[rep,e,pieges]=SENS[moi?(s==="haut"?"moiH":"moi"):s];
  return trouV(O,{q:"Traduis avec le « donner » qui convient (poli"+(s==="haut"?", avec respect":"")+") : "+frS(moi?qui+" m'a donné "+of+".":"J'ai donné "+of+" "+af+"."),mots:a+"、"+o,je:!moi,debut:a+(moi?"が":"に")+o+"を",
    autres:moi?[a+"は"+o+"を",a+"が[私|わたし]に"+o+"を",a+"は[私|わたし]に"+o+"を",o+"を"+a+"が",o+"は"+a+"が"]:[o+"を"+a+"に",o+"は"+a+"に"],rep,fin:"。",e,indice:e,pieges});
}};
const JEUNES=["[弟|おとうと]","[妹|いもうと]","[息子|むすこ]","[娘|むすめ]","[孫|まご]"],RESPECT=["[先生|せんせい]","[部長|ぶちょう]","お[客|きゃく]さま","[社長|しゃちょう]","[友達|ともだち]のお[母|かあ]さん"];
const G_QUI={id:"g-qui",t:"do",cat:"nuance",poids:1.3,cells:["do|ch"],fabrique:(O,deja)=>{
  const bas=O.rnd(2),o=pick(O,["[本|ほん]","お[菓子|かし]","[写真|しゃしん]"].concat(bas?[]:["お[茶|ちゃ]"])); // お茶をやる évoque la cérémonie du thé
  return {type:"qcm",q:jpS("「＿＿に"+o+"を"+(bas?"やりました":"[差|さ]し[上|あ]げました")+"。」")+" Qui convient ?",
    o:choix(O,tire(O,bas?JEUNES:RESPECT,deja),(bas?RESPECT:JEUNES).map(x=>[x,bas?"やる de haut en bas : impoli.":"[差|さ]し[上|あ]げる : trop respectueux pour un plus jeune."])),
    e:bas?"やる descend : un plus jeune de ta famille, un animal, une plante.":"[差|さ]し[上|あ]げる monte : quelqu'un à qui tu dois du respect."};
}};

/* ---------- 3. 〜てやる ---------- */
/* début ; français ; verbe ; autres formes て acceptées ; autres débuts (aide masquée) */
const SERVICES=[
  ["[弟|おとうと]にお[金|かね]を","J'ai prêté de l'argent à mon petit frère.",["[貸|か]す","g"]],["[妹|いもうと]の[引|ひ]っ[越|こ]しを","J'ai aidé ma petite sœur à déménager.",["[手伝|てつだ]う","g"]],
  ["[息子|むすこ]に[自転車|じてんしゃ]を","J'ai acheté un vélo à mon fils.",["[買|か]う","g"]],["[娘|むすめ]に[絵本|えほん]を","J'ai lu un livre d'images à ma fille.",["[読|よ]む","g"],["[読|よ]み[聞|き]かせて"]],
  ["[犬|いぬ]の[足|あし]を","J'ai lavé les pattes du chien.",["[洗|あら]う","g"]],["[弟|おとうと]を[空港|くうこう]まで","J'ai accompagné mon petit frère à l'aéroport.",["[送|おく]る","g"],["[連|つ]れて[行|い]って","[送|おく]って[行|い]って"],["[弟|おとうと]を[空港|くうこう]に","[空港|くうこう]に[弟|おとうと]を"]],
  ["[妹|いもうと]に[運転|うんてん]を","J'ai appris à conduire à ma petite sœur.",["[教|おし]える","i"]],["[孫|まご]に[昔|むかし]の[写真|しゃしん]を","J'ai montré de vieilles photos à mes petits-enfants.",["[見|み]せる","i"]],
  ["[弟|おとうと]の[時計|とけい]を","J'ai réparé la montre de mon petit frère.",["[直|なお]す","g"],["[修理|しゅうり]して"]],["[子供|こども]にお[弁当|べんとう]を","J'ai fait un bento à mon enfant.",["[作|つく]る","g"],[],["[子供|こども]のお[弁当|べんとう]を"]]
];
const DEFIS=[
  ["","Je vais gagner",["[勝|か]つ","g"]],["[試験|しけん]に","Je vais réussir l'examen",["[合格|ごうかく]する","s"],["[受|う]かって","[通|とお]って"]],["","Je vais maigrir",["[痩|や]せる","i"]],
  ["お[金持|かねも]ちに","Je vais devenir riche",["なる","g"],[],["[金持|かねも]ちに"]],["[最後|さいご]まで","Je vais courir jusqu'au bout",["[走|はし]る","g"],["[走|はし]り[切|き]って","[走|はし]り[抜|ぬ]いて"]],["[漢字|かんじ]を[全部|ぜんぶ]","Je vais retenir tous les kanji",["[覚|おぼ]える","i"],["[暗記|あんき]して"],["[全部|ぜんぶ]の[漢字|かんじ]を","[漢字|かんじ]をすべて","すべての[漢字|かんじ]を"]],
  ["たばこを","Je vais arrêter de fumer",["やめる","i"],[],["タバコを"]],["[有名|ゆうめい]に","Je vais devenir célèbre",["なる","g"]],["[一番|いちばん]に","Je vais finir en tête",["なる","g"],["ゴールして"],["[一位|いちい]に","トップに"]]
];
const G_TEYARU={id:"g-te-yaru",t:"te",cat:"ecrire",poids:2.4,cells:["te|ecr"],fabrique:(O,deja)=>{
  const defi=O.rnd(2),[d,fr,v,a=[],b=[]]=tire(O,defi?DEFIS:SERVICES,deja),rep=l=>[met(v,"{TE}"),...a].flatMap(t=>l.map(y=>t+y)),m=d.match(/^(.+?\])([にを])(.+(?:を|まで))$/);
  return defi?trouV(O,{q:"Dis ta détermination avec 〜てやる : "+frS(fr+", coûte que coûte !"),mots:noms(d),debut:"[絶対|ぜったい]に"+d,autres:[d,...b].flatMap(x=>["[絶対|ぜったい]に"+x,"[絶対|ぜったい]"+x,"[必|かなら]ず"+x,x,x+"[絶対|ぜったい]に","[私|わたし]は[絶対|ぜったい]に"+x]),
      rep:rep(["やる","やるぞ","やるんだ","やるから","やるからな","やります"]),fin:"！",e:"〜てやる, sans personne à aider : une décision ferme, presque rageuse.",indice:"Forme て du verbe + やる.",
      pieges:[["みせ|見せ","Juste aussi (〜てみせる) ; ici, entraîne-toi à 〜てやる."],["あげ|くれ","Personne ne reçoit de service ici : 〜てやる."]]})
    :trouV(O,{q:"Traduis (〜てやる, poli) : "+frS(fr),mots:noms(d),je:1,debut:d,autres:m?[m[3]+m[1]+m[2],...(m[2]==="に"?[m[1]+"のために"+m[3]]:[]),...b]:b,rep:rep(["やりました","やったんです"]),fin:"。",
      e:"Service rendu à un plus jeune ou à un animal : forme て + やる.",indice:"Forme て du verbe, puis やりました.",
      pieges:[["あげ","Juste et plus doux ; ici, entraîne-toi à 〜てやる."],["くれ|もら","Là, c'est moi qui recevrais le service."],["[てで]やった$","Poli : 〜てやりました."]]});
}};
const VALEURS=[ // 0 service, 1 menace, 2 décision
  ["[弟|おとうと]に[漢字|かんじ]を[教|おし]えてやった。",0],["[子供|こども]に[上着|うわぎ]を[着|き]せてやった。",0],["[猫|ねこ]のためにドアを[開|あ]けてやった。",0],["[重|おも]いだろう。[持|も]ってやるよ。",0],["[妹|いもうと]に[席|せき]を[譲|ゆず]ってやった。",0],
  ["お[母|かあ]さんに[言|い]ってやる！",1],["やめないと、[警察|けいさつ]を[呼|よ]んでやるぞ。",1],["[覚|おぼ]えてろ。[仕返|しかえ]ししてやるからな。",1],["[今度|こんど][来|き]たら、[追|お]い[出|だ]してやる。",1],
  ["[来年|らいねん]は[優勝|ゆうしょう]してやる！",2],["[今年|ことし]こそ、[試験|しけん]に[受|う]かってやる。",2],["[最後|さいご]まで[歩|ある]いてやる！",2],["いつか[有名|ゆうめい]になってやる！",2]
];
const G_VALEUR={id:"g-valeur",t:"te",cat:"nuance",poids:1.4,cells:["te|comp"],fabrique:(O,deja)=>{
  const [s,juste]=tire(O,VALEURS,deja);
  return {type:"qcm",q:jpS("「"+s+"」")+" C'est…",o:["un service rendu","une menace","une ferme décision, pour soi"],ordreFixe:true,juste,
    e:["Quelqu'un en profite : un plus jeune, un animal, un proche.","L'action vise quelqu'un, et pas pour son bien.","Personne n'en profite : je me jure de le faire."][juste]};
}};

/* ---------- 4. ouvert, à l'affiche ---------- */
const LIEUX=[["あのパン[屋|や]","Cette boulangerie est ouverte"],["[駅|えき]の[本屋|ほんや]","La librairie de la gare est ouverte"],["[近|ちか]くの[薬局|やっきょく]","La pharmacie d'à côté est ouverte"],
  ["あのラーメン[屋|や]","Ce restaurant de ramen est ouvert"],["[駅前|えきまえ]の[花屋|はなや]","Le fleuriste devant la gare est ouvert"],["あの[喫茶店|きっさてん]","Ce café est ouvert"]];
const MOMENTS=[ // moment ; français ; variantes (aide masquée)
  ["[日曜日|にちようび]も","le dimanche aussi",["[日曜|にちよう]も","[日曜日|にちようび]でも"]],["[夜|よる][十時|じゅうじ]まで","jusqu'à 22 h",["[十時|じゅうじ]まで","[夜|よる]の[十時|じゅうじ]まで","22[時|じ]まで"]],
  ["[朝|あさ][七時|しちじ]から","dès 7 h du matin",["[七時|しちじ]から","[朝|あさ]の[七時|しちじ]から"]],["お[正月|しょうがつ]も","même au Nouvel An",["お[正月|しょうがつ]でも","お[正月|しょうがつ]にも"]],
  ["[夜遅|よるおそ]くまで","jusque tard le soir",["[遅|おそ]くまで"]]
];
const G_OUVERT={id:"g-ouvert",t:"ou",cat:"ecrire",poids:1.4,cells:["ou|ecr"],fabrique:(O,deja)=>{
  const [l,fr]=tire(O,LIEUX,deja),[m,mfr,v]=pick(O,MOMENTS),q=O.rnd(3)===0;
  return trouV(O,{q:"Traduis (poli, avec やる) : "+frS(fr+" "+mfr+(q?" ?":".")),mots:l,debut:l+"は"+m,autres:[m,...v].flatMap(x=>[l+"は"+x,l+x,x+l+"は"]),rep:TEIRU,fin:q?"か。":"。",
    e:"Un commerce ouvert : やっている.",indice:"L'activité tourne : やる, à la forme ています.",pieges:[["開い|あい",ICI],OUVERT,A_VENIR,["営業|えいぎょう","Juste, en langage d'annonce ; ici, réponds avec やる."]]});
}};
const VOIX=[ // qui parle ; sa phrase ; les autres ; rappel
  ["Un ami te renseigne sur un magasin :","まだやってるよ。",[["まだ[営業|えいぎょう]しております。","Langage d'annonce, étrange entre amis."],["まだしてるよ。","Un commerce ouvert : やる, pas する."],["まだやってやるよ。","〜てやる : « je le fais pour toi »."]],"Entre amis : やってる."],
  ["Le panneau au guichet d'une banque :","[三時|さんじ]まで[営業|えいぎょう]しております。",[["[三時|さんじ]までやってるよ。","Familier : pas dans une banque."],["[三時|さんじ]までやってやります。","〜てやる rabaisse la clientèle."],["[三時|さんじ]までやりなさい。","C'est un ordre !"]],"À l'écrit, face à la clientèle : [営業|えいぎょう]しております."],
  ["Le site d'un cinéma annonce un film :","[六月|ろくがつ]より[上映|じょうえい]いたします。",[["[六月|ろくがつ]からやっちゃいます。","Très familier."],["[六月|ろくがつ]よりやられます。","やられる : se faire battre."],["[六月|ろくがつ]より[開店|かいてん]いたします。","[開店|かいてん] : un magasin, pas un film."]],"Projeter un film, à l'écrit : [上映|じょうえい]する."],
  ["Le communiqué d'une chaîne de télé :","[夜|よる][九時|くじ]から[放送|ほうそう]します。",[["[夜|よる][九時|くじ]からやるぞ。","Cri entre amis."],["[夜|よる][九時|くじ]から[開店|かいてん]します。","[開店|かいてん] : ouvrir un magasin."],["[夜|よる][九時|くじ]からやってもらいます。","« On le fera faire par quelqu'un. »"]],"Diffuser, à l'écrit : [放送|ほうそう]する. À l'oral : やる."],
  ["Tu conseilles un film à une amie :","[来週|らいしゅう]までやってるよ。",[["[来週|らいしゅう]まで[上映|じょうえい]いたします。","Langage d'annonce."],["[来週|らいしゅう]までしてるよ。","Un film « passe » : やる, pas する."],["[来週|らいしゅう]までやらせるよ。","やらせる : faire faire."]],"Un film à l'affiche, à l'oral : やってる."],
  ["Un critique écrit, à propos d'un acteur :","[主役|しゅやく]を[見事|みごと]に[演|えん]じた。",[["[主役|しゅやく]をやっちゃった。","Très familier, ton de gaffe."],["[主役|しゅやく]を[営業|えいぎょう]した。","[営業|えいぎょう] : un commerce."],["[主役|しゅやく]をやってやった。","Ton de défi : pas dans un article."]],"Jouer un rôle, à l'écrit : [演|えん]じる. À l'oral : やる."],
  ["Tu appelles un musée :","[月曜日|げつようび]もやっていますか。",[["[月曜日|げつようび]もやってる？","Familier : au téléphone, garde ます."],["[月曜日|げつようび]もやりましたか。","Au passé : « c'était ouvert ? »"],["[月曜日|げつようび]もしていますか。","Un lieu ouvert : やる, pas する."]],"やっていますか : poli, et courant au téléphone."]
];
const G_VOIX={id:"g-voix",t:"ou",cat:"nuance",poids:1.4,cells:["ou|ch"],fabrique:(O,deja)=>{const [q,b,f,e]=tire(O,VOIX,deja);return {type:"qcm",q,o:choix(O,b,f),e};}};

/* ---------- 5. réactions et formules ---------- */
/* j : la réaction ; g : son sens ; s : ses situations ; non : les réactions qui n'y conviennent pas */
const REAC={
  yatta:{j:"やった！",g:"« Youpi ! »",s:["Tu gagnes au tirage au sort :","On t'annonce un jour de congé en plus :","Le concert complet : il reste une place pour toi !"],non:"chatta yarareta iya"},
  chatta:{j:"やっちゃった。",g:"« Oups, la gaffe. »",s:["Ton sac est resté dans le train :","Tu casses un verre chez des amis :","Ce mail est parti à la mauvaise personne :"],non:"yatta yarune yokuyatta shika"},
  yarareta:{j:"やられた！",g:"« Je me suis fait avoir. »",s:["Un ami t'a fait une farce :","On t'a volé ton vélo :","L'autre équipe marque à la dernière seconde :"],non:"yatta shika yokuyatta"},
  yarune:{j:"やるね！",g:"« Pas mal ! »",s:["Un ami saute plus haut que toi :","Tu découvres qu'une amie parle cinq langues :","Un copain sort un plat digne d'un chef :"],non:"chatta iya shika"},
  yokuyatta:{j:"よくやった！",g:"« Bien joué », dit d'en haut.",s:["Un entraîneur félicite son équipe :","Un parent, devant un bon bulletin :"],non:"chatta yarareta iya shika"},
  shika:{j:"やるしかない！",g:"« Il n'y a plus qu'à. »",s:["L'examen est demain, plus le choix :","Personne d'autre ne peut le faire :","Le client attend, il faut se lancer :"],non:"yatta chatta yarareta yokuyatta"},
  iya:{j:"やってられない！",g:"« J'en ai marre. »",s:["On te rend le dossier pour la cinquième fois :","Tu fais tout, les autres bavardent :","Encore des heures sup non payées :"],non:"yatta yarune yokuyatta"}
};
const G_REAC={id:"g-reaction",t:"re",cat:"nuance",poids:1.6,cells:["re|ch"],fabrique:(O,deja)=>{
  const R=REAC[pick(O,Object.keys(REAC))];
  return {type:"qcm",q:tire(O,R.s,deja),o:choix(O,R.j,R.non.split(" ").map(k=>[REAC[k].j,REAC[k].g])),e:R.j.replace(/[！。]/,"")+" : "+R.g};
}};
const FORMULES=[ // ligne de la carte ; français ; début ; réponses ; fin ; indice ; précision ; autres débuts, noms (aide masquée)
  ["re","Youpi, c'est gagné !","",["やった","やったあ","やったぁ","やったー","やったぞ","やりました"],"！","« Faire » au passé, tout seul."],
  ["re","Je me suis fait avoir !","",["やられた","やられちゃった","やられてしまった","やられました"],"！","Tu as subi : やる au passif, au passé."],
  ["re","Oups, la gaffe !","",["やっちゃった","やってしまった","やっちまった","やっちゃいました","やってしまいました","やらかした","やらかしちゃった"],"。","〜てしまった, en version courte."],
  ["re","Bien joué !","",["よくやった","よくやったな","よくやったぞ","よくやりました","よくやってくれた","よくやってくれました"],"！","よく + やる au passé."," (à ton équipe, dit d'en haut)"],
  ["fo","Il n'y a plus qu'à s'y mettre.","もう、",["やるしかない","やるしかないです","やるしかありません"],"。","やる + しか + négatif.","",[""]],
  ["fo","Quand on veut, on peut.","",["やればできる","やればできます","やればできるんです","やればできるんだ"],"。","Condition de やる + できる."],
  ["fo","J'en ai marre, je n'en peux plus !","もう、",["やってられない","やっていられない","やってらんない","やってられません","やっていられません","やってられるか","やってらんねえ","やってられねえ"],"！","やっている, au possible négatif.","",[""]],
  ["fo","Avec ce salaire, je ne m'en sors pas.","この[給料|きゅうりょう]では、",["やっていけない","やってけない","やっていけません","やっていけないです","やっていけないんです"],"。","やって + いける, au négatif : tenir dans la durée.","",["この[給料|きゅうりょう]じゃ","この[給料|きゅうりょう]だと","この[給料|きゅうりょう]で","こんな[給料|きゅうりょう]では","こんな[給料|きゅうりょう]じゃ"],"[給料|きゅうりょう]"],
  ["fo","Le printemps est arrivé.","[春|はる]が",["やってきた","やって[来|き]た","やってきました","やって[来|き]ました"],"。","やって + くる, au passé.","",["もう[春|はる]が"],"[春|はる]"],
  ["fo","Un typhon arrive bientôt.","もうすぐ[台風|たいふう]が",["やってくる","やって[来|く]る","やってきます","やって[来|き]ます"],"。","やって + くる.","",["[台風|たいふう]がもうすぐ","まもなく[台風|たいふう]が","もうじき[台風|たいふう]が"],"[台風|たいふう]"]
];
const G_FORMULE={id:"g-formule",t:"re",cat:"ecrire",poids:1.6,cells:["re|ecr","fo|ecr"],fabrique:(O,deja,cible)=>{
  const [c,fr,debut,rep,fin,indice,note="",autres,mots]=tire(O,FORMULES.filter(l=>!cible||cible.startsWith(l[0])),deja);
  return {...trouV(O,{q:"Dis-le avec une formule en やる : "+frS(fr)+note,mots,autres,debut,rep,fin,e:"À savoir d'un bloc : "+rep[0]+".",indice,
    pieges:[["(^|う)(した|され|して|すれ|する)","La formule se dit avec やる."],["(^|が)(来|き)(た|ま)","Juste aussi ; ici, emploie やってくる."],["くま","くる fait きます, きました."]]}),cell:c+"|ecr"};
}};

/* ---------- 6. mots formés sur やる ---------- */
/* avant ; après ; français ; réponses ; sens ; mauvais mots du QCM. La phrase est l'exercice même : elle reste affichée, aide masquée ou non. */
const MOTS=[
  ["","を[教|おし]えてください。","Montrez-moi comment on fait.",["やり[方|かた]"],"la manière de faire",["やりとり","やりがい","やる[気|き]"]],
  ["[子供|こども]たちは","があります。","Les enfants sont motivés.",["やる[気|き]"],"l'envie de s'y mettre",["やり[方|かた]","やりとり","やりすぎ"]],
  ["この[仕事|しごと]は","があります。","Ce travail en vaut la peine.",["やりがい","やり[甲斐|がい]","やる[価値|かち]"],"ce qui rend une tâche gratifiante",["やりすぎ","やりとり","やり[直|なお]し"]],
  ["[友達|ともだち]とメールの","をしています。","J'échange des mails avec une amie.",["やりとり","やり[取|と]り"],"un échange, dans les deux sens",["やりくり","やり[直|なお]し","やりすぎ"]],
  ["[少|すこ]ないお[金|かね]で","しています。","Je me débrouille avec peu d'argent.",["やりくり","やり[繰|く]り"],"s'organiser avec ce qu'on a",["やりとり","やりがい","やり[方|かた]"]],
  ["[冗談|じょうだん]でも、それは","です。","Même pour rire, c'est exagéré.",["やりすぎ","やり[過|す]ぎ"],"dépasser la limite",["やりがい","やりくり","やりとり"]],
  ["あの[人|ひと]は","があります。","C'est quelqu'un d'attentionné.",["[思|おも]いやり"],"penser à l'autre",["やる[気|き]","やりがい","やりとり"]],
  ["[仕事|しごと]を","にしないでください。","Ne laissez pas le travail en plan.",["やりっぱなし","やりっ[放|ぱな]し","やりかけ","やりかけのまま","やりっぱなしのまま"],"faire sans finir ni ranger",["やりとり","やり[方|かた]","[思|おも]いやり"]],
  ["もう[一度|いちど]、[最初|さいしょ]から","。","Je recommence depuis le début. (poli)",["やり[直|なお]します","やり[直|なお]すんです"],"refaire, en mieux",["やりすぎます","やり[残|のこ]します","やりきります"]],
  ["[最後|さいご]まで","！","J'ai tenu jusqu'au bout !",["やりきった","やり[切|き]った","やり[遂|と]げた","やり[抜|ぬ]いた","やり[通|とお]した","やりきりました","やり[切|き]りました","やり[遂|と]げました"],"faire jusqu'au bout",["やりすぎた","やり[直|なお]した","やり[残|のこ]した"]],
  ["まだ","ことがあります。","J'ai encore des choses inachevées.",["やり[残|のこ]した","やり[残|のこ]している","やり[残|のこ]してる","やりかけの"],"laisser inachevé",["やりすぎた","やりきった","やり[直|なお]した"]],
  ["ここはうるさくて、[勉強|べんきょう]が","です。","Avec ce bruit, c'est dur d'étudier.",["やりにくい","しにくい","やりづらい","しづらい"],"difficile à faire",["やりやすい","やりすぎ","やりがい"]]
];
const SENS_MOT=[...MOTS.map(m=>[m[3][0].replace(/(ます|った|した|い)$/,""),m[4]]),["やりやす","facile à faire"]];
const G_MOT={id:"g-mot",t:"mo",cat:"ecrire",poids:1.5,cells:["mo|ecr"],fabrique:(O,deja)=>{
  const [debut,fin,fr,rep,s]=tire(O,MOTS,deja);
  return {type:"champ",q:"Complète avec un mot formé sur やる : "+frS(fr),avant:debut,apres:fin,rep,e:rep[0]+" : "+s+".",indice:"Le mot veut dire : « "+s+" ».",
    pieges:[["やる(方|かた|直|なお|す|と|が|く|き[っり]|残|のこ|に|っ)","Le mot part du radical やり."],["やり(気|き$)","[気|き] suit la forme du dictionnaire : やる[気|き]."],["仕方|しかた","Juste aussi ; ici, un mot en やり."],
      ["^や(ります|った|ってみます)$|やってい|やってな|やらな|やりたい","Juste aussi ; ici, un mot composé en やり."]]};
}};
const G_MOTSENS={id:"g-mot-sens",t:"mo",cat:"nuance",poids:1.4,cells:["mo|ch"],fabrique:(O,deja)=>{
  const [a,f,fr,rep,s,x]=tire(O,MOTS,deja);
  return {type:"qcm",q:"Quel mot pour dire "+frS(fr)+"<br>"+jpS(a+"＿＿"+f),o:choix(O,rep[0],x.map(m=>[m,"« "+SENS_MOT.find(([k])=>m.startsWith(k))[1]+" »"])),e:rep[0]+" : "+s+"."};
}};

/* ---------- 7. familier et risqué ---------- */
/* consigne ; phrase familière ; début ; réponses ; fin ; rappel ; autres débuts, autres phrases (aide masquée) */
const RECRIRE=[
  ["À un client, avec humilité","[私|わたし]がやるよ。","[私|わたし]が",["いたします","[致|いた]します","させていただきます","[担当|たんとう]いたします","[対応|たいおう]いたします","[承|うけたまわ]ります","[担当|たんとう]させていただきます","[対応|たいおう]させていただきます"],"。","Pour soi, face à un client : いたします.",["わたくしが"]],
  ["Sur une affiche, avec [行|おこな]う","[来月|らいげつ]、バザーをやるよ。","[来月|らいげつ]、バザーを",["[行|おこな]います","[行|おこ]ないます"],"。","À l'écrit officiel : [行|おこな]います."],
  ["Avec le « donner » du respect","[先生|せんせい]にお[花|はな]をやった。","[先生|せんせい]にお[花|はな]を",["[差|さ]し[上|あ]げました","[差|さ]し[上|あ]げたんです"],"。","Donner vers le haut : [差|さ]し[上|あ]げる.",["お[花|はな]を[先生|せんせい]に"]],
  ["À propos de l'enfant d'une amie","あの[子|こ]にお[菓子|かし]をやった。","あの[子|こ]にお[菓子|かし]を",["あげました","あげたんです"],"。","L'enfant d'un autre : あげる.",["お[菓子|かし]をあの[子|こ]に"]],
  ["En entretien d'embauche","バイトでレジをやってた。","アルバイトでレジの[仕事|しごと]を",["しておりました","していました","いたしておりました","[担当|たんとう]しておりました","[担当|たんとう]していました","[経験|けいけん]しました"],"。","En entretien : しておりました (humble) ou していました.",["アルバイトでレジを","アルバイトで、レジの[担当|たんとう]を"]],
  ["À ton professeur, avec respect","[週末|しゅうまつ]、[何|なに]やるの？","[週末|しゅうまつ]は[何|なに]を",["なさいます","されます","なさるんです","されるんです","なさっています","なさるご[予定|よてい]です","されるご[予定|よてい]です","なさる[予定|よてい]です","される[予定|よてい]です"],"か。","L'action d'un supérieur : なさいます ou されます.",["[週末|しゅうまつ]、[何|なに]を","[週末|しゅうまつ]に[何|なに]を","[週末|しゅうまつ]には[何|なに]を"]],
  ["Chez le médecin, avec けが","[足|あし]をやっちゃった。","[足|あし]を",["けがしました","[怪我|けが]しました","[怪我|けが]してしまいました","[怪我|けが]したんです"],"。","Se blesser, sans argot : けがする.",[],["[足|あし]に[怪我|けが]をしました","[足|あし]に[怪我|けが]をしてしまいました"]]
];
const G_RECRIRE={id:"g-recrire",t:"ev",cat:"ecrire",poids:1.6,cells:["ev|tr"],fabrique:(O,deja)=>{
  const [ou,s,debut,rep,fin,e,autres,plus]=tire(O,RECRIRE,deja);
  return trouV(O,{q:"Redis-le en poli, sans やる. "+ou+" :<br>"+jpS("「"+s+"」"),debut,autres,plus,rep,fin,e,indice:e,
    pieges:[["や[りっるら]","On te demande la phrase sans やる."],["^(します|しました)$","Poli, mais neutre ; ici, on demande plus."],["行きます|いきます","[行|おこな]う se lit おこなう."],["^いたしています","いたす va avec おる : いたしております."],["開催|かいさい","Juste aussi ; ici, avec [行|おこな]う."],["(^|を)(けが|怪我)を","Après [足|あし]を, pas de second を : けがしました."]]});
}};
const POUR_QUI=[ // 0 amis, 1 chef, 2 client, 3 affiche
  ["[一杯|いっぱい]やろうぜ。",0,"やろうぜ : invitation entre copains."],["これ、やるよ。",0,"« Je te le donne », très familier."],["[腰|こし]をやっちゃってさ。",0,"« Je me suis fait mal au dos », très familier."],
  ["はい、[私|わたし]がやります。",1,"Volontaire et poli : parfait au bureau."],["[明日|あした]までにやっておきます。",1,"やっておきます : ce sera fait. Courant au bureau."],["もうやってあります。",1,"やってあります : c'est déjà fait. Poli, courant au bureau."],
  ["いらっしゃいませ。ご[案内|あんない]いたします。",2,"ご + nom + いたします : face à la clientèle."],["[後|のち]ほど、お[部屋|へや]までお[届|とど]けいたします。",2,"お + radical + いたします : à l'hôtel, par exemple."],
  ["[花火大会|はなびたいかい]を[開催|かいさい]します。",3,"[開催|かいさい]する : organiser, à l'écrit."],["[避難訓練|ひなんくんれん]を[行|おこな]います。",3,"[行|おこな]う : écrit officiel."],["[夏|なつ]のセール、[実施中|じっしちゅう]！",3,"[実施中|じっしちゅう] : « en cours », style d'affiche."]
];
const G_POUR_QUI={id:"g-pour-qui",t:"ev",cat:"nuance",poids:1.4,cells:["ev|comp"],fabrique:(O,deja)=>{
  const [s,juste,e]=tire(O,POUR_QUI,deja);
  return {type:"qcm",q:jpS("「"+s+"」")+" Où cette phrase est-elle le plus à sa place ?",o:["entre amis","au bureau, à ton chef","à un client","sur une affiche"],ordreFixe:true,juste,e};
}};

/* =====================================================================
   La leçon
   ===================================================================== */
export default {

page:{
  id:"usages-yaru", // clé de sauvegarde : ne plus la changer
  niveau:"N5",      // furigana au-delà des kanji N5
  kanjiConnus:"",
  mur:40,
  libelleForme:"Aide (début et fin de phrase)",
  libelles:{carteAxes:{fn:"notions",reg:"types d'exercice",t:"thèmes",gabarit:"formes",famille:"familles"}}
},

themes:[
  ["fa","Faire, et continuer",1],
  ["do","Donner",2],
  ["te","Agir pour l'autre, ou contre",3],
  ["ou","Ouvert, à l'affiche",4],
  ["re","Réactions et formules",5],
  ["mo","Mots formés sur やる",6],
  ["ev","Familier et risqué",7]
],

fonctions:{
  fa:["Faire","やってみる, やっておく, やらせる, やらされる",null],
  du:["Dans la durée","[三年|さんねん]やっている, やったことがある",null],
  do:["Donner","やる, あげる, [差|さ]し[上|あ]げる, くれる",null],
  te:["〜てやる","[手伝|てつだ]ってやる, [勝|か]ってやる",null],
  ou:["Ouvert, à l'affiche","まだやっている, [主役|しゅやく]をやる",null],
  re:["Réactions","やった, やられた, やるね",null],
  fo:["Formules","やるしかない, やっていける, やってくる",null],
  mo:["Mots formés","やり[方|かた], やる[気|き], やりがい",null],
  ev:["Registre","quand éviter やる, et que dire à la place",null]
},
registres:{comp:"comprendre",ecr:"écrire",tr:"transformer",ch:"choisir",ord:"ordre"},

lexique:[],gabarits:[],variantes:{},transformations:[],situations:[],

qcm:[
  /* ----- Thème 1 : faire ----- */
  ["q-fa1","fa","« Laissez-moi faire ! »",["[私|わたし]にやらせてください。",["[私|わたし]にやられてください。","やられる : subir."],["[私|わたし]にやりさせてください。","Godan : やら + せる."],["[私|わたし]にやってください。","« Faites-le-moi » : le contraire."]],"やらせる : faire faire, laisser faire.",{cell:"fa|ch"}],
  ["q-fa2","fa","Quelqu'un fait de l'escalade. « Tu en fais depuis combien de temps ? »",["[何年|なんねん]ぐらいやってるの？",["[何年|なんねん]ぐらいやってたの？","Au passé : ce serait fini."],["いつやるの？","« Quand vas-tu en faire ? »"],["[何回|なんかい]やったの？","« Combien de fois en as-tu fait ? »"]],"Ça continue : やっている, même pour « depuis ».",{cell:"du|ch"}],
  ["n-fa1","fa","Un projet te fait envie. Tu demandes à ton chef de te le confier :",["ぜひ、やらせてください。",["ぜひ、やってください。","C'est ton chef qui le ferait."],["ぜひ、やられてください。","やられる : subir."],["じゃ、やってやります。","〜てやる : de haut en bas, blessant."]],"やらせてください : très apprécié au travail.",{nuance:1,cell:"fa|ch"}],
  ["n-fa2","fa",jpS("やったことがある")+" et "+jpS("やっていた")+", pour un sport : la différence ?",["Le 2ᵉ a duré un certain temps.",["Le 1ᵉʳ est plus poli.","Même registre."],["Le 2ᵉ dure encore.","Ce serait やっている."],["Le 1ᵉʳ a duré plus longtemps.","C'est l'inverse : une seule fois suffit."]],"Une expérience, même d'une fois ; une période de ta vie.",{nuance:1,cell:"du|comp"}],
  ["n-fa3","fa","Du sport au lycée, plus maintenant. Tu réponds à un ami :",["[高校|こうこう]のときはやってたけど、[今|いま]はやってない。",["[高校|こうこう]のときからずっとやってる。","Tu en fais encore."],["[高校|こうこう]のときも[今|いま]も、やってない。","Tu n'en as jamais fait."],["[高校|こうこう]のとき、やってみたかった。","« J'aurais voulu essayer. »"]],"Avant : やってた. Maintenant : やってない.",{nuance:1,cell:"du|ch"}],
  ["n-fa4","fa","Après le repas, chez des amis, tu veux faire la vaisselle :",["あ、[私|わたし]やるよ。",["あ、[私|わたし]がいたします。","Trop cérémonieux entre amis."],["あ、[私|わたし]がやってやるよ。","〜てやる : tu te places au-dessus."],["あ、[私|わたし]がなさるよ。","なさる : jamais pour soi."]],"Se proposer entre amis : やるよ, tout simple.",{nuance:1,cell:"fa|ch"}],
  ["n-fa5","fa",jpS("[今日中|きょうじゅう]にやってしまおう。")+" Quel sentiment ?",["L'envie d'en finir aujourd'hui.",["Le regret d'avoir trop fait.","Le regret serait au passé : やってしまった."],["La peur de mal faire.","Rien ne le dit ici."],["Le plaisir de commencer.","〜てしまう regarde la fin, pas le début."]],"〜てしまおう : débarrassons-nous-en.",{nuance:1,cell:"fa|comp"}],
  ["n-fa6","fa","On te confie une tâche difficile. Tu acceptes sans garantir le résultat :",["やってみます。",["やっておきます。","« Ce sera fait » : tu t'engages."],["やってあります。","« C'est déjà fait. »"],["やってやります。","Un défi : agressif ici."]],"やってみます : je vais essayer. やっておきます : ce sera fait.",{nuance:1,cell:"fa|ch"}],

  /* ----- Thème 2 : donner ----- */
  ["q-do1","do","« J'ai donné à manger au chat. »",["[猫|ねこ]にえさをやった。",["[猫|ねこ]がえさをくれた。","« Le chat m'a donné à manger. »"],["[猫|ねこ]にえさをした。","する ne veut jamais dire « donner »."],["[猫|ねこ]をえさにやった。","À qui : に. Quoi : を."]],"À qui に, quoi を, puis やる.",{cell:"do|ch"}],
  ["q-do2","do",jpS("[窓|まど]の[外|そと]に[目|め]をやった。"),["J'ai jeté un coup d'œil dehors.",["J'ai ouvert la fenêtre.","Ce serait [窓|まど]を[開|あ]けた."],["J'ai nettoyé la fenêtre.","Ce serait [窓|まど]をふいた."],["On m'a vu par la fenêtre.","Ce serait [見|み]られた."]],"Le sens ancien, « envoyer » : [目|め]をやる, porter son regard.",{cell:"do|comp"}],
  ["q-do3","do",jpS("[眼鏡|めがね]、どこにやったの？"),["Où as-tu mis les lunettes ?",["À qui as-tu donné les lunettes ?","Ce serait [誰|だれ]にやったの？"],["Où as-tu trouvé les lunettes ?","Ce serait どこで[見|み]つけたの？"],["Où as-tu acheté les lunettes ?","Ce serait どこで[買|か]ったの？"]],"どこにやった : la chose a bougé, et on la cherche.",{cell:"do|comp"}],
  ["n-do1","do","Tu proposes à ta voisine d'arroser ses plantes. Le plus doux :",["お[花|はな]に[水|みず]をあげておきますね。",["お[花|はな]に[水|みず]をくれておきますね。","くれる : on me donne à moi."],["お[花|はな]に[水|みず]をやってやりますね。","〜てやる rabaisse la voisine."],["お[花|はな]に[水|みず]をしておきますね。","する ne veut jamais dire « donner »."]],"[水|みず]をやる est juste aussi ; [水|みず]をあげる sonne plus doux.",{nuance:1,cell:"do|ch"}],
  ["n-do2","do","Offrir un jouet à son propre enfant : que disent la plupart des Japonais ?",["〜てあげたい",["〜てやりたい","31 %, contre 67 % pour あげる."],["〜て[差|さ]し[上|あ]げたい","Bien trop respectueux pour son enfant."],["〜てくれたい","くれる ne part pas de moi."]],"Enquête officielle de 2026 : あげる 67 %, やる 31 %.",{nuance:1,cell:"do|comp"}],
  ["n-do3","do","Pourquoi certains évitent-ils やる, même pour leur chien ?",["Ils le trouvent un peu rude.",["C'est devenu une faute.","やる reste correct, et fréquent."],["やる est réservé aux plantes.","Animaux et plus jeunes aussi."],["やる veut dire « prêter ».","« Prêter » : [貸|か]す."]],"Âge, région, goût : les Japonais eux-mêmes ne sont pas d'accord.",{nuance:1,cell:"do|comp"}],
  ["n-do4","do","Un copain te tend un livre : "+jpS("「これ、やるよ。」"),["C'est un cadeau.",["C'est un prêt.","Ce serait [貸|か]すよ."],["C'est à vendre.","Ce serait [売|う]るよ."],["C'est à lire tout de suite.","Ce serait [読|よ]んで."]],"Très familier, plutôt masculin. Toi, dis あげるよ.",{nuance:1,cell:"do|comp"}],
  ["n-do5","do","« Le professeur m'a donné un livre. » Avec respect :",["[先生|せんせい]が[本|ほん]をくださいました。",["[先生|せんせい]が[本|ほん]をやりました。","やる ne vient jamais vers moi."],["[先生|せんせい]が[本|ほん]を[差|さ]し[上|あ]げました。","[差|さ]し[上|あ]げる part de moi, vers le haut."],["[先生|せんせい]に[本|ほん]をくださいました。","Celui qui donne : が ou は."]],"くださる : le くれる du respect.",{nuance:1,cell:"do|ch"}],
  ["n-do6","do","À la crèche, tu parles d'un bonbon donné à l'enfant d'un autre :",["あの[子|こ]にあめをあげました。",["あの[子|こ]にあめをやりました。","Pour l'enfant d'un autre, やる est rude."],["あの[子|こ]にあめをくれました。","くれる : on me donne à moi."],["あの[子|こ]にあめを[差|さ]し[上|あ]げました。","Trop respectueux pour un enfant."]],"やる au plus pour les siens ; あげる pour les enfants des autres.",{nuance:1,cell:"do|ch"}],

  /* ----- Thème 3 : 〜てやる ----- */
  ["q-te1","te",jpS("[妹|いもうと]に[傘|かさ]を[貸|か]してやった。"),["J'ai prêté un parapluie à ma sœur.",["Ma sœur m'a prêté un parapluie.","Ce serait [貸|か]してくれた."],["Ma sœur a perdu mon parapluie.","Ce serait なくした."],["Ma sœur m'a rendu mon parapluie.","Ce serait [返|かえ]してくれた."]],"〜てやる : le service part de moi.",{cell:"te|comp"}],
  ["q-te2","te","« Je vais réussir, coûte que coûte ! »",["[絶対|ぜったい]に[合格|ごうかく]してやる！",["[絶対|ぜったい]に[合格|ごうかく]してくれる！","« Quelqu'un réussira pour moi. »"],["[絶対|ぜったい]に[合格|ごうかく]してもらう！","« Je veux que quelqu'un réussisse. »"],["[絶対|ぜったい]に[合格|ごうかく]してください！","« Réussissez ! »"]],"Sans personne à aider, 〜てやる est un serment.",{cell:"te|ch"}],
  ["n-te1","te","Un client ne comprend pas la machine. Tu proposes ton aide :",["ご[説明|せつめい]しましょうか。",["[説明|せつめい]してやりましょうか。","De haut en bas : blessant."],["[説明|せつめい]してあげましょうか。","« Je vous fais cette faveur » : maladroit."],["[説明|せつめい]してくれますか。","« Vous m'expliquez ? » : le contraire."]],"Vers un client : ご〜する, ni てやる ni てあげる.",{nuance:1,cell:"te|ch"}],
  ["n-te2","te",jpS("「はっきり[言|い]ってやったよ。」")+" Quel est le ton ?",["Satisfait : je ne me suis pas laissé faire.",["Gêné : je n'aurais pas dû.","Ce serait [言|い]ってしまった."],["Reconnaissant : on m'a aidé.","Ce serait [言|い]ってくれた."],["Neutre : j'ai seulement parlé.","Neutre : [言|い]った."]],"[言|い]ってやった : je lui ai dit ses quatre vérités.",{nuance:1,cell:"te|comp"}],
  ["n-te3","te","La mère d'un ami te dit : "+jpS("「[息子|むすこ]と[仲良|なかよ]くしてやってください。」"),["Soyez un bon ami pour mon fils.",["Surveillez bien mon fils.","[仲良|なかよ]くする : bien s'entendre."],["Laissez mon fils tranquille.","C'est l'inverse."],["Mon fils vous aime bien.","ください : une demande."]],"〜てやってください : fais-le pour lui. On parle humblement des siens.",{nuance:1,cell:"te|comp"}],
  ["n-te4","te","Qu'est-ce que "+jpS("[勝|か]ってみせる")+" ajoute à "+jpS("[勝|か]ってやる")+" ?",["Un public : « regardez-moi bien ».",["Un cadeau : « pour toi ».","Ce serait 〜てあげる."],["Un doute : « si je peux ».","Au contraire, on promet."],["Un regret : « j'aurais dû ».","C'est au futur."]],"みせる = montrer : je vais vous prouver que je peux.",{nuance:1,cell:"te|comp"}],
  ["n-te5","te","Dans la rue, une personne âgée porte un sac lourd :",["お[持|も]ちしましょうか。",["[持|も]ってやろうか。","Rude : tu te places au-dessus."],["[持|も]ってあげます。","« Je vous fais cette faveur » : maladroit."],["[持|も]ってくれますか。","« Vous me le portez ? » : le contraire."]],"Proposer avec respect : お + radical + しましょうか.",{nuance:1,cell:"te|ch"}],
  ["n-te6","te","Un parent raconte : « Tous les soirs, je lui lisais une histoire. »",["[毎晩|まいばん]、[本|ほん]を[読|よ]んでやった。",["[毎晩|まいばん]、[本|ほん]を[読|よ]んでくれた。","« Quelqu'un me lisait une histoire. »"],["[毎晩|まいばん]、[本|ほん]を[読|よ]んでもらった。","« On me lisait une histoire. »"],["[毎晩|まいばん]、[本|ほん]をお[読|よ]みした。","Trop humble pour son propre enfant."]],"Dans un récit sur les siens, 〜てやる est naturel (ou 〜てあげる).",{nuance:1,cell:"te|ch"}],

  /* ----- Thème 4 : ouvert, à l'affiche ----- */
  ["q-ou1","ou","Il est 21 h. Tu passes la tête dans un restaurant :",["まだやっていますか。",["まだしていますか。","Un commerce ouvert : やる, pas する."],["もうやりましたか。","« C'est déjà fait ? »"],["まだやってみますか。","« Vous essayez encore ? »"]],"まだやっていますか : vous êtes encore ouverts ?",{cell:"ou|ch"}],
  ["q-ou2","ou","« Qu'est-ce qu'il y a à la télé ce soir ? »",["[今晩|こんばん]、テレビで[何|なに]をやりますか。",["[今晩|こんばん]、テレビで[何|なに]をしますか。","« Que fait-on, avec la télé ? »"],["[今晩|こんばん]、テレビに[何|なに]をやりますか。","« Que donne-t-on à la télé ? » : で."],["[今晩|こんばん]、テレビの[何|なに]をやりますか。","La télé est le lieu : で."]],"テレビで + programme + をやる.",{cell:"ou|ch"}],
  ["n-ou1","ou","À la porte d'un petit bar, un panneau : "+jpS("「やってます」"),["C'est ouvert, sans façon.",["On embauche.","Ce serait スタッフ[募集|ぼしゅう]."],["Des travaux sont en cours.","Ce serait [工事中|こうじちゅう]."],["Il faut réserver.","Rien ne parle de [予約|よやく]."]],"Familier et chaleureux. Une banque écrirait [営業中|えいぎょうちゅう].",{nuance:1,cell:"ou|comp"}],
  ["n-ou2","ou","Annonce dans un grand magasin :",["[本日|ほんじつ]は[八時|はちじ]まで[営業|えいぎょう]しております。",["[今日|きょう]は[八時|はちじ]までやってるよ。","Familier."],["[本日|ほんじつ]は[八時|はちじ]までやってやります。","〜てやる rabaisse la clientèle."],["[本日|ほんじつ]は[八時|はちじ]まで[営業|えいぎょう]なさいます。","なさる : jamais pour soi."]],"Annonce : [営業|えいぎょう]しております.",{nuance:1,cell:"ou|ch"}],
  ["n-ou3","ou",jpS("「お[店|みせ]、[開|あ]いてる？」")+" et "+jpS("「お[店|みせ]、やってる？」")+" :",["presque la même question.",["le 1ᵉʳ demande le prix.","Aucun prix ici."],["le 2ᵉ demande qui travaille.","Ce serait [誰|だれ]がやってる？"],["le 2ᵉ est plus poli.","Même registre, familier."]],"[開|あ]いている regarde la porte, やっている l'activité.",{nuance:1,cell:"ou|comp"}],
  ["n-ou4","ou","Un journaliste écrit : « Le film sortira en mai. »",["[映画|えいが]は[五月|ごがつ]に[公開|こうかい]される。",["[映画|えいが]は[五月|ごがつ]にやられる。","やられる : se faire battre."],["[映画|えいが]は[五月|ごがつ]にやっちゃう。","Très familier."],["[映画|えいが]は[五月|ごがつ]に[開店|かいてん]する。","[開店|かいてん] : un magasin."]],"À l'écrit : [公開|こうかい]する (sortir), [上映|じょうえい]する (projeter).",{nuance:1,cell:"ou|ch"}],
  ["n-ou5","ou","Un voisin dit : "+jpS("「[昔|むかし]、[喫茶店|きっさてん]をやっていました。」"),["Il tenait un café.",["Il allait souvent au café.","Ce serait [喫茶店|きっさてん]によく[行|い]きました."],["Il était serveur dans un café.","Ce serait [喫茶店|きっさてん]で[働|はたら]いていました."],["Il a vendu un café.","Ce serait [喫茶店|きっさてん]を[売|う]りました."]],"Tenir un commerce : 〜をやる. Plus officiel : [経営|けいえい]する.",{nuance:1,cell:"ou|comp"}],
  ["n-ou6","ou","Un ami te dit : "+jpS("「[駅前|えきまえ]でお[祭|まつ]りをやってるよ。」")+" La fête…",["a lieu en ce moment.",["commence demain.","Ce serait [明日|あした]やるよ."],["est déjà finie.","Ce serait もう[終|お]わったよ."],["est trop bruyante.","La phrase ne le dit pas."]],"やっている : c'est en cours. お[祭|まつ]りがあるよ : il y en a une, aujourd'hui ou un autre jour.",{nuance:1,cell:"ou|comp"}],

  /* ----- Thème 5 : réactions et formules ----- */
  ["q-re1","re",jpS("[春|はる]がやってきた。"),["Le printemps est arrivé.",["Le printemps a bien travaillé.","やってくる : arriver."],["J'ai fini avant le printemps.","[春|はる] est le sujet."],["Le printemps est fini.","Ce serait [春|はる]が[終|お]わった."]],"[春|はる]が + やってくる : arriver, approcher.",{cell:"fo|comp"}],
  ["q-re2","re",jpS("[新|あたら]しい[会社|かいしゃ]でうまくやっています。"),["Tout va bien dans ma nouvelle entreprise.",["Je cherche une nouvelle entreprise.","Ce serait [探|さが]しています."],["J'ai créé une nouvelle entreprise.","Ce serait [作|つく]りました."],["J'ai quitté ma nouvelle entreprise.","Ce serait やめました."]],"うまくやる : bien s'en tirer, bien s'entendre.",{cell:"fo|comp"}],
  ["n-re1","re","Ton chef a décroché un gros contrat. Ton compliment :",["さすがですね。",["よくやりましたね。","Du haut vers le bas, même en ます."],["やるじゃん！","Entre amis seulement."],["やればできますね。","« Quand vous voulez… » : vexant."]],"Vers le haut : さすがですね, すごいですね.",{nuance:1,cell:"re|ch"}],
  ["n-re2","re",jpS("「こんな[仕事|しごと]、やってられない！」"),["J'en ai marre de ce travail !",["Je ne sais pas faire ce travail.","Ce serait できない."],["Ce travail n'est pas encore fait.","Ce serait まだやっていない."],["Ce travail est interdit.","Ce serait やってはいけない."]],"やっていられない : je ne supporte plus de continuer.",{nuance:1,cell:"fo|comp"}],
  ["n-re3","re","Le professeur, en début de cours : "+jpS("「[宿題|しゅくだい]をやってきましたか。」"),["Vous avez fait vos devoirs ?",["Les devoirs sont arrivés ?","Avec を : faire, puis venir."],["Vous ferez vos devoirs ?","C'est au passé."],["Vous avez essayé les devoirs ?","Ce serait やってみましたか."]],"〜をやってくる : le faire avant de venir.",{nuance:1,cell:"fo|comp"}],
  ["n-re4","re","« Avec ce salaire, je ne m'en sors pas. »",["この[給料|きゅうりょう]じゃ、やっていけない。",["この[給料|きゅうりょう]じゃ、やってこない。","やってくる : arriver."],["この[給料|きゅうりょう]じゃ、やりきった。","« J'ai tenu jusqu'au bout. »"],["この[給料|きゅうりょう]じゃ、やられない。","« Je ne me ferai pas avoir. »"]],"やっていける : pouvoir vivre, tenir dans la durée.",{nuance:1,cell:"fo|ch"}],
  ["n-re5","re","Dans une lettre : "+jpS("「[元気|げんき]でやっていますか。」"),["Tu vas bien ?",["Tu fais du sport ?","Ce serait スポーツをやっていますか."],["Tu as du courage ?","[元気|げんき] : la santé, la forme."],["Tu as réussi ?","Ce serait うまくいきましたか."]],"やっている : vivre, suivre son chemin.",{nuance:1,cell:"fo|comp"}],
  ["n-re6","re","Une amie réussit son permis. Tu partages sa joie :",["やったね！",["やられたね！","« Tu t'es fait avoir ! »"],["やっちゃったね！","« Tu as gaffé ! »"],["やるしかないね！","« Plus qu'à s'y mettre ! »"]],"やったね : la joie se partage. おめでとう va aussi.",{nuance:1,cell:"re|ch"}],

  /* ----- Thème 6 : mots formés sur やる ----- */
  ["q-mo1","mo",jpS("[時間|じかん]をやりくりする"),["s'organiser pour trouver du temps",["perdre son temps","Ce serait [時間|じかん]を[無駄|むだ]にする."],["demander du temps","Ce serait [時間|じかん]をもらう."],["arriver en retard","Ce serait [遅|おく]れる."]],"やりくり : faire tenir le tout avec ce qu'on a.",{cell:"mo|comp"}],
  ["q-mo2","mo","Lequel suit やる, et pas やり ?",["〜[気|き]",["〜[方|かた]","やり[方|かた]."],["〜[直|なお]す","やり[直|なお]す."],["〜すぎる","やりすぎる."]],"やる[気|き] : le seul avec la forme du dictionnaire.",{cell:"mo|ch"}],
  ["n-mo1","mo","Ton groupe a donné un concert magique. Tu veux revivre ça :",["もう[一度|いちど]やりたい！",["やり[直|なお]したい！","Refaire parce que c'était raté."],["やり[残|のこ]したい！","« Laisser inachevé. »"],["やりっぱなしにしたい！","« Laisser en plan. »"]],"もう[一度|いちど]やる : encore une fois. やり[直|なお]す : corriger en refaisant.",{nuance:1,cell:"mo|ch"}],
  ["n-mo2","mo",jpS("[思|おも]いやりのある[人|ひと]"),["quelqu'un d'attentionné",["quelqu'un de motivé","Ce serait やる[気|き]のある[人|ひと]."],["quelqu'un de rêveur","[夢|ゆめ] : le rêve."],["quelqu'un de têtu","Ce serait [頑固|がんこ]な[人|ひと]."]],"[思|おも]いやり : la pensée qu'on « envoie » vers l'autre.",{nuance:1,cell:"mo|comp"}],
  ["n-mo3","mo","« Mes petits-enfants sont ma raison de vivre. »",["[孫|まご]が[生|い]きがいです。",["[孫|まご]がやりがいです。","やりがい : pour une tâche."],["[孫|まご]がやる[気|き]です。","« Mes petits-enfants sont décidés. »"],["[孫|まご]がやり[方|かた]です。","やり[方|かた] : la manière."]],"[生|い]きがい : ce qui fait vivre. やりがい : ce qui fait aimer une tâche.",{nuance:1,cell:"mo|ch"}],
  ["n-mo4","mo","Un colocataire laisse toujours son bricolage au milieu du salon :",["やりっぱなしにしないで。",["やりすぎないで。","« N'en fais pas trop. »"],["やり[直|なお]さないで。","« Ne recommence pas. »"],["やる[気|き]を[出|だ]さないで。","« Ne te motive pas. »"]],"やりっぱなし : sans finir, sans ranger. 〜っぱなし, après un autre verbe : laissé tel quel.",{nuance:1,cell:"mo|ch"}],
  ["n-mo5","mo","Tu franchis la ligne du marathon :",["[最後|さいご]までやりきった！",["[最後|さいご]までやりすぎた！","« J'ai exagéré. »"],["[最後|さいご]までやり[残|のこ]した！","« J'ai laissé inachevé. »"],["[最後|さいご]までやり[直|なお]した！","« J'ai recommencé. »"]],"〜きる : jusqu'au bout, avec fierté.",{nuance:1,cell:"mo|ch"}],
  ["n-mo6","mo",jpS("[上司|じょうし]の[前|まえ]ではやりにくい。"),["Devant mon chef, je ne suis pas à l'aise.",["Mon chef est difficile à trouver.","やる : faire, agir."],["Je déteste mon chef.","Plus fort : [嫌|きら]いだ."],["Mon chef travaille mal.","C'est moi que ça gêne."]],"やりにくい se dit aussi d'une gêne, avec quelqu'un.",{nuance:1,cell:"mo|comp"}],

  /* ----- Thème 7 : familier et risqué ----- */
  ["q-ev1","ev","Un collègue, la main sur les reins : "+jpS("「[腰|こし]をやっちゃって…」"),["Je me suis fait mal au dos.",["Je me suis assis trop longtemps.","Il parle d'une blessure."],["J'ai fait de la gym.","Ce serait [体操|たいそう]をした."],["J'ai acheté un fauteuil.","Rien à voir."]],"Partie du corps + をやる, sans に : se blesser. Très familier.",{cell:"ev|comp"}],
  ["q-ev2","ev","« Je prends un médicament. »",["[薬|くすり]を[飲|の]む。",["[薬|くすり]をやる。","« Je me drogue » !"],["[薬|くすり]を[食|た]べる。","Un médicament s'avale : [飲|の]む."],["[薬|くすり]をあげる。","« Je donne un médicament. »"]],"[薬|くすり]をやる : se droguer. Avec に, c'est « donner » : [犬|いぬ]に[薬|くすり]をやる.",{cell:"ev|ch"}],
  ["q-ev3","ev",jpS("たばこはやらないんです。"),["Je ne fume pas.",["Je n'ai plus de cigarettes.","Ce serait たばこがない."],["Je ne vends pas de tabac.","Ce serait [売|う]らない."],["Arrête de fumer.","Ce serait やめて."]],"やる remplace parfois fumer, boire, jouer de l'argent.",{cell:"ev|comp"}],
  ["n-ev1","ev","Affiche de la mairie : « Nettoyage de la plage dimanche. »",["[日曜日|にちようび]に[海岸|かいがん][清掃|せいそう]を[行|おこな]います。",["[日曜日|にちようび]に[海岸|かいがん][清掃|せいそう]をやるぞ。","Cri entre amis."],["[日曜日|にちようび]に[海岸|かいがん][清掃|せいそう]をやっちゃいます。","Très familier."],["[日曜日|にちようび]に[海岸|かいがん][清掃|せいそう]をなさいます。","なさる honore quelqu'un : pas une affiche."]],"Écrit officiel : [行|おこな]う.",{nuance:1,cell:"ev|ch"}],
  ["n-ev2","ev","« J'ai joué avec Tanaka. » La phrase sans malentendu :",["[田中|たなか]さんとテニスをやった。",["[田中|たなか]さんとやった。","Sans activité : sens sexuel possible."],["[田中|たなか]さんをやった。","« J'ai réglé son compte à Tanaka. »"],["[田中|たなか]さんにやった。","« Je l'ai donné à Tanaka », de haut en bas."]],"Avec une personne, nomme toujours l'activité.",{nuance:1,cell:"ev|ch"}],
  ["n-ev3","ev","Dans un film de gangsters : "+jpS("「やっちまえ！」"),["« Réglez-lui son compte ! »",["« Finissez vos devoirs ! »","Regarde qui parle."],["« Buvez un verre ! »","Ce serait [一杯|いっぱい]やれ."],["« Ouvrez la boutique ! »","Ce serait [店|みせ]を[開|あ]けろ."]],"Sens violent : à comprendre, jamais à dire.",{nuance:1,cell:"ev|comp"}],
  ["n-ev4","ev","Le médecin demande si tu as eu la varicelle. Le plus correct :",["はい、かかったことがあります。",["うん、やっちゃったことがある。","Très familier, ton de gaffe."],["はい、[持|も]ったことがあります。","[持|も]つ : tenir, posséder. Pas une maladie."],["はい、あげたことがあります。","« Je l'ai donnée. »"]],"Une maladie : 〜にかかる. やった se dit aussi à l'oral ; やっちゃった est trop familier.",{nuance:1,cell:"ev|ch"}],
  ["n-ev5","ev","À un supérieur, "+jpS("「[教|おし]えてやります」")+" devient :",["お[教|おし]えします",["[教|おし]えてくれます","« On me l'explique. »"],["お[教|おし]えになります","Respect pour l'autre : pas pour soi."],["[教|おし]えてもらいます","« Je me le fais expliquer. »"]],"Pour soi, humble : お + radical + します. Plus sûr encore : ご[説明|せつめい]します.",{nuance:1,cell:"ev|ch"}]
],

champs:[
  /* ----- Thème 1 ----- */
  ["c-fa1","fa","« Tu fais quoi comme travail ? » (familier, avec やる)","[仕事|しごと]、[何|なに]","の？",["やってる","をやってる","やっている","をやっている","やってん","をやってん"],"Une activité suivie : やっている.",{forme:"〜ている",cell:"du|ecr",pieges:[PAS_SURU,["やる$","Un métier dure : 〜ている."]]}],
  ["c-fa2","fa","« Laissez-moi faire, s'il vous plaît. » (avec やる)","[私|わたし]に","。",LAISSE,"やらせて + ください : laissez-moi faire.",{forme:"〜せてください",cell:"fa|ecr",pieges:[["^やって","« Faites-le » : ici, tu demandes la permission."],["やりさせ|やるせ|やさせ","Godan : やら + せて."],PAS_SURU]}],
  ["c-fa3","fa","« Je vais essayer. » (poli, avec やる)","じゃ、","。",["やってみます","やってみましょう","やってみようと[思|おも]います","やってみることにします"],"Essayer : 〜てみる.",{forme:"〜てみる",cell:"fa|ecr",pieges:[PAS_SURU,["やてみ","Forme て : やって."]]}],
  ["c-fa4","fa","« Fais-le d'avance ! » (à un ami, avec やる)","[先|さき]に","。",["やっておいて","やっといて","やっておきな","やっときな","やっておけ","やっとけ","やっておいてください","やっておいてくれ","やっといてくれ"],"D'avance : 〜ておく, やっておいて.",{forme:"〜ておく",cell:"fa|ecr",pieges:[["やって$","Ajoute l'idée « d'avance » : 〜ておく."],PAS_SURU]}],
  ["c-fa5","fa","« Vous avez déjà fait du ski ? — Oui, une seule fois. » (poli, avec やる)","はい、[一度|いちど]だけ","。",["やったことがあります","やったことあります","やったことがあるんです","やったことあるんです","やったことはあります","やってみたことがあります","やってみました","やりました"],"L'expérience : 〜たことがある.",{nuance:1,cell:"du|ecr",indice:"やった + ことがあります.",pieges:[PAS_SURU,["やること","La forme た : やったこと."],["やってい|やってま","Une seule fois, pas une période."]]}],
  /* ----- Thème 2 ----- */
  ["c-do1","do","« Un ami m'a donné un billet. » (poli)","[友達|ともだち]がチケットを","。",["くれました","くれたんです","[私|わたし]にくれました","[譲|ゆず]ってくれました"],"Vers moi : くれる.",{cell:"do|ecr",indice:"Le cadeau vient vers moi.",pieges:SENS.moi[2]}],
  ["c-do2","do","« J'ai donné des fleurs au professeur. » (le « donner » du respect, poli)","[先生|せんせい]にお[花|はな]を","。",["[差|さ]し[上|あ]げました","[差|さ]し[上|あ]げたんです"],"Vers le haut : [差|さ]し[上|あ]げる.",{cell:"do|ecr",indice:"Le あげる du respect : さし + あげる.",pieges:SENS.haut[2]}],
  ["c-do3","do","« J'ai donné mon ancien ordinateur à ma petite sœur. » (poli)","[妹|いもうと]に[古|ふる]いパソコンを","。",["やりました","あげました","やったんです","あげたんです","[譲|ゆず]りました"],"Une plus jeune de la famille : やる ou あげる.",{forme:"やる／あげる",cell:"do|ecr",pieges:SENS.bas[2]}],
  ["c-do4","do","Un petit neveu : « C'est pour moi ? » Avec douceur : « Oui, je te le donne. »","うん、","よ。",["あげる","あげます"],"À un enfant, あげる est plus doux que やる.",{nuance:1,cell:"do|ecr",indice:"Le verbe « donner » le plus doux.",pieges:[["や[りる]","やるよ : très familier, un peu rude."],KURE]}],
  ["c-do5","do","« J'ai jeté un coup d'œil à ma montre. » ([目|め] + やる)","[時計|とけい]に","。",["[目|め]をやった","[目|め]をやりました"],"[目|め]をやる : porter, « envoyer » son regard.",{cell:"do|ecr",indice:"« Envoyer » son œil : [目|め]を + やる, au passé.",pieges:[["(目|め)をし","[目|め]をする : avoir tel regard. Ici : やる."],["見た|みた|見まし|みまし","Juste avec を ; ici, emploie [目|め] et やる."]]}],
  ["c-do6","do","Tu cherches partout : « Où est-ce que j'ai mis mon portable ? » (やる, familier)","[携帯|けいたい]、","？",["どこにやったっけ","どこへやったっけ","どこやったっけ","どこにやった","どこへやった","どこやった","どこにやったかな","どこへやったかな","どこやったかな","どこにやったんだっけ","どこへやったんだっけ","どこにやったんだろう","どこへやったんだろう","どこにやっちゃったんだろう","どこやったんだっけ","どこやったんだろう","どこにやったのかな","どこへやったのかな","どこやったのかな","どこにやったかなあ","どこやったかなあ","どこにやったんだろうか","どこにやっちゃったかな","どこやっちゃったかな","どこにやっちゃったっけ","どこにやっちゃったんだっけ","どこやっちゃったんだろう","どこへやっちゃったんだろう","どこにやってしまったんだろう","どこにやったかしら"],"どこにやった : la chose a bougé, et on la cherche. 〜っけ : on se le demande à soi-même.",{cell:"do|ecr",indice:"« Où », avec la particule de la destination, puis やる au passé.",pieges:[["(置|お)い","Se dit aussi ; ici, avec やる."],["どこで","Le lieu où il est allé : どこに."],["どこ(に|へ)?やる","C'est déjà fait : au passé."],["(行|い)った","« Où est-il passé ? » Se dit aussi ; ici, avec やる."]]}],
  /* ----- Thème 3 ----- */
  ["c-te1","te","« La prochaine fois, je vais gagner ! » (〜てやる)","[次|つぎ]は[絶対|ぜったい]に","！",["[勝|か]ってやる","[勝|か]ってやるぞ","[勝|か]ってやるんだ","[勝|か]ってやるから","[勝|か]ってやるからな","[勝|か]ってやります"],"Ferme décision : 〜てやる.",{cell:"te|ecr",indice:"[勝|か]つ, à la forme て, puis やる.",pieges:[["みせ|見せ","Juste aussi ; ici, 〜てやる."],["買って","[勝|か]つ s'écrit avec [勝|か]."],["かちて|勝ちて","[勝|か]つ fait [勝|か]って."]]}],
  ["c-te2","te","Un grand frère : « Je vais te montrer, regarde bien. » (〜てやる)","[見|み]せて","から、よく[見|み]て。",["やる"],"Service à un plus jeune, entre proches : 〜てやる.",{forme:"〜てやる",cell:"te|ecr",pieges:[KURE,["あげ","Juste et plus doux ; ici, やる."]]}],
  ["c-te3","te","Rends la phrase plus douce, avec あげる.<br>"+jpS("[子供|こども]に[本|ほん]を[読|よ]んでやった。"),"[子供|こども]に[本|ほん]を[読|よ]んで","。",["あげた","あげました"],"〜てやる → 〜てあげる : même service, plus doux.",{forme:"〜てあげる",cell:"te|tr",pieges:[["くれ","くれる : on lit pour moi."],["や[っり]","On demande あげる."]]}],
  ["c-te4","te","À un client : « Je vous raccompagne à la gare. » ([送|おく]る, sans やる)","[駅|えき]まで","。",["お[送|おく]りします","お[送|おく]りいたします","お[送|おく]りしましょう","お[送|おく]りしましょうか","お[送|おく]りいたしましょう","お[送|おく]りいたしましょうか","[送|おく]らせていただきます","お[送|おく]りさせていただきます"],"Vers un client : お + radical + します.",{nuance:1,cell:"te|ecr",indice:"お + [送|おく]り + します.",pieges:[["てや","De haut en bas : blessant."],["てあげ|てさしあ|て差し","Une faveur qu'on affiche : préfère お[送|おく]りします."],["^送り|^おくり","Il manque l'humilité : お…します."]]}],
  ["c-te5","te","Transforme en défi, avec 〜てやる.<br>"+jpS("[来年|らいねん]は[優勝|ゆうしょう]したい。"),"[来年|らいねん]は[絶対|ぜったい]に","！",["[優勝|ゆうしょう]してやる","[優勝|ゆうしょう]してやるぞ","[優勝|ゆうしょう]してやるんだ","[優勝|ゆうしょう]してやるから","[優勝|ゆうしょう]してやるからな","[優勝|ゆうしょう]してやります"],"〜たい : un souhait. 〜てやる : un serment.",{forme:"〜てやる",cell:"te|tr",pieges:[["みせ|見せ","Juste aussi ; ici, 〜てやる."],["たい","Un défi, pas un souhait."]]}],
  /* ----- Thème 4 ----- */
  ["c-ou1","ou","« Vous êtes ouverts le dimanche ? » (poli, avec やる)","[日曜日|にちようび]も","か。",[...TEIRU,"やっていらっしゃいます","やってらっしゃいます","やっておられます"],"Être ouvert : やっている.",{forme:"〜ています",cell:"ou|ecr",pieges:[["^し","Un commerce ouvert : やる, pas する."],["開い|あい|営業|えいぎょう",ICI],A_VENIR]}],
  ["c-ou2","ou","« Mon oncle tient un restaurant de ramen. » (poli, avec やる)","おじはラーメン[屋|や]を","。",[...TEIRU,"やっております"],"Tenir un commerce : 〜をやっている.",{forme:"〜ています",cell:"ou|ecr",pieges:[["やります$","Il le tient déjà : 〜ています."],PAS_SURU]}],
  ["c-ou3","ou","« Ce film passe jusqu'à quand ? » (familier, avec やる)","この[映画|えいが]、いつまで","？",["やってる","やっている","やってるの","やっているの","やってんの","やるの","やる"],"À l'affiche : やっている.",{forme:"〜ている",cell:"ou|ecr",pieges:[["^し","Un film « passe » : やる, pas する."]]}],
  ["c-ou4","ou","Réécris-le pour un panneau, avec [営業|えいぎょう]する :<br>"+jpS("「[九時|くじ]からやってるよ。」"),"[九時|くじ]より","。",["[営業|えいぎょう]しております","[営業|えいぎょう]しています","[営業|えいぎょう]いたします","[営業|えいぎょう]いたしております","[営業|えいぎょう]します","[営業中|えいぎょうちゅう]","[営業|えいぎょう]"],"Panneau, annonce : [営業|えいぎょう]しております.",{nuance:1,cell:"ou|tr",indice:"[営業|えいぎょう]する, à la forme humble : しております.",pieges:[["や[っり]","Le panneau demande [営業|えいぎょう]する."],["なさ","なさる : jamais pour soi."]]}],
  ["c-ou5","ou","« C'est moi qui joue le rôle principal ! » (familier, avec やる)","[私|わたし]が[主役|しゅやく]を","！",["やる","やるんだ","やるの","やってる","やってるんだ","やります","やるんです"],"Jouer un rôle : 〜をやる.",{forme:"やる",cell:"ou|ecr",pieges:[["遊|あそ","[遊|あそ]ぶ : s'amuser."],["演|えん","[演|えん]じる : juste, plutôt à l'écrit ; ici, やる."],["^し|^する","Un rôle, à l'oral : やる."]]}],
  /* ----- Thème 5 ----- */
  ["c-re1","re","On t'a encore pris la dernière place. « Je me suis fait avoir ! » (avec やる)","うわ、","！",["やられた","やられちゃった","やられてしまった","やられました","またやられた"],"Passif de やる : やられた.",{cell:"re|ecr",indice:"Tu as subi : la forme en られる, au passé.",pieges:[["^やった","やった : cri de joie. Ici, tu as subi."],["^やっちゃ","C'est l'autre qui a agi : passif."]]}],
  ["c-re2","re","La phrase des parents : « Quand on veut, on peut. » (avec やる)","","！",["やればできる","やればできます","やればできるんだ","やればできるんです"],"Formule figée : やればできる.",{cell:"fo|ecr",indice:"« Si on fait, on peut » : condition + できる.",pieges:[["すれば|やったら","La formule est figée : やれば."]]}],
  ["c-re3","re","« Vous allez bien ? — Oui, je me débrouille. » (poli, avec やる)","ええ、なんとか","。",[...TEIRU,"やっております","やれています","やれてます","なんとかやっています"],"なんとかやっている : on s'en sort.",{forme:"〜ています",cell:"fo|ecr",pieges:[["^(なんとか|何とか)?なって",ICI],["して|します","なんとかする : trouver une solution."]]}],
  ["c-re4","re","« J'en ai marre ! » (formule avec やる, familier)","もう、","！",["やってられない","やっていられない","やってらんない","やってられません","やっていられません","やってられるか","やってらんねえ","やってられねえ"],"やっていられない : je ne supporte plus.",{nuance:1,cell:"fo|ecr",indice:"やっている, au possible, puis au négatif.",pieges:[["やっていけ|やってけ","« Je ne m'en sors pas » : ici, la colère."],["やりたくない","« Je n'ai pas envie » : plus faible."],["できない","« Je n'y arrive pas » : ici, la colère."]]}],
  ["c-re5","re","« Je m'entends bien avec tout le monde. » (poli, avec やる)","みんなとうまく","。",[...TEIRU,"やっております","やれています","やれてます"],"うまくやる : bien s'entendre, bien s'en tirer.",{forme:"〜ています",cell:"fo|ecr",pieges:[["いって|行って","うまくいく : « ça marche bien ». Ici : やる."],["^し","La formule est うまくやる."]]}],
  /* ----- Thème 6 ----- */
  ["c-mo1","mo","« Je ne sais pas comment faire cet exercice. » (la manière)","この[問題|もんだい]の","が[分|わ]からない。",["やり[方|かた]","[解|と]き[方|かた]"],"やり[方|かた] : la manière de faire.",{cell:"mo|ecr",indice:"Radical de やる + [方|かた].",pieges:[["やる(方|かた)","[方|かた] suit le radical : やり."],["仕方|しかた","[仕方|しかた] suit un nom d'action ([勉強|べんきょう]の[仕方|しかた]). Pour un exercice : やり[方|かた] ou [解|と]き[方|かた]."]]}],
  ["c-mo2","mo","« Je n'arrive pas à me motiver, aujourd'hui. » (mot formé sur やる)","[今日|きょう]は","が[出|で]ない。",["やる[気|き]"],"やる[気|き]が[出|で]る : la motivation vient.",{cell:"mo|ecr",indice:"やる (forme du dictionnaire) + [気|き].",pieges:[["やり(気|き)","[気|き] suit la forme du dictionnaire."],["元気|げんき","[元気|げんき] : la forme. La motivation : やる[気|き]."]]}],
  ["c-mo3","mo","« C'est dur, mais ce travail en vaut la peine. » (mot formé sur やる)","[大変|たいへん]だけど、","のある[仕事|しごと]だ。",["やりがい","やり[甲斐|がい]","やる[価値|かち]"],"やりがいのある : gratifiant.",{cell:"mo|ecr",indice:"Radical de やる + がい.",pieges:[["やるがい|やる甲斐","がい suit le radical : やり."],["生きがい|いきがい","[生|い]きがい : ce qui fait vivre."]]}],
  ["c-mo4","mo","« Il me reste une chose inachevée. » (やる + [残|のこ]す)","まだ[一|ひと]つ、","ことがある。",["やり[残|のこ]した","やり[残|のこ]している","やり[残|のこ]してる"],"やり[残|のこ]す : laisser inachevé.",{cell:"mo|ecr",indice:"Radical de やる + [残|のこ]す, au passé.",pieges:[["やる残|やるのこ","[残|のこ]す suit le radical : やり."],["やらな|やってな|やってい","Juste aussi ; ici, le mot composé avec [残|のこ]す."]]}],
  ["c-mo5","mo","« C'est facile de travailler avec cette personne. » (poli)","あの[人|ひと]とは[仕事|しごと]が","です。",["やりやすい","しやすい"],"やりやすい se dit aussi des personnes.",{nuance:1,cell:"mo|ecr",indice:"Radical de やる + « facile à ».",pieges:[["やるやす|やるにく","やすい suit le radical : やり."],["にくい|づらい","C'est l'inverse : difficile."],["簡単|かんたん","Ici, avec やる + やすい."]]}],
  /* ----- Thème 7 ----- */
  ["c-ev1","ev","À un collègue proche : « On va boire un verre ? » (avec やる)","[今晩|こんばん]、[一杯|いっぱい]","？",["やらない","やろう","やろうか","やる","やりませんか","やりましょうか","やりますか","やりません","やらないか","やっていかない","やってかない","やっていこうか"],"[一杯|いっぱい]やる : boire un verre.",{forme:"〜ない？",cell:"ev|ecr",pieges:[["飲|のま|のむ|のみ|のも|^どう|^いかが",ICI],["^し","La formule est [一杯|いっぱい]やる."]]}],
  ["c-ev2","ev","Au médecin, redis sans argot :<br>"+jpS("「[腰|こし]をやっちゃいました。」"),"[腰|こし]を","。",["[痛|いた]めました","[痛|いた]めてしまいました","[痛|いた]めたんです","[傷|いた]めました","[悪|わる]くしました","[悪|わる]くしてしまいました","けがしました","[怪我|けが]しました","[怪我|けが]してしまいました","[痛|いた]めてしまったんです"],"[痛|いた]める : se faire mal à.",{cell:"ev|tr",indice:"[痛|いた]い donne le verbe [痛|いた]める.",pieges:[["や[りっ]","On demande la version sans やる."],["いたみ|痛み","を + [痛|いた]める. Avec が : [痛|いた]みます."]]}],
  ["c-ev3","ev","« Je ne bois pas d'alcool. » (poli, détendu, avec やる)","お[酒|さけ]は","。",["やりません","やらないんです","やらないです","やっていません","やってないんです","やってません","やっていないんです","やってないです","やっていないです"],"お[酒|さけ]はやらない : je ne bois pas.",{forme:"〜ません",cell:"ev|ecr",pieges:[["飲|のみ|のま","Juste, et plus sûr ; ici, avec やる."],["やない","Godan : やらない."]]}],
  ["c-ev4","ev","« Je prends ce médicament matin et soir. » (poli)","この[薬|くすり]を[朝|あさ]と[晩|ばん]に","。",["[飲|の]みます","[飲|の]んでいます","[飲|の]んでます","[飲|の]んでいるんです","[飲|の]んでるんです","[飲|の]んでおります","[服用|ふくよう]しています","[服用|ふくよう]しております","[服用|ふくよう]します"],"Un médicament : [飲|の]む.",{nuance:1,cell:"ev|ecr",indice:"Un médicament s'avale, comme une boisson.",pieges:[["や[りっ]","[薬|くすり]をやる : se droguer !"],["食べ|たべ","Un médicament se « boit » : [飲|の]む."],["取り|とり|取って|とって","« Prendre », ici, c'est [飲|の]む."]]}],
  ["c-ev5","ev","Pour un client, redis sans やる, avec humilité :<br>"+jpS("「[準備|じゅんび]はこっちでやるよ。」"),"[準備|じゅんび]はこちらで","。",["いたします","[致|いた]します","させていただきます","[行|おこな]わせていただきます","[承|うけたまわ]ります"],"Face à un client : いたします.",{nuance:1,cell:"ev|tr",indice:"する, version humble.",pieges:[["や[りっるら]","On demande la version sans やる."],["なさ","なさる : jamais pour soi."],["^します","Poli, mais pas encore humble."],["^(行|おこな)い","Soigné, mais pas humble : いたします."]]}]
],

ordre:[
  ["o-fa1","fa","Je fais du karaté depuis l'école primaire.",["[小学生|しょうがくせい]のときから","[空手|からて]を","やって","います"],{consigne:"« Je fais du karaté depuis l'école primaire. » Commence par « depuis l'école primaire ».",intrus:["やった"],e:"Depuis… : 〜から… やっています.",cell:"du|ord"}],
  ["o-fa2","fa","Ce travail, laissez-moi le faire.",["この[仕事|しごと]は","[私|わたし]に","やらせて","ください"],{consigne:"« Ce travail, laissez-moi le faire. » Commence par ce dont on parle.",intrus:["やって"],e:"[私|わたし]に + やらせてください.",cell:"fa|ord"}],
  ["o-do1","do","J'ai donné du lait au chaton.",["[子猫|こねこ]に","ミルクを","やり","ました"],{consigne:"« J'ai donné du lait au chaton. » Commence par qui reçoit.",intrus:["くれ"],e:"À qui に, quoi を, やる.",cell:"do|ord"}],
  ["o-do2","do","Cette montre, c'est mon père qui me l'a donnée.",["この[時計|とけい]は","[父|ちち]が","くれ","ました"],{consigne:"« Cette montre, c'est mon père qui me l'a donnée. » Commence par ce dont on parle.",intrus:["やり"],e:"Vers moi : くれる, et celui qui donne porte が.",cell:"do|ord"}],
  ["o-te1","te","J'ai appris à nager à mon petit frère.",["[弟|おとうと]に","[泳|およ]ぎ[方|かた]を","[教|おし]えて","やった"],{consigne:"« J'ai appris à nager à mon petit frère. » Commence par qui reçoit.",intrus:["くれた"],e:"Le service part de moi : [教|おし]えてやった.",cell:"te|ord"}],
  ["o-te2","te","Cette fois, je finirai en tête, coûte que coûte !",["[今度|こんど]こそ","[一番|いちばん]に","なって","やる！"],{intrus:["くれる！"],e:"なる à la forme て + やる : un serment.",cell:"te|ord"}],
  ["o-ou1","ou","Ce café-là est ouvert dès six heures du matin.",["あの[喫茶店|きっさてん]は","[朝|あさ][六時|ろくじ]から","やって","います"],{consigne:"« Ce café-là est ouvert dès six heures du matin. » Commence par le café.",intrus:["して"],e:"Un commerce ouvert : やっている.",cell:"ou|ord"}],
  ["o-ou2","ou","Au cinéma de la gare, il y a un bon film.",["[駅前|えきまえ]の[映画館|えいがかん]で","いい[映画|えいが]を","やって","いる"],{consigne:"« Au cinéma de la gare, il y a un bon film. » Commence par le lieu.",intrus:["して"],e:"Le film prend を : [映画|えいが]をやっている.",cell:"ou|ord"}],
  ["o-re1","re","Je m'entends bien avec mes collègues.",["[会社|かいしゃ]の[人|ひと]と","うまく","やって","います"],{consigne:"« Je m'entends bien avec mes collègues. » Commence par « avec mes collègues ».",intrus:["いい"],e:"うまくやる : bien s'entendre.",cell:"fo|ord"}],
  ["o-re2","re","Un nouvel élève est arrivé à l'école.",["[学校|がっこう]に","[新|あたら]しい[生徒|せいと]が","やって","きた"],{consigne:"« Un nouvel élève est arrivé à l'école. » Commence par le lieu.",intrus:["を"],e:"やってくる : arriver.",cell:"fo|ord"}],
  ["o-mo1","mo","Je cherche un travail qui en vaille la peine.",["やりがいの","ある","[仕事|しごと]を","[探|さが]して","います"],{intrus:["やりすぎの"],e:"やりがいのある + nom.",cell:"mo|ord"}],
  ["o-mo2","mo","Dans la vie, on peut recommencer autant de fois qu'on veut.",["[人生|じんせい]は","[何度|なんど]でも","やり[直|なお]す","ことが","できる"],{consigne:"« Dans la vie, on peut recommencer autant de fois qu'on veut. » Commence par « la vie ».",intrus:["やりすぎる"],e:"やり[直|なお]す : recommencer, en mieux.",cell:"mo|ord"}],
  ["o-ev1","ev","On va boire un verre après le travail ?",["[仕事|しごと]の[後|あと]で","[一杯|いっぱい]","やり","ませんか"],{consigne:"« On va boire un verre après le travail ? » Commence par « après le travail ».",intrus:["し"],e:"[一杯|いっぱい]やる : boire un verre.",cell:"ev|ord"}],
  ["o-ev2","ev","La réunion se tiendra dans la grande salle.",["[会議|かいぎ]は","[大会議室|だいかいぎしつ]で","[行|おこな]い","ます"],{consigne:"« La réunion se tiendra dans la grande salle. » À l'écrit ; commence par « la réunion ».",intrus:["[行|い]き"],e:"À l'écrit officiel, [行|おこな]う remplace やる.",cell:"ev|ord"}]
],

pieges:[
  ["やるます|やます","ます suit le radical : やります."],
  ["やない$","Godan : やらない."]
],

carte:{lignes:"fn",colonnes:"reg"},
genres:{remplir:0,forme:0,retour:0,sens:0,prod:0,registre:0,situation:0,transformation:0,famille:0,qcm:1,champ:1,ordre:1},
dosage:{all:{ecrire:.42,qcm:.26,nuance:.22,ordre:.1}},

generateurs:[G_DUREE,G_AUX,G_AUXSENS,G_DON,G_QUI,G_TEYARU,G_VALEUR,G_OUVERT,G_VOIX,G_REAC,G_FORMULE,G_MOT,G_MOTSENS,G_RECRIRE,G_POUR_QUI]

};
