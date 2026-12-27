// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* =====================================================================
   Données de la page まだ / もう (N5).
   Format : voir templates/grammaire/README.md. Furigana : [漢字|かな].
   ===================================================================== */
export default {

page:{
  id:"mada-mou-n5",   // clé de sauvegarde : ne plus la changer
  niveau:"N5",
  kanjiConnus:"",
  mur:40,
  libelleForme:"Forme demandée"
},

themes:[
  ["ma","まだ + affirmatif",1],
  ["mn","まだ + négatif",2],
  ["mo","もう + affirmatif",3],
  ["mx","もう + négatif",4],
  ["qr","Questions et politesse",5],
  ["ex","Autres emplois",6]
],

// [nom court, description (rappels), sens en français (QCM de sens)]
fonctions:{
  en:["Encore en cours","une action encore en cours (まだ〜ている)","{fr} : encore en cours."],
  co:["Je continue","« encore, je continue » (まだ + forme non passée)","{fr} : encore, je continue."],
  pe:["Pas encore fait","« pas encore fait » : ça n'a pas encore eu lieu (まだ〜ていない)","{fr} : pas encore fait."],
  pt:["Pas encore (choix)","« pas encore, pas tout de suite » : un choix ou une prévision (まだ〜ない)","{fr} : pas tout de suite, je ne le fais pas encore."],
  de:["Déjà fait","« déjà fait » (もう + passé)","{fr} : déjà fait."],
  mt:["C'est le moment","« ça y est, c'est le moment » (もう + forme non passée)","{fr} : c'est le moment, je le fais maintenant."],
  pl:["Ne plus","« ne plus » : c'est fini (もう + négatif)","{fr} : c'est fini, je ne le fais plus."]
},

// [contexte avant, mot, classe, sens, étiquettes] ; a = activité (ている = en cours)
lexique:[
  ["[水|みず]を","[飲|の]む","g","boire de l'eau","a"],
  ["ご[飯|はん]を","[食|た]べる","i","manger","a"],
  ["[宿題|しゅくだい]を","する","s","faire les devoirs","a"],
  ["その[本|ほん]を","[読|よ]む","g","lire ce livre","a"],
  ["テレビを","[見|み]る","i","regarder la télé","a"],
  ["[日本語|にほんご]を","[勉強|べんきょう]する","s","étudier le japonais","a"],
  ["[手紙|てがみ]を","[書|か]く","g","écrire la lettre","a"],
  ["[音楽|おんがく]を","[聞|き]く","g","écouter de la musique","a"],
  ["[部屋|へや]を","[掃除|そうじ]する","s","nettoyer la chambre","a"],
  ["この[会社|かいしゃ]で","[働|はたら]く","g","travailler dans cette entreprise","a"],
  ["プールで","[泳|およ]ぐ","g","nager à la piscine","a"],
  ["[友達|ともだち]と","[話|はな]す","g","parler avec un ami","a"],
  ["[晩|ばん]ご[飯|はん]を","[作|つく]る","g","préparer le dîner","a"],
  ["[外|そと]で","[遊|あそ]ぶ","g","jouer dehors","a"],
  ["[駅|えき]で","[待|ま]つ","g","attendre à la gare","a"],
  ["[服|ふく]を","[洗濯|せんたく]する","s","laver les vêtements","a"],
  ["たばこを","[吸|す]う","g","fumer","a"],
  ["お[酒|さけ]を","[飲|の]む","g","boire de l'alcool","a"],
  ["[漢字|かんじ]を","[練習|れんしゅう]する","s","s'entraîner aux kanji","a"],
  ["ピアノを","[習|なら]う","g","prendre des cours de piano","a"],
  ["この[辞書|じしょ]を","[使|つか]う","g","utiliser ce dictionnaire","a"],
  ["[写真|しゃしん]を","[撮|と]る","g","prendre des photos","a"],
  ["[薬|くすり]を","[飲|の]む","g","prendre le médicament","a"],
  ["シャワーを","[浴|あ]びる","i","prendre une douche","a"],
  ["[公園|こうえん]を","[走|はし]る","g","courir dans le parc","a"],
  ["[家|いえ]に","[帰|かえ]る","g","rentrer à la maison"],
  ["[学校|がっこう]に","[行|い]く","g","aller à l'école"],
  ["","[寝|ね]る","i","se coucher"],
  ["","[起|お]きる","i","se lever"],
  ["[会社|かいしゃ]に","[来|く]る","k","venir au bureau"],
  ["お[金|かね]を","[払|はら]う","g","payer"],
  ["[切符|きっぷ]を","[買|か]う","g","acheter le billet"],
  ["[窓|まど]を","[閉|し]める","i","fermer la fenêtre"],
  ["[電気|でんき]を","[消|け]す","g","éteindre la lumière"],
  ["[先生|せんせい]に","[言|い]う","g","le dire au professeur"],
  ["メールを","[送|おく]る","g","envoyer le mail"],
  ["[仕事|しごと]を","[始|はじ]める","i","commencer le travail"],
  ["[部屋|へや]を","[出|で]る","i","sortir de la pièce"],
  ["[電車|でんしゃ]に","[乗|の]る","g","monter dans le train"],
  ["[漢字|かんじ]を","[覚|おぼ]える","i","mémoriser les kanji"],
  ["[荷物|にもつ]を","[出|だ]す","g","envoyer le colis"],
  ["[名前|なまえ]を","[決|き]める","i","choisir le nom"],
  ["[友達|ともだち]に","[会|あ]う","g","voir un ami"],
  ["[部屋|へや]に","[入|はい]る","g","entrer dans la pièce"],
  ["[先生|せんせい]に","[電話|でんわ]する","s","téléphoner au professeur"]
],

// [id, thème, fonction, registre, étiquette, gabarit, construction, sens, options]
gabarits:[
  ["a1","ma","en","n","まだ〜ている","まだ{TE}いる","まだ + forme て + いる : l'action est encore en cours.",void 0,{exige:"a",pieges:[["もう","もう〜ている = « déjà ». « Encore en cours » se dit まだ〜ている."]]}],
  ["a2","ma","en","p","まだ〜ています","まだ{TE}います","まだ + forme て + います : encore en cours, poli.",void 0,{exige:"a",pieges:[["もう","もう〜ている = « déjà ». « Encore en cours » se dit まだ〜ている."]]}],
  ["a3","ma","en","f","まだ〜てる","まだ{TE}る","まだ + forme て + る : ている perd son い à l'oral.",void 0,{exige:"a",usage:"Contraction orale : entre amis, en famille, jamais dans un mail."}],
  ["a4","ma","co","n","まだ + dictionnaire","まだ{DIC}","まだ + forme du dictionnaire : on continue, on va encore le faire.",void 0,{exige:"a"}],
  ["a5","ma","co","p","まだ〜ます","まだ{I}ます","まだ + forme ます : on continue, poli.",void 0,{exige:"a"}],
  ["b1","mn","pe","n","まだ〜ていない","まだ{TE}いない","まだ + forme て + いない : l'état « pas fait » dure jusqu'à maintenant. Jamais le passé.",void 0,{pieges:[["もう","もう + négatif = « ne plus ». « Pas encore » se dit avec まだ."]]}],
  ["b2","mn","pe","p","まだ〜ていません","まだ{TE}いません","まだ + forme て + いません : pas encore fait, poli. Jamais le passé.",void 0,{pieges:[["もう","もう + négatif = « ne plus ». « Pas encore » se dit avec まだ."]]}],
  ["b3","mn","pe","f","まだ〜てない","まだ{TE}ない","まだ + forme て + ない : ていない perd son い à l'oral.",void 0,{usage:"Contraction orale, entre proches."}],
  ["b4","mn","pe","pp","まだ〜ておりません","まだ{TE}おりません","まだ + forme て + おりません : おります est la forme humble de います (client, travail).",void 0,{usage:"Face à un client, au téléphone professionnel."}],
  ["b5","mn","pt","n","まだ〜ない","まだ{A}ない","まだ + forme ない : un choix ou une prévision, « pas tout de suite ».",void 0,{pieges:[["もう","もう + négatif = « ne plus ». « Pas encore » se dit avec まだ."]]}],
  ["b6","mn","pt","p","まだ〜ません","まだ{I}ません","まだ + forme ません : pas tout de suite, poli.",void 0,{pieges:[["もう","もう + négatif = « ne plus ». « Pas encore » se dit avec まだ."]]}],
  ["c1","mo","de","n","もう〜た","もう{TA}","もう + forme た : c'est déjà fait.",void 0,{pieges:[["まだ","まだ = encore, pas encore. « Déjà » se dit もう."]]}],
  ["c2","mo","de","p","もう〜ました","もう{I}ました","もう + forme ます au passé (ました) : déjà fait, poli.",void 0,{pieges:[["まだ","まだ = encore, pas encore. « Déjà » se dit もう."]]}],
  ["c3","mo","de","e","すでに〜た","すでに{TA}","すでに (écrit) + forme た : déjà fait, dans un rapport ou un article.",void 0,{usage:"すでに appartient à l'écrit et au registre formel."}],
  ["c4","mo","de","p","すでに〜ました","すでに{I}ました","すでに + forme ました : déjà fait, formel (mail professionnel, annonce).",void 0,{usage:"Le plus naturel dans un mail professionnel."}],
  ["c5","mo","mt","n","もう + dictionnaire","もう{DIC}","もう + forme du dictionnaire : c'est le moment, je le fais maintenant.",void 0,{pieges:[["まだ","まだ = encore, pas encore. Pour « ça y est, maintenant », もう."]]}],
  ["c6","mo","mt","p","もう〜ます","もう{I}ます","もう + forme ます : c'est le moment, poli.",void 0,{pieges:[["まだ","まだ = encore, pas encore. Pour « ça y est, maintenant », もう."]]}],
  ["d1","mx","pl","n","もう〜ない","もう{A}ない","もう + forme ない : c'est fini, je ne le fais plus.",void 0,{pieges:[["まだ","まだ + négatif = « pas encore ». « Ne plus » se dit avec もう."]]}],
  ["d2","mx","pl","p","もう〜ません","もう{I}ません","もう + forme ません : ne plus, poli.",void 0,{pieges:[["まだ","まだ + négatif = « pas encore ». « Ne plus » se dit avec もう."]]}],
  ["d3","mx","pl","f","もう〜てない","もう{TE}ない","もう + forme て + ない : ce n'est plus le cas (constat), contraction orale.",void 0,{exige:"a",pieges:[["まだ","まだ + négatif = « pas encore ». « Ne plus » se dit avec もう."]],usage:"Contraction orale de もう〜ていない."}],
  ["d4","mx","pl","n","もう〜ていない","もう{TE}いない","もう + forme て + いない : ce n'est plus le cas (constat actuel).",void 0,{exige:"a",pieges:[["まだ","まだ + négatif = « pas encore ». « Ne plus » se dit avec もう."]]}],
  ["d5","mx","pl","p","もう〜ていません","もう{TE}いません","もう + forme て + いません : ce n'est plus le cas, poli.",void 0,{exige:"a",pieges:[["まだ","まだ + négatif = « pas encore ». « Ne plus » se dit avec もう."]]}]
],

// autres formes justes acceptées en mode « forme masquée »
variantes:{
  "en-f":["まだ{TE}いる"],
  "pe-f":["まだ{TE}いない"],
  "pe-p":["まだ{TE}おりません"],
  "pl-f":["もう{A}ない","もう{TE}いない"]
},

// [id, thème, de, vers, construction, consigne, options]
transformations:[
  ["k1","ma","まだ{TE}いる","まだ{TE}る","À l'oral, ている perd son い : 〜ている → 〜てる.","Écris la forme contractée (orale) :",{exige:"a"}],
  ["k2","mn","まだ{TE}いない","まだ{TE}ない","À l'oral, ていない perd son い : 〜ていない → 〜てない.","Écris la forme contractée (orale) :"],
  ["k7","mn","もう{TA}","まだ{TE}いない","Le contraire de もう〜た (déjà fait) est まだ〜ていない (pas encore fait), jamais le passé.","Dis le contraire (« pas encore fait »), registre neutre :",{etiquette:"contraire"}],
  ["k4","mo","まだ{TE}いません","もう{I}ました","Le contraire de まだ〜ていません (pas encore) est もう〜ました (déjà fait).","Dis le contraire (« c'est déjà fait »), poli :",{etiquette:"contraire"}],
  ["k5","mx","まだ{TE}いる","もう{TE}いない","Le contraire de まだ〜ている (encore) est もう〜ていない (ne plus).","Dis le contraire (« ce n'est plus le cas »), registre neutre :",{exige:"a",etiquette:"contraire"}],
  ["k6","mx","まだ{DIC}","もう{A}ない","Le contraire de まだ + dictionnaire (je continue) est もう〜ない (je ne le fais plus).","Dis le contraire (« je ne le ferai plus »), registre neutre :",{exige:"a",etiquette:"contraire"}],
  ["k3","qr","もう{I}ましたか","まだ{TE}いません","Réponse polie « pas encore » : まだ + forme て + いません (jamais le passé).","On te demande ceci. Réponds poliment « non, pas encore », phrase complète, sans いいえ :",{etiquette:"réponse",nuance:true}],
  ["k8","qr","もう{I}ましたか","もう{I}ました","Réponse polie « oui, déjà » : もう + ました.","On te demande ceci. Réponds poliment « oui, déjà », avec もう, sans はい :",{etiquette:"réponse"}],
  ["k9","qr","まだ{TE}いますか","もう{TE}いません","À une question en まだ, le « non » passe en もう : もう + ていません.","On te demande ceci. Réponds poliment « non, plus maintenant », sans いいえ :",{exige:"a",etiquette:"réponse",nuance:true}],
  ["k10","qr","もう{I}ますか","まだ{I}ません","« Vous le faites déjà ? » Non, pas tout de suite : まだ + ません (c'est un choix, pas de ている).","On te demande ceci. Réponds poliment « non, pas encore », sans いいえ :",{etiquette:"réponse"}]
],

// [id, thème, situation, fonction, registres justes, pourquoi, registres tolérés]
situations:[
  ["s-ma1","ma","Ton chef t'appelle à 21 h. Tu es encore en train de travailler dessus.","en",["p"],"Avec un supérieur : forme polie まだ〜ています."],
  ["s-ma2","ma","Ta mère te demande au téléphone ce que tu fais. Tu réponds de façon détendue.","en",["f"],"En famille, à l'oral : contraction まだ〜てる.",["n"]],
  ["s-ma3","ma","Le serveur demande s'il peut débarrasser. Tu veux continuer.","co",["p"],"Au serveur : forme polie まだ〜ます."],
  ["s-mn1","mn","Un client demande si c'est fait. Ce n'est pas encore fait. Tu réponds très poliment.","pe",["pp"],"Face à un client : まだ〜ておりません, humble et très poli.",["p"]],
  ["s-mn2","mn","Un ami te demande si c'est fait. Pas encore.","pe",["f"],"Entre amis : まだ〜てない, ou simplement まだ.",["n"]],
  ["s-mn3","mn","Un collègue te demande, à l'oral au bureau, si c'est fait. Pas encore.","pe",["p"],"Au travail, à l'oral : まだ〜ていません. おりません est possible mais très formel.",["pp"]],
  ["s-mn4","mn","Ta collègue s'étonne : il est tard, tu ne le fais pas ? Tu réponds poliment que c'est ton choix de ne pas le faire tout de suite.","pt",["p"],"C'est un choix, pas un constat : まだ〜ません, sans ている."],
  ["s-mo1","mo","Dans un mail à un client, tu confirmes que c'est déjà fait.","de",["p"],"À l'écrit professionnel : すでに〜ました ou もう〜ました, toujours avec ます."],
  ["s-mo2","mo","Ton colocataire te demande si c'est fait. Tu réponds que oui, déjà.","de",["n"],"Entre proches, à l'oral : もう〜た. すでに serait trop écrit."],
  ["s-mo3","mo","Un rapport écrit, au style neutre (sans です／ます) : c'est déjà fait.","de",["e"],"Écrit neutre : すでに〜た est le plus naturel ; もう〜た passe aussi.",["n"]],
  ["s-mo4","mo","Fin de soirée chez ton chef : tu annonces poliment que c'est le moment.","mt",["p"],"もう + ます : c'est le moment, poli."],
  ["s-mx1","mx","Le médecin te demande si tu continues. C'est fini. Tu réponds poliment.","pl",["p"],"Au médecin : もう〜ません ou もう〜ていません, poli."],
  ["s-mx2","mx","Entre amis, tu jures que c'est la dernière fois.","pl",["n","f"],"Entre amis : もう〜ない, sans ます."],
  ["s-qr1","qr","Ton chef te demande « もう〜ましたか ». C'est fait.","de",["p"],"Question polie, réponse polie : もう〜ました."],
  ["s-qr2","qr","Ton ami te demande « もう〜た？ ». Pas encore.","pe",["f"],"Entre amis, au même registre : まだ〜てない (ou まだ).",["n"]],
  ["s-qr3","qr","Au téléphone, un client demande si son dossier est traité. Pas encore.","pe",["pp"],"Au téléphone avec un client : まだ〜ておりません.",["p"]],
  ["s-qr4","qr","Ton professeur te demande « まだ〜ていますか ». Tu as arrêté.","pl",["p"],"À une question en まだ, le « non » passe en もう : もう〜ていません ou もう〜ません."]
],

// QCM rédigés : [id, thème, question, [bonne, fausses…], rappel, options]
qcm:[
  // ---- まだ + affirmatif
  ["q-ma1","ma","« Il dort encore. »",["まだ[寝|ね]ている。",["もう[寝|ね]ている。","もう〜ている = il dort déjà."],["まだ[寝|ね]ていない。","= il ne s'est pas encore couché."],["また[寝|ね]ている。","また (sans tenten) = de nouveau : il s'est rendormi."]],"まだ + ている : l'action continue."],
  ["q-ma2","ma","「まだ[起|お]きている」 veut dire…",["Il est encore debout (pas encore couché).","Il est encore en train de se lever.","Il ne s'est pas encore levé.","Il s'est déjà levé."],"起きる est un verbe de changement : ている décrit l'état « éveillé ».",{nuance:true}],
  ["q-ma3","ma","Avant de jeter un vieux sac, tu demandes à ton colocataire : « Tu vas encore t'en servir ? »",["これ、まだ[使|つか]う？",["これ、まだ[使|つか]ってる？","= tu t'en sers en ce moment ? Ici on parle de la suite."],["これ、もう[使|つか]った？","= tu t'en es déjà servi ?"],["これ、また[使|つか]った？","また = de nouveau : « tu t'en es resservi ? »"]],"まだ + forme du dictionnaire : la suite, on continue.",{nuance:true}],
  ["q-ma4","ma","« Il reste encore du temps. »",["まだ[時間|じかん]があります。","もう[時間|じかん]があります。","まだ[時間|じかん]がありません。","もう[時間|じかん]がありません。"],"まだ + ある : il en reste."],
  ["q-ma5","ma","« Il fait encore froid. » (poli)",["まだ[寒|さむ]いです。","もう[寒|さむ]いです。","まだ[寒|さむ]くないです。","また[寒|さむ]いです。"],"まだ + adjectif : c'est toujours le cas. もう寒い = il fait déjà froid."],
  ["q-ma6","ma","Laquelle de ces phrases est familière ?",["まだ[勉強|べんきょう]してる。","まだ[勉強|べんきょう]しています。","まだ[勉強|べんきょう]している。","まだ[勉強|べんきょう]しております。"],"ている → てる : contraction orale.",{nuance:true}],
  ["q-ma7","ma","Différence entre 「まだ[雨|あめ]が[降|ふ]っている」 et 「ずっと[雨|あめ]が[降|ふ]っている」 ?",["まだ : ça ne s'est pas encore arrêté ; ずっと : sans interruption, depuis longtemps","Aucune différence","まだ est plus poli","ずっと veut dire « pas encore »"],"まだ regarde vers le changement attendu, ずっと regarde la durée.",{nuance:true}],
  ["q-ma8","ma","Ton chef appelle à 21 h. « Je suis encore au bureau. »",["まだ[会社|かいしゃ]にいます。",["まだ[会社|かいしゃ]にいています。","いる + ている : on ne le dit pas, いる suffit."],["もう[会社|かいしゃ]にいます。","= j'y suis déjà (je viens d'arriver)."],["まだ[会社|かいしゃ]にいない。","= je n'y suis pas encore, et c'est familier."]],"まだ + いる (être quelque part), poli : います.",{nuance:true}],
  ["q-ma9","ma","Dans un mail, laquelle évites-tu ?",["まだ[確認|かくにん]してる。","まだ[確認|かくにん]しています。","まだ[確認|かくにん]しております。","[今|いま]も[確認|かくにん]しています。"],"てる est une contraction orale : jamais dans un mail.",{nuance:true}],
  ["q-ma10","ma","「まだ[覚|おぼ]えている」 veut dire…",["Je m'en souviens encore.","Je suis encore en train de l'apprendre.","Je ne l'ai pas encore appris.","Je ne m'en souviens plus."],"覚える = mémoriser ; 覚えている = avoir en mémoire. まだ + ている : toujours.",{nuance:true}],
  ["q-ma11","ma","À minuit, ta colocataire est encore devant la télé. Tu t'étonnes :",["まだ[見|み]てるの？",["もう[見|み]てるの？","= tu regardes déjà ? (tu viens de commencer ?)"],["まだ[見|み]てないの？","= tu ne l'as pas encore vue ?"],["もう[見|み]ないの？","= tu ne regardes plus ?"]],"Étonnement que ça dure : まだ〜てる.",{nuance:true}],
  // ---- まだ + négatif
  ["q-mn1","mn","« Je n'ai pas encore mangé. » (poli)",["まだ[食|た]べていません。",["まだ[食|た]べませんでした。","Le passé ferme la porte : en japonais, « pas encore » est un état présent."],["もう[食|た]べていません。","= je n'en mange plus."],["まだ[食|た]べません。","= je ne vais pas manger tout de suite (choix)."]],"まだ + ていません : pas encore fait."],
  ["q-mn2","mn","Ton père n'est pas encore rentré du travail. Tu le constates :",["[父|ちち]はまだ[帰|かえ]っていません。",["[父|ちち]はまだ[帰|かえ]りません。","= il ne rentre pas encore (choix, prévision), pas un constat."],["[父|ちち]はもう[帰|かえ]っていません。","もう + négatif = « ne plus » : ça n'a pas de sens ici."],["[父|ちち]はまだ[帰|かえ]りませんでした。","Pas de passé pour « pas encore »."]],"Constat : まだ〜ていない.",{nuance:true}],
  ["q-mn3","mn","Il est 19 h. Ta collègue : 「まだ[帰|かえ]らないんですか。」 Elle demande…",["pourquoi tu ne pars pas encore (ton choix de rester)","si tu es déjà rentré chez toi","si tu ne rentreras plus jamais","si tu es revenu"],"まだ〜ない : choix ou prévision, « pas tout de suite ».",{nuance:true}],
  ["q-mn4","mn","« Je ne l'ai pas encore lu. » (familier)",["まだ[読|よ]んでない。","まだ[読|よ]まない。","もう[読|よ]んでない。","まだ[読|よ]んだ。"],"Constat familier : まだ〜てない (ていない contracté)."],
  ["q-mn5","mn","Quel est le plus poli ?",["まだ[届|とど]いておりません。","まだ[届|とど]いていません。","まだ[届|とど]いてない。","まだです。"],"おります = forme humble de います : client, téléphone pro.",{nuance:true}],
  ["q-mn6","mn","Devant un rayon vide, le vendeur dit 「まだないです」. Cela veut dire…",["Le produit n'est pas encore arrivé.","Le produit est épuisé, c'est fini.","Le produit n'existe pas.","Le produit est revenu."],"まだない = pas encore. Épuisé = もうない.",{nuance:true}],
  ["q-mn7","mn","« Je ne suis pas encore doué. »",["まだ[上手|じょうず]じゃないです。","もう[上手|じょうず]じゃないです。","まだ[上手|じょうず]です。","まだ[上手|じょうず]くないです。"],"Adjectif en な : じゃない. まだ + négatif = pas encore."],
  ["q-mn8","mn","Une de ces réponses à 「もう[払|はら]いましたか」 est fausse. Laquelle ?",["いいえ、まだ[払|はら]いませんでした。","いいえ、まだです。","いいえ、まだ[払|はら]っていません。","すみません、まだなんです。"],"« Pas encore » ne se met pas au passé : まだ〜ていません ou まだです.",{nuance:true}],
  ["q-mn9","mn","Ton chef demande si le dossier est fini. Réponse polie et rassurante :",["すみません、まだです。[今日中|きょうじゅう]に[終|お]わります。",["まだ。","Trop sec et familier avec un chef."],["いいえ、[終|お]わりませんでした。","= ça n'a pas été fini (et c'est terminé) : faux ici."],["もう[終|お]わりません。","= ça ne finira plus : catastrophe !"]],"Au travail : まだです + un délai.",{nuance:true}],
  ["q-mn10","mn","« Tu ne te couches pas encore ? » (familier)",["まだ[寝|ね]ないの？","もう[寝|ね]ないの？","まだ[寝|ね]たの？","もう[寝|ね]たの？"],"Choix ou prévision : まだ〜ない."],
  ["q-mn11","mn","Quelle forme est une contraction orale ?",["まだ[来|き]てない","まだ[来|き]ていない","まだ[来|こ]ない","まだ[来|き]ていません"],"ていない → てない : à l'oral seulement.",{nuance:true}],
  // ---- もう + affirmatif
  ["q-mo1","mo","« J'ai déjà payé. » (poli)",["もう[払|はら]いました。",["もう[払|はら]います。","= je paie maintenant (non-passé)."],["まだ[払|はら]いました。","まだ ne veut pas dire « déjà »."],["もう[払|はら]っていません。","= je ne paie plus."]],"Déjà fait : もう + passé."],
  ["q-mo2","mo","Tu quittes une soirée entre amis : « Bon, j'y vais ! »",["じゃ、もう[行|い]くね。",["じゃ、もう[行|い]ったね。","= tu es déjà parti : impossible ici."],["じゃ、まだ[行|い]くね。","まだ + dictionnaire = je continue."],["じゃ、もう[行|い]きませんね。","= je n'irai plus, et poli."]],"もう + dictionnaire : c'est le moment, maintenant.",{nuance:true}],
  ["q-mo3","mo","「え、もう[帰|かえ]るの？」 veut dire…",["Quoi, tu pars déjà ?","Quoi, tu es déjà rentré ?","Quoi, tu ne rentres plus ?","Quoi, tu ne rentres pas encore ?"],"もう + dictionnaire : maintenant, plus tôt que prévu.",{nuance:true}],
  ["q-mo4","mo","Mail à un client : « Je vous ai déjà envoyé les documents. »",["[資料|しりょう]はすでに[送|おく]りました。",["[資料|しりょう]はもう[送|おく]ったよ。","Familier : jamais avec un client."],["[資料|しりょう]はまだ[送|おく]りました。","まだ ne veut pas dire « déjà »."],["[資料|しりょう]はもう[送|おく]ります。","= je les envoie maintenant."]],"À l'écrit pro : すでに〜ました (ou もう〜ました).",{nuance:true}],
  ["q-mo5","mo","« La réunion a déjà commencé (elle est en cours). »",["もう[会議|かいぎ]が[始|はじ]まっています。","まだ[会議|かいぎ]が[始|はじ]まっています。","もう[会議|かいぎ]が[始|はじ]まりません。","まだ[会議|かいぎ]が[始|はじ]まっていません。"],"もう + ている : l'état est déjà atteint."],
  ["q-mo6","mo","「もう3[時|じ]です」 et 「まだ3[時|じ]です」 : qui est pressé ?",["Celui qui dit もう3[時|じ]です","Celui qui dit まだ3[時|じ]です","Les deux","Aucun"],"もう = plus tard que prévu ; まだ = plus tôt, on a le temps.",{nuance:true}],
  ["q-mo7","mo","Ton collègue : 「もうお[昼|ひる][食|た]べました？」 Que peut-il avoir en tête ?",["T'inviter à déjeuner si tu n'as pas mangé","Te reprocher d'avoir mangé","Te demander de ne plus manger","Te dire de manger encore"],"もう〜ましたか précède souvent une invitation.",{nuance:true}],
  ["q-mo8","mo","すでに s'utilise surtout…",["à l'écrit et dans un registre formel","entre amis","avec des enfants","seulement au négatif"],"すでに = もう (déjà), mais écrit ou formel.",{nuance:true}],
  ["q-mo9","mo","« Je le sais déjà. »",["もう[知|し]っています。","もう[知|し]ります。","まだ[知|し]っています。","もう[知|し]りません。"],"知る : toujours ている pour « savoir ». もう = déjà."],
  ["q-mo10","mo","« Tu as déjà mangé ? » (familier)",["もう[食|た]べた？","まだ[食|た]べた？","もう[食|た]べる？","もう[食|た]べない？"],"Question « déjà ? » : もう + passé."],
  ["q-mo11","mo","« Ça va maintenant (je suis guéri). »",["もう[大丈夫|だいじょうぶ]です。","まだ[大丈夫|だいじょうぶ]です。","もう[大丈夫|だいじょうぶ]じゃないです。","まだ[大丈夫|だいじょうぶ]じゃないです。"],"もう + état : le seuil est franchi, ça va maintenant. まだ大丈夫 = ça va encore (pas encore de problème).",{nuance:true}],
  // ---- もう + négatif
  ["q-mx1","mx","« Je ne fume plus. »",["もうたばこは[吸|す]いません。",["まだたばこは[吸|す]いません。","= je ne fume pas encore (je fumerai plus tard)."],["もうたばこは[吸|す]いました。","= j'ai déjà fumé."],["まだたばこを[吸|す]っています。","= je fume encore."]],"Ne plus : もう + négatif."],
  ["q-mx2","mx","「もう[飲|の]まない」 et 「もう[飲|の]んでいない」 : quelle différence ?",["Décision pour la suite / constat de la situation actuelle","Aucune","La première est polie","La seconde veut dire « pas encore »"],"もう〜ない = je n'en boirai plus. もう〜ていない = je n'en bois plus (état).",{nuance:true}],
  ["q-mx3","mx","Le magasin n'a plus de lait. Le vendeur dit :",["[牛乳|ぎゅうにゅう]はもうありません。",["[牛乳|ぎゅうにゅう]はまだありません。","= le lait n'est pas encore arrivé."],["[牛乳|ぎゅうにゅう]はもうあります。","= il y en a déjà."],["[牛乳|ぎゅうにゅう]はまだあります。","= il en reste."]],"Il n'y en a plus : もうない / もうありません."],
  ["q-mx4","mx","« Ça ne fait plus mal. »",["もう[痛|いた]くないです。","もう[痛|いた]いじゃないです。","まだ[痛|いた]くないです。","もう[痛|いた]かったです。"],"Adjectif en い : 痛い → 痛くない. もう = ne plus."],
  ["q-mx5","mx","Ton hôte veut te resservir. Pour refuser poliment :",["いえ、もう[結構|けっこう]です。",["もういい。","Sec, peut sembler agacé."],["まだです。","= pas encore (tu attends d'être servi ?)."],["もう[食|た]べました。","Correct mais brusque pour refuser."]],"もう結構です : refus poli et clair.",{nuance:true}],
  ["q-mx6","mx","「まだ[食|た]べない」 vs 「もう[食|た]べない」 :",["Je mangerai plus tard / j'ai fini, je ne mange plus","Les deux veulent dire « pas encore »","Les deux veulent dire « ne plus »","La première est au passé"],"Le verbe est identique : l'adverbe dit de quel côté du seuil on est.",{nuance:true}],
  ["q-mx7","mx","Au médecin : « Je ne prends plus ce médicament. »",["その[薬|くすり]はもう[飲|の]んでいません。","その[薬|くすり]はまだ[飲|の]んでいません。","その[薬|くすり]はもう[飲|の]みました。","その[薬|くすり]はまだ[飲|の]んでいます。"],"Constat poli : もう〜ていません."],
  ["q-mx8","mx","Un vendeur : 「この[商品|しょうひん]はもう[売|う]っておりません。」",["Ce produit n'est plus en vente.","Ce produit n'est pas encore en vente.","Ce produit est déjà vendu.","Ce produit est encore en vente."],"もう + ておりません : ne plus, très poli (commerce).",{nuance:true}],
  ["q-mx9","mx","« Je ne suis plus un enfant ! »",["もう[子|こ]どもじゃない！","まだ[子|こ]どもじゃない！","もう[子|こ]どもだ！","まだ[子|こ]どもだ！"],"もう + nom au négatif : ne plus."],
  ["q-mx10","mx","「もういい！」 dit sèchement par un ami signifie…",["Laisse tomber, ça suffit !","C'est déjà bien !","Pas encore !","Encore une fois !"],"もういい peut exprimer l'agacement. Pour refuser poliment : もう結構です.",{nuance:true}],
  ["q-mx11","mx","« Il ne pleut plus. »",["もう[雨|あめ]は[降|ふ]っていません。","まだ[雨|あめ]は[降|ふ]っていません。","もう[雨|あめ]が[降|ふ]っています。","まだ[雨|あめ]が[降|ふ]っています。"],"Constat : もう + ていない."],
  // ---- questions et politesse
  ["q-qr1","qr","「もう[宿題|しゅくだい]をしましたか。」 Pas encore. Réponse naturelle :",["いいえ、まだです。",["はい、まだです。","はい confirmerait « déjà fait » : contradiction."],["いいえ、しませんでした。","= je ne l'ai pas fait (et c'est fini)."],["いいえ、もうしていません。","= je n'en fais plus."]],"Question en もう → « non » en まだ."],
  ["q-qr2","qr","「まだ[日本語|にほんご]を[勉強|べんきょう]していますか。」 Tu as arrêté :",["いいえ、もう[勉強|べんきょう]していません。","いいえ、まだ[勉強|べんきょう]していません。","はい、もう[勉強|べんきょう]しました。","いいえ、まだです。"],"Question en まだ → « non » en もう."],
  ["q-qr3","qr","「まだ[食|た]べていませんか。」 C'est vrai, tu n'as pas encore mangé :",["はい、まだです。","いいえ、まだです。","はい、もう[食|た]べました。","いいえ、まだ[食|た]べませんでした。"],"はい = « ce que vous dites est juste » : oui, (je n'ai) pas encore.",{nuance:true}],
  ["q-qr4","qr","Le serveur : 「ご[注文|ちゅうもん]はお[決|き]まりですか。」 Tu n'as pas choisi.",["すみません、まだです。",["いいえ、[決|き]まりませんでした。","Passé : comme si le choix avait échoué."],["はい、まだです。","はい + まだ : contradictoire ici."],["もう[結構|けっこう]です。","= non merci, je ne veux rien."]],"Réponse polie courte : すみません、まだです。",{nuance:true}],
  ["q-qr5","qr","Le serveur : 「お[下|さ]げしてもよろしいですか。」 Tu as fini. Tu réponds :",["はい、もう[大丈夫|だいじょうぶ]です。","いいえ、まだです。","はい、まだ[食|た]べています。","いいえ、もう[食|た]べません。"],"もう大丈夫です = vous pouvez débarrasser.",{nuance:true}],
  ["q-qr6","qr","Ton chef : 「[報告書|ほうこくしょ]、もう[書|か]いた？」 Meilleure réponse :",["すみません、まだ[書|か]いていません。[明日|あした]までに[出|だ]します。",["まだ。","Trop sec avec un chef."],["いいえ、[書|か]きませんでした。","= je ne l'ai pas écrit, et c'est fini."],["もう[書|か]きません。","= je ne l'écrirai plus."]],"Au travail : constat poli + délai.",{nuance:true}],
  ["q-qr7","qr","「すみません、まだなんです」 par rapport à 「まだです」 :",["ajoute une nuance d'explication ou d'excuse","est plus familier","veut dire « ne plus »","est incorrect"],"〜んです explique ou excuse implicitement.",{nuance:true}],
  ["q-qr8","qr","Au téléphone, un client demande si son dossier est prêt. Pas encore.",["[申|もう]し[訳|わけ]ございません、まだでございます。",["ううん、まだ。","Familier : jamais avec un client."],["まだ。","Trop sec."],["もうありません。","= il n'y en a plus."]],"Très poli : まだでございます (でございます = です très poli).",{nuance:true}],
  ["q-qr9","qr","「もう[帰|かえ]りますか。」 Tu restes encore un peu.",["いいえ、まだ[帰|かえ]りません。","いいえ、まだ[帰|かえ]っていません。","いいえ、もう[帰|かえ]りません。","はい、まだ[帰|かえ]ります。"],"Question sur ton choix → まだ + ません (pas de ている).",{nuance:true}],
  ["q-qr10","qr","「もう[食|た]べた？」 Oui. Réponse familière naturelle :",["うん、[食|た]べた。","うん、まだ。","はい、[食|た]べています。","ううん、もう。"],"Dans la réponse « oui », もう peut tomber."],
  ["q-qr11","qr","「まだ[起|お]きてる？」 (tard le soir, par message) veut dire…",["Tu es encore debout ?","Tu t'es déjà levé ?","Tu ne t'es pas encore levé ?","Tu te lèves encore ?"],"起きている = être éveillé : まだ = encore."],
  // ---- autres emplois
  ["q-ex1","ex","« Pouvez-vous répéter, s'il vous plaît ? »",["すみません、もう[一度|いちど]お[願|ねが]いします。",["すみません、また[言|い]ってください。","また = une autre fois, plus tard."],["すみません、まだお[願|ねが]いします。","まだ ne veut pas dire « une fois de plus »."],["すみません、もうお[願|ねが]いします。","Il manque la quantité (一度)."]],"もう + quantité = encore, en plus : もう一度."],
  ["q-ex2","ex","« Attendez encore un peu, s'il vous plaît. »",["もう[少|すこ]し[待|ま]ってください。","まだ[少|すこ]し[待|ま]ってください。","もうすぐ[待|ま]ってください。","また[少|すこ]し[待|ま]ってください。"],"Encore un peu (en plus) : もう少し."],
  ["q-ex3","ex","「[日本語|にほんご]、[上手|じょうず]ですね！」 Réponse modeste :",["いえいえ、まだまだです。","はい、もう[上手|じょうず]です。","いいえ、もう[上手|じょうず]じゃないです。","まだです。"],"まだまだ = encore loin du compte : la modestie attendue.",{nuance:true}],
  ["q-ex4","ex","« Ce sont bientôt les vacances. »",["もうすぐ[休|やす]みです。","まだ[休|やす]みです。","もう[休|やす]みでした。","そろそろ[休|やす]みでした。"],"もうすぐ = bientôt."],
  ["q-ex5","ex","「もう5[分|ふん][待|ま]ってください」 veut dire…",["Attendez encore cinq minutes.","J'ai déjà attendu cinq minutes.","Il ne reste que cinq minutes.","N'attendez plus."],"もう + quantité + demande : en plus.",{nuance:true}],
  ["q-ex6","ex","「もう5[分|ふん][待|ま]ちました」 veut dire…",["J'ai déjà attendu cinq minutes.","Attendez encore cinq minutes.","Je n'attends plus.","Il reste cinq minutes."],"Avec un verbe au passé, もう redevient « déjà ».",{nuance:true}],
  ["q-ex7","ex","「まだ10[分|ぷん]あります」 veut dire…",["Il reste encore dix minutes.","Il y a déjà dix minutes.","Dix minutes de plus, s'il vous plaît.","Il n'y a plus dix minutes."],"まだ + quantité : il en reste, on a le temps."],
  ["q-ex8","ex","Fin de journée, tu proposes à tes collègues : « Bon, on y va bientôt ? »",["そろそろ[帰|かえ]りましょうか。","もうすぐ[帰|かえ]りましょうか。","まだ[帰|かえ]りましょうか。","もう[一度|いちど][帰|かえ]りましょうか。"],"そろそろ = il est bientôt temps (décision). もうすぐ annonce un événement, pas une proposition.",{nuance:true}],
  ["q-ex9","ex","Ton enfant renverse encore son verre. Tu dis 「もう！」. C'est…",["de l'exaspération : « franchement ! »","« déjà ! »","« encore une fois ! » (demande)","« pas encore ! »"],"もう seul, sur un ton fort : agacement, entre proches.",{nuance:true}],
  ["q-ex10","ex","On te ressert à manger. Quelle réponse est la plus polie ?",["いえ、もう[結構|けっこう]です。","もういい。","もういいよ。","いらない。"],"もう結構です : refus poli. もういい peut sembler agacé.",{nuance:true}],
  ["q-ex11","ex","« Une bière de plus, s'il vous plaît. »",["ビールをもう[一杯|いっぱい]ください。","ビールをまだ[一杯|いっぱい]ください。","ビールをもうすぐください。","ビールをまだまだください。"],"もう + quantité : en plus."],
  ["q-ex12","ex","いまだに s'emploie…",["à l'écrit ou en langage soutenu : « encore aujourd'hui », souvent avec reproche","entre amis pour dire « bientôt »","pour dire « une fois de plus »","pour refuser poliment"],"いまだに ≈ まだ, soutenu, souvent étonnement ou reproche : いまだに[返事|へんじ]がない.",{nuance:true}]
],

// champs : [id, thème, consigne, avant, après, [réponses], rappel, options]
champs:[
  ["c-ma1","ma","Il est 23 h et ton fils est encore debout. Complète (neutre) :","[息子|むすこ]は","。",["まだ[起|お]きている","まだ[起|お]きてる"],"Avec 起きる, la forme ている décrit un état (être éveillé). まだ + ている = encore.",{pieges:[["(寝|ね)","寝ている = dormir. Ici il est éveillé : 起きている."],["もう","もう〜ている = déjà. Pour « encore » : まだ."]]}],
  ["c-ma2","ma","« Il fait encore froid. » (poli)","","。",["まだ[寒|さむ]いです"],"まだ + adjectif : c'est toujours le cas.",{pieges:[["もう","もう寒い = il fait déjà froid."],["くない","Ici c'est affirmatif : il fait froid."]]}],
  ["c-ma3","ma","Ton chef t'appelle à 21 h. « Je suis encore au bureau. » (poli)","","。",["まだ[会社|かいしゃ]にいます","[会社|かいしゃ]にまだいます"],"まだ + いる (être quelque part). Pas besoin de ている.",{nuance:true,pieges:[["いています$","いる + ている ne se dit pas : いる suffit."],["いる$","Ton chef : il faut la forme polie います."]]}],
  ["c-ma4","ma","Avant de jeter un vieux parapluie, tu demandes à ton colocataire : « Tu vas encore t'en servir ? » (familier)","この[傘|かさ]、","？",["まだ[使|つか]う"],"Pour la suite (garder ou jeter) : まだ + forme du dictionnaire.",{nuance:true,pieges:[["(使|つか)ってる$|(使|つか)っている$","まだ使ってる = tu t'en sers en ce moment. Pour une décision sur la suite : まだ使う？"],["ます$","Entre colocataires : forme familière, sans ます."]]}],
  ["c-mn1","mn","Ton collègue : 「メール、もう[送|おく]りましたか。」 Réponds « non, pas encore » (phrase complète, poli).","いいえ、","。",["まだ[送|おく]っていません"],"Pas encore fait, poli : まだ〜ていません. Jamais le passé.",{nuance:true,pieges:[["ませんでした$","Jamais au passé : « pas encore » = état actuel, まだ〜ていません."],["(送|おく)りません$","まだ送りません = je ne vais pas l'envoyer tout de suite (choix). Ici c'est un constat : まだ送っていません."]]}],
  ["c-mn2","mn","Ton ami : 「[昼|ひる]ご[飯|はん]、もう[食|た]べた？」 Réponds « non, pas encore » (familier).","ううん、","。",["まだ","まだだ","まだ[食|た]べてない","まだ[食|た]べていない"],"Entre amis : まだ tout seul, ou まだ食べてない.",{pieges:[["です$|ません$","Entre amis, pas de forme polie."],["なかった$","Pas de passé pour « pas encore »."]]}],
  ["c-mn3","mn","Un client demande si son colis est arrivé. Réponds très poliment que non, pas encore (avec おります).","[申|もう]し[訳|わけ]ございません、","。",["まだ[届|とど]いておりません"],"Face à un client : forme て + おりません.",{nuance:true,indice:"届く (arriver) → forme て : 届いて, puis おりません.",pieges:[["いません$","Correct, mais on demande la forme humble おりません."]]}],
  ["c-mn4","mn","Il est 18 h. Ta collègue demande si tu pars. « Je ne rentre pas encore. » (poli, c'est ton choix)","","。",["まだ[帰|かえ]りません"],"Choix ou prévision : まだ + ません, sans ている.",{nuance:true,pieges:[["(帰|かえ)っていません$","まだ帰っていません = je ne suis pas encore rentré (constat). Ici c'est ta décision : まだ帰りません."],["もう","もう帰りません = je ne rentrerai plus."]]}],
  ["c-mn5","mn","« Il n'y a pas encore de réponse. » (neutre, avec ある)","[答|こた]えは","。",["まだない"],"ある au négatif : ない. まだ + ない = pas encore.",{pieges:[["もう","もうない = il n'y en a plus."],["あらない","ある → ない (pas あらない)."]]}],
  ["c-mo1","mo","Fin de soirée chez un ami : « Bon, je rentre. » (familier, maintenant)","じゃ、","ね。",["もう[帰|かえ]る"],"もう + dictionnaire : c'est le moment, maintenant.",{nuance:true,pieges:[["(帰|かえ)った$","もう帰った = tu es déjà rentré. Pour « je rentre maintenant », non-passé : もう帰る."],["ます$","Entre amis : sans ます."]]}],
  ["c-mo2","mo","« La réunion a déjà commencé ! » (état en cours, familier)","[会議|かいぎ]、","よ！",["もう[始|はじ]まってる","もう[始|はじ]まっている"],"もう + ている : l'état est déjà atteint. À l'oral : てる.",{pieges:[["まだ","まだ始まっていない = pas encore commencé."]]}],
  ["c-mo3","mo","« Il est déjà midi. » (poli)","","。",["もう12[時|じ]です","もう[十二時|じゅうにじ]です"],"もう + heure : plus tard que prévu.",{pieges:[["まだ","まだ12時です = il n'est que midi (on a le temps)."]]}],
  ["c-mo4","mo","Mail à un client : « Je vous ai déjà envoyé les documents. » (formel, avec すでに)","[資料|しりょう]は","。",["[既|すで]に[送|おく]りました","もう[送|おく]りました"],"Écrit professionnel : すでに〜ました.",{nuance:true,pieges:[["(送|おく)った$","Avec un client : forme polie ました."],["まだ","まだ ne veut pas dire « déjà »."]]}],
  ["c-mx1","mx","Au médecin : « Je ne fume plus. » (poli)","たばこは","。",["もう[吸|す]っていません","もう[吸|す]いません"],"Ne plus, poli : もう〜ていません (constat) ou もう〜ません.",{nuance:true,pieges:[["まだ","まだ + négatif = pas encore."],["ない$","Au médecin : forme polie."]]}],
  ["c-mx2","mx","« Il n'y a plus de lait. » (poli, avec ある)","[牛乳|ぎゅうにゅう]は","。",["もうありません"],"ある au négatif poli : ありません. もう = ne plus.",{pieges:[["まだ","まだありません = il n'y en a pas encore."]]}],
  ["c-mx3","mx","« Ça ne fait plus mal. » (neutre, 痛い)","","。",["もう[痛|いた]くない"],"Adjectif en い : 痛い → 痛くない. もう = ne plus.",{pieges:[["(痛|いた)いじゃない","Adjectif en い : 痛くない (pas 痛いじゃない)."],["まだ","まだ痛くない = ça ne fait pas encore mal."]]}],
  ["c-mx4","mx","Lendemain de soirée, entre amis : « Je ne boirai plus d'alcool ! »","お[酒|さけ]は","！",["もう[飲|の]まない"],"Résolution : もう〜ない, familier.",{nuance:true,pieges:[["まだ","まだ飲まない = je ne bois pas encore."],["ません$","Entre amis : sans ます."]]}],
  ["c-qr1","qr","Ton chef : 「もうお[昼|ひる][食|た]べましたか。」 Réponds « oui, déjà » (poli).","はい、","。",["もう[食|た]べました","[食|た]べました"],"Question en もう, réponse « oui » : (もう)〜ました.",{pieges:[["まだ","まだ = pas encore : ce serait いいえ."]]}],
  ["c-qr2","qr","Le serveur : 「お[決|き]まりですか。」 Tu n'as pas encore choisi. Réponse polie courte.","すみません、","。",["まだです","まだなんです"],"Réponse polie courte : まだです.",{nuance:true,pieges:[["でした$","Pas de passé."],["^(すみません)?まだ$","Au restaurant : まだです, avec です."]]}],
  ["c-qr3","qr","Ton ami : 「まだ[日本語|にほんご][勉強|べんきょう]してる？」 Réponds « oui, toujours » (familier).","うん、","。",["まだ[勉強|べんきょう]してる","まだしてる","まだ[勉強|べんきょう]している","[勉強|べんきょう]してる"],"Question en まだ, « oui » : まだ〜てる.",{pieges:[["もう","もう〜てる = déjà, ou もう〜てない = ne plus."]]}],
  ["c-qr4","qr","Question négative : 「まだ[宿題|しゅくだい]をしていませんか。」 C'est exact, pas encore. Commence par はい ou いいえ ?","","、まだです。",["はい"],"はい = « ce que vous dites est juste ». La question dit « pas encore ? », c'est vrai : はい.",{nuance:true,pieges:[["いいえ","En japonais, はい confirme l'affirmation de la question, même négative."]]}],
  ["c-qr5","qr","「まだあの[会社|かいしゃ]で[働|はたら]いていますか。」 Réponds « non, plus maintenant » (poli).","いいえ、","。",["もう[働|はたら]いていません"],"Question en まだ → « non » en もう : もう〜ていません.",{pieges:[["まだ","まだ働いていません = je n'y travaille pas encore."]]}],
  ["c-ex1","ex","« Pouvez-vous le redire encore une fois ? »","すみません、","[言|い]ってください。",["もう[一度|いちど]","もう[一回|いっかい]"],"Une fois de plus, tout de suite : もう一度.",{pieges:[["^(すみません)?また","また = de nouveau, une autre fois. Pour répéter tout de suite : もう一度."]]}],
  ["c-ex2","ex","« Attendez encore un peu, s'il vous plaît. »","","[待|ま]ってください。",["もう[少|すこ]し","もうちょっと"],"Encore un peu : もう少し (もうちょっと est plus familier).",{pieges:[["まだ","まだ ne s'emploie pas pour « un peu de plus » : もう少し."]]}],
  ["c-ex3","ex","Compliment : 「[日本語|にほんご]、[上手|じょうず]ですね！」 Réponse modeste :","いえいえ、","です。",["まだまだ"],"Modestie : まだまだです (encore loin du compte).",{nuance:true}],
  ["c-ex4","ex","« Le train arrive bientôt. »","[電車|でんしゃ]が","[来|き]ます。",["もうすぐ"],"Bientôt : もうすぐ.",{pieges:[["そろそろ","そろそろ marche aussi à l'oral, mais on attend ici « bientôt » : もうすぐ."]]}],
  ["c-ex5","ex","On te ressert ; tu refuses poliment : « Non merci, ça ira. »","いえ、","です。",["もう[結構|けっこう]"],"Refus poli : もう結構です.",{nuance:true,pieges:[["いい$","もういいです peut sembler agacé : préfère もう結構です."]]}],
  ["c-ex6","ex","« Encore un, s'il vous plaît. » (un objet de plus)","","ください。",["もう[一|ひと]つ"],"En plus : もう + quantité (一つ).",{pieges:[["まだ","まだ ne s'emploie pas pour « un de plus » : もう一つ."],["また","また = de nouveau. Pour « un de plus » : もう一つ."]]}],
  ["c-ex7","ex","« Il n'est que 3 h » (on a le temps), poli.","","。",["まだ3[時|じ]です","まだ[三時|さんじ]です"],"まだ + heure : plus tôt que prévu.",{pieges:[["もう","もう3時です = il est déjà 3 h (c'est tard)."]]}]
],

// [id, thème, sens, [morceaux], options]
ordre:[
  ["r-ma1","ma","Mon petit frère dort encore.",["[弟|おとうと]は","まだ","[寝|ね]て","います"],{intrus:["もう"]}],
  ["r-ma2","ma","Il reste encore du temps.",["まだ","[時間|じかん]が","あります"],{intrus:["ありません"]}],
  ["r-ma3","ma","Le matin, il fait encore froid.",["[朝|あさ]は","まだ","[寒|さむ]い","です"]],
  ["r-mn1","mn","Je n'ai pas encore mangé.",["まだ","[食|た]べて","いません"],{intrus:["でした"],e:"« Pas encore » = まだ〜ていません. Le passé でした est l'intrus."}],
  ["r-mn2","mn","Mon père n'est pas encore rentré.",["[父|ちち]は","まだ","[帰|かえ]って","いません"]],
  ["r-mn3","mn","Moi, je ne me couche pas encore.",["[私|わたし]は","まだ","[寝|ね]","ません"],{intrus:["て"]}],
  ["r-mo1","mo","J'ai déjà acheté le billet.",["[切符|きっぷ]は","もう","[買|か]い","ました"],{intrus:["まだ"]}],
  ["r-mo2","mo","Bon, je rentre maintenant.",["じゃ、","もう","[帰|かえ]り","ます"]],
  ["r-mo3","mo","Le cours a déjà commencé.",["[授業|じゅぎょう]は","もう","[始|はじ]まって","います"]],
  ["r-mx1","mx","Je ne fume plus.",["たばこは","もう","[吸|す]い","ません"],{intrus:["まだ"]}],
  ["r-mx2","mx","Il ne pleut plus.",["[雨|あめ]は","もう","[降|ふ]って","いません"]],
  ["r-mx3","mx","Il n'y a plus de temps.",["もう","[時間|じかん]が","ありません"]],
  ["r-qr1","qr","« Tu as déjà mangé ? » « Non, pas encore. »",["もう","[食|た]べた？","ううん、","まだ。"]],
  ["r-qr2","qr","Désolé, ce n'est pas encore fini.",["すみません、","まだ","[終|お]わって","いません"],{intrus:["もう"]}],
  ["r-qr3","qr","Oui, j'ai déjà payé.",["はい、","もう","[払|はら]い","ました"]],
  ["r-ex1","ex","Encore une fois, s'il vous plaît.",["もう","[一度|いちど]","お[願|ねが]い","します"],{intrus:["また"]}],
  ["r-ex2","ex","Attendez encore un peu, s'il vous plaît.",["もう","[少|すこ]し","[待|ま]って","ください"]],
  ["r-ex3","ex","C'est bientôt l'été.",["もうすぐ","[夏|なつ]","です"]]
],

// erreurs fréquentes reconnues dans toutes les réponses écrites
pieges:[
  ["(^|[をにでがはとへ、])また","また (sans tenten) = « de nouveau ». Ici il faut まだ (avec tenten) : encore, pas encore."],
  ["まだ.*(ませんでした|なかった)$","« Pas encore » ne se met pas au passé : まだ〜ていない / まだ〜ていません, ou まだです."]
],

carte:{lignes:"fn",colonnes:"reg"},

genres:{remplir:1,forme:.3,retour:.15,sens:.6,prod:.6,registre:.4,situation:1,transformation:.8,famille:0},

generateurs:[]
};
