// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

"use strict";
/* ---------- données ---------- */
const N5="一二三四五六七八九十百千万円日月火水木金土年時分半間今先午前後毎何週上下左右中外東西南北人男女子父母友名大小高安新古長多少白行来食見聞読書話買出入立休会学校生本語電車駅道店社国山川天気雨";
// [contexte, verbe, groupe (1, 2, 3 = する, "k" = 来る), sens à l'infinitif]
const PHRASES=[
["[薬|くすり]を","[飲|の]む",1,"prendre le médicament"],["[水|みず]を","[飲|の]む",1,"boire de l'eau"],["お[酒|さけ]を","[飲|の]む",1,"boire de l'alcool"],
["[早|はや]く","[寝|ね]る",2,"se coucher tôt"],["[早|はや]く","[起|お]きる",2,"se lever tôt"],
["[学校|がっこう]に","[行|い]く",1,"aller à l'école"],["[病院|びょういん]に","[行|い]く",1,"aller à l'hôpital"],
["[宿題|しゅくだい]を","する",3,"faire les devoirs"],["[日本語|にほんご]で","[話|はな]す",1,"parler en japonais"],
["[名前|なまえ]を","[書|か]く",1,"écrire son nom"],["ここで","[待|ま]つ",1,"attendre ici"],
["[窓|まど]を","[開|あ]ける",2,"ouvrir la fenêtre"],["ドアを","[閉|し]める",2,"fermer la porte"],
["[電気|でんき]を","[消|け]す",1,"éteindre la lumière"],["[電気|でんき]を","つける",2,"allumer la lumière"],
["[写真|しゃしん]を","[撮|と]る",1,"prendre des photos"],["たばこを","[吸|す]う",1,"fumer"],
["ここに","[座|すわ]る",1,"s'asseoir ici"],["[部屋|へや]に","[入|はい]る",1,"entrer dans la pièce"],
["[家|いえ]に","[帰|かえ]る",1,"rentrer à la maison"],["お[金|かね]を","[払|はら]う",1,"payer"],
["[手|て]を","[洗|あら]う",1,"se laver les mains"],["[部屋|へや]を","[掃除|そうじ]する",3,"nettoyer la chambre"],
["[野菜|やさい]を","[食|た]べる",2,"manger des légumes"],["この[本|ほん]を","[読|よ]む",1,"lire ce livre"],
["[先生|せんせい]に","[聞|き]く",1,"demander au professeur"],["くつを","[脱|ぬ]ぐ",1,"enlever ses chaussures"],
["[友達|ともだち]に","[会|あ]う",1,"voir des amis"],["[電話|でんわ]を","かける",2,"téléphoner"],
["ここに[車|くるま]を","[止|と]める",2,"garer la voiture ici"],["ここで","[泳|およ]ぐ",1,"nager ici"],
["ゆっくり","[休|やす]む",1,"bien se reposer"],["[切符|きっぷ]を","[買|か]う",1,"acheter un billet"],
["[明日|あした]","[来|く]る","k","venir demain"],["[辞書|じしょ]を","[使|つか]う",1,"utiliser un dictionnaire"],
["","[急|いそ]ぐ",1,"se dépêcher"],["シャワーを","[浴|あ]びる",2,"prendre une douche"],
["[駅|えき]まで","[歩|ある]く",1,"marcher jusqu'à la gare"],["[毎日|まいにち]","[練習|れんしゅう]する",3,"s'entraîner tous les jours"],
["ペンを","[貸|か]す",1,"prêter un stylo"],["もう[一度|いちど]","[言|い]う",1,"le dire encore une fois"],
["[音楽|おんがく]を","[聞|き]く",1,"écouter de la musique"],["[晩|ばん]ご[飯|はん]を","[作|つく]る",1,"préparer le dîner"],
["[外|そと]で","[遊|あそ]ぶ",1,"jouer dehors"],["ろうかを","[走|はし]る",1,"courir dans le couloir"],
["コートを","[着|き]る",2,"mettre un manteau"],["[一人|ひとり]で","[出|で]かける",2,"sortir seul"],
["[会社|かいしゃ]を","[休|やす]む",1,"prendre un jour de congé"],["テレビを","[見|み]る",2,"regarder la télé"],
["[漢字|かんじ]を","[覚|おぼ]える",2,"mémoriser les kanji"],["ごみを","[捨|す]てる",2,"jeter les ordures"],
["[荷物|にもつ]を","[持|も]つ",1,"porter les bagages"],["[道|みち]を","[渡|わた]る",1,"traverser la rue"],
["[大|おお]きい[声|こえ]で","[話|はな]す",1,"parler fort"],["[先生|せんせい]に","[見|み]せる",2,"le montrer au professeur"],
["[質問|しつもん]に","[答|こた]える",2,"répondre à la question"],["[仕事|しごと]を","[始|はじ]める",2,"commencer le travail"],
["[服|ふく]を","[洗濯|せんたく]する",3,"laver les vêtements"],["[友達|ともだち]を","[呼|よ]ぶ",1,"appeler un ami"],
["[住所|じゅうしょ]を","[教|おし]える",2,"donner son adresse"],["[仕事|しごと]を","[手伝|てつだ]う",1,"aider au travail"],
["[電車|でんしゃ]に","[乗|の]る",1,"prendre le train"],["ここで","[降|お]りる",2,"descendre ici"],["[英語|えいご]を","[勉強|べんきょう]する",3,"étudier l'anglais"]
].map(a=>({pre:a[0],v:a[1],g:a[2],fr:a[3]}));

// [id, thème, fonction, registre, forme affichée, base, gabarit, construction]
const PATS=[
["f1","fo","f","","forme ない","N","{N}ない","Forme ない."],
["f2","fo","f","","forme て","TE","{TE}","Forme て."],
["f3","fo","f","","forme た","TA","{TA}","Forme た : comme la forme て, avec た/だ à la place de て/で."],
["o1","ob","ob","e","〜なければならない","N","{N}なければならない","Forme ない, remplace ない par なければ, puis ならない."],
["o2","ob","ob","p","〜なければなりません","N","{N}なければなりません","Forme ない, remplace ない par なければ, puis なりません."],
["o3","ob","ob","n","〜なければいけない","N","{N}なければいけない","Forme ない, remplace ない par なければ, puis いけない."],
["o4","ob","ob","p","〜なければいけません","N","{N}なければいけません","Forme ない, remplace ない par なければ, puis いけません."],
["o5","ob","ob","e","〜なくてはならない","N","{N}なくてはならない","Forme ない, remplace ない par なくては, puis ならない."],
["o6","ob","ob","p","〜なくてはなりません","N","{N}なくてはなりません","Forme ない, remplace ない par なくては, puis なりません."],
["o7","ob","ob","n","〜なくてはいけない","N","{N}なくてはいけない","Forme ない, remplace ない par なくては, puis いけない."],
["o8","ob","ob","p","〜なくてはいけません","N","{N}なくてはいけません","Forme ない, remplace ない par なくては, puis いけません."],
["o9","ob","ob","f","〜なきゃ","N","{N}なきゃ","Forme ない, remplace ない par なきゃ (= なければ contracté). Rien après."],
["o10","ob","ob","f","〜なくちゃ","N","{N}なくちゃ","Forme ない, remplace ない par なくちゃ (= なくては contracté). Rien après."],
["o11","ob","ob","f","〜ないと","N","{N}ないと","Forme ない + と. La suite (いけない) est sous-entendue."],
["i1","in","in","n","〜てはいけない","TE","{TE}はいけない","Forme て + は + いけない."],
["i2","in","in","p","〜てはいけません","TE","{TE}はいけません","Forme て + は + いけません."],
["i3","in","in","e","〜てはならない","TE","{TE}はならない","Forme て + は + ならない (écrit, règles)."],
["i4","in","in","f","〜ちゃいけない / 〜じゃいけない","TE","{CH}いけない","Forme て, puis て → ちゃ (ou で → じゃ) + いけない."],
["i5","in","in","f","〜ちゃだめ / 〜じゃだめ","TE","{CH}だめ","Forme て, puis て → ちゃ (ou で → じゃ) + だめ."],
["p1","pe","pe","n","〜てもいい","TE","{TE}もいい","Forme て + も + いい."],
["p2","pe","pe","p","〜てもいいです","TE","{TE}もいいです","Forme て + も + いいです."],
["p3","pe","pa","p","〜てもいいですか","TE","{TE}もいいですか","Forme て + も + いいですか."],
["p4","pe","pe","p","〜てもかまいません","TE","{TE}もかまいません","Forme て + も + かまいません (formel)."],
["n1","pe","nn","n","〜なくてもいい","N","{N}なくてもいい","Forme ない, remplace ない par なくて, puis も + いい."],
["n2","pe","nn","p","〜なくてもいいです","N","{N}なくてもいいです","Forme ない, remplace ない par なくて, puis も + いいです."],
["n3","pe","nn","p","〜なくてもかまいません","N","{N}なくてもかまいません","Forme ない, remplace ない par なくて, puis も + かまいません."],
["c1","co","cp","n","〜たほうがいい","TA","{TA}ほうがいい","Forme た + ほうがいい."],
["c2","co","cp","p","〜たほうがいいです","TA","{TA}ほうがいいです","Forme た + ほうがいいです."],
["c3","co","cp","p","〜たほうがいいと思います","TA","{TA}ほうがいいと[思|おも]います","Forme た + ほうがいい + と思います (adouci)."],
["c4","co","cn","n","〜ないほうがいい","N","{N}ないほうがいい","Forme ない (jamais なかった) + ほうがいい."],
["c5","co","cn","p","〜ないほうがいいです","N","{N}ないほうがいいです","Forme ない (jamais なかった) + ほうがいいです."],
["d1","de","dp","p","〜てください","TE","{TE}ください","Forme て + ください."],
["d2","de","dn","p","〜ないでください","N","{N}ないでください","Forme ない + で + ください (ないで, jamais なくて)."],
["d3","de","dp","pp","〜てくださいませんか","TE","{TE}くださいませんか","Forme て + くださいませんか."],
["d4","de","dp","pp","〜てくれませんか","TE","{TE}くれませんか","Forme て + くれませんか."],
["d5","de","dp","pp","〜てもらえませんか","TE","{TE}もらえませんか","Forme て + もらえませんか."],
["d6","de","dp","f","〜て","TE","{TE}","Forme て seule."],
["d7","de","dp","f","〜てくれる？","TE","{TE}くれる","Forme て + くれる."],
["d8","de","dn","f","〜ないで","N","{N}ないで","Forme ない + で."]
].map(a=>({id:a[0],t:a[1],fn:a[2],reg:a[3],lab:a[4],base:a[5],tpl:a[6],how:a[7],cls:a[2]+"-"+(a[3]==="e"?"n":a[3])}));
const PAT=Object.fromEntries(PATS.map(p=>[p.id,p]));
const EXTRA={ // variantes acceptées quand la forme n'est pas imposée
"ob-f":["{N}なきゃいけない","{N}なくちゃいけない","{N}ないといけない","{N}なきゃだめ","{N}なくちゃだめ","{N}ないとだめ","{N}なきゃならない","{N}なくちゃならない"],
"ob-n":["{N}ないといけない"],
"ob-p":["{N}ないといけません","{N}なきゃいけません","{N}なくちゃいけません"],
"in-n":["{TE}はだめだ","{TE}はだめ"],"in-p":["{TE}はなりません","{TE}はだめです"],"in-f":["{CH}だめだ","{CH}いけません","{CH}ならない","{TE}はだめ"],
"pe-n":["{TE}もかまわない"],"pe-p":["{TE}もだいじょうぶです","{TE}も[大丈夫|だいじょうぶ]です"],
"pa-p":["{TE}もよろしいですか","{TE}もかまいませんか","{TE}もよろしいでしょうか"],
"nn-n":["{N}なくてもかまわない"],"nn-p":["{N}なくてもだいじょうぶです","{N}なくても[大丈夫|だいじょうぶ]です"],
"cp-p":["{TA}ほうがいいと[思|おも]いますよ","{TA}ほうがいいかもしれません"],
"cn-p":["{N}ないほうがいいと[思|おも]います","{N}ないほうがいいかもしれません"],
"dp-pp":["{TE}いただけませんか","{TE}くださいますか","{TE}もらえますか","{TE}くれますか"],
"dp-f":["{TE}くれない","{TE}ちょうだい","{TE}くれ"],"dn-f":["{N}ないでくれる","{N}ないでくれない"],"dn-p":[]
};
const REG={f:"familier",n:"neutre",e:"écrit, formel",p:"poli",pp:"très poli"};
const TOPIC={fo:"Les 3 formes",ob:"Obligation",in:"Interdiction",pe:"Permission",co:"Conseil",de:"Demande",mx:"Mélange"};
const FNDESC={ob:"une obligation (il faut)",in:"une interdiction",pe:"une permission donnée",pa:"une demande de permission",nn:"« pas besoin de »",cp:"un conseil de faire",cn:"un conseil de ne pas faire",dp:"une demande de faire",dn:"une demande de ne pas faire",f:"une simple forme du verbe"};
const K=[ // contractions
{id:"k1",t:"ob",from:"{N}なければ",to:"{N}なきゃ",how:"ければ devient きゃ : なければ → なきゃ."},
{id:"k2",t:"ob",from:"{N}なくては",to:"{N}なくちゃ",how:"ては devient ちゃ : なくては → なくちゃ."},
{id:"k3",t:"in",from:"{TE}はいけない",to:"{CH}いけない",how:"ては devient ちゃ, では devient じゃ."},
{id:"k4",t:"in",from:"{TE}はだめ",to:"{CH}だめ",how:"ては devient ちゃ, では devient じゃ."}
];
// QCM rédigés : [id, thème, question, [bonne réponse, puis les fausses], rappel]
const HAND=[
["h-ob1","ob","Dans le règlement écrit d'une école, quelle forme attend-on ?",["[学生|がくせい]は[毎日|まいにち][学校|がっこう]に[来|こ]なければならない。","[学生|がくせい]は[毎日|まいにち][学校|がっこう]に[来|こ]なきゃ。","[学生|がくせい]は[毎日|まいにち][学校|がっこう]に[来|こ]ないと。","[学生|がくせい]は[毎日|まいにち][学校|がっこう]に[来|き]たほうがいい。"],"ならない exprime une règle objective et appartient au registre écrit. なきゃ et ないと sont familiers, たほうがいい n'est qu'un conseil."],
["h-ob2","ob","Tu vois l'heure et tu te dis à toi-même : « Ah, faut que j'y aille ! »",["あ、もう[行|い]かなきゃ！","もう[行|い]かなければなりません。","もう[行|い]ってもいい。","もう[行|い]かなくてもいい。"],"Pour soi-même ou entre proches, on contracte : なきゃ, なくちゃ, ないと."],
["h-ob3","ob","なきゃ est la contraction de…",["なければ","なくては","なくても","ないで"],"ければ → きゃ. Donc なければ → なきゃ."],
["h-ob4","ob","なくちゃ est la contraction de…",["なくては","なければ","なくても","ないと"],"ては → ちゃ. Donc なくては → なくちゃ."],
["h-ob5","ob","À ton chef, à l'oral : « Je dois rentrer tôt aujourd'hui. »",["[今日|きょう]は[早|はや]く[帰|かえ]らなければいけません。","[今日|きょう]は[早|はや]く[帰|かえ]らなきゃ。","[今日|きょう]は[早|はや]く[帰|かえ]らなくちゃ。","[今日|きょう]は[早|はや]く[帰|かえ]ってはいけません。"],"Avec un supérieur : forme complète et polie, なければいけません. La dernière phrase est une interdiction."],
["h-ob6","ob","Une de ces phrases est fausse. Laquelle ?",["[食|た]べないければならない。","[食|た]べなければならない。","[食|た]べなくてはいけない。","[食|た]べなきゃ。"],"On remplace ない par なければ, on ne l'ajoute pas après : 食べない → 食べなければ."],
["h-ob7","ob","「[早|はや]く[帰|かえ]らないと。」 Qu'est-ce qui est sous-entendu à la fin ?",["いけない : il faut que je rentre vite","いい : je peux rentrer vite","ください : rentre vite, s'il te plaît","ほうがいい : il vaut mieux rentrer vite"],"ないと = « si je ne … pas », et la suite いけない reste en l'air. C'est une obligation familière."],
["h-ob8","ob","Le contraire de 「[行|い]かなければならない」 (il faut y aller) est…",["[行|い]かなくてもいい : pas besoin d'y aller","[行|い]ってはいけない : interdit d'y aller","[行|い]かないほうがいい : mieux vaut ne pas y aller","[行|い]かないでください : n'y allez pas"],"Le contraire de l'obligation, c'est l'absence d'obligation : なくてもいい."],
["h-ob9","ob","Choisir ならない plutôt que いけない donne quelle nuance ?",["Plus objectif et plus écrit : lois, règles, vérités générales","Plus familier, entre amis","Plus doux, proche du conseil","Réservé aux enfants"],"ならない : règle valable pour tous, registre écrit. いけない : plus personnel et plus oral."],
["h-ob10","ob","« Il faut faire » avec する :",["しなければならない","すなければならない","しらなければならない","さなければならない"],"する → しない, donc しなければならない."],
["h-ob11","ob","« Il faut venir » avec 来る (en kana) :",["こなければいけない","きなければいけない","くなければいけない","こらなければいけない"],"来る → こない, donc こなければいけない. き sert pour きて et きた."],
["h-ob12","ob","帰る est du groupe 1 malgré son る. « Faut que je rentre » :",["かえらなきゃ","かえなきゃ","かえりなきゃ","かえってなきゃ"],"Groupe 1 : る → らない. 帰らない → 帰らなきゃ."],
["h-ob13","ob","Dans un mail professionnel, quelle forme faut-il éviter ?",["[出|だ]さなくちゃ。","[出|だ]さなければなりません。","[出|だ]さなくてはいけません。","[出|だ]さなければいけません。"],"なくちゃ et なきゃ sont des contractions orales familières."],
["h-ob14","ob","「[明日|あした]も[来|こ]なければいけませんか。」 Réponds : « Non, pas besoin. »",["いいえ、[来|こ]なくてもいいです。","いいえ、[来|き]てはいけません。","いいえ、[来|こ]ないでください。","いいえ、[来|こ]ないほうがいいです。"],"« Pas besoin » = なくてもいい. てはいけません voudrait dire « il est interdit de venir »."],
["h-ob15","ob","Laquelle de ces phrases veut dire « il faut » ?",["[薬|くすり]を[飲|の]まなくてはいけない。","[薬|くすり]を[飲|の]まなくてもいい。","[薬|くすり]を[飲|の]んではいけない。","[薬|くすり]を[飲|の]まないほうがいい。"],"なくて + は + いけない = il faut. なくて + も + いい = pas besoin. て + は + いけない = interdit."],
["h-in1","in","Sur un panneau au bord d'un étang :",["ここで[泳|およ]いではいけません。","ここで[泳|およ]いじゃだめ。","ここで[泳|およ]がないほうがいいよ。","ここで[泳|およ]がなくてもいいです。"],"Un panneau énonce une règle : てはいけません. じゃだめ est familier."],
["h-in2","in","Une mère à son enfant : « Tu ne manges pas encore ! »",["まだ[食|た]べちゃだめ！","まだ[食|た]べてはなりません。","まだ[食|た]べなくてもいいです。","まだ[食|た]べなきゃ！"],"Parent à enfant : ちゃだめ. てはならない est du registre écrit."],
["h-in3","in","Contraction de 飲んではいけない :",["のんじゃいけない","のんちゃいけない","のんでちゃいけない","のじゃいけない"],"では → じゃ. 飲んで + は → 飲んじゃ."],
["h-in4","in","Contraction de 書いてはいけない :",["かいちゃいけない","かいじゃいけない","かいてちゃいけない","かちゃいけない"],"ては → ちゃ. 書いて + は → 書いちゃ."],
["h-in5","in","Tu veux demander à un client de ne pas fumer ici. Le plus adapté :",["ここでたばこを[吸|す]わないでください。","ここでたばこを[吸|す]ってはいけません。","ここでたばこを[吸|す]っちゃだめ。","ここでたばこを[吸|す]わなくてもいいです。"],"Face à un client, on demande (ないでください) plutôt que d'interdire (てはいけません), qui sonne comme un reproche."],
["h-in6","in","「うそをついてはならない。」 Où lit-on plutôt cette forme ?",["Dans un texte écrit, une règle, un précepte moral","Entre amis au café","D'un parent à un petit enfant","Dans une demande à un client"],"てはならない : registre écrit et formel, règles générales."],
["h-in7","in","Une de ces phrases est fausse. Laquelle ?",["[入|はい]るてはいけません。","[入|はい]ってはいけません。","[入|はい]っちゃいけない。","[入|はい]ってはだめです。"],"L'interdiction part de la forme て : 入る → 入って + はいけません."],
["h-in8","in","Au musée : 「ここで[写真|しゃしん]を[撮|と]ってもいいですか。」 Le gardien refuse fermement :",["いいえ、[撮|と]ってはいけません。","いいえ、[撮|と]らなくてもいいです。","はい、どうぞ。","いいえ、[撮|と]らなければなりません。"],"Refus ferme d'une permission : てはいけません."],
["h-in9","in","Même question, mais tu refuses poliment et en douceur :",["すみません、ここではちょっと…。","だめ！","[撮|と]らなくてもいいです。","[撮|と]ったほうがいいです。"],"Le refus poli reste vague : すみません、ちょっと…"],
["h-in10","in","Dire てはいけません à un supérieur sonne…",["comme un reproche ou un ordre : à éviter","très respectueux","familier et amical","comme une demande de permission"],"てはいけません énonce une règle d'en haut. Vers un supérieur, on préfère ないでください ou une tournure plus douce."],
["h-in11","in","Que veut dire 「[行|い]かなくてはいけない」 ?",["Il faut y aller","Il est interdit d'y aller","Pas besoin d'y aller","Il vaut mieux ne pas y aller"],"Forme ない + くては + いけない = obligation. L'interdiction part de la forme て : 行ってはいけない."],
["h-in12","in","Que veut dire 「[行|い]ってはいけない」 ?",["Il est interdit d'y aller","Il faut y aller","Pas besoin d'y aller","On peut y aller"],"Forme て + は + いけない = interdiction."],
["h-in13","in","Interdiction familière avec 遊ぶ :",["あそんじゃだめ","あそんちゃだめ","あそびちゃだめ","あそばじゃだめ"],"遊ぶ → 遊んで. では → じゃ, donc 遊んじゃだめ."],
["h-pe1","pe","Tu frappes au bureau du professeur : « Puis-je entrer ? »",["[入|はい]ってもいいですか。","[入|はい]ってもいい？","[入|はい]らなくてもいいですか。","[入|はい]ってください。"],"Permission demandée poliment : てもいいですか. てください serait une demande adressée au professeur."],
["h-pe2","pe","À un ami, devant un gâteau : « Je peux manger ça ? »",["これ、[食|た]べてもいい？","これ、[食|た]べてもかまいませんか。","これ、[食|た]べなくてもいい？","これ、[食|た]べなきゃ？"],"Entre amis : てもいい？ avec intonation montante."],
["h-pe3","pe","「ここに[座|すわ]ってもいいですか。」 Tu acceptes :",["はい、どうぞ。","はい、[座|すわ]らなくてもいいです。","はい、[座|すわ]ってはいけません。","いいえ、どうぞ。"],"Accepter : はい、どうぞ ou はい、いいですよ."],
["h-pe4","pe","「えんぴつで[書|か]いてもかまいません。」 Sens et registre :",["« Vous pouvez écrire au crayon », formel","« Vous devez écrire au crayon », formel","« N'écrivez pas au crayon », poli","« Tu peux écrire au crayon », familier"],"てもかまいません = « cela ne dérange pas que… », permission en registre formel."],
["h-pe5","pe","« Pas besoin de vous dépêcher. » (poli)",["[急|いそ]がなくてもいいです。","[急|いそ]いでもいいです。","[急|いそ]いではいけません。","[急|いそ]がないでください。"],"Pas besoin = forme ない → なくて + もいい."],
["h-pe6","pe","Différence entre 「[来|こ]なくてもいいです」 et 「[来|こ]ないでください」 ?",["La première laisse libre (pas nécessaire), la seconde demande de ne pas venir","Aucune différence","La première est une interdiction","La seconde est plus familière"],"なくてもいい enlève l'obligation. ないでください demande de s'abstenir."],
["h-pe7","pe","Une de ces phrases est fausse. Laquelle ?",["[飲|の]まなくてはいい。","[飲|の]まなくてもいい。","[飲|の]んでもいい。","[飲|の]んでもかまいません。"],"« Pas besoin » se dit なくて + も + いい. なくては appelle いけない (obligation)."],
["h-pe8","pe","Sens littéral de 「[食|た]べてもいい」 :",["« même si tu manges, c'est bien »","« si tu ne manges pas, ça ne va pas »","« le côté où tu as mangé est bien »","« si tu manges, ça ne va pas »"],"て + も = « même si ». Les autres : なければいけない, たほうがいい, てはいけない."],
["h-pe9","pe","Le médecin : « Vous pouvez prendre un bain ce soir. »",["[今晩|こんばん]、おふろに[入|はい]ってもいいですよ。","[今晩|こんばん]、おふろに[入|はい]らなければなりません。","[今晩|こんばん]、おふろに[入|はい]ってはいけません。","[今晩|こんばん]、おふろに[入|はい]らなくてもいいですよ。"],"Permission donnée : てもいいです(よ)."],
["h-pe10","pe","「[高|たか]くてもいいです。」 veut dire :",["Ça peut être cher, ça ne me dérange pas","Ça doit être cher","Ce n'est pas cher","Il vaut mieux que ce soit cher"],"Adjectif en い : い → くて + もいい."],
["h-pe11","pe","「[窓|まど]を[開|あ]けてもいいですか。」 Tu refuses poliment :",["すみません、ちょっと…。","はい、[開|あ]けてはいけません。","いいえ、どうぞ。","はい、[開|あ]けなければなりません。"],"Le refus poli reste flou : すみません、ちょっと…"],
["h-co1","co","« Tu ferais mieux de ne pas boire. » Quelle phrase est correcte ?",["[飲|の]まないほうがいい。","[飲|の]まなかったほうがいい。","[飲|の]んだないほうがいい。","[飲|の]まなくほうがいい。"],"Conseil négatif : forme ない au présent + ほうがいい. Jamais なかった."],
["h-co2","co","Quel conseil positif est correct ?",["[薬|くすり]を[飲|の]んだほうがいいですよ。","[薬|くすり]を[飲|の]んでほうがいいですよ。","[薬|くすり]を[飲|の]みたほうがいいですよ。","[薬|くすり]を[飲|の]まだほうがいいですよ。"],"Conseil positif : forme た. 飲む → 飲んだ."],
["h-co3","co","Ton chef a l'air malade. Tu lui conseilles de rentrer, en adoucissant :",["[早|はや]く[帰|かえ]ったほうがいいと[思|おも]います。","[早|はや]く[帰|かえ]ったほうがいいよ。","[早|はや]く[帰|かえ]らなければなりません。","[早|はや]く[帰|かえ]って。"],"Avec un supérieur, と思います adoucit le conseil."],
["h-co4","co","たほうがいい sous-entend souvent…",["« sinon, tu risques un problème » : c'est un conseil appuyé","une obligation légale","une permission","un simple souhait personnel"],"C'est un conseil assez fort, d'où le besoin de l'adoucir vers un supérieur."],
["h-co5","co","Un ami a de la fièvre. Tu lui dis :",["[病院|びょういん]に[行|い]ったほうがいいよ。","[病院|びょういん]に[行|い]ってもいいですか。","[病院|びょういん]に[行|い]ってはいけないよ。","[病院|びょういん]に[行|い]かなくてもかまいません。"],"Conseil d'ami : たほうがいいよ."],
["h-co6","co","Pourquoi la forme た, alors qu'on parle de l'avenir ?",["La construction est figée : た n'exprime pas le passé ici","Parce que le conseil porte sur une action passée","C'est une erreur, il faut la forme dictionnaire","Parce que ほう est un nom au passé"],"たほうがいい est une construction figée du conseil."],
["h-co7","co","« Tu ferais mieux de dormir » avec 寝る :",["ねたほうがいい","ねったほうがいい","ねるたほうがいい","ねてほうがいい"],"寝る est du groupe 2 : 寝た."],
["h-co8","co","「[早|はや]く[寝|ね]たほうがいいですよ。」 C'est…",["un conseil : l'autre reste libre","une obligation","une demande","une permission"],"たほうがいい conseille. L'obligation serait なければいけません, la demande てください."],
["h-co9","co","Le conseil le plus adouci :",["[休|やす]んだほうがいいかもしれません。","[休|やす]んだほうがいい。","[休|やす]まなければならない。","[休|やす]んでください。"],"かもしれません = « peut-être » : le conseil devient une simple suggestion."],
["h-co10","co","« Il vaut mieux ne pas le faire » avec する :",["しないほうがいい","しなかったほうがいい","せないほうがいい","したないほうがいい"],"する → しない + ほうがいい."],
["h-co11","co","« Il vaut mieux ne pas manger trop de sucreries. »",["あまいものをあまり[食|た]べないほうがいいです。","あまいものをあまり[食|た]べなくてもいいです。","あまいものをあまり[食|た]べてはなりません。","あまいものをあまり[食|た]べないでください。"],"« Il vaut mieux ne pas » = ないほうがいい. Les autres : pas besoin, interdiction écrite, demande."],
["h-de1","de","« De l'eau, s'il vous plaît. »",["[水|みず]をください。","[水|みず]をしてください。","[水|みず]がください。","[水|みず]てください。"],"Demander un objet : nom + をください."],
["h-de2","de","Au travail, tu demandes un service à ton chef :",["ちょっと[見|み]てくださいませんか。","ちょっと[見|み]て。","ちょっと[見|み]なさい。","ちょっと[見|み]てはいけません。"],"Vers un supérieur : question négative, てくださいませんか. なさい est un ordre."],
["h-de3","de","てください est-il toujours assez poli ?",["Poli dans la forme mais direct, comme une consigne. Pour un vrai service, on adoucit","Oui, c'est la forme la plus polie qui existe","Non, c'est familier","Non, c'est réservé à l'écrit"],"てください convient aux consignes. Pour une faveur : てくださいませんか, てもらえませんか."],
["h-de4","de","À un ami : « Attends un peu. »",["ちょっと[待|ま]って。","ちょっと[待|ま]ってくださいませんか。","ちょっと[待|ま]たないで。","ちょっと[待|ま]ってもいい。"],"Entre amis, la forme て seule suffit."],
["h-de5","de","À un proche : « N'oublie pas. »",["[忘|わす]れないで。","[忘|わす]れなくて。","[忘|わす]れてないで。","[忘|わす]れないて。"],"Demande négative familière : forme ない + で."],
["h-de6","de","Une de ces phrases est fausse. Laquelle ?",["ここで[話|はな]さなくてください。","ここで[話|はな]さないでください。","ここで[話|はな]してください。","ここで[話|はな]さないで。"],"Demande négative : ないでください. なくてください n'existe pas."],
["h-de7","de","Du plus familier au plus poli :",["[待|ま]って → [待|ま]ってください → [待|ま]ってくださいませんか","[待|ま]ってください → [待|ま]って → [待|ま]ってくださいませんか","[待|ま]ってくださいませんか → [待|ま]ってください → [待|ま]って","[待|ま]って → [待|ま]ってくださいませんか → [待|ま]ってください"],"Plus la forme est longue et interrogative, plus elle est polie."],
["h-de8","de","« Lisez, s'il vous plaît » avec 読む :",["よんでください","よみてください","よんてください","よむください"],"読む → 読んで (む → んで) + ください."],
["h-de9","de","てくれませんか comparé à てください :",["Plus doux : c'est une faveur demandée, l'autre peut refuser","Identique","Plus autoritaire","C'est une interdiction"],"La question négative laisse le choix, donc elle est plus polie."],
["h-de10","de","「すみません、もう[一度|いちど][言|い]ってください。」 Dans quelle situation ?",["Tu n'as pas compris et tu demandes de répéter","Tu interdis à quelqu'un de parler","Tu conseilles à quelqu'un de répéter","Tu demandes la permission de parler"],"もう一度 = encore une fois. 言ってください = dites, s'il vous plaît."],
["h-de11","de","Tu demandes à un inconnu de te prendre en photo :",["すみません、[写真|しゃしん]を[撮|と]ってもらえませんか。","[写真|しゃしん]を[撮|と]って。","[写真|しゃしん]を[撮|と]ってもいいですか。","[写真|しゃしん]を[撮|と]ったほうがいいですよ。"],"てもらえませんか = pourriez-vous… pour moi ? 撮ってもいいですか demanderait la permission de prendre toi-même la photo."],
["h-de12","de","Qui ouvre la fenêtre ? 「[窓|まど]を[開|あ]けてもいいですか」 puis 「[窓|まど]を[開|あ]けてください」",["Première phrase : moi. Seconde : toi","Première phrase : toi. Seconde : moi","Moi dans les deux cas","Toi dans les deux cas"],"てもいいですか : je demande la permission de le faire. てください : je te demande de le faire."],
["h-mx1","mx","Le médecin : « Vous ne devez pas boire d'alcool ce soir. »",["[今晩|こんばん]、お[酒|さけ]を[飲|の]んではいけません。","[今晩|こんばん]、お[酒|さけ]を[飲|の]まなくてもいいです。","[今晩|こんばん]、お[酒|さけ]を[飲|の]んだほうがいいです。","[今晩|こんばん]、お[酒|さけ]を[飲|の]んでください。"],"Interdiction : forme て + はいけません."],
["h-mx2","mx","À un ami : « Tu n'es pas obligé de tout manger. »",["[全部|ぜんぶ][食|た]べなくてもいいよ。","[全部|ぜんぶ][食|た]べちゃだめだよ。","[全部|ぜんぶ][食|た]べなきゃ。","[全部|ぜんぶ][食|た]べないで。"],"Pas obligé = なくてもいい."],
["h-mx3","mx","Laquelle laisse le plus de liberté à l'autre ?",["[寝|ね]たほうがいいですよ。","[寝|ね]なければいけません。","[寝|ね]てください。","[寝|ね]てはいけません。"],"Le conseil laisse libre. L'obligation et la demande attendent qu'on obéisse."],
["h-mx4","mx","Associe correctement :",["[書|か]かなくてはいけない = il faut écrire ; [書|か]かなくてもいい = pas besoin d'écrire","[書|か]かなくてはいけない = pas besoin d'écrire ; [書|か]かなくてもいい = il faut écrire","Les deux veulent dire « il faut écrire »","Les deux veulent dire « pas besoin d'écrire »"],"は + いけない = il faut. も + いい = pas besoin."],
["h-mx5","mx","Laquelle de ces idées ne part pas de la forme て ?",["Le conseil (たほうがいい)","L'interdiction (てはいけない)","La permission (てもいい)","La demande (てください)"],"Le conseil positif part de la forme た."],
["h-mx6","mx","Quelles idées partent de la forme ない ?",["Obligation, « pas besoin », conseil négatif, demande négative","Interdiction et permission","Conseil positif et demande","Seulement l'obligation"],"なければ…, なくてもいい, ないほうがいい, ないでください."],
["h-mx7","mx","À la bibliothèque, un employé s'adresse à un lecteur qui téléphone :",["すみません、ここで[電話|でんわ]をしないでください。","ここで[電話|でんわ]をしちゃだめ！","ここで[電話|でんわ]をしなくてもいいです。","ここで[電話|でんわ]をしたほうがいいです。"],"Vers un usager, on demande poliment : ないでください."],
["h-mx8","mx","「この[薬|くすり]は[毎日|まいにち][飲|の]まなければなりませんか。」 « Oui, il le faut. »",["はい、[毎日|まいにち][飲|の]まなければなりません。","はい、[飲|の]んでもいいです。","はい、[飲|の]まなくてもいいです。","はい、[飲|の]んではいけません。"],"On reprend l'obligation : なければなりません."],
["h-mx9","mx","Trouve l'intrus (registre) :",["[行|い]かなければなりません","[行|い]かなきゃ","[行|い]かなくちゃ","[行|い]かないと"],"Les trois autres sont familières. なければなりません est poli et formel."],
["h-mx10","mx","「くつを[脱|ぬ]がなくてもいいですか。」 veut dire :",["Est-ce que je peux garder mes chaussures ?","Est-ce que je peux enlever mes chaussures ?","Est-ce que je dois enlever mes chaussures ?","Est-il interdit d'enlever ses chaussures ?"],"なくてもいいですか = « est-ce que ça va si je ne … pas ? »"],
["h-mx11","mx","À un ami : « Tu ne dois le dire à personne. »",["だれにも[言|い]っちゃだめだよ。","だれにも[言|い]わなくてもいいよ。","だれにも[言|い]わなきゃ。","だれにも[言|い]ったほうがいいよ。"],"Interdiction familière : ちゃだめ."],
["h-mx12","mx","« Dois-je écrire en kanji ? » (poli)",["[漢字|かんじ]で[書|か]かなければいけませんか。","[漢字|かんじ]で[書|か]いてもいいですか。","[漢字|かんじ]で[書|か]いてはいけませんか。","[漢字|かんじ]で[書|か]かなくてもいいですか。"],"« Dois-je » = obligation en question : なければいけませんか."]
].map(a=>({id:a[0],t:a[1],q:a[2],o:a[3],e:a[4]}));
// phrases à remettre en ordre : [id, thème, sens, morceaux dans l'ordre]
const ORDER=[
["r1","ob","Je dois me lever tôt demain.",["[明日|あした]は","[早|はや]く[起|お]き","なければ","なりません"]],
["r2","ob","Faut que je fasse mes devoirs.",["[宿題|しゅくだい]を","し","なく","ちゃ"]],
["r3","in","Il est interdit de prendre des photos ici.",["ここで[写真|しゃしん]を","[撮|と]って","は","いけません"]],
["r4","in","Tu ne manges pas encore !",["まだ","[食|た]べ","ちゃ","だめ"]],
["r5","pe","Puis-je m'asseoir ici ?",["ここに","[座|すわ]って","も","いい","ですか"]],
["r6","pe","Tu n'as pas besoin de venir demain.",["[明日|あした]は","[来|こ]","なくて","も","いいです"]],
["r7","co","Tu ferais mieux de prendre un médicament.",["[薬|くすり]を","[飲|の]んだ","ほうが","いい","ですよ"]],
["r8","co","Il vaut mieux ne pas trop boire d'alcool.",["お[酒|さけ]をあまり","[飲|の]ま","ない","ほうが","いいです"]],
["r9","de","Répétez encore une fois, s'il vous plaît.",["もう[一度|いちど]","[言|い]って","くだ","さい"]],
["r10","de","Ne fumez pas ici, s'il vous plaît.",["ここでたばこを","[吸|す]わ","ないで","ください"]],
["r11","de","Pourriez-vous m'aider un peu ?",["ちょっと","[手伝|てつだ]って","ください","ません","か"]],
["r12","ob","Il faut étudier le japonais tous les jours.",["[毎日|まいにち][日本語|にほんご]を","[勉強|べんきょう]し","なくては","いけない"]],
["r13","in","On ne doit pas mentir.",["うそを","ついて","は","ならない"]],
["r14","pe","Vous pouvez écrire au crayon.",["えんぴつで","[書|か]いて","も","かまいません"]],
["r15","co","Je pense que vous feriez mieux de rentrer tôt.",["[早|はや]く","[帰|かえ]った","ほうが","いいと","[思|おも]います"]],
["r16","mx","Je dois rentrer avant dix heures.",["[十時|じゅうじ]までに","[帰|かえ]ら","なきゃ","いけない"]],
["r17","de","N'entre pas dans ma chambre.",["[私|わたし]の[部屋|へや]に","[入|はい]ら","ないで"]],
["r18","pe","Pas besoin de te dépêcher.",["[急|いそ]が","なくて","も","いい","よ"]]
].map(a=>({id:a[0],t:a[1],fr:a[2],ch:a[3]}));

/* ---------- moteur de langue ---------- */
const G1={"う":["わ","って","った"],"つ":["た","って","った"],"る":["ら","って","った"],"む":["ま","んで","んだ"],"ぶ":["ば","んで","んだ"],"ぬ":["な","んで","んだ"],"く":["か","いて","いた"],"ぐ":["が","いで","いだ"],"す":["さ","して","した"]};
function stems(v,g){
  let s;
  if(g==="k") s={N:"[来|こ]",TE:"[来|き]て",TA:"[来|き]た"};
  else if(g===3){const b=v.slice(0,-2);s={N:b+"し",TE:b+"して",TA:b+"した"};}
  else{
    const b=v.slice(0,-1),e=v.slice(-1);
    if(g===2) s={N:b,TE:b+"て",TA:b+"た"};
    else{const m=G1[e];let te=m[1],ta=m[2];if(v==="[行|い]く"){te="って";ta="った";}s={N:b+m[0],TE:b+te,TA:b+ta};}
  }
  s.CH=s.TE.slice(0,-1)+(s.TE.endsWith("で")?"じゃ":"ちゃ");
  return s;
}
function fill(tpl,s){return tpl.replace(/\{(\w+)\}/g,(m,k)=>s[k]);}
function rb(s){return s.replace(/\[([^|\]]+)\|([^\]]+)\]/g,(m,b,r)=>{const n5=[...b].every(c=>N5.includes(c)||!/[一-鿿]/.test(c));return "<ruby"+(n5?' class="n5"':"")+">"+b+"<rt>"+r+"</rt></ruby>";});}
function kana(s){return s.replace(/\[([^|\]]+)\|([^\]]+)\]/g,"$2");}
function kanji(s){return s.replace(/\[([^|\]]+)\|([^\]]+)\]/g,"$1");}
function toRe(s){return s.replace(/\[([^|\]]+)\|([^\]]+)\]|([.*+?^${}()|\\])/g,(m,b,r,sp)=>sp?"\\"+sp:"(?:"+b+"|"+r+")");}
function norm(x){return x.normalize("NFKC").replace(/[\s。、．.,!！?？〜~「」]/g,"").replace(/(よね|よ|ね)$/,"");}
function matcher(list,pre){return new RegExp("^"+(pre?"(?:"+toRe(pre)+")?":"")+"(?:"+list.map(toRe).join("|")+")$");}
function ruleText(ph,base){
  const nm={N:"ない",TE:"て",TA:"た"}[base], v=kanji(ph.v);
  if(ph.g==="k") return "来る est irrégulier : こない, きて, きた.";
  if(ph.g===3) return "する est irrégulier : しない, して, した.";
  if(ph.g===2) return v+" est du groupe 2 : on enlève る, puis ない, て ou た.";
  if(ph.v==="[行|い]く") return "行く est l'exception du groupe 1 : 行かない, 行って, 行った.";
  const e=ph.v.slice(-1),m=G1[e];
  return v+" est du groupe 1. Verbes en "+e+" : "+e+" → "+m[0]+"ない, "+m[1]+", "+m[2]+". Il te faut la forme "+nm+".";
}
/* français */
function de(x){return (/^[aeiouyéèêâîh]/i.test(x)?"d'":"de ")+x;}
function per(fr,w){
  const m={vous:["vous ","vous ","votre","vos"],tu:["te ","t'","ton","tes"],je:["me ","m'","mon","mes"]}[w];
  return fr.replace(/^se /,m[0]).replace(/^s'/,m[1]).replace(/\bson\b/,m[2]).replace(/\bses\b/,m[3]);
}
function gloss(p,ph){
  const f=ph.fr;
  switch(p.fn){
    case "ob": return "Il faut "+f+".";
    case "in": return "Il est interdit "+de(f)+".";
    case "pe": return "Tu peux "+per(f,"tu")+", c'est permis.";
    case "pa": return "Est-ce que je peux "+per(f,"je")+" ?";
    case "nn": return "Pas besoin "+de(f)+".";
    case "cp": return "Il vaut mieux "+f+".";
    case "cn": return "Il vaut mieux ne pas "+f+".";
    case "dp": return p.reg==="pp"?"Pourriez-vous "+per(f,"vous")+" ?":p.reg==="f"?"Tu veux bien "+per(f,"tu")+" ? (demande à un ami)":"Veuillez "+per(f,"vous")+".";
    case "dn": return p.reg==="f"?"S'il te plaît, évite "+de(per(f,"tu"))+". (demande à un ami de ne pas le faire)":"Veuillez ne pas "+per(f,"vous")+".";
  }
  return "";
}
function accepted(p,s,strict){
  if(strict||p.fn==="f") return [fill(p.tpl,s)];
  const l=PATS.filter(x=>x.cls===p.cls).map(x=>fill(x.tpl,s));
  (EXTRA[p.cls]||[]).forEach(t=>l.push(fill(t,s)));
  return l;
}
function suffixOf(tpl){return fill(tpl,{N:"",TE:"",TA:"",CH:""});}

/* ---------- progression ---------- */
const LSKEY="n5-modalites-v1";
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
function setSync(t){const el=document.getElementById("sync");if(el) el.textContent=t;}
async function initSync(){
  try{
    if(!window.claude||typeof window.claude.use!=="function") return;
    const [db,user]=await Promise.all([window.claude.use("db"),window.claude.use("user")]);
    if(!db||!user) return;
    const id=await user.id(); if(!id) return;
    docRef=db.collection("data/users/"+id).doc("modalites-n5");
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
    renderDash();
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
  save(); renderDash();
}

/* ---------- tirage ---------- */
function rnd(n){return Math.floor(Math.random()*n);}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
function weight(id){const b=box(id);return (6-b)*(6-b)+(S.sk[id]?0:6);}
function pickW(pool,idOf){
  let tot=0;const w=pool.map(x=>{const v=weight(idOf(x));tot+=v;return v;});
  let r=Math.random()*tot;for(let i=0;i<pool.length;i++){r-=w[i];if(r<=0) return i;}return pool.length-1;
}
function drawMany(pool,n,idOf,refill){
  const out=[];let bag=pool.slice();
  while(out.length<n){
    if(!bag.length){if(!refill||!pool.length) break;bag=pool.slice();}
    const i=pickW(bag,idOf);out.push(bag[i]);bag.splice(i,1);
  }
  return out;
}
function phraseFor(used){
  let ph;for(let i=0;i<12;i++){ph=PHRASES[rnd(PHRASES.length)];if(!used.has(ph)) break;}
  used.add(ph);return ph;
}
function mkConj(p,used){
  const ph=phraseFor(used),s=stems(ph.v,ph.g),hinted=!!S.set.hint||p.fn==="f";
  return {kind:"type",skill:p.id,t:p.t,p,ph,s,hinted,
    answer:ph.pre+fill(p.tpl,s),acc:matcher(accepted(p,s,hinted),ph.pre),remake:u=>mkConj(p,u)};
}
function mkContr(k,used){
  const ph=phraseFor(used),s=stems(ph.v,ph.g);
  return {kind:"contr",skill:k.id,t:k.t,k,ph,s,answer:fill(k.to,s),acc:matcher([fill(k.to,s)],ph.pre),remake:u=>mkContr(k,u)};
}
function mkGen(p,used){
  const ph=phraseFor(used),s=stems(ph.v,ph.g),sent=ph.pre+fill(p.tpl,s)+"。";
  const kind=["sens","sens","prod","prod","reg"][rnd(5)];
  const others=shuffle([...new Set(PATS.filter(x=>x.fn!=="f"&&x.fn!==p.fn).map(x=>x.fn))]).slice(0,3)
    .map(fn=>{const c=PATS.filter(x=>x.fn===fn);return c.find(x=>x.reg===p.reg)||c[rnd(c.length)];});
  let q,opts,e=p.lab+" exprime "+FNDESC[p.fn]+". "+p.how;
  if(kind==="sens"){q='Que veut dire cette phrase ?<br><span class="jp">'+rb(sent)+"</span>";
    opts=[{h:gloss(p,ph),ok:1}].concat(others.map(o=>({h:gloss(o,ph)})));}
  else if(kind==="prod"){q="Quelle phrase dit : « "+gloss(p,ph)+" »";
    opts=[{h:'<span class="jp">'+rb(sent)+"</span>",ok:1}].concat(others.map(o=>({h:'<span class="jp">'+rb(ph.pre+fill(o.tpl,s)+"。")+"</span>"})));}
  else{q='Quel est le registre de cette phrase ?<br><span class="jp">'+rb(sent)+"</span>";
    const R=[["f","Familier (formes contractées ou tronquées)"],["n","Neutre ou écrit (forme simple, sans です／ます)"],["p","Poli (です／ます, ください)"]];
    const mine=p.reg==="f"?"f":(p.reg==="p"||p.reg==="pp")?"p":"n";
    opts=R.map(r=>({h:r[1],ok:r[0]===mine?1:0}));
    e=p.lab+" : registre "+REG[p.reg]+".";}
  return {kind:"mcq",skill:"s:"+p.id,t:p.t,q,opts:kind==="reg"?opts:shuffle(opts),e,remake:u=>mkGen(p,u)};
}
function mkHand(h){return {kind:"mcq",skill:h.id,t:h.t,q:rb(h.q),opts:shuffle(h.o.map((o,i)=>({h:'<span class="jp">'+rb(o)+"</span>",ok:i===0?1:0}))),e:rb(h.e)};}
function mkOrder(r){return {kind:"order",skill:r.id,t:r.t,r};}
function build(topic,n,mode){
  const used=new Set(), inT=x=>topic==="all"?x.t!=="fo":x.t===topic;
  const pats=PATS.filter(inT), ks=K.filter(inT), hands=HAND.filter(inT), ords=ORDER.filter(inT);
  if(topic==="fo") return shuffle(drawMany(pats,n,p=>p.id,true).map(p=>mkConj(p,used)));
  const q=mode==="write"?{contr:.12,gen:0,hand:0,order:0}:mode==="mcq"?{contr:0,gen:.4,hand:.45,order:.15,conj:0}:{contr:.08,gen:.1,hand:.15,order:.07};
  const nK=ks.length?Math.round(n*q.contr):0, nG=Math.round(n*q.gen);
  const hs=drawMany(hands,Math.round(n*q.hand),h=>h.id,false), os=drawMany(ords,Math.round(n*q.order),r=>r.id,false);
  let items=[].concat(hs.map(mkHand),os.map(mkOrder),
    drawMany(ks,nK,k=>k.id,true).map(k=>mkContr(k,used)),
    drawMany(pats,nG,p=>"s:"+p.id,true).map(p=>mkGen(p,used)));
  const rest=Math.max(0,n-items.length);
  if(mode==="mcq") items=items.concat(drawMany(pats,rest,p=>"s:"+p.id,true).map(p=>mkGen(p,used)));
  else items=items.concat(drawMany(pats,rest,p=>p.id,true).map(p=>mkConj(p,used)));
  return shuffle(items);
}
if(typeof module!=="undefined") module.exports={stems,fill,PATS,PHRASES,kana,kanji,norm,matcher,accepted,gloss,build,HAND,ORDER,K,rb};

/* ---------- interface ---------- */
if(typeof document!=="undefined"){
const $=(t,c,h)=>{const e=document.createElement(t);if(c) e.className=c;if(h!=null) e.innerHTML=h;return e;};
const jp=m=>'<span class="jp">'+rb(m)+"</span>";

function renderDash(){
  const d=S.days[today()]||[0,0];
  document.getElementById("n-today").textContent=d[0];
  document.getElementById("n-acc").textContent=d[0]?Math.round(100*d[1]/d[0])+" %":"–";
  document.getElementById("n-days").textContent=Object.keys(S.days).length;
  document.getElementById("n-total").textContent=Object.values(S.days).reduce((a,x)=>a+x[0],0);
  const bars=document.getElementById("bars");bars.innerHTML="";
  ["fo","ob","in","pe","co","de"].forEach(t=>{
    const ps=PATS.filter(p=>p.t===t),m=ps.reduce((a,p)=>a+box(p.id),0)/(ps.length*5);
    const r=$("div","barrow");r.style.setProperty("--c","var(--t-"+t+")");
    r.append($("span","",TOPIC[t]));
    const tr=$("div","track"),f=$("div","fill");f.style.width=Math.round(m*100)+"%";tr.append(f);r.append(tr);
    r.append($("span","",Math.round(m*100)+" %"));bars.append(r);
  });
}
window.renderDash=renderDash;

function seg(id,cur,on){
  const el=document.getElementById(id);
  const upd=v=>el.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.v===String(v))));
  upd(cur);
  el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b) return;upd(b.dataset.v);on(b.dataset.v);});
}

function diagnose(it,n){ // rappel ciblé après une mauvaise réponse
  const p=it.p,ph=it.ph,s=it.s;
  for(const o of PATS){
    if(o===p) continue;
    if(matcher([fill(o.tpl,s)],ph.pre).test(n)){
      if(o.fn===p.fn&&o.cls===p.cls) return "Le sens et le registre sont bons, mais la forme demandée ici est "+p.lab+". "+p.how;
      if(o.fn===p.fn) return "Le sens est bon, pas le registre : tu as écrit une forme « "+REG[o.reg]+" », on attend « "+REG[p.reg]+" ».";
      return "Tu as écrit "+o.lab+", qui exprime "+FNDESC[o.fn]+". Ici on veut "+FNDESC[p.fn]+". "+p.how;
    }
  }
  if(/なかったほうが/.test(n)) return "Le conseil négatif garde la forme ない au présent : ないほうがいい, jamais なかったほうがいい.";
  if(/なくてください/.test(n)) return "La demande négative se fait avec ないで : ないでください. なくてください n'existe pas.";
  const cands=it.hinted?[p]:PATS.filter(x=>x.cls===p.cls);
  for(const c of cands){
    const suf=suffixOf(c.tpl);
    if(suf&&new RegExp(toRe(suf)+"$").test(n)) return "La fin est bonne. C'est la forme "+{N:"ない",TE:"て",TA:"た"}[c.base]+" du verbe qui cloche. "+ruleText(ph,c.base);
  }
  return "Rappel : "+p.how+" "+ruleText(ph,p.base);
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
  if(it.kind==="type"||it.kind==="contr"){
    let tries=0,helped=false;
    if(it.kind==="type"){
      const p=it.p;
      if(p.fn==="f") {meta.append($("span","chip",p.lab));q.innerHTML="Mets le verbe à la "+p.lab+" : "+jp(it.ph.v)+' <span class="fr">('+it.ph.fr+")</span>";}
      else{
        meta.append($("span","chip",REG[p.reg]));
        if(it.hinted) meta.append($("span","chip jp",p.lab));
        q.innerHTML="« "+gloss(p,it.ph)+" »<br>"+jp(it.ph.pre+it.ph.v)+" →";
      }
    }else{
      meta.append($("span","chip","contraction"));
      q.innerHTML="Écris la forme contractée (familière) de :<br>"+jp(it.ph.pre+fill(it.k.from,it.s));
    }
    const row=$("div","row");
    const pre=it.ph.pre&&!(it.kind==="type"&&it.p.fn==="f")?$("span","jp",rb(it.ph.pre)):null;
    const inp=$("input","ans");inp.type="text";inp.id="a"+W.uid+"-"+idx;inp.setAttribute("aria-label","Ta réponse");
    inp.autocomplete="off";inp.autocapitalize="off";inp.spellcheck=false;inp.lang="ja";inp.placeholder="en kana ou en kanji";
    const ok=$("button","b","Vérifier");ok.type="button";
    const hint=$("button","b ghost","Indice");hint.type="button";
    const giveup=$("button","b quiet","Voir la réponse");giveup.type="button";
    if(pre) row.append(pre);
    row.append(inp,ok,hint,giveup);card.append(row,fb);
    const ansHtml='<div>Réponse : '+jp(it.answer)+"</div>";
    const why=it.kind==="type"?it.p.how:it.k.how;
    const lock=()=>{inp.disabled=ok.disabled=hint.disabled=giveup.disabled=true;};
    const check=()=>{
      if(done) return;
      const raw=inp.value,n=norm(raw);
      if(!n){fb.innerHTML='<div class="why">Écris d\'abord ta réponse dans le champ.</div>';return;}
      if(/[a-z]/i.test(n)){fb.innerHTML='<div class="why">Écris en japonais, en kana ou avec les kanji, pas en lettres latines.</div>';return;}
      if(it.acc.test(n)){lock();
        const clean=tries===0&&!helped;
        finish(clean?1:0.5,clean?"✓ Juste":"✓ Juste, avec de l'aide",ansHtml+'<div class="why">'+why+"</div>");return;}
      tries++;
      if(tries>=2){lock();finish(0,"✗ Pas encore",ansHtml+'<div class="why">'+why+" "+ruleText(it.ph,it.kind==="type"?it.p.base:(it.k.id<"k3"?"N":"TE"))+"</div>");return;}
      const d=it.kind==="type"?diagnose(it,n):"Rappel : "+it.k.how;
      fb.innerHTML='<div class="verdict" style="color:var(--bad)">✗ Pas tout à fait. Il te reste un essai.</div><div class="why">'+d+"</div>";
      inp.focus();inp.select();
    };
    ok.addEventListener("click",check);
    inp.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.isComposing&&e.keyCode!==229){e.preventDefault();check();}});
    hint.addEventListener("click",()=>{
      helped=true;
      const base=it.kind==="type"?it.p.base:(it.k.id<"k3"?"N":"TE");
      fb.innerHTML='<div class="why"><b>Indice.</b> '+why+" "+ruleText(it.ph,base)+"</div>";inp.focus();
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
    shuffle(r.ch.map((c,i)=>i)).forEach(i=>{
      const b=$("button","",rb(r.ch[i]));b.type="button";b.dataset.k=kanji(r.ch[i]);
      b.addEventListener("click",()=>{if(done) return;(b.parentNode===pool?line:pool).append(b);ok.disabled=pool.children.length>0;});
      pool.append(b);
    });
    const ok=$("button","b","Vérifier");ok.type="button";ok.disabled=true;
    const row=$("div","row");row.append(ok);
    card.append(line,pool,row,fb);
    ok.addEventListener("click",()=>{
      if(done) return;
      const got=[...line.children].map(b=>b.dataset.k).join("");
      const ans='<div>Réponse : '+jp(r.ch.join(""))+"</div>";
      if(got===target){ok.disabled=true;finish(tries?0.5:1,tries?"✓ Juste au deuxième essai":"✓ Juste",ans);return;}
      tries++;
      if(tries>=2){ok.disabled=true;finish(0,"✗ Pas encore",ans);return;}
      fb.innerHTML='<div class="verdict" style="color:var(--bad)">✗ Pas dans cet ordre. Il te reste un essai.</div><div class="why">Rappel : le verbe vient après son complément, puis les morceaux de la terminaison s\'enchaînent sans rien entre eux.</div>';
    });
  }
  return card;
}

let UID=0;
function mountDrill(host){
  const topic=host.dataset.topic,n=+host.dataset.n,isWall=host.classList.contains("wall");
  const W={uid:++UID,items:[],done:0,right:0,cap:n+25,topic,mode:"all"};
  const head=$("div","drill-head");head.append($("h3","",host.dataset.title));
  const score=$("span","score");head.append(score);host.append(head);
  if(isWall){
    const f=$("div","filters");
    f.innerHTML='<span>Thème <span class="seg" id="w-topic"><button type="button" data-v="all">tous</button><button type="button" data-v="ob">obligation</button><button type="button" data-v="in">interdiction</button><button type="button" data-v="pe">permission</button><button type="button" data-v="co">conseil</button><button type="button" data-v="de">demande</button></span></span>'+
      '<span>Type <span class="seg" id="w-mode"><button type="button" data-v="all">mélangé</button><button type="button" data-v="write">champs à remplir</button><button type="button" data-v="mcq">QCM et ordre</button></span></span>';
    host.append(f);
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
  const fillW=(k)=>{build(W.topic,k,W.mode).forEach(W.add);W.cap=W.items.length+25;W.update();};
  const reset=()=>{cards.innerHTML="";W.items=[];W.done=0;W.right=0;fillW(n);};
  again.addEventListener("click",()=>{reset();host.scrollIntoView({block:"start"});});
  if(plus) plus.addEventListener("click",()=>fillW(20));
  reset();
  if(isWall){
    seg("w-topic","all",v=>{W.topic=v;reset();});
    seg("w-mode","all",v=>{W.mode=v;reset();});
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
