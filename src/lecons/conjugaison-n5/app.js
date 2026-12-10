// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

"use strict";
/* ---------- données ---------- */
const N5="一二三四五六七八九十百千万円日月火水木金土年時分半間今先午前後毎何週上下左右中外東西南北人男女子父母友名大小高安新古長多少白行来食見聞読書話買出入立休会学校生本語電車駅道店社国山川天気雨飲";
const GO={"う":["わ","い","って","った"],"つ":["た","ち","って","った"],"る":["ら","り","って","った"],"む":["ま","み","んで","んだ"],"ぶ":["ば","び","んで","んだ"],"ぬ":["な","に","んで","んだ"],"く":["か","き","いて","いた"],"ぐ":["が","ぎ","いで","いだ"],"す":["さ","し","して","した"]};
const IROW="いきしちにひみりぎじぢびぴ", EROW="えけせてねへめれげぜでべぺ";
const ENDCLS={"う":"u","つ":"tsu","る":"ru","む":"mu","ぶ":"bu","ぬ":"nu","く":"ku","ぐ":"gu","す":"su"};
// familles : id, étiquette courte (carte), description longue (avec article)
const CLS=[
["u","〜う","un godan en う"],["tsu","〜つ","un godan en つ"],["ru","〜る","un godan en る (‑aru, ‑uru, ‑oru)"],
["mu","〜む","un godan en む"],["bu","〜ぶ","un godan en ぶ"],["nu","〜ぬ","un godan en ぬ"],
["ku","〜く","un godan en く"],["gu","〜ぐ","un godan en ぐ"],["su","〜す","un godan en す"],
["iku","行く","l'exception 行く"],["r2","faux ichidan","un godan déguisé en ‑iru/‑eru"],["ichi","ichidan","un ichidan"],
["aru","ある","l'exception ある"],["suru","する","irrégulier (する)"],["kuru","来る","irrégulier (来る)"]
].map(a=>({id:a[0],short:a[1],long:a[2]}));
const CL=Object.fromEntries(CLS.map(c=>[c.id,c]));
const GODAN=["u","tsu","ru","mu","bu","nu","ku","gu","su","iku","r2","aru"];
// formes : id, étiquette japonaise, nom français, « mets-le … », base, suffixe
const FORMS=[
["te","〜て / 〜で","forme て","à la forme て","TE",""],
["ta","〜た / 〜だ","passé neutre","au passé neutre","TA",""],
["nai","〜ない","négatif neutre","au négatif neutre","A","ない"],
["nakatta","〜なかった","passé négatif neutre","au passé négatif neutre","A","なかった"],
["masu","〜ます","présent poli","au présent poli","I","ます"],
["masen","〜ません","négatif poli","au négatif poli","I","ません"],
["mashita","〜ました","passé poli","au passé poli","I","ました"],
["masendeshita","〜ませんでした","passé négatif poli","au passé négatif poli","I","ませんでした"]
].map(a=>({id:a[0],lab:a[1],fr:a[2],to:a[3],base:a[4],suf:a[5]}));
const FORM=Object.fromEntries(FORMS.map(f=>[f.id,f]));
const HEADS={te:"て",ta:"た",nai:"ない",nakatta:"なかった",masu:"ます",masen:"ません",mashita:"ました",masendeshita:"ませんでした"};
const PAST=new Set(["ta","nakatta","mashita","masendeshita"]);
// thèmes : formes et familles travaillées
const ALLCLS=CLS.map(c=>c.id), ALLF=FORMS.map(f=>f.id);
const TOPICS={
gd:{name:"Godan",forms:ALLF,cls:["u","tsu","ru","mu","bu","nu","ku","gu","su","iku","aru"]},
fx:{name:"Faux ichidan",forms:ALLF,cls:["r2","r2","ichi"]},
na:{name:"Négation",forms:["nai","masen"],cls:ALLCLS},
te:{name:"Forme て",forms:["te"],cls:ALLCLS},
pa:{name:"Passé",forms:["ta","nakatta","mashita","masendeshita"],cls:ALLCLS},
all:{name:"Mélange",forms:ALLF,cls:ALLCLS}
};
const TOPIC={gd:"Godan",fx:"Faux ichidan",na:"Négation",te:"Forme て",pa:"Passé",mx:"Mélange"};
const CW={nu:.35,aru:.5,kuru:.7,iku:.7,suru:.8,r2:1.6,ichi:1.2,ru:1.2};

// verbes : [dictionnaire, groupe (1, 2, "s" = する, "k" = 来る), sens, contexte, suites permises (k ください, i います, d ないでください, h たほうがいい), poids]
const A="kidh";
const VERBS=[
["[買|か]う",1,"acheter","[切符|きっぷ]を",A],["[会|あ]う",1,"voir quelqu'un","[友達|ともだち]に",A],["[言|い]う",1,"dire","[名前|なまえ]を",A],
["[使|つか]う",1,"utiliser","[辞書|じしょ]を",A],["[洗|あら]う",1,"laver","[手|て]を",A],["[歌|うた]う",1,"chanter","[歌|うた]を",A],
["[吸|す]う",1,"fumer","たばこを",A],["[払|はら]う",1,"payer","お[金|かね]を",A],["[手伝|てつだ]う",1,"aider","[仕事|しごと]を",A],
["[習|なら]う",1,"apprendre (avec un professeur)","ピアノを",A],["[笑|わら]う",1,"rire","",A],["[思|おも]う",1,"penser","",""],
["[待|ま]つ",1,"attendre","バスを",A],["[持|も]つ",1,"tenir, porter","[荷物|にもつ]を",A],["[立|た]つ",1,"se lever, se tenir debout","",A],
["[勝|か]つ",1,"gagner","[試合|しあい]に",A],
["[作|つく]る",1,"fabriquer, préparer","[料理|りょうり]を",A],["[乗|の]る",1,"monter (dans un véhicule)","[電車|でんしゃ]に",A],
["[取|と]る",1,"prendre","[塩|しお]を",A],["[撮|と]る",1,"prendre (une photo)","[写真|しゃしん]を",A],["[分|わ]かる",1,"comprendre","[意味|いみ]が",""],
["[終|お]わる",1,"se terminer","[授業|じゅぎょう]が","i"],["[座|すわ]る",1,"s'asseoir","いすに",A],["[降|ふ]る",1,"tomber (pluie, neige)","[雨|あめ]が","i"],
["[送|おく]る",1,"envoyer","メールを",A],["[曲|ま]がる",1,"tourner","[右|みぎ]に",A],["[始|はじ]まる",1,"commencer","[映画|えいが]が","i"],
["[売|う]る",1,"vendre","[車|くるま]を",A],["[登|のぼ]る",1,"grimper","[山|やま]に",A],["[困|こま]る",1,"être embêté","","i"],
["[頑張|がんば]る",1,"faire de son mieux","",A],["[触|さわ]る",1,"toucher","[絵|え]に",A],["[泊|と]まる",1,"loger","ホテルに",A],
["ある",1,"y avoir (choses)","[時間|じかん]が",""],
["[飲|の]む",1,"boire","[水|みず]を",A],["[読|よ]む",1,"lire","[本|ほん]を",A],["[住|す]む",1,"habiter","[東京|とうきょう]に","i"],
["[休|やす]む",1,"se reposer","",A],["[頼|たの]む",1,"demander (un service)","[友達|ともだち]に",A],["[楽|たの]しむ",1,"profiter de","[旅行|りょこう]を",A],
["[遊|あそ]ぶ",1,"jouer, s'amuser","[公園|こうえん]で",A],["[呼|よ]ぶ",1,"appeler","タクシーを",A],["[飛|と]ぶ",1,"voler (dans les airs)","[鳥|とり]が","i"],
["[選|えら]ぶ",1,"choisir","[色|いろ]を",A],["[並|なら]ぶ",1,"faire la queue","[駅|えき]で",A],["[学|まな]ぶ",1,"étudier, apprendre","[歴史|れきし]を",A],
["[死|し]ぬ",1,"mourir","",""],
["[書|か]く",1,"écrire","[手紙|てがみ]を",A],["[聞|き]く",1,"écouter","[音楽|おんがく]を",A],["[歩|ある]く",1,"marcher","[駅|えき]まで",A],
["[働|はたら]く",1,"travailler","[銀行|ぎんこう]で",A],["[着|つ]く",1,"arriver","[駅|えき]に","i"],["[置|お]く",1,"poser","[机|つくえ]の[上|うえ]に",A],
["[泣|な]く",1,"pleurer","",A],["[弾|ひ]く",1,"jouer (d'un instrument)","ギターを",A],["[咲|さ]く",1,"fleurir","[花|はな]が","i"],
["[開|あ]く",1,"s'ouvrir","ドアが","i"],["[磨|みが]く",1,"brosser","[歯|は]を",A],
["[行|い]く",1,"aller","[学校|がっこう]に",A,3],
["[泳|およ]ぐ",1,"nager","[海|うみ]で",A],["[急|いそ]ぐ",1,"se dépêcher","",A],["[脱|ぬ]ぐ",1,"enlever (vêtement, chaussures)","くつを",A],
["[騒|さわ]ぐ",1,"faire du bruit","",A],["[稼|かせ]ぐ",1,"gagner (de l'argent)","お[金|かね]を",A],
["[話|はな]す",1,"parler","[日本語|にほんご]で",A],["[貸|か]す",1,"prêter","ペンを",A],["[返|かえ]す",1,"rendre","[本|ほん]を",A],
["[出|だ]す",1,"sortir, remettre","[宿題|しゅくだい]を",A],["[消|け]す",1,"éteindre","[電気|でんき]を",A],["[押|お]す",1,"appuyer","ボタンを",A],
["[探|さが]す",1,"chercher","[鍵|かぎ]を",A],["[渡|わた]す",1,"remettre","[書類|しょるい]を",A],["[思|おも]い[出|だ]す",1,"se souvenir","[名前|なまえ]を",A],
["[直|なお]す",1,"réparer, corriger","[間違|まちが]いを",A],
["[帰|かえ]る",1,"rentrer","[家|いえ]に",A,3],["[入|はい]る",1,"entrer","[部屋|へや]に",A,3],["[走|はし]る",1,"courir","[公園|こうえん]で",A,3],
["[知|し]る",1,"connaître, apprendre","そのニュースを","i",3],["[切|き]る",1,"couper","[野菜|やさい]を",A,3],["[要|い]る",1,"avoir besoin","[袋|ふくろ]は","",3],
["しゃべる",1,"bavarder","[友達|ともだち]と",A,2],["[減|へ]る",1,"diminuer","[体重|たいじゅう]が","i",2],["[滑|すべ]る",1,"glisser","[雪|ゆき]の[上|うえ]で","id",2],
["[参|まい]る",1,"venir, aller (humble)","","",2],["[握|にぎ]る",1,"serrer dans la main","[手|て]を",A],["[散|ち]る",1,"tomber (fleurs, feuilles)","[花|はな]が","i"],
["[蹴|け]る",1,"donner un coup de pied","ボールを",A],["[焦|あせ]る",1,"s'affoler","","id"],["[照|て]る",1,"briller (soleil)","[日|ひ]が","i"],
["[食|た]べる",2,"manger","[野菜|やさい]を",A],["[見|み]る",2,"regarder","テレビを",A],["[起|お]きる",2,"se lever","[六時|ろくじ]に",A],
["[寝|ね]る",2,"se coucher","[早|はや]く",A],["[着|き]る",2,"mettre (un haut)","コートを",A,3],["[教|おし]える",2,"enseigner","[英語|えいご]を",A],
["[開|あ]ける",2,"ouvrir","[窓|まど]を",A],["[閉|し]める",2,"fermer","ドアを",A],["[出|で]る",2,"sortir","[家|いえ]を",A],
["[借|か]りる",2,"emprunter","[傘|かさ]を",A],["[浴|あ]びる",2,"prendre (une douche)","シャワーを",A],["[降|お]りる",2,"descendre","[電車|でんしゃ]を",A],
["[忘|わす]れる",2,"oublier","[傘|かさ]を",A],["[覚|おぼ]える",2,"mémoriser","[漢字|かんじ]を",A],["[始|はじ]める",2,"commencer (quelque chose)","[仕事|しごと]を",A],
["[見|み]せる",2,"montrer","[写真|しゃしん]を",A],["[答|こた]える",2,"répondre","[質問|しつもん]に",A],["[変|か]える",2,"changer","[予定|よてい]を",A,3],
["いる",2,"être, y avoir (êtres vivants)","[猫|ねこ]が","",3],["[疲|つか]れる",2,"être fatigué","","i"],["[足|た]りる",2,"suffire","お[金|かね]が",""],
["できる",2,"savoir faire","[料理|りょうり]が",""],["[捨|す]てる",2,"jeter","ごみを",A],["[考|かんが]える",2,"réfléchir","",A],
["する","s","faire","[宿題|しゅくだい]を",A,2],["[勉強|べんきょう]する","s","étudier","[日本語|にほんご]を",A],["[掃除|そうじ]する","s","faire le ménage","[部屋|へや]を",A],
["[練習|れんしゅう]する","s","s'entraîner","[毎日|まいにち]",A],["[電話|でんわ]する","s","téléphoner","[母|はは]に",A],["[料理|りょうり]する","s","cuisiner","",A],
["[運動|うんどう]する","s","faire du sport","",A],
["[来|く]る","k","venir","[日本|にほん]に",A]
].map(mkVerb);
function mkVerb(a){
  const V={v:a[0],g:a[1],fr:a[2],pre:a[3],post:a[4]||"",w:a[5]||1};
  if(V.g==="s"){V.cls="suru";V.rule="suru";V.stem=V.v.slice(0,-2);}
  else if(V.g==="k"){V.cls="kuru";V.rule="kuru";V.stem="";}
  else{
    V.stem=V.v.slice(0,-1);V.end=V.v.slice(-1);
    if(V.g===2){V.cls="ichi";V.rule="ichi";}
    else if(V.v==="[行|い]く"){V.cls="iku";V.rule="iku";}
    else if(V.v==="ある"){V.cls="aru";V.rule="aru";}
    else{
      V.rule="g:"+V.end;V.cls=ENDCLS[V.end];
      if(V.end==="る"){const k=kana(V.v),p=k.slice(-2,-1);if(IROW.includes(p)||EROW.includes(p)) V.cls="r2";}
    }
  }
  return V;
}
const HOMO={}; // homophones (même lecture, famille différente)
VERBS.forEach(V=>{const k=kana(V.v);(HOMO[k]=HOMO[k]||[]).push(V);});

// QCM rédigés : [id, thème, question, [bonne réponse, puis les fausses], rappel]
const HAND=[
["h-gd1","gd","Pourquoi appelle-t-on ces verbes « godan » (五段) ?",["Leur dernière syllabe change sur les cinq rangées a, i, u, e, o","Ils ont cinq formes en tout","Ils finissent tous par une des cinq voyelles","Ils viennent du chinois"],"五段 = cinq rangées : 書か, 書き, 書く, 書け, 書こ."],
["h-gd2","gd","La forme ない d'un godan se construit sur quelle rangée ?",["La rangée a : [書|か]かない","La rangée i : [書|か]きない","La rangée u : [書|か]くない","La rangée e : [書|か]けない"],"ない → rangée a. ます → rangée i."],
["h-gd3","gd","La forme ます d'un godan se construit sur quelle rangée ?",["La rangée i : [飲|の]みます","La rangée a : [飲|の]まます","La rangée u : [飲|の]むます","La rangée o : [飲|の]もます"],"ます, ません, ました, ませんでした → toujours la rangée i."],
["h-gd4","gd","Combien de terminaisons différentes un godan peut-il avoir ?",["Neuf : う つ る む ぶ ぬ く ぐ す","Cinq : a i u e o","Deux : る et う","Quarante-six, une par kana"],"Neuf syllabes possibles : う, つ, る, む, ぶ, ぬ, く, ぐ, す."],
["h-gd5","gd","[買|か]う à la forme ない :",["[買|か]わない","[買|か]あない","[買|か]いない","[買|か]うない"],"La rangée a de う se dit わ : 買わない."],
["h-gd6","gd","Un verbe qui finit par ‑aru, ‑uru ou ‑oru ([分|わ]かる, [作|つく]る, [乗|の]る) est…",["toujours godan","toujours ichidan","godan ou ichidan, à apprendre","irrégulier"],"Seuls les verbes en ‑iru/‑eru peuvent être ichidan."],
["h-gd7","gd","Un verbe qui ne finit pas par る ([書|か]く, [飲|の]む, [話|はな]す) est…",["toujours godan","toujours ichidan","toujours irrégulier","godan seulement à l'écrit"],"Ichidan = forcément ‑iru ou ‑eru."],
["h-gd8","gd","「[書|か]ける」「[書|か]けば」 utilisent quelle rangée ?",["La rangée e (potentiel, conditionnel : N4)","La rangée a","La rangée i","La rangée o"],"Rangée e : 書ける (pouvoir écrire), 書けば (si on écrit). À reconnaître pour l'instant."],
["h-gd9","gd","「[書|か]こう」 (écrivons !) utilise quelle rangée ?",["La rangée o (volitif : N4)","La rangée u","La rangée a","La rangée e"],"Rangée o + う : 書こう, 飲もう, 行こう."],
["h-gd10","gd","[言|い]う à la forme ます :",["[言|い]います","[言|い]わます","[言|い]うます","[言|い]えます"],"Rangée i de う : い. 言います."],
["h-gd11","gd","ある à la forme ない :",["ない","あらない","ありない","あない"],"ある est l'exception : sa négation est ない tout court."],
["h-gd12","gd","Quelle forme ます trahit un godan en る ?",["[帰|かえ]ります : le り","[食|た]べます","[見|み]ます","[寝|ね]ます"],"〜ります = godan en る. Un ichidan fait 〜ます sans り."],
["h-gd13","gd","[死|し]ぬ est intéressant parce que…",["c'est le seul verbe courant en ぬ","c'est un ichidan","il est irrégulier","il n'a pas de forme ない"],"死ぬ : 死なない, 死にます, 死んで, 死んだ. Régulier, mais seul de sa catégorie."],
["h-gd14","gd","[泳|およ]ぐ à la forme ます :",["[泳|およ]ぎます","[泳|およ]ぐます","[泳|およ]がます","[泳|およ]きます"],"ぐ → ぎ (rangée i), puis ます."],
["h-fx1","fx","Lequel de ces verbes est un godan ?",["[帰|かえ]る","[食|た]べる","[見|み]る","[起|お]きる"],"帰る est un godan déguisé : 帰らない, 帰ります, 帰って."],
["h-fx2","fx","Lequel de ces verbes est un ichidan ?",["[着|き]る (mettre un haut)","[切|き]る (couper)","[走|はし]る","[入|はい]る"],"着る est ichidan : 着ない, 着ます, 着て. 切る, son jumeau, est godan."],
["h-fx3","fx","« J'ai coupé le pain. » パンを＿＿。",["[切|き]りました","[着|き]ました","[切|き]ました","[切|き]てました"],"切る est godan : rangée i り + ました."],
["h-fx4","fx","« J'ai mis un manteau. » コートを＿＿。",["[着|き]ました","[切|き]りました","[着|き]りました","[着|き]ってました"],"着る est ichidan : on enlève る, puis ました."],
["h-fx5","fx","« Je ne sais pas. » (poli)",["[知|し]りません","[知|し]っていません","[知|し]ません","[知|し]らません"],"« Je sais » = 知っています, mais « je ne sais pas » = 知りません (ou 知らない)."],
["h-fx6","fx","À la caisse : « Je n'ai pas besoin de sac. » [袋|ふくろ]は＿＿。",["いりません","いません","いらないません","いりないです"],"要る (いる, avoir besoin) est godan : いりません. いません vient de いる (être)."],
["h-fx7","fx","« Il n'y a personne. » [誰|だれ]も＿＿。",["いません","いりません","いらない","いらないです"],"いる (être, animé) est un vrai ichidan : いません. いりません = je n'en ai pas besoin."],
["h-fx8","fx","À l'oral, tu entends 「[六時|ろくじ]にかえります」. Ça veut dire…",["Je rentre à six heures","Je change à six heures","Les deux, impossible de savoir","Je suis rentré à six heures"],"かえります (avec り) = 帰る, godan. 変える ferait かえます."],
["h-fx9","fx","[入|はい]る à la forme ない :",["[入|はい]らない","[入|はい]ない","[入|はい]りない","[入|はい]れない"],"Godan en る : る → ら + ない. 入れない est la négation d'un autre verbe (入れる, mettre dedans)."],
["h-fx10","fx","[走|はし]る à la forme て :",["[走|はし]って","[走|はし]て","[走|はし]りて","[走|はし]んで"],"Godan en る : って."],
["h-fx11","fx","Lequel se conjugue comme [帰|かえ]る ?",["[走|はし]る","[食|た]べる","[寝|ね]る","[見|み]る"],"走る, 入る, 知る, 切る, 要る : godan déguisés comme 帰る."],
["h-fx12","fx","Comment un dictionnaire signale-t-il un godan en る comme [帰|かえ]る ?",["« godan » ou « v5r »","« ichidan » ou « v1 »","« irrégulier »","Il ne le signale pas"],"v5r = godan en る. v1 = ichidan."],
["h-fx13","fx","Pourquoi かえる seul, en kana, est-il ambigu ?",["C'est 帰る (rentrer, godan) ou 変える (changer, ichidan)","Ce n'est pas un verbe","C'est toujours 帰る","C'est toujours 変える"],"Le kanji, le contexte ou la forme ます (かえります / かえます) tranchent."],
["h-fx14","fx","[見|み]る à la forme ます :",["[見|み]ます","[見|み]ります","[見|み]るます","[見|み]います"],"見る est un vrai ichidan : on enlève る."],
["h-fx15","fx","[食|た]べる à la forme ない :",["[食|た]べない","[食|た]べらない","[食|た]べるない","[食|た]べりない"],"Ichidan : on enlève る, on ajoute ない."],
["h-fx16","fx","しゃべる (bavarder) à la forme ます :",["しゃべります","しゃべます","しゃべいます","しゃべるます"],"しゃべる est un godan déguisé en ‑eru."],
["h-fx17","fx","Une seule de ces formes est juste. Laquelle ?",["[切|き]って","[帰|かえ]て","[入|はい]て","[走|はし]て"],"Les faux ichidan font って : 切って, 帰って, 入って, 走って."],
["h-fx18","fx","Une seule de ces formes est juste. Laquelle ?",["[起|お]きて","[起|お]きって","[寝|ね]って","[見|み]って"],"起きる, 寝る, 見る sont de vrais ichidan : 起きて, 寝て, 見て."],
["h-na1","na","[来|く]る à la forme ない (en kana) :",["こない","きない","くない","こらない"],"来る → こない. き sert pour きます, きて, きた."],
["h-na2","na","する à la forme ない :",["しない","すない","さない","せない"],"する → しない."],
["h-na3","na","« Je ne vais pas au bureau demain. » (poli)",["[明日|あした]は[会社|かいしゃ]に[行|い]きません。","[明日|あした]は[会社|かいしゃ]に[行|い]かません。","[明日|あした]は[会社|かいしゃ]に[行|い]きないです。","[明日|あした]は[会社|かいしゃ]に[行|い]ってません。"],"ません se construit sur la rangée i : 行き + ません."],
["h-na4","na","ないです et ません :",["Même sens : ません est plus standard, ないです plus parlé","ないです est familier, ません poli","ないです est le passé de ません","ません est réservé à l'écrit"],"行かないです = 行きません. Pour un mail ou un client, ません."],
["h-na5","na","« Il n'y a pas de temps. » [時間|じかん]が＿＿。",["ない","あらない","いない","ありない"],"ある → ない. いない sert pour les êtres vivants."],
["h-na6","na","« Il n'y a pas de chat. » [猫|ねこ]が＿＿。",["いない","ない","いらない","あらない"],"Êtres vivants : いる → いない. いらない = pas besoin."],
["h-na7","na","Une de ces négations est fausse. Laquelle ?",["[書|か]きない","[書|か]かない","[飲|の]まない","[話|はな]さない"],"ない prend la rangée a : 書かない. La rangée i, c'est pour ます."],
["h-na8","na","Une de ces négations est fausse. Laquelle ?",["[飲|の]まません","[飲|の]みません","[行|い]きません","[帰|かえ]りません"],"ません prend la rangée i : 飲みません."],
["h-na9","na","[待|ま]つ à la forme ない :",["[待|ま]たない","[待|ま]ちない","[待|ま]つない","[待|ま]わない"],"つ → た (rangée a), puis ない."],
["h-na10","na","Comment ない se conjugue-t-il au passé ?",["Comme un adjectif en い : なかった","Avec でした : ないでした","Avec だった : ないだった","Il ne change pas"],"ない → なかった, comme 高い → 高かった."],
["h-te1","te","Quelles terminaisons donnent って ?",["う, つ, る","む, ぶ, ぬ","く, ぐ","す"],"う・つ・る → って. む・ぶ・ぬ → んで. く → いて. ぐ → いで. す → して."],
["h-te2","te","Quelles terminaisons donnent んで ?",["む, ぶ, ぬ","う, つ, る","く, ぐ","す, つ"],"む・ぶ・ぬ → んで."],
["h-te3","te","[行|い]く à la forme て :",["[行|い]って","[行|い]いて","[行|い]きて","[行|い]んで"],"行く est la seule exception des verbes en く."],
["h-te4","te","[泳|およ]ぐ à la forme て :",["[泳|およ]いで","[泳|およ]いて","[泳|およ]んで","[泳|およ]って"],"ぐ → いで : on garde la sonorisation."],
["h-te5","te","[話|はな]す à la forme て :",["[話|はな]して","[話|はな]って","[話|はな]いて","[話|はな]んで"],"す → して."],
["h-te6","te","[来|く]る à la forme て se lit…",["きて","こて","くて","くって"],"来て = きて."],
["h-te7","te","かって peut venir de quels verbes ?",["[買|か]う, [勝|か]つ ou [刈|か]る","[書|か]く seulement","[貸|か]す seulement","[買|か]う seulement"],"って vient de う, つ ou る : il faut le kanji ou le contexte."],
["h-te8","te","「[朝|あさ]ご[飯|はん]を[食|た]べて、[会社|かいしゃ]に[行|い]きます。」 Ici, て sert à…",["enchaîner deux actions","exprimer le passé","demander quelque chose","interdire"],"La forme て relie. Le temps est donné par le dernier verbe (行きます)."],
["h-te9","te","[言|い]う à la forme て :",["[言|い]って","[言|い]いて","[言|い]んで","[言|い]うて"],"う → って."],
["h-te10","te","[死|し]ぬ à la forme て :",["[死|し]んで","[死|し]って","[死|し]にて","[死|し]いで"],"ぬ → んで."],
["h-te11","te","Une seule de ces formes est juste. Laquelle ?",["[書|か]いて","[書|か]って","[書|か]きて","[書|か]んで"],"く → いて."],
["h-pa1","pa","Le passé négatif neutre de [食|た]べる :",["[食|た]べなかった","[食|た]べないかった","[食|た]べなくた","[食|た]べないでした"],"ない → な + かった."],
["h-pa2","pa","« Je ne suis pas allé au bureau hier. » (poli)",["[昨日|きのう]、[会社|かいしゃ]に[行|い]きませんでした。","[昨日|きのう]、[会社|かいしゃ]に[行|い]きませんだった。","[昨日|きのう]、[会社|かいしゃ]に[行|い]かないでした。","[昨日|きのう]、[会社|かいしゃ]に[行|い]ってませんでした。"],"Le passé de ません est ませんでした."],
["h-pa3","pa","「もう[昼|ひる]ご[飯|はん]を[食|た]べましたか。」 « Pas encore. »",["いいえ、まだ[食|た]べていません。","いいえ、[食|た]べませんでした。","いいえ、[食|た]べなかったです。","いいえ、まだ[食|た]べませんでした。"],"« Pas encore » = まだ〜ていません. 食べませんでした = je n'ai pas mangé (c'est fini)."],
["h-pa4","pa","[読|よ]んで → forme た :",["[読|よ]んだ","[読|よ]んた","[読|よ]みた","[読|よ]った"],"Forme た = forme て avec a : で → だ."],
["h-pa5","pa","Laquelle est au registre neutre ?",["[飲|の]まなかった","[飲|の]みませんでした","[飲|の]みました","[飲|の]みます"],"なかった : neutre. ませんでした, ました, ます : poli."],
["h-pa6","pa","[行|い]きませんでした en neutre :",["[行|い]かなかった","[行|い]きなかった","[行|い]かないだった","[行|い]かなくた"],"Neutre : rangée a + なかった."],
["h-pa7","pa","[来|く]る au passé neutre se lit…",["きた","こた","くた","きった"],"来た = きた."],
["h-pa8","pa","した est le passé de…",["する","しる","す","さる"],"する → した. Et aussi les verbes en す : 話す → 話した."],
["h-pa9","pa","Une de ces formes est fausse. Laquelle ?",["[泳|およ]いた","[泳|およ]いだ","[書|か]いた","[話|はな]した"],"ぐ → いだ (comme いで)."],
["h-pa10","pa","なかったです et ませんでした :",["Même sens : ませんでした est plus standard","なかったです est familier","ませんでした est plus parlé","なかったです n'existe pas"],"行かなかったです = 行きませんでした."],
["h-pa11","pa","[帰|かえ]る au passé poli :",["[帰|かえ]りました","[帰|かえ]ました","[帰|かえ]った","[帰|かえ]らました"],"帰る est godan : り + ました."]
].map(a=>({id:a[0],t:a[1],q:a[2],o:a[3],e:a[4]}));
// phrases à remettre en ordre : [id, thème, français, morceaux dans l'ordre]
const ORDER=[
["r1","pa","Hier, je ne suis pas rentré à la maison.",["[昨日|きのう]は","[家|いえ]に","[帰|かえ]り","ませんでした"]],
["r2","fx","Je ne connais pas cette personne.",["その[人|ひと]を","[知|し]り","ません"]],
["r3","fx","Je n'ai pas besoin de sac.",["[袋|ふくろ]は","いり","ません"]],
["r4","fx","J'ai coupé les légumes avec un couteau.",["ナイフで","[野菜|やさい]を","[切|き]り","ました"]],
["r5","te","Je me lève, je mange, puis je vais au bureau.",["[起|お]きて","ご[飯|はん]を","[食|た]べて","[会社|かいしゃ]に","[行|い]きます"]],
["r6","te","Il est en train de courir dans le parc.",["[公園|こうえん]で","[走|はし]って","います"]],
["r7","na","Il ne vient pas aujourd'hui.",["[今日|きょう]は","[来|こ]","ない"]],
["r8","pa","Je n'ai pas encore lu ce livre.",["その[本|ほん]は","まだ","[読|よ]んで","いません"]],
["r9","na","Je ne bois pas d'alcool.",["お[酒|さけ]は","[飲|の]み","ません"]],
["r10","te","Entrez, s'il vous plaît.",["どうぞ","[入|はい]って","ください"]],
["r11","gd","Je n'ai pas nagé à la mer.",["[海|うみ]で","[泳|およ]が","なかった"]]
].map(a=>({id:a[0],t:a[1],fr:a[2],ch:a[3]}));

/* ---------- moteur de langue ---------- */
function rb(s){return s.replace(/\[([^|\]]+)\|([^\]]+)\]/g,(m,b,r)=>{const n5=[...b].every(c=>N5.includes(c)||!/[一-鿿]/.test(c));return "<ruby"+(n5?' class="n5"':"")+">"+b+"<rt>"+r+"</rt></ruby>";});}
function kana(s){return s.replace(/\[([^|\]]+)\|([^\]]+)\]/g,"$2");}
function kanji(s){return s.replace(/\[([^|\]]+)\|([^\]]+)\]/g,"$1");}
function toRe(s){return s.replace(/\[([^|\]]+)\|([^\]]+)\]|([.*+?^${}()|\\])/g,(m,b,r,sp)=>sp?"\\"+sp:"(?:"+b+"|"+r+")");}
function norm(x){return x.normalize("NFKC").replace(/[\s。、．.,!！?？〜~「」＿_]/g,"").replace(/(よね|よ|ね)$/,"");}
function clean(x){return x.replace(/[\s。、．.,!！?？〜~「」＿_]/g,"");}
function matcher(list,pre,post){const R=x=>toRe(clean(x));return new RegExp("^"+(pre?"(?:"+R(pre)+")?":"")+"(?:"+list.map(R).join("|")+")"+(post?"(?:"+R(post)+")?":"")+"$");}
function parts(stem,rule){
  if(rule==="ichi") return {A:stem,I:stem,TE:stem+"て",TA:stem+"た"};
  if(rule==="suru") return {A:stem+"し",I:stem+"し",TE:stem+"して",TA:stem+"した"};
  if(rule==="kuru") return {A:"[来|こ]",I:"[来|き]",TE:"[来|き]て",TA:"[来|き]た"};
  const e=rule==="iku"?"く":rule==="aru"?"る":rule.slice(2),m=GO[e];
  const P={A:stem+m[0],I:stem+m[1],TE:stem+m[2],TA:stem+m[3]};
  if(rule==="iku"){P.TE=stem+"って";P.TA=stem+"った";}
  if(rule==="aru") P.A="";
  return P;
}
function conj(stem,rule,f){const F=FORM[f];return parts(stem,rule)[F.base]+F.suf;}
function conjV(V,f){return conj(V.stem,V.rule,f);}
function alts(V,f){ // variantes acceptées quand la terminaison est masquée
  const P=parts(V.stem,V.rule);
  if(f==="masen") return [P.A+"ないです"];
  if(f==="masendeshita") return [P.A+"なかったです"];
  return [];
}
function howTo(V,f){
  const F=FORM[f],c=V.cls;
  if(c==="suru") return "する est irrégulier : しない, します, して, した.";
  if(c==="kuru") return "[来|く]る est irrégulier et change de lecture : [来|こ]ない, [来|き]ます, [来|き]て, [来|き]た.";
  if(c==="aru"&&F.base==="A") return "ある est l'exception : ない, なかった.";
  if(c==="iku"&&F.base[0]==="T") return "[行|い]く est l'exception des verbes en く : [行|い]って, [行|い]った.";
  if(c==="ichi") return V.v+" est un ichidan : on enlève る, puis "+(F.base==="TE"?"て":F.base==="TA"?"た":F.suf)+".";
  const e=V.end,m=GO[e],who=V.v+" est "+CL[c].long+" : ";
  if(F.base==="A") return who+e+" → "+m[0]+" (rangée a), puis "+F.suf+".";
  if(F.base==="I") return who+e+" → "+m[1]+" (rangée i), puis "+F.suf+".";
  return who+e+" → "+m[F.base==="TE"?2:3]+".";
}
function art(F){return F.id==="te"?"la forme て":"le "+F.fr;}
function sample(V){return conjV(V,"nai")+", "+conjV(V,"masu")+", "+conjV(V,"te");}
function grpOf(V){return V.cls==="ichi"?1:(V.cls==="suru"||V.cls==="kuru")?2:0;}
const RULES=["ichi","g:う","g:つ","g:る","g:む","g:ぶ","g:ぬ","g:く","g:ぐ","g:す","iku"];
function ruleMsg(V,r,f){
  if(V.cls==="r2"&&r==="ichi") return "Piège ! "+V.v+" a l'air d'un ichidan, mais c'est un godan déguisé, comme "+(V.v==="[帰|かえ]る"?"[入|はい]る":"[帰|かえ]る")+". "+howTo(V,f);
  if(V.cls==="ichi"&&r==="g:る") return V.v+" est un vrai ichidan : on enlève る, sans passer par ら, り ou って. Les godan déguisés forment une petite liste ([帰|かえ]る, [入|はい]る, [走|はし]る, [知|し]る, [切|き]る, [要|い]る…), et "+V.v+" n'en fait pas partie.";
  if(V.cls==="iku") return "[行|い]く est l'exception : [行|い]って, [行|い]った, jamais いいて.";
  if(V.cls==="aru") return "ある est l'exception : sa forme ない est simplement ない, son passé négatif なかった.";
  if(r==="ichi") return V.v+" est "+CL[V.cls].long+" : la dernière syllabe change, on ne se contente pas de l'enlever. "+howTo(V,f);
  if(r==="iku") return "Seul [行|い]く fait って. "+howTo(V,f);
  return "Tu as appliqué la règle des verbes en "+r.slice(2)+". "+howTo(V,f);
}
function diagConj(it,n){
  const V=it.V,f=it.f,F=FORM[f],M=x=>matcher([x],it.pre,it.post).test(n);
  for(const W of HOMO[kana(V.v)]||[]) if(W!==V&&M(conjV(W,f))) return "Ça, c'est la forme de "+W.v+" ("+W.fr+"), qui est "+CL[W.cls].long+". Ici, c'est "+V.v+" ("+V.fr+"), "+CL[V.cls].long+". "+howTo(V,f);
  if(alts(V,f).some(M)) return "Même sens, mais c'est la variante parlée. Ici on attend "+F.lab+".";
  for(const G of FORMS) if(G.id!==f&&M(conjV(V,G.id))) return "Tu as écrit "+art(G)+" ("+G.lab+"). On attend "+art(F)+" ("+F.lab+").";
  if(V.cls!=="suru"&&V.cls!=="kuru") for(const r of RULES) if(r!==V.rule&&M(conj(V.stem,r,f))) return ruleMsg(V,r,f);
  if(V.cls==="aru"&&(M("あら"+F.suf)||M("あり"+F.suf))&&F.base==="A") return ruleMsg(V,"g:る",f);
  const P=parts(V.stem,V.rule);
  if(F.base==="A"&&P.I!==P.A&&M(P.I+F.suf)) return "Rangée i, c'est pour ます. Pour ない et なかった, on prend la rangée a. "+howTo(V,f);
  if(F.base==="I"&&P.I!==P.A&&M(P.A+F.suf)) return "Rangée a, c'est pour ない. Pour ます, ません, ました, ませんでした, on prend la rangée i. "+howTo(V,f);
  if((F.base==="A"||F.base==="I")&&M(V.v+F.suf)) return "On ne colle pas la terminaison à la forme du dictionnaire : la dernière syllabe change d'abord. "+howTo(V,f);
  if(F.base[0]==="T"&&V.cls!=="ichi"&&M(P.I+(F.base==="TE"?"て":"た"))) return "La forme "+(F.base==="TE"?"て":"た")+" d'un godan ne se fait pas sur la rangée i. Elle dépend de la terminaison : う・つ・る → って, む・ぶ・ぬ → んで, く → いて, ぐ → いで, す → して. "+howTo(V,f);
  if(/ないかった$/.test(n)) return "ない se conjugue comme un adjectif en い : ない → なかった (on enlève い).";
  if(/ないでした$|ないだった$/.test(n)) return "ないでした n'existe pas. Neutre : なかった. Poli : ませんでした.";
  if(/ませんだった$|ませんかった$/.test(n)) return "Le passé de ません est ませんでした.";
  if(/すない$|さない$/.test(n)&&V.cls==="suru") return "する → しない.";
  return "Rappel : "+howTo(V,f);
}
function revRule(f){
  const b=FORM[f].base;
  if(b==="TE"||b==="TA") return "Pour remonter : って ← う, つ ou る ; んで ← む, ぶ ou ぬ ; いて ← く (et [行|い]って ← [行|い]く) ; いで ← ぐ ; して ← す ou する ; て seul après un son e ou i ← souvent un ichidan (る).";
  if(f==="nai") return "Pour remonter : godan, rangée a → rangée u (か → く, わ → う, ら → る…) ; ichidan, ない → る ; しない ← する ; こない ← [来|く]る ; ない seul ← ある.";
  return "Pour remonter : godan, rangée i → rangée u (き → く, い → う, り → る…) ; ichidan, ます → る ; します ← する ; きます ← [来|く]る.";
}
function wrongs(V,f){
  const key=V.cls==="kuru"?kana:kanji,F=FORM[f],right=key(conjV(V,f)),out=[];
  const add=x=>{const k=key(x);if(k!==right&&!out.some(o=>key(o)===k)) out.push(x);};
  if(V.cls==="suru") ({A:["す","さ","せ"],I:["す","さ","せ"],TE:["すて","さって","しって"],TA:["すた","さった","しった"]})[F.base].forEach(x=>add(V.stem+x+F.suf));
  else if(V.cls==="kuru") ({A:["[来|き]","[来|く]","[来|こ]ら"],I:["[来|こ]","[来|く]","[来|き]り"],TE:["[来|こ]て","[来|く]って","[来|き]って"],TA:["[来|こ]た","[来|く]った","[来|き]った"]})[F.base].forEach(x=>add(x+F.suf));
  else{
    const P=parts(V.stem,V.rule);
    if(V.cls==="ichi") add(conj(V.stem,"g:る",f)); else if(V.end==="る") add(conj(V.stem,"ichi",f));
    if(V.cls==="iku"&&F.base[0]==="T") add(conj(V.stem,"g:く",f));
    if(V.cls==="aru"&&F.base==="A"){add("あら"+F.suf);add("あり"+F.suf);}
    const more=[];
    if(F.base==="A") more.push(P.I+F.suf,V.v+F.suf);
    if(F.base==="I") more.push(P.A+F.suf,V.v+F.suf);
    if(F.base[0]==="T") more.push(P.I+(F.base==="TE"?"て":"た"));
    Object.keys(GO).forEach(e=>more.push(conj(V.stem,"g:"+e,f)));
    more.push(conj(V.stem,"ichi",f));
    const keep=out.length;shuffle(more).forEach(add);
    return out.slice(0,keep).concat(shuffle(out.slice(keep))).slice(0,3);
  }
  return shuffle(out).slice(0,3);
}

/* ---------- progression ---------- */
const LSKEY="n5-conjugaison-v1";
let S={v:1,sk:{},days:{},set:{furi:"n4",hint:1}};
function today(){const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function loadLocal(){try{const r=JSON.parse(localStorage.getItem(LSKEY));if(r&&r.v===1){S=Object.assign(S,r);S.set=Object.assign({furi:"n4",hint:1},r.set||{});}}catch(e){}}
function merge(R){
  if(!R||R.v!==1) return;
  for(const k in R.sk||{}) if(!S.sk[k]||R.sk[k][1]>S.sk[k][1]) S.sk[k]=R.sk[k];
  for(const d in R.days||{}) if(!S.days[d]||R.days[d][0]>S.days[d][0]) S.days[d]=R.days[d];
}
let docRef=null,remoteReady=false,pushTimer=null,pushing=false,dirty=false;
function save(){
  try{localStorage.setItem(LSKEY,JSON.stringify(S));}catch(e){}
  dirty=true; schedulePush();
}
function schedulePush(){ if(!remoteReady||!docRef) return; clearTimeout(pushTimer); pushTimer=setTimeout(push,4000); }
async function push(){
  if(pushing||!dirty||!remoteReady) return;
  pushing=true; dirty=false;
  try{await docRef.set({json:JSON.stringify(S),at:Date.now()});setSync("Progression enregistrée dans ce navigateur et synchronisée avec ton compte.");}
  catch(e){dirty=true;setSync("Progression enregistrée dans ce navigateur. La synchronisation avec ton compte a échoué pour l'instant.");}
  pushing=false; if(dirty) schedulePush();
}
function setSync(t){if(typeof document==="undefined") return;const el=document.getElementById("sync");if(el) el.textContent=t;}
async function initSync(){
  try{
    if(!window.claude||typeof window.claude.use!=="function") return;
    const [db,user]=await Promise.all([window.claude.use("db"),window.claude.use("user")]);
    if(!db||!user) return;
    const id=await user.id(); if(!id) return;
    docRef=db.collection("data/users/"+id).doc("conjugaison-n5");
    let snap=null;
    for(let i=0;i<3;i++){
      snap=await docRef.get();
      if(!(snap.metadata&&snap.metadata.fromCache)) break;
      snap=null; await new Promise(r=>setTimeout(r,3000));
    }
    if(!snap) return;
    if(snap.exists){try{merge(JSON.parse(snap.data().json));}catch(e){}}
    remoteReady=true;
    try{localStorage.setItem(LSKEY,JSON.stringify(S));}catch(e){}
    if(window.renderDash) window.renderDash();
    setSync("Progression enregistrée dans ce navigateur et synchronisée avec ton compte.");
    if(Object.keys(S.sk).length){dirty=true;schedulePush();}
  }catch(e){}
}
function box(id){return S.sk[id]?S.sk[id][0]:0;}
function record(id,score){ // 1 = juste du premier coup, 0.5 = avec aide, 0 = faux
  const s=S.sk[id]||[0,0,0,""];
  s[1]++; if(score===1){s[0]=Math.min(5,s[0]+1);s[2]++;} else if(score===0) s[0]=Math.max(0,s[0]-2);
  s[3]=today(); S.sk[id]=s;
  const d=S.days[today()]||[0,0]; d[0]++; if(score===1) d[1]++; S.days[today()]=d;
  save(); if(typeof window!=="undefined"&&window.renderDash) window.renderDash();
}

/* ---------- tirage ---------- */
function rnd(n){return Math.floor(Math.random()*n);}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
function weight(id){const b=box(id);return (6-b)*(6-b)+(S.sk[id]?0:6);}
function pickW(pool,wf){
  let tot=0;const w=pool.map(x=>{const v=wf(x);tot+=v;return v;});
  let r=Math.random()*tot;for(let i=0;i<pool.length;i++){r-=w[i];if(r<=0) return i;}return pool.length-1;
}
function drawMany(pool,n,wf,refill){
  const out=[];let bag=pool.slice();
  while(out.length<n){
    if(!bag.length){if(!refill||!pool.length) break;bag=pool.slice();}
    const i=pickW(bag,wf);out.push(bag[i]);bag.splice(i,1);
  }
  return out;
}
function cellsOf(topic){
  const T=TOPICS[topic],out=[];
  T.cls.forEach(c=>T.forms.forEach(f=>out.push({cls:c,f,id:f+":"+c})));
  return out;
}
const cellW=c=>weight(c.id)*(CW[c.cls]||1);
function verbFor(cls,used){
  let c=VERBS.filter(V=>V.cls===cls&&!used.has(V));
  if(!c.length) c=VERBS.filter(V=>V.cls===cls);
  const V=c[pickW(c,V=>V.w)];used.add(V);return V;
}
function topicOf(cls,f){return cls==="r2"?"fx":f==="te"?"te":(f==="nai"||f==="masen")?"na":PAST.has(f)?"pa":"gd";}
function mkConj(cell,used,t){
  const V=verbFor(cell.cls,used),f=cell.f,hinted=!!S.set.hint;
  let pre="",post="";
  if(Math.random()<.55){
    pre=V.pre;
    if(PAST.has(f)&&Math.random()<.7&&!/^\[(明日|毎日)/.test(pre)) pre="[昨日|きのう]、"+pre;
    const P=V.post;
    if(f==="te"&&Math.random()<.6){const o=[];if(P.includes("k")) o.push("ください");if(P.includes("i")) o.push("います");if(o.length) post=o[rnd(o.length)];}
    if(f==="nai"&&P.includes("d")&&Math.random()<.35) post="でください";
    if(f==="ta"&&P.includes("h")&&Math.random()<.25) post="ほうがいいです";
  }
  const ans=conjV(V,f),acc=[ans].concat(hinted?[]:alts(V,f));
  return {kind:"conj",skill:cell.id,t:t||topicOf(cell.cls,f),V,f,pre,post,hinted,answer:ans,acc:matcher(acc,pre,post),remake:u=>mkConj(cell,u,t)};
}
function mkRev(cell,used,t){
  const V=verbFor(cell.cls,used),f=cell.f;
  return {kind:"rev",skill:"rev:"+cell.cls,t:t||topicOf(cell.cls,f),V,f,pre:"",post:"",shown:conjV(V,f),answer:V.v,acc:matcher([V.v],"",""),remake:u=>mkRev(cell,u,t)};
}
function mkPick(cell,used,t){
  const V=verbFor(cell.cls,used),f=cell.f,F=FORM[f],right=conjV(V,f),sh=V.cls==="kuru"?kana:(x=>x);
  const opts=[{h:jpw(sh(right)),ok:1}].concat(wrongs(V,f).map(w=>({h:jpw(sh(w))})));
  return {kind:"mcq",skill:cell.id,t:t||topicOf(cell.cls,f),q:"Quelle est la forme correcte : "+jpw(V.v)+' <span class="fr">('+V.fr+")</span> "+F.to+" ?",opts:shuffle(opts),e:rb(howTo(V,f)),remake:u=>mkPick(cell,u,t)};
}
function mkGrp(cls,used,t){
  const V=verbFor(cls,used),g=grpOf(V);
  const L=["Godan (groupe 1)","Ichidan (groupe 2)","Irrégulier (する, 来る)"];
  let e;
  if(V.cls==="r2") e=V.v+" finit en ‑iru/‑eru mais c'est un godan déguisé : "+sample(V)+".";
  else if(V.cls==="ichi"){e="Vrai ichidan : on enlève る. "+sample(V)+".";const tw=(HOMO[kana(V.v)]||[]).find(W=>W.cls==="r2");if(tw) e+=" Ne le confonds pas avec "+tw.v+" ("+tw.fr+"), godan : "+sample(tw)+".";}
  else if(V.cls==="ru") e="Finit en ‑aru, ‑uru ou ‑oru : toujours godan. "+sample(V)+".";
  else if(g===2) e="Irrégulier : "+sample(V)+".";
  else e="Ne finit pas par る : toujours godan. "+sample(V)+".";
  return {kind:"mcq",skill:"grp:"+V.cls,t:t||(V.cls==="r2"||V.cls==="ichi"?"fx":"gd"),q:"À quelle famille appartient "+jpw(V.v)+' <span class="fr">('+V.fr+")</span> ?",opts:L.map((l,i)=>({h:l,ok:i===g?1:0})),e:rb(e),remake:u=>mkGrp(cls,u,t)};
}
function jpw(s){return '<span class="jp">'+rb(s)+"</span>";}
function mkHand(h,t){return {kind:"mcq",skill:h.id,t:t||h.t,q:rb(h.q),opts:shuffle(h.o.map((o,i)=>({h:jpw(o),ok:i===0?1:0}))),e:rb(h.e)};}
function mkOrder(r,t){return {kind:"order",skill:r.id,t:t||r.t,r};}
function build(topic,n,mode,focus){
  const used=new Set(),tt=topic==="all"?null:topic;
  if(focus){
    const out=[];for(let i=0;i<n;i++) out.push(mode!=="write"&&i%3===2?mkPick(focus,used):mkConj(focus,used));
    return out;
  }
  const cells=cellsOf(topic);
  const hands=HAND.filter(h=>topic==="all"||h.t===topic), ords=ORDER.filter(r=>topic==="all"||r.t===topic);
  const grpCls=topic==="fx"?["r2","r2","ichi"]:topic==="gd"?["ru","ru","u","ku","su","mu","ichi","r2"]:topic==="all"?["r2","ichi","ru"]:[];
  const revCells=cells.filter(c=>["te","ta","nai","masu"].includes(c.f));
  const q=mode==="write"?{rev:.18}:mode==="mcq"?{hand:.35,order:.1,grp:grpCls.length?.15:0}:{hand:.14,order:.06,grp:grpCls.length?(topic==="fx"?.16:.07):0,pick:.14,rev:.1};
  let items=[];
  drawMany(hands,Math.round(n*(q.hand||0)),h=>weight(h.id),false).forEach(h=>items.push(mkHand(h,tt)));
  drawMany(ords,Math.round(n*(q.order||0)),r=>weight(r.id),false).forEach(r=>items.push(mkOrder(r,tt)));
  drawMany(grpCls,Math.round(n*(q.grp||0)),c=>weight("grp:"+c),true).forEach(c=>items.push(mkGrp(c,used,tt)));
  drawMany(revCells,Math.round(n*(q.rev||0)),c=>weight("rev:"+c.cls)*(CW[c.cls]||1),true).forEach(c=>items.push(mkRev(c,used,tt)));
  drawMany(cells,Math.round(n*(q.pick||0)),cellW,true).forEach(c=>items.push(mkPick(c,used,tt)));
  const rest=Math.max(0,n-items.length);
  drawMany(cells,rest,cellW,true).forEach(c=>items.push(mode==="mcq"?mkPick(c,used,tt):mkConj(c,used,tt)));
  return shuffle(items);
}
if(typeof module!=="undefined") module.exports={VERBS,FORMS,CLS,HAND,ORDER,conjV,conj,kana,kanji,norm,matcher,build,diagConj,wrongs,howTo,mkConj,mkRev,mkPick,mkGrp,cellsOf,S,rb,alts};

/* ---------- interface ---------- */
if(typeof document!=="undefined"){
const $=(t,c,h)=>{const e=document.createElement(t);if(c) e.className=c;if(h!=null) e.innerHTML=h;return e;};
const jp=m=>'<span class="jp">'+rb(m)+"</span>";
let wallFocus=null;

function renderDash(){
  const d=S.days[today()]||[0,0];
  document.getElementById("n-today").textContent=d[0];
  document.getElementById("n-acc").textContent=d[0]?Math.round(100*d[1]/d[0])+" %":"–";
  document.getElementById("n-days").textContent=Object.keys(S.days).length;
  document.getElementById("n-total").textContent=Object.values(S.days).reduce((a,x)=>a+x[0],0);
  const bars=document.getElementById("bars");bars.innerHTML="";
  ["gd","fx","na","te","pa"].forEach(t=>{
    const cs=[...new Set(cellsOf(t).map(c=>c.id))],m=cs.reduce((a,id)=>a+box(id),0)/(cs.length*5);
    const r=$("div","barrow");r.style.setProperty("--c","var(--t-"+t+")");
    r.append($("span","",TOPIC[t]));
    const tr=$("div","track"),fl=$("div","fill");fl.style.width=Math.round(m*100)+"%";tr.append(fl);r.append(tr);
    r.append($("span","",Math.round(m*100)+" %"));bars.append(r);
  });
  const H=document.getElementById("heat");
  let h="<thead><tr><th></th>"+FORMS.map(f=>"<th>"+HEADS[f.id]+"</th>").join("")+"</tr></thead><tbody>";
  CLS.forEach(c=>{
    h+="<tr><td>"+c.short+"</td>"+FORMS.map(f=>{
      const id=f.id+":"+c.id,s=S.sk[id],l=s?String(s[0]):"n";
      const lab=c.long+", "+f.fr+(s?" : niveau "+s[0]+" sur 5, "+s[1]+" réponses":" : pas encore vu");
      return '<td><button type="button" class="cell" data-c="'+c.id+'" data-f="'+f.id+'" data-l="'+l+'" title="'+lab+'" aria-label="'+lab+'">'+(l==="n"?"":l)+'</button></td>';
    }).join("")+"</tr>";
  });
  H.innerHTML=h+"</tbody>";
}
window.renderDash=renderDash;

function seg(id,cur,on){
  const el=document.getElementById(id);
  const upd=v=>el.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.v===String(v))));
  upd(cur);
  el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b) return;upd(b.dataset.v);on(b.dataset.v);});
}

function renderItem(it,idx,W){
  const card=$("div","card");card.style.setProperty("--c","var(--t-"+it.t+")");
  const meta=$("div","meta");meta.append($("span","","n° "+idx),$("span","chip t",TOPIC[it.t]));card.append(meta);
  const q=$("div","q");card.append(q);
  const fb=$("div","fb");
  let done=false;
  const finish=(score,verdict,body)=>{
    done=true;card.classList.add(score===1?"ok":"bad");
    fb.innerHTML='<div class="verdict">'+verdict+"</div>"+body;
    record(it.skill,score);W.done++;if(score===1) W.right++;
    if(score<1&&it.remake&&W.items.length<W.cap){W.add(it.remake(new Set()));fb.append($("div","why","Une variante a été ajoutée à la fin de la série."));}
    W.update();
  };
  if(it.kind==="conj"||it.kind==="rev"){
    let tries=0,helped=false;
    const V=it.V,F=FORM[it.f];
    if(it.kind==="conj"){
      meta.append($("span","chip",F.fr));
      if(it.hinted) meta.append($("span","chip jp",F.lab));
      const to=it.post&&it.f==="ta"?"à la forme た":F.to;
      q.innerHTML="Mets "+jp(V.v)+' <span class="fr">('+V.fr+")</span> "+to+(it.post?" devant "+jp(it.post):"")+".";
    }else{
      meta.append($("span","chip","forme du dictionnaire"));
      q.innerHTML="Retrouve la forme du dictionnaire : "+jp(it.shown)+' <span class="fr">('+V.fr+", "+F.fr+")</span>";
    }
    const row=$("div","row");
    const inp=$("input","ans");inp.type="text";inp.id="a"+W.uid+"-"+idx;inp.setAttribute("aria-label","Ta réponse");
    inp.autocomplete="off";inp.autocapitalize="off";inp.spellcheck=false;inp.lang="ja";inp.placeholder="en kana ou en kanji";
    const ok=$("button","b","Vérifier");ok.type="button";
    const hint=$("button","b ghost","Indice");hint.type="button";
    const giveup=$("button","b quiet","Voir la réponse");giveup.type="button";
    if(it.pre) row.append($("span","ctx",rb(it.pre)));
    row.append(inp);
    if(it.post) row.append($("span","ctx",rb(it.post)));
    const btns=$("div","row");btns.append(ok,hint,giveup);
    card.append(row,btns,fb);
    const full=it.pre||it.post?'<div class="fr">Phrase : '+jp(it.pre+it.answer+it.post)+"</div>":"";
    const ansHtml='<div>Réponse : '+jp(it.answer)+"</div>"+full;
    const why=rb(it.kind==="conj"?howTo(V,it.f):revRule(it.f)+" Ici : "+V.v+" ("+V.fr+"), "+CL[V.cls].long+".");
    const lock=()=>{inp.disabled=ok.disabled=hint.disabled=giveup.disabled=true;};
    const check=()=>{
      if(done) return;
      const n=norm(inp.value);
      if(!n){fb.innerHTML='<div class="why">Écris d\'abord ta réponse dans le champ.</div>';return;}
      if(/[a-z]/i.test(n)){fb.innerHTML='<div class="why">Écris en japonais, en kana ou avec les kanji, pas en lettres latines.</div>';return;}
      if(it.acc.test(n)){lock();
        const clean=tries===0&&!helped;
        finish(clean?1:0.5,clean?"✓ Juste":"✓ Juste, avec de l'aide",ansHtml+'<div class="why">'+why+"</div>");return;}
      tries++;
      if(tries>=2){lock();finish(0,"✗ Pas encore",ansHtml+'<div class="why">'+why+"</div>");return;}
      const d=it.kind==="conj"?diagConj(it,n):revRule(it.f)+" Ici, c'est "+CL[V.cls].long+".";
      fb.innerHTML='<div class="verdict" style="color:var(--bad)">✗ Pas tout à fait. Il te reste un essai.</div><div class="why">'+rb(d)+"</div>";
      inp.focus();inp.select();
    };
    ok.addEventListener("click",check);
    inp.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.isComposing&&e.keyCode!==229){e.preventDefault();check();}});
    hint.addEventListener("click",()=>{
      if(done) return;helped=true;
      const h=it.kind==="conj"?howTo(V,it.f):revRule(it.f)+" Ici, c'est "+CL[V.cls].long+".";
      fb.innerHTML='<div class="why"><b>Indice.</b> '+rb(h)+"</div>";inp.focus();
    });
    giveup.addEventListener("click",()=>{if(done) return;lock();finish(0,"Réponse affichée",ansHtml+'<div class="why">'+why+"</div>");});
  }else if(it.kind==="mcq"){
    q.innerHTML=it.q;
    const opts=$("div","opts");
    it.opts.forEach(o=>{
      const b=$("button","",o.h);b.type="button";
      b.addEventListener("click",()=>{
        if(done) return;
        opts.querySelectorAll("button").forEach((x,i)=>{x.disabled=true;if(it.opts[i].ok) x.classList.add("right");});
        if(!o.ok) b.classList.add("wrong");
        finish(o.ok?1:0,o.ok?"✓ Juste":"✗ Ce n'était pas ça",'<div class="why">'+(o.ok?"":"Rappel : ")+it.e+"</div>");
      });
      opts.append(b);
    });
    card.append(opts,fb);
  }else{
    const r=it.r;meta.append($("span","chip","à remettre en ordre"));
    q.innerHTML="Remets les morceaux en ordre : « "+r.fr+" »";
    const line=$("div","tiles line"),pool=$("div","tiles");
    const target=r.ch.map(kanji).join("");let tries=0;
    const ok=$("button","b","Vérifier");ok.type="button";ok.disabled=true;
    shuffle(r.ch.map((c,i)=>i)).forEach(i=>{
      const b=$("button","",rb(r.ch[i]));b.type="button";b.dataset.k=kanji(r.ch[i]);
      b.addEventListener("click",()=>{if(done) return;(b.parentNode===pool?line:pool).append(b);ok.disabled=pool.children.length>0;});
      pool.append(b);
    });
    const row=$("div","row");row.append(ok);
    card.append(line,pool,row,fb);
    ok.addEventListener("click",()=>{
      if(done) return;
      const got=[...line.children].map(b=>b.dataset.k).join("");
      const ans='<div>Réponse : '+jp(r.ch.join(""))+"</div>";
      if(got===target){ok.disabled=true;finish(tries?0.5:1,tries?"✓ Juste au deuxième essai":"✓ Juste",ans);return;}
      tries++;
      if(tries>=2){ok.disabled=true;finish(0,"✗ Pas encore",ans);return;}
      fb.innerHTML='<div class="verdict" style="color:var(--bad)">✗ Pas dans cet ordre. Il te reste un essai.</div><div class="why">Rappel : le complément vient avant le verbe, et la terminaison se colle au verbe sans rien entre les deux.</div>';
    });
  }
  return card;
}

let UID=0,wallW=null;
function mountDrill(host){
  const topic=host.dataset.topic,n=+host.dataset.n,isWall=host.classList.contains("wall");
  const W={uid:++UID,items:[],done:0,right:0,cap:n+25,topic,mode:"all"};
  const head=$("div","drill-head");head.append($("h3","",host.dataset.title));
  const score=$("span","score");head.append(score);host.append(head);
  let focusBar=null;
  if(isWall){
    const f=$("div","filters");
    f.innerHTML='<span>Thème <span class="seg" id="w-topic"><button type="button" data-v="all">tous</button><button type="button" data-v="gd">godan</button><button type="button" data-v="fx">faux ichidan</button><button type="button" data-v="na">ない</button><button type="button" data-v="te">て</button><button type="button" data-v="pa">passé</button></span></span>'+
      '<span>Type <span class="seg" id="w-mode"><button type="button" data-v="all">mélangé</button><button type="button" data-v="write">champs à remplir</button><button type="button" data-v="mcq">QCM et ordre</button></span></span>';
    host.append(f);
    focusBar=$("div","focus");focusBar.hidden=true;host.append(focusBar);
  }
  const cards=$("div","cards");host.append(cards);
  const more=$("div","more");
  const again=$("button","b",isWall?"Tirer un nouveau mur":"Nouvelle série");again.type="button";
  more.append(again);
  let plus=null;
  if(isWall){plus=$("button","b ghost","Ajouter 20 exercices");plus.type="button";more.append(plus);}
  host.append(more);
  W.update=()=>{score.textContent=W.done+" / "+W.items.length+" faits · "+W.right+" justes du premier coup";};
  W.add=it=>{W.items.push(it);cards.append(renderItem(it,W.items.length,W));};
  const fillW=k=>{build(W.topic,k,W.mode,isWall?wallFocus:null).forEach(W.add);W.cap=W.items.length+25;W.update();};
  const reset=()=>{cards.innerHTML="";W.items=[];W.done=0;W.right=0;fillW(isWall&&wallFocus?12:n);};
  again.addEventListener("click",()=>{reset();host.scrollIntoView({block:"start"});});
  if(plus) plus.addEventListener("click",()=>fillW(isWall&&wallFocus?12:20));
  reset();
  if(isWall){
    W.setFocus=fc=>{
      wallFocus=fc;
      if(fc){focusBar.hidden=false;focusBar.innerHTML="<span>Série ciblée : <b>"+rb(CL[fc.cls].long)+"</b>, "+FORM[fc.f].fr+" ("+FORM[fc.f].lab+")</span>";
        const x=$("button","b quiet","Revenir au mur complet");x.type="button";x.addEventListener("click",()=>W.setFocus(null));focusBar.append(x);}
      else focusBar.hidden=true;
      reset();
    };
    seg("w-topic","all",v=>{W.topic=v;wallFocus=null;focusBar.hidden=true;reset();});
    seg("w-mode","all",v=>{W.mode=v;reset();});
    wallW=W;
  }
  return reset;
}

loadLocal();
document.body.className="furi-"+S.set.furi;
// mise en page pleine largeur : un bloc (section, .cours ou .nuances) qui finit par une série
// passe sur deux colonnes, texte à gauche (.col-texte) et exercices à droite (voir le style)
function colonnes(racine){
  racine.querySelectorAll("section, .cours, .nuances").forEach(b=>{
    if(b.matches("section")&&b.querySelector(":scope>.cours, :scope>.nuances")) return;
    const d=b.lastElementChild;if(!d||!d.classList.contains("drill")||d.classList.contains("wall")) return;
    const txt=$("div","col-texte"),g=$("div","bloc2");
    [...b.children].forEach(c=>{if(c!==d&&!(b.matches("section")&&c.matches(".kicker,h2"))) txt.append(c);});
    b.append(g);g.append(txt,d);
  });
}
colonnes(document.getElementById("lesson"));
const lesson=document.getElementById("lesson");
lesson.querySelectorAll("section").forEach(sec=>{
  sec.querySelectorAll("p,li,td,h2,.ex div").forEach(el=>{if(el.innerHTML.includes("[")) el.innerHTML=rb(el.innerHTML);});
});
const resets=[...document.querySelectorAll(".drill")].map(mountDrill);
renderDash();
document.getElementById("heat").addEventListener("click",e=>{
  const b=e.target.closest(".cell");if(!b||!wallW) return;
  wallW.setFocus({cls:b.dataset.c,f:b.dataset.f,id:b.dataset.f+":"+b.dataset.c});
  document.getElementById("mur").scrollIntoView({block:"start"});
});
seg("seg-furi",S.set.furi,v=>{S.set.furi=v;document.body.className="furi-"+v;save();});
seg("seg-hint",S.set.hint?1:0,v=>{S.set.hint=+v;save();resets.forEach(r=>r());});
let armed=false;
document.getElementById("reset").addEventListener("click",e=>{
  const msg=document.getElementById("reset-msg");
  if(!armed){armed=true;e.target.textContent="Confirmer l'effacement";msg.textContent="Clique encore une fois pour confirmer.";setTimeout(()=>{armed=false;e.target.textContent="Effacer toute ma progression";msg.textContent="";},6000);return;}
  S.sk={};S.days={};save();renderDash();resets.forEach(r=>r());armed=false;e.target.textContent="Effacer toute ma progression";msg.textContent="Progression effacée.";
});
initSync();setTimeout(()=>{if(!docRef) initSync();},2500);
}
