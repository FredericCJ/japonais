// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* =====================================================================
   Données d'une page de consolidation grammaire.
   EXEMPLE : obligation et permission (N5), tiré de la page modalites-n5.
   Tout ce qui est propre à la leçon est ici. Le moteur (src/moteur/) ne
   contient aucun contenu. Notation des furigana : [漢字|かな].
   Format détaillé : voir templates/grammaire/README.md.
   ===================================================================== */
export default {

page:{
  id:"exemple-obligation-permission", // clé de sauvegarde : unique et stable, ne plus la changer après publication
  niveau:"N5",                         // furigana au-delà de ce niveau (N5 ou N4 ; N3, N2 : voir kanjiConnus)
  kanjiConnus:"",                      // kanji à considérer comme connus en plus de la liste du niveau
  mur:40,                              // taille du mur
  libelleForme:"Forme demandée"        // libellé du réglage affichée / masquée
},

// [id, nom, couleur 1 à 8, présent dans le mur (défaut true)]
themes:[
  ["ob","Obligation",1],
  ["pe","Permission et « pas besoin »",3]
],

// fonction grammaticale : [nom court (carte), description (rappels), sens en français pour les QCM de sens]
// {fr} sens à l'infinitif, {de_fr} « de / d' » + sens, {fr_tu} {fr_vous} {fr_je} pronominaux accordés
fonctions:{
  ob:["Obligation","une obligation (il faut)","Il faut {fr}."],
  pe:["Permission","une permission donnée","Tu peux {fr_tu}, c'est permis."],
  pa:["Demander la permission","une demande de permission","Est-ce que je peux {fr_je} ?"],
  nn:["Pas besoin","« pas besoin de »","Pas besoin {de_fr}."]
},

// lexique : [contexte avant, mot, classe, sens à l'infinitif, étiquettes]
// classes : g godan, i ichidan, s する, k 来る, ai adjectif en い, ana adjectif en な, n nom
lexique:[
  ["[薬|くすり]を","[飲|の]む","g","prendre le médicament"],["[水|みず]を","[飲|の]む","g","boire de l'eau"],["お[酒|さけ]を","[飲|の]む","g","boire de l'alcool"],
  ["[早|はや]く","[寝|ね]る","i","se coucher tôt"],["[早|はや]く","[起|お]きる","i","se lever tôt"],["[学校|がっこう]に","[行|い]く","g","aller à l'école"],
  ["[病院|びょういん]に","[行|い]く","g","aller à l'hôpital"],["[宿題|しゅくだい]を","する","s","faire les devoirs"],["[日本語|にほんご]で","[話|はな]す","g","parler en japonais"],
  ["[名前|なまえ]を","[書|か]く","g","écrire son nom"],["ここで","[待|ま]つ","g","attendre ici"],["[窓|まど]を","[開|あ]ける","i","ouvrir la fenêtre"],
  ["ドアを","[閉|し]める","i","fermer la porte"],["[電気|でんき]を","[消|け]す","g","éteindre la lumière"],["[電気|でんき]を","つける","i","allumer la lumière"],
  ["[写真|しゃしん]を","[撮|と]る","g","prendre des photos"],["たばこを","[吸|す]う","g","fumer"],["ここに","[座|すわ]る","g","s'asseoir ici"],
  ["[部屋|へや]に","[入|はい]る","g","entrer dans la pièce"],["[家|いえ]に","[帰|かえ]る","g","rentrer à la maison"],["お[金|かね]を","[払|はら]う","g","payer"],
  ["[手|て]を","[洗|あら]う","g","se laver les mains"],["[部屋|へや]を","[掃除|そうじ]する","s","nettoyer la chambre"],["[野菜|やさい]を","[食|た]べる","i","manger des légumes"],
  ["この[本|ほん]を","[読|よ]む","g","lire ce livre"],["[先生|せんせい]に","[聞|き]く","g","demander au professeur"],["くつを","[脱|ぬ]ぐ","g","enlever ses chaussures"],
  ["[友達|ともだち]に","[会|あ]う","g","voir des amis"],["[電話|でんわ]を","かける","i","téléphoner"],["ここに[車|くるま]を","[止|と]める","i","garer la voiture ici"],
  ["ここで","[泳|およ]ぐ","g","nager ici"],["ゆっくり","[休|やす]む","g","bien se reposer"],["[切符|きっぷ]を","[買|か]う","g","acheter un billet"],
  ["[明日|あした]","[来|く]る","k","venir demain"],["[辞書|じしょ]を","[使|つか]う","g","utiliser un dictionnaire"],["","[急|いそ]ぐ","g","se dépêcher"],
  ["シャワーを","[浴|あ]びる","i","prendre une douche"],["[駅|えき]まで","[歩|ある]く","g","marcher jusqu'à la gare"],["[毎日|まいにち]","[練習|れんしゅう]する","s","s'entraîner tous les jours"],
  ["ペンを","[貸|か]す","g","prêter un stylo"],["もう[一度|いちど]","[言|い]う","g","le dire encore une fois"],["[音楽|おんがく]を","[聞|き]く","g","écouter de la musique"],
  ["[晩|ばん]ご[飯|はん]を","[作|つく]る","g","préparer le dîner"],["[外|そと]で","[遊|あそ]ぶ","g","jouer dehors"],["ろうかを","[走|はし]る","g","courir dans le couloir"],
  ["コートを","[着|き]る","i","mettre un manteau"],["[一人|ひとり]で","[出|で]かける","i","sortir seul"],["[会社|かいしゃ]を","[休|やす]む","g","prendre un jour de congé"],
  ["テレビを","[見|み]る","i","regarder la télé"],["[漢字|かんじ]を","[覚|おぼ]える","i","mémoriser les kanji"],["ごみを","[捨|す]てる","i","jeter les ordures"],
  ["[荷物|にもつ]を","[持|も]つ","g","porter les bagages"],["[道|みち]を","[渡|わた]る","g","traverser la rue"],["[大|おお]きい[声|こえ]で","[話|はな]す","g","parler fort"],
  ["[先生|せんせい]に","[見|み]せる","i","le montrer au professeur"],["[質問|しつもん]に","[答|こた]える","i","répondre à la question"],["[仕事|しごと]を","[始|はじ]める","i","commencer le travail"],
  ["[服|ふく]を","[洗濯|せんたく]する","s","laver les vêtements"],["[友達|ともだち]を","[呼|よ]ぶ","g","appeler un ami"],["[住所|じゅうしょ]を","[教|おし]える","i","donner son adresse"],
  ["[仕事|しごと]を","[手伝|てつだ]う","g","aider au travail"],["[電車|でんしゃ]に","[乗|の]る","g","prendre le train"],["ここで","[降|お]りる","i","descendre ici"],
  ["[英語|えいご]を","[勉強|べんきょう]する","s","étudier l'anglais"]
],

// gabarits : [id, thème, fonction, registre, étiquette, gabarit, construction, sens (facultatif), options]
// jetons : {DIC} dictionnaire, {A} forme ない sans ない, {I} radical en i, {TE}, {TA}, {CH} て→ちゃ / で→じゃ,
//          {BA} conditionnel en ば, {POT}, {VOL}, {IMP}, {PASS}, {CAUS}, {ATTR} devant un nom, {ADV} adverbe
// registres : f familier, n neutre, e écrit/formel, p poli, pp très poli
gabarits:[
  ["o1","ob","ob","e","〜なければならない","{A}なければならない","Forme ない, remplace ない par なければ, puis ならない."],
  ["o2","ob","ob","p","〜なければなりません","{A}なければなりません","Forme ない, remplace ない par なければ, puis なりません."],
  ["o3","ob","ob","n","〜なければいけない","{A}なければいけない","Forme ない, remplace ない par なければ, puis いけない."],
  ["o4","ob","ob","p","〜なければいけません","{A}なければいけません","Forme ない, remplace ない par なければ, puis いけません."],
  ["o5","ob","ob","e","〜なくてはならない","{A}なくてはならない","Forme ない, remplace ない par なくては, puis ならない."],
  ["o6","ob","ob","p","〜なくてはなりません","{A}なくてはなりません","Forme ない, remplace ない par なくては, puis なりません."],
  ["o7","ob","ob","n","〜なくてはいけない","{A}なくてはいけない","Forme ない, remplace ない par なくては, puis いけない."],
  ["o8","ob","ob","p","〜なくてはいけません","{A}なくてはいけません","Forme ない, remplace ない par なくては, puis いけません."],
  ["o9","ob","ob","f","〜なきゃ","{A}なきゃ","Forme ない, remplace ない par なきゃ (= なければ contracté). Rien après."],
  ["o10","ob","ob","f","〜なくちゃ","{A}なくちゃ","Forme ない, remplace ない par なくちゃ (= なくては contracté). Rien après."],
  ["o11","ob","ob","f","〜ないと","{A}ないと","Forme ない + と. La suite (いけない) est sous-entendue."],
  ["p1","pe","pe","n","〜てもいい","{TE}もいい","Forme て + も + いい."],
  ["p2","pe","pe","p","〜てもいいです","{TE}もいいです","Forme て + も + いいです."],
  ["p3","pe","pa","p","〜てもいいですか","{TE}もいいですか","Forme て + も + いいですか."],
  ["p4","pe","pe","p","〜てもかまいません","{TE}もかまいません","Forme て + も + かまいません (formel)."],
  ["p5","pe","pa","pp","〜てもよろしいでしょうか","{TE}もよろしいでしょうか","Forme て + も + よろしいでしょうか (très poli : client, supérieur)."],
  ["n1","pe","nn","n","〜なくてもいい","{A}なくてもいい","Forme ない, remplace ない par なくて, puis も + いい."],
  ["n2","pe","nn","p","〜なくてもいいです","{A}なくてもいいです","Forme ない, remplace ない par なくて, puis も + いいです."],
  ["n3","pe","nn","p","〜なくてもかまいません","{A}なくてもかまいません","Forme ない, remplace ない par なくて, puis も + かまいません."]
],

// autres formes acceptées en mode « forme masquée », par fonction-registre (le registre e compte comme n)
variantes:{
  "ob-f":["{A}なきゃいけない","{A}なくちゃいけない","{A}ないといけない","{A}なきゃだめ","{A}なくちゃだめ","{A}ないとだめ","{A}なきゃならない","{A}なくちゃならない"],
  "ob-n":["{A}ないといけない"],
  "ob-p":["{A}ないといけません","{A}なきゃいけません","{A}なくちゃいけません"],
  "pe-n":["{TE}もかまわない"],
  "pe-p":["{TE}もだいじょうぶです","{TE}も[大丈夫|だいじょうぶ]です"],
  "pa-p":["{TE}もよろしいですか","{TE}もかまいませんか"],
  "nn-n":["{A}なくてもかまわない"],
  "nn-p":["{A}なくてもだいじょうぶです","{A}なくても[大丈夫|だいじょうぶ]です"]
},

// transformations générées : [id, thème, de, vers, construction, consigne, options]
transformations:[
  ["k1","ob","{A}なければ","{A}なきゃ","ければ devient きゃ : なければ → なきゃ."],
  ["k2","ob","{A}なくては","{A}なくちゃ","ては devient ちゃ : なくては → なくちゃ."]
],

// situations (QCM de nuance générés) : [id, thème, situation, fonction, registres justes, pourquoi, registres tolérés]
// la bonne réponse prend un registre juste ; les fausses, un registre ni juste ni toléré de la même fonction
situations:[
  ["s-ob1","ob","Dans un mail à ton chef, tu expliques ce que tu dois faire.","ob",["p"],"Au travail et à l'écrit : forme complète et polie, jamais なきゃ ni なくちゃ."],
  ["s-ob2","ob","Tu regardes l'heure et tu te parles à toi-même.","ob",["f"],"Pour soi-même ou entre proches, on contracte : なきゃ, なくちゃ, ないと."],
  ["s-ob3","ob","Un article du règlement intérieur, à l'écrit.","ob",["e"],"Règle objective et écrite : ならない, forme simple sans ます.",["n"]],
  ["s-pe1","pe","Tu demandes la permission à un client, très poliment.","pa",["pp"],"Vers un client : てもよろしいでしょうか. てもいいですか reste correct mais moins soutenu."],
  ["s-pe2","pe","Un client te demande s'il doit remplir ce formulaire. Tu réponds que ce n'est pas nécessaire.","nn",["p"],"Face à un client : forme polie, なくてもいいです ou なくてもかまいません."],
  ["s-pe3","pe","Ton ami s'excuse de ne pas pouvoir venir demain. Tu le rassures.","nn",["f","n"],"Entre amis : なくてもいい(よ), sans です."],
  ["s-pe4","pe","Le professeur dit aux élèves ce qui est autorisé pendant l'examen.","pe",["p"],"Consigne polie d'un professeur : てもいいです ou てもかまいません."]
],

// QCM rédigés : [id, thème, question, [bonne réponse, puis les fausses], rappel, options]
// une option peut être [texte, "pourquoi c'est faux"] ; options : {nuance:true} range le QCM dans les nuances
qcm:[
  ["h-ob1","ob","Dans le règlement écrit d'une école, quelle forme attend-on ?",["[学生|がくせい]は[毎日|まいにち][学校|がっこう]に[来|こ]なければならない。",["[学生|がくせい]は[毎日|まいにち][学校|がっこう]に[来|こ]なきゃ。","なきゃ est familier, jamais dans un texte de règlement."],["[学生|がくせい]は[毎日|まいにち][学校|がっこう]に[来|こ]ないと。","ないと est familier et laisse la phrase en suspens."],["[学生|がくせい]は[毎日|まいにち][学校|がっこう]に[来|き]たほうがいい。","たほうがいい n'est qu'un conseil."]],"ならない exprime une règle objective et appartient au registre écrit.",{nuance:true}],
  ["h-ob2","ob","Tu vois l'heure et tu te dis à toi-même : « Ah, faut que j'y aille ! »",["あ、もう[行|い]かなきゃ！","もう[行|い]かなければなりません。","もう[行|い]ってもいい。","もう[行|い]かなくてもいい。"],"Pour soi-même ou entre proches, on contracte : なきゃ, なくちゃ, ないと.",{nuance:true}],
  ["h-ob3","ob","なきゃ est la contraction de…",["なければ","なくては","なくても","ないで"],"ければ → きゃ. Donc なければ → なきゃ."],
  ["h-ob4","ob","なくちゃ est la contraction de…",["なくては","なければ","なくても","ないと"],"ては → ちゃ. Donc なくては → なくちゃ."],
  ["h-ob5","ob","À ton chef, à l'oral : « Je dois rentrer tôt aujourd'hui. »",["[今日|きょう]は[早|はや]く[帰|かえ]らなければいけません。","[今日|きょう]は[早|はや]く[帰|かえ]らなきゃ。","[今日|きょう]は[早|はや]く[帰|かえ]らなくちゃ。","[今日|きょう]は[早|はや]く[帰|かえ]ってはいけません。"],"Avec un supérieur : forme complète et polie, なければいけません. La dernière phrase est une interdiction.",{nuance:true}],
  ["h-ob6","ob","Une de ces phrases est fausse. Laquelle ?",["[食|た]べないければならない。","[食|た]べなければならない。","[食|た]べなくてはいけない。","[食|た]べなきゃ。"],"On remplace ない par なければ, on ne l'ajoute pas après : 食べない → 食べなければ."],
  ["h-ob7","ob","「[早|はや]く[帰|かえ]らないと。」 Qu'est-ce qui est sous-entendu à la fin ?",["いけない : il faut que je rentre vite","いい : je peux rentrer vite","ください : rentre vite, s'il te plaît","ほうがいい : il vaut mieux rentrer vite"],"ないと = « si je ne … pas », et la suite いけない reste en l'air. C'est une obligation familière.",{nuance:true}],
  ["h-ob8","ob","Le contraire de 「[行|い]かなければならない」 (il faut y aller) est…",["[行|い]かなくてもいい : pas besoin d'y aller","[行|い]ってはいけない : interdit d'y aller","[行|い]かないほうがいい : mieux vaut ne pas y aller","[行|い]かないでください : n'y allez pas"],"Le contraire de l'obligation, c'est l'absence d'obligation : なくてもいい.",{nuance:true}],
  ["h-ob9","ob","Choisir ならない plutôt que いけない donne quelle nuance ?",["Plus objectif et plus écrit : lois, règles, vérités générales","Plus familier, entre amis","Plus doux, proche du conseil","Réservé aux enfants"],"ならない : règle valable pour tous, registre écrit. いけない : plus personnel et plus oral.",{nuance:true}],
  ["h-ob10","ob","« Il faut faire » avec する :",["しなければならない","すなければならない","しらなければならない","さなければならない"],"する → しない, donc しなければならない."],
  ["h-ob11","ob","« Il faut venir » avec 来る (en kana) :",["こなければいけない","きなければいけない","くなければいけない","こらなければいけない"],"来る → こない, donc こなければいけない. き sert pour きて et きた."],
  ["h-ob12","ob","帰る est du groupe 1 malgré son る. « Faut que je rentre » :",["かえらなきゃ","かえなきゃ","かえりなきゃ","かえってなきゃ"],"Groupe 1 : る → らない. 帰らない → 帰らなきゃ."],
  ["h-ob13","ob","Dans un mail professionnel, quelle forme faut-il éviter ?",["[出|だ]さなくちゃ。","[出|だ]さなければなりません。","[出|だ]さなくてはいけません。","[出|だ]さなければいけません。"],"なくちゃ et なきゃ sont des contractions orales familières.",{nuance:true}],
  ["h-ob14","ob","Laquelle de ces phrases veut dire « il faut » ?",["[薬|くすり]を[飲|の]まなくてはいけない。","[薬|くすり]を[飲|の]まなくてもいい。","[薬|くすり]を[飲|の]んではいけない。","[薬|くすり]を[飲|の]まないほうがいい。"],"なくて + は + いけない = il faut. なくて + も + いい = pas besoin. て + は + いけない = interdit."],
  ["h-pe1","pe","Tu frappes au bureau du professeur : « Puis-je entrer ? »",["[入|はい]ってもいいですか。",["[入|はい]ってもいい？","Familier : pas avec un professeur."],"[入|はい]らなくてもいいですか。",["[入|はい]ってください。","Ce serait demander au professeur d'entrer."]],"Permission demandée poliment : てもいいですか.",{nuance:true}],
  ["h-pe2","pe","À un ami, devant un gâteau : « Je peux manger ça ? »",["これ、[食|た]べてもいい？","これ、[食|た]べてもかまいませんか。","これ、[食|た]べなくてもいい？","これ、[食|た]べなきゃ？"],"Entre amis : てもいい？ avec intonation montante.",{nuance:true}],
  ["h-pe3","pe","「ここに[座|すわ]ってもいいですか。」 Tu acceptes :",["はい、どうぞ。","はい、[座|すわ]らなくてもいいです。","はい、[座|すわ]ってはいけません。","いいえ、どうぞ。"],"Accepter : はい、どうぞ ou はい、いいですよ."],
  ["h-pe4","pe","「えんぴつで[書|か]いてもかまいません。」 Sens et registre :",["« Vous pouvez écrire au crayon », formel","« Vous devez écrire au crayon », formel","« N'écrivez pas au crayon », poli","« Tu peux écrire au crayon », familier"],"てもかまいません = « cela ne dérange pas que… », permission en registre formel.",{nuance:true}],
  ["h-pe5","pe","« Pas besoin de vous dépêcher. » (poli)",["[急|いそ]がなくてもいいです。","[急|いそ]いでもいいです。","[急|いそ]いではいけません。","[急|いそ]がないでください。"],"Pas besoin = forme ない → なくて + もいい."],
  ["h-pe6","pe","Différence entre 「[来|こ]なくてもいいです」 et 「[来|こ]ないでください」 ?",["La première laisse libre (pas nécessaire), la seconde demande de ne pas venir","Aucune différence","La première est une interdiction","La seconde est plus familière"],"なくてもいい enlève l'obligation. ないでください demande de s'abstenir.",{nuance:true}],
  ["h-pe7","pe","Une de ces phrases est fausse. Laquelle ?",["[飲|の]まなくてはいい。","[飲|の]まなくてもいい。","[飲|の]んでもいい。","[飲|の]んでもかまいません。"],"« Pas besoin » se dit なくて + も + いい. なくては appelle いけない (obligation)."],
  ["h-pe8","pe","Sens littéral de 「[食|た]べてもいい」 :",["« même si tu manges, c'est bien »","« si tu ne manges pas, ça ne va pas »","« le côté où tu as mangé est bien »","« si tu manges, ça ne va pas »"],"て + も = « même si ». Les autres : なければいけない, たほうがいい, てはいけない."],
  ["h-pe9","pe","「[窓|まど]を[開|あ]けてもいいですか。」 Tu refuses poliment :",["すみません、ちょっと…。","はい、[開|あ]けてはいけません。","いいえ、どうぞ。","はい、[開|あ]けなければなりません。"],"Le refus poli reste flou : すみません、ちょっと…",{nuance:true}],
  ["h-pe10","pe","「くつを[脱|ぬ]がなくてもいいですか。」 veut dire :",["Est-ce que je peux garder mes chaussures ?","Est-ce que je peux enlever mes chaussures ?","Est-ce que je dois enlever mes chaussures ?","Est-il interdit d'enlever ses chaussures ?"],"なくてもいいですか = « est-ce que ça va si je ne … pas ? »",{nuance:true}]
],

// champs rédigés : [id, thème, consigne, avant le champ, après le champ, [réponses acceptées, la première est affichée], rappel, options]
// options : indice, forme (étiquette montrée en mode facile), pieges [[regex, message]], nuance:true
champs:[
  ["c-ob1","ob","Réécris pour un mail à ton chef :<br><span class=\"jp\">[明日|あした]は[早|はや]く[帰|かえ]らなきゃ。</span>","[明日|あした]は[早|はや]く","",["[帰|かえ]らなければなりません","[帰|かえ]らなければいけません","[帰|かえ]らなくてはなりません","[帰|かえ]らなくてはいけません"],"Dans un mail : forme complète et polie. なきゃ, なくちゃ et ないと restent à l'oral.",{nuance:true,indice:"Forme ない + なければ, puis une fin polie en ません.",pieges:[["(なきゃ|なくちゃ|ないと)$","C'est encore familier. Dans un mail, écris la forme complète, avec une fin en ません."],["(ならない|いけない)$","Le sens est bon, mais il manque la politesse : ません à la fin."]]}],
  ["c-pe1","pe","Réponds « Non, pas besoin » (poli) à :<br><span class=\"jp\">「[明日|あした]も[来|こ]なければいけませんか。」</span>","いいえ、","",["[来|こ]なくてもいいです","[来|こ]なくてもかまいません","[来|こ]なくても[大丈夫|だいじょうぶ]です","[来|こ]なくてもだいじょうぶです"],"« Pas besoin » = forme ない → なくて + も + いいです.",{nuance:true,pieges:[["てはいけません$","てはいけません voudrait dire « il est interdit de venir »."],["ないでください$","ないでください demande de ne pas venir : ce n'est pas « pas besoin »."]]}],
  ["c-ob2","ob","Complète avec la contraction familière de なければ :","あ、もう[行|い]か","！",["なきゃ"],"ければ devient きゃ : なければ → なきゃ.",{forme:"〜なきゃ"}]
],

// phrases à remettre en ordre : [id, thème, sens, [morceaux dans l'ordre], options]
// options : intrus (morceaux en trop), e (explication), indice, nuance:true
ordre:[
  ["r1","ob","Je dois me lever tôt demain.",["[明日|あした]は","[早|はや]く[起|お]き","なければ","なりません"]],
  ["r2","ob","Faut que je fasse mes devoirs.",["[宿題|しゅくだい]を","し","なく","ちゃ"]],
  ["r12","ob","Il faut étudier le japonais tous les jours.",["[毎日|まいにち][日本語|にほんご]を","[勉強|べんきょう]し","なくては","いけない"]],
  ["r5","pe","Puis-je m'asseoir ici ?",["ここに","[座|すわ]って","も","いい","ですか"],{intrus:["は"],e:"て + も + いい : « même si je m'assois, c'est bien ? ». Avec は, ce serait une interdiction."}],
  ["r6","pe","Tu n'as pas besoin de venir demain.",["[明日|あした]は","[来|こ]","なくて","も","いいです"]],
  ["r14","pe","Vous pouvez écrire au crayon.",["えんぴつで","[書|か]いて","も","かまいません"]],
  ["r18","pe","Pas besoin de te dépêcher.",["[急|いそ]が","なくて","も","いい","よ"]]
],

// erreurs fréquentes reconnues dans toutes les réponses écrites : [regex, rappel]
pieges:[
  ["なくてはいい(です)?$","« Pas besoin » se dit なくて + も + いい. なくては appelle いけない (obligation)."],
  ["ないければ","On remplace ない par なければ, on ne l'ajoute pas après : 食べない → 食べなければ."]
],

// carte de maîtrise : lignes et colonnes parmi fn, reg, t, gabarit, famille (ou null pour ne pas l'afficher)
carte:{lignes:"fn",colonnes:"reg"},

// poids relatifs des genres d'exercices (facultatif, valeurs par défaut du moteur)
genres:{remplir:1,forme:.35,retour:.25,sens:.5,prod:.5,registre:.5,situation:1,transformation:.6,famille:0},

// générateurs personnalisés (facultatif) : fabrique(outils, déjà utilisés) renvoie un champ, un qcm ou un ordre
generateurs:[]
};
