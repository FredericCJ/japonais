// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* =====================================================================
   Données de la page Obligation, interdiction, permission, conseil, demande (N5).
   Format : voir GUIDE.md. Furigana : [漢字|かな].
   Page née avec son propre moteur : tous les identifiants viennent de lui et servent de clés à la progression déjà
   enregistrée (liste : tests/donnees/modalites-n5.json). Ne jamais en changer ni en retirer un.
   ===================================================================== */
import {kanji} from "../../moteur/texte.js";

// ない, て et た selon la terminaison, pour les verbes du groupe 1
const GROUPE1={"う":"わない, って, った","つ":"たない, って, った","る":"らない, って, った","む":"まない, んで, んだ","ぶ":"ばない, んで, んだ","ぬ":"なない, んで, んだ","く":"かない, いて, いた","ぐ":"がない, いで, いだ","す":"さない, して, した"};
// rappel de conjugaison dans les mots de cette page (groupe 1, groupe 2), à la place de celui du moteur (godan, ichidan)
function regle(W,jeton){
  if(W.cl==="k") return "来る est irrégulier : こない, きて, きた.";
  if(W.cl==="s") return "する est irrégulier : しない, して, した.";
  const v=kanji(W.mot);
  if(W.cl==="i") return v+" est du groupe 2 : on enlève る, puis ない, て ou た.";
  if(W.fam==="iku") return "行く est l'exception du groupe 1 : 行かない, 行って, 行った.";
  return v+" est du groupe 1. Verbes en "+W.end+" : "+W.end+" → "+GROUPE1[W.end]+". Il te faut la forme "+({A:"ない",TA:"た"}[jeton]||"て")+".";
}
// échauffement : la forme seule, sans sens ni registre, toujours nommée
const trois=forme=>({cell:"f|n",affichee:true,consigne:"Mets le verbe à la "+forme+' : {mot} <span class="fr">({fr})</span>'});

export default {

page:{
  id:"modalites-n5",     // clé de sauvegarde : ne plus la changer
  niveau:"N5",
  kanjiConnus:"",
  mur:40,
  libelleForme:"Forme demandée",
  maitrise:"gabarits",   // la maîtrise affichée est celle des formes à écrire (o1, i1…), comme depuis le début de la page
  registreAvecSens:true, // les QCM de registre comptent avec ceux de sens (s:o1…), comme depuis le début de la page
  libelles:{ordreRappel:"Rappel : le verbe vient après son complément, puis les morceaux de la terminaison s'enchaînent sans rien entre eux."}
},

themes:[
  ["fo","Les 3 formes",8,false],
  ["ob","Obligation",1],
  ["in","Interdiction",2],
  ["pe","Permission",3],
  ["co","Conseil",4],
  ["de","Demande",5],
  {id:"mx",nom:"Mélange",couleur:8,nuances:false} // questions qui croisent les thèmes ; sa section est la vue d'ensemble
],

// [nom court (carte), description (rappels), sens en français (consignes et QCM de sens)]
fonctions:{
  f:["Les 3 formes","une simple forme du verbe"],
  ob:["Obligation","une obligation (il faut)","Il faut {fr}."],
  in:["Interdiction","une interdiction","Il est interdit {de_fr}."],
  pe:["Permission","une permission donnée","Tu peux {fr_tu}, c'est permis."],
  pa:["Demander la permission","une demande de permission","Est-ce que je peux {fr_je} ?"],
  nn:["Pas besoin","« pas besoin de »","Pas besoin {de_fr}."],
  cp:["Conseil de faire","un conseil de faire","Il vaut mieux {fr}."],
  cn:["Conseil de ne pas faire","un conseil de ne pas faire","Il vaut mieux ne pas {fr}."],
  dp:["Demande de faire","une demande de faire"], // sens selon le registre : voir les gabarits
  dn:["Demande de ne pas faire","une demande de ne pas faire"]
},

regle,

// [contexte avant, verbe, classe, sens]
lexique:[
  ["[薬|くすり]を","[飲|の]む","g","prendre le médicament"],
  ["[水|みず]を","[飲|の]む","g","boire de l'eau"],
  ["お[酒|さけ]を","[飲|の]む","g","boire de l'alcool"],
  ["[早|はや]く","[寝|ね]る","i","se coucher tôt"],
  ["[早|はや]く","[起|お]きる","i","se lever tôt"],
  ["[学校|がっこう]に","[行|い]く","g","aller à l'école"],
  ["[病院|びょういん]に","[行|い]く","g","aller à l'hôpital"],
  ["[宿題|しゅくだい]を","する","s","faire les devoirs"],
  ["[日本語|にほんご]で","[話|はな]す","g","parler en japonais"],
  ["[名前|なまえ]を","[書|か]く","g","écrire son nom"],
  ["ここで","[待|ま]つ","g","attendre ici"],
  ["[窓|まど]を","[開|あ]ける","i","ouvrir la fenêtre"],
  ["ドアを","[閉|し]める","i","fermer la porte"],
  ["[電気|でんき]を","[消|け]す","g","éteindre la lumière"],
  ["[電気|でんき]を","つける","i","allumer la lumière"],
  ["[写真|しゃしん]を","[撮|と]る","g","prendre des photos"],
  ["たばこを","[吸|す]う","g","fumer"],
  ["ここに","[座|すわ]る","g","s'asseoir ici"],
  ["[部屋|へや]に","[入|はい]る","g","entrer dans la pièce"],
  ["[家|いえ]に","[帰|かえ]る","g","rentrer à la maison"],
  ["お[金|かね]を","[払|はら]う","g","payer"],
  ["[手|て]を","[洗|あら]う","g","se laver les mains"],
  ["[部屋|へや]を","[掃除|そうじ]する","s","nettoyer la chambre"],
  ["[野菜|やさい]を","[食|た]べる","i","manger des légumes"],
  ["この[本|ほん]を","[読|よ]む","g","lire ce livre"],
  ["[先生|せんせい]に","[聞|き]く","g","demander au professeur"],
  ["くつを","[脱|ぬ]ぐ","g","enlever ses chaussures"],
  ["[友達|ともだち]に","[会|あ]う","g","voir des amis"],
  ["[電話|でんわ]を","かける","i","téléphoner"],
  ["ここに[車|くるま]を","[止|と]める","i","garer la voiture ici"],
  ["ここで","[泳|およ]ぐ","g","nager ici"],
  ["ゆっくり","[休|やす]む","g","bien se reposer"],
  ["[切符|きっぷ]を","[買|か]う","g","acheter un billet"],
  ["[明日|あした]","[来|く]る","k","venir demain"],
  ["[辞書|じしょ]を","[使|つか]う","g","utiliser un dictionnaire"],
  ["","[急|いそ]ぐ","g","se dépêcher"],
  ["シャワーを","[浴|あ]びる","i","prendre une douche"],
  ["[駅|えき]まで","[歩|ある]く","g","marcher jusqu'à la gare"],
  ["[毎日|まいにち]","[練習|れんしゅう]する","s","s'entraîner tous les jours"],
  ["ペンを","[貸|か]す","g","prêter un stylo"],
  ["もう[一度|いちど]","[言|い]う","g","le dire encore une fois"],
  ["[音楽|おんがく]を","[聞|き]く","g","écouter de la musique"],
  ["[晩|ばん]ご[飯|はん]を","[作|つく]る","g","préparer le dîner"],
  ["[外|そと]で","[遊|あそ]ぶ","g","jouer dehors"],
  ["ろうかを","[走|はし]る","g","courir dans le couloir"],
  ["コートを","[着|き]る","i","mettre un manteau"],
  ["[一人|ひとり]で","[出|で]かける","i","sortir seul"],
  ["[会社|かいしゃ]を","[休|やす]む","g","prendre un jour de congé"],
  ["テレビを","[見|み]る","i","regarder la télé"],
  ["[漢字|かんじ]を","[覚|おぼ]える","i","mémoriser les kanji"],
  ["ごみを","[捨|す]てる","i","jeter les ordures"],
  ["[荷物|にもつ]を","[持|も]つ","g","porter les bagages"],
  ["[道|みち]を","[渡|わた]る","g","traverser la rue"],
  ["[大|おお]きい[声|こえ]で","[話|はな]す","g","parler fort"],
  ["[先生|せんせい]に","[見|み]せる","i","le montrer au professeur"],
  ["[質問|しつもん]に","[答|こた]える","i","répondre à la question"],
  ["[仕事|しごと]を","[始|はじ]める","i","commencer le travail"],
  ["[服|ふく]を","[洗濯|せんたく]する","s","laver les vêtements"],
  ["[友達|ともだち]を","[呼|よ]ぶ","g","appeler un ami"],
  ["[住所|じゅうしょ]を","[教|おし]える","i","donner son adresse"],
  ["[仕事|しごと]を","[手伝|てつだ]う","g","aider au travail"],
  ["[電車|でんしゃ]に","[乗|の]る","g","prendre le train"],
  ["ここで","[降|お]りる","i","descendre ici"],
  ["[英語|えいご]を","[勉強|べんきょう]する","s","étudier l'anglais"]
],

// [id, thème, fonction, registre, étiquette, gabarit, construction, sens, options]
gabarits:[
  ["f1","fo","f","","forme ない","{A}ない","Forme ない.",void 0,trois("forme ない")],
  ["f2","fo","f","","forme て","{TE}","Forme て.",void 0,trois("forme て")],
  ["f3","fo","f","","forme た","{TA}","Forme た : comme la forme て, avec た/だ à la place de て/で.",void 0,trois("forme た")],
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
  ["i1","in","in","n","〜てはいけない","{TE}はいけない","Forme て + は + いけない."],
  ["i2","in","in","p","〜てはいけません","{TE}はいけません","Forme て + は + いけません."],
  ["i3","in","in","e","〜てはならない","{TE}はならない","Forme て + は + ならない (écrit, règles)."],
  ["i4","in","in","f","〜ちゃいけない / 〜じゃいけない","{CH}いけない","Forme て, puis て → ちゃ (ou で → じゃ) + いけない."],
  ["i5","in","in","f","〜ちゃだめ / 〜じゃだめ","{CH}だめ","Forme て, puis て → ちゃ (ou で → じゃ) + だめ."],
  ["p1","pe","pe","n","〜てもいい","{TE}もいい","Forme て + も + いい."],
  ["p2","pe","pe","p","〜てもいいです","{TE}もいいです","Forme て + も + いいです."],
  ["p3","pe","pa","p","〜てもいいですか","{TE}もいいですか","Forme て + も + いいですか."],
  ["p4","pe","pe","p","〜てもかまいません","{TE}もかまいません","Forme て + も + かまいません (formel)."],
  ["n1","pe","nn","n","〜なくてもいい","{A}なくてもいい","Forme ない, remplace ない par なくて, puis も + いい."],
  ["n2","pe","nn","p","〜なくてもいいです","{A}なくてもいいです","Forme ない, remplace ない par なくて, puis も + いいです."],
  ["n3","pe","nn","p","〜なくてもかまいません","{A}なくてもかまいません","Forme ない, remplace ない par なくて, puis も + かまいません."],
  ["c1","co","cp","n","〜たほうがいい","{TA}ほうがいい","Forme た + ほうがいい."],
  ["c2","co","cp","p","〜たほうがいいです","{TA}ほうがいいです","Forme た + ほうがいいです."],
  ["c3","co","cp","p","〜たほうがいいと思います","{TA}ほうがいいと[思|おも]います","Forme た + ほうがいい + と思います (adouci)."],
  ["c4","co","cn","n","〜ないほうがいい","{A}ないほうがいい","Forme ない (jamais なかった) + ほうがいい."],
  ["c5","co","cn","p","〜ないほうがいいです","{A}ないほうがいいです","Forme ない (jamais なかった) + ほうがいいです."],
  ["d1","de","dp","p","〜てください","{TE}ください","Forme て + ください.","Veuillez {fr_vous}."],
  ["d2","de","dn","p","〜ないでください","{A}ないでください","Forme ない + で + ください (ないで, jamais なくて).","Veuillez ne pas {fr_vous}."],
  ["d3","de","dp","pp","〜てくださいませんか","{TE}くださいませんか","Forme て + くださいませんか.","Pourriez-vous {fr_vous} ?"],
  ["d4","de","dp","pp","〜てくれませんか","{TE}くれませんか","Forme て + くれませんか.","Pourriez-vous {fr_vous} ?"],
  ["d5","de","dp","pp","〜てもらえませんか","{TE}もらえませんか","Forme て + もらえませんか.","Pourriez-vous {fr_vous} ?"],
  ["d6","de","dp","f","〜て","{TE}","Forme て seule.","Tu veux bien {fr_tu} ? (demande à un ami)"],
  ["d7","de","dp","f","〜てくれる？","{TE}くれる","Forme て + くれる.","Tu veux bien {fr_tu} ? (demande à un ami)"],
  ["d8","de","dn","f","〜ないで","{A}ないで","Forme ない + で.","S'il te plaît, évite {de_fr_tu}. (demande à un ami de ne pas le faire)"]
],

// autres formes justes acceptées en mode « forme masquée »
variantes:{
  "ob-f":["{A}なきゃいけない","{A}なくちゃいけない","{A}ないといけない","{A}なきゃだめ","{A}なくちゃだめ","{A}ないとだめ","{A}なきゃならない","{A}なくちゃならない"],
  "ob-n":["{A}ないといけない"],
  "ob-p":["{A}ないといけません","{A}なきゃいけません","{A}なくちゃいけません"],
  "in-n":["{TE}はだめだ","{TE}はだめ"],
  "in-p":["{TE}はなりません","{TE}はだめです"],
  "in-f":["{CH}だめだ","{CH}いけません","{CH}ならない","{TE}はだめ"],
  "pe-n":["{TE}もかまわない"],
  "pe-p":["{TE}もだいじょうぶです","{TE}も[大丈夫|だいじょうぶ]です"],
  "pa-p":["{TE}もよろしいですか","{TE}もかまいませんか","{TE}もよろしいでしょうか"],
  "nn-n":["{A}なくてもかまわない"],
  "nn-p":["{A}なくてもだいじょうぶです","{A}なくても[大丈夫|だいじょうぶ]です"],
  "cp-p":["{TA}ほうがいいと[思|おも]いますよ","{TA}ほうがいいかもしれません"],
  "cn-p":["{A}ないほうがいいと[思|おも]います","{A}ないほうがいいかもしれません"],
  "dp-pp":["{TE}いただけませんか","{TE}くださいますか","{TE}もらえますか","{TE}くれますか"],
  "dp-f":["{TE}くれない","{TE}ちょうだい","{TE}くれ"],
  "dn-f":["{A}ないでくれる","{A}ないでくれない"]
},

// [id, thème, de, vers, construction, consigne, options] ; regle : jeton dont la règle est rappelée dans l'indice ;
// series : poids dans la série du thème et dans le mur, réglés pour sortir aussi souvent que dans l'ancienne page (8 %)
transformations:[
  ["k1","ob","{A}なければ","{A}なきゃ","ければ devient きゃ : なければ → なきゃ.",void 0,{cell:"ob|f",regle:"A",series:{ob:.55,all:1.15}}],
  ["k2","ob","{A}なくては","{A}なくちゃ","ては devient ちゃ : なくては → なくちゃ.",void 0,{cell:"ob|f",regle:"A",series:{ob:.55,all:1.15}}],
  ["k3","in","{TE}はいけない","{CH}いけない","ては devient ちゃ, では devient じゃ.",void 0,{cell:"in|f",regle:"TE",series:{in:.23,all:1.15}}],
  ["k4","in","{TE}はだめ","{CH}だめ","ては devient ちゃ, では devient じゃ.",void 0,{cell:"in|f",regle:"TE",series:{in:.23,all:1.15}}]
],

// QCM rédigés : [id, thème, question, [bonne, fausses…], rappel, options] ; cell = case de la carte « sens|registre »
qcm:[
  // ---- obligation
  ["h-ob1","ob","Dans le règlement écrit d'une école, quelle forme attend-on ?",["[学生|がくせい]は[毎日|まいにち][学校|がっこう]に[来|こ]なければならない。","[学生|がくせい]は[毎日|まいにち][学校|がっこう]に[来|こ]なきゃ。","[学生|がくせい]は[毎日|まいにち][学校|がっこう]に[来|こ]ないと。","[学生|がくせい]は[毎日|まいにち][学校|がっこう]に[来|き]たほうがいい。"],"ならない exprime une règle objective et appartient au registre écrit. なきゃ et ないと sont familiers, たほうがいい n'est qu'un conseil.",{cell:"ob|n"}],
  ["h-ob2","ob","Tu vois l'heure et tu te dis à toi-même : « Ah, faut que j'y aille ! »",["あ、もう[行|い]かなきゃ！","もう[行|い]かなければなりません。","もう[行|い]ってもいい。","もう[行|い]かなくてもいい。"],"Pour soi-même ou entre proches, on contracte : なきゃ, なくちゃ, ないと.",{cell:"ob|f"}],
  ["h-ob3","ob","なきゃ est la contraction de…",["なければ","なくては","なくても","ないで"],"ければ → きゃ. Donc なければ → なきゃ.",{cell:"ob|f"}],
  ["h-ob4","ob","なくちゃ est la contraction de…",["なくては","なければ","なくても","ないと"],"ては → ちゃ. Donc なくては → なくちゃ.",{cell:"ob|f"}],
  ["h-ob5","ob","À ton chef, à l'oral : « Je dois rentrer tôt aujourd'hui. »",["[今日|きょう]は[早|はや]く[帰|かえ]らなければいけません。","[今日|きょう]は[早|はや]く[帰|かえ]らなきゃ。","[今日|きょう]は[早|はや]く[帰|かえ]らなくちゃ。","[今日|きょう]は[早|はや]く[帰|かえ]ってはいけません。"],"Avec un supérieur : forme complète et polie, なければいけません. La dernière phrase est une interdiction.",{cell:"ob|p"}],
  ["h-ob6","ob","Une de ces phrases est fausse. Laquelle ?",["[食|た]べないければならない。","[食|た]べなければならない。","[食|た]べなくてはいけない。","[食|た]べなきゃ。"],"On remplace ない par なければ, on ne l'ajoute pas après : 食べない → 食べなければ.",{cell:"ob|n"}],
  ["h-ob7","ob","「[早|はや]く[帰|かえ]らないと。」 Qu'est-ce qui est sous-entendu à la fin ?",["いけない : il faut que je rentre vite","いい : je peux rentrer vite","ください : rentre vite, s'il te plaît","ほうがいい : il vaut mieux rentrer vite"],"ないと = « si je ne … pas », et la suite いけない reste en l'air. C'est une obligation familière.",{cell:"ob|f"}],
  ["h-ob8","ob","Le contraire de 「[行|い]かなければならない」 (il faut y aller) est…",["[行|い]かなくてもいい : pas besoin d'y aller","[行|い]ってはいけない : interdit d'y aller","[行|い]かないほうがいい : mieux vaut ne pas y aller","[行|い]かないでください : n'y allez pas"],"Le contraire de l'obligation, c'est l'absence d'obligation : なくてもいい.",{cell:"nn|n"}],
  ["h-ob9","ob","Choisir ならない plutôt que いけない donne quelle nuance ?",["Plus objectif et plus écrit : lois, règles, vérités générales","Plus familier, entre amis","Plus doux, proche du conseil","Réservé aux enfants"],"ならない : règle valable pour tous, registre écrit. いけない : plus personnel et plus oral.",{cell:"ob|n"}],
  ["h-ob10","ob","« Il faut faire » avec する :",["しなければならない","すなければならない","しらなければならない","さなければならない"],"する → しない, donc しなければならない.",{cell:"ob|n"}],
  ["h-ob11","ob","« Il faut venir » avec 来る (en kana) :",["こなければいけない","きなければいけない","くなければいけない","こらなければいけない"],"来る → こない, donc こなければいけない. き sert pour きて et きた.",{cell:"ob|n"}],
  ["h-ob12","ob","帰る est du groupe 1 malgré son る. « Faut que je rentre » :",["かえらなきゃ","かえなきゃ","かえりなきゃ","かえってなきゃ"],"Groupe 1 : る → らない. 帰らない → 帰らなきゃ.",{cell:"ob|f"}],
  ["h-ob13","ob","Dans un mail professionnel, quelle forme faut-il éviter ?",["[出|だ]さなくちゃ。","[出|だ]さなければなりません。","[出|だ]さなくてはいけません。","[出|だ]さなければいけません。"],"なくちゃ et なきゃ sont des contractions orales familières.",{cell:"ob|f"}],
  ["h-ob14","ob","「[明日|あした]も[来|こ]なければいけませんか。」 Réponds : « Non, pas besoin. »",["いいえ、[来|こ]なくてもいいです。","いいえ、[来|き]てはいけません。","いいえ、[来|こ]ないでください。","いいえ、[来|こ]ないほうがいいです。"],"« Pas besoin » = なくてもいい. てはいけません voudrait dire « il est interdit de venir ».",{cell:"nn|p"}],
  ["h-ob15","ob","Laquelle de ces phrases veut dire « il faut » ?",["[薬|くすり]を[飲|の]まなくてはいけない。","[薬|くすり]を[飲|の]まなくてもいい。","[薬|くすり]を[飲|の]んではいけない。","[薬|くすり]を[飲|の]まないほうがいい。"],"なくて + は + いけない = il faut. なくて + も + いい = pas besoin. て + は + いけない = interdit.",{cell:"ob|n"}],
  // ---- interdiction
  ["h-in1","in","Sur un panneau au bord d'un étang :",["ここで[泳|およ]いではいけません。","ここで[泳|およ]いじゃだめ。","ここで[泳|およ]がないほうがいいよ。","ここで[泳|およ]がなくてもいいです。"],"Un panneau énonce une règle : てはいけません. じゃだめ est familier.",{cell:"in|p"}],
  ["h-in2","in","Une mère à son enfant : « Tu ne manges pas encore ! »",["まだ[食|た]べちゃだめ！","まだ[食|た]べてはなりません。","まだ[食|た]べなくてもいいです。","まだ[食|た]べなきゃ！"],"Parent à enfant : ちゃだめ. てはならない est du registre écrit.",{cell:"in|f"}],
  ["h-in3","in","Contraction de 飲んではいけない :",["のんじゃいけない","のんちゃいけない","のんでちゃいけない","のじゃいけない"],"では → じゃ. 飲んで + は → 飲んじゃ.",{cell:"in|f"}],
  ["h-in4","in","Contraction de 書いてはいけない :",["かいちゃいけない","かいじゃいけない","かいてちゃいけない","かちゃいけない"],"ては → ちゃ. 書いて + は → 書いちゃ.",{cell:"in|f"}],
  ["h-in5","in","Tu veux demander à un client de ne pas fumer ici. Le plus adapté :",["ここでたばこを[吸|す]わないでください。","ここでたばこを[吸|す]ってはいけません。","ここでたばこを[吸|す]っちゃだめ。","ここでたばこを[吸|す]わなくてもいいです。"],"Face à un client, on demande (ないでください) plutôt que d'interdire (てはいけません), qui sonne comme un reproche.",{cell:"dn|p"}],
  ["h-in6","in","「うそをついてはならない。」 Où lit-on plutôt cette forme ?",["Dans un texte écrit, une règle, un précepte moral","Entre amis au café","D'un parent à un petit enfant","Dans une demande à un client"],"てはならない : registre écrit et formel, règles générales.",{cell:"in|n"}],
  ["h-in7","in","Une de ces phrases est fausse. Laquelle ?",["[入|はい]るてはいけません。","[入|はい]ってはいけません。","[入|はい]っちゃいけない。","[入|はい]ってはだめです。"],"L'interdiction part de la forme て : 入る → 入って + はいけません.",{cell:"in|p"}],
  ["h-in8","in","Au musée : 「ここで[写真|しゃしん]を[撮|と]ってもいいですか。」 Le gardien refuse fermement :",["いいえ、[撮|と]ってはいけません。","いいえ、[撮|と]らなくてもいいです。","はい、どうぞ。","いいえ、[撮|と]らなければなりません。"],"Refus ferme d'une permission : てはいけません.",{cell:"in|p"}],
  ["h-in9","in","Même question, mais tu refuses poliment et en douceur :",["すみません、ここではちょっと…。","だめ！","[撮|と]らなくてもいいです。","[撮|と]ったほうがいいです。"],"Le refus poli reste vague : すみません、ちょっと…",{cell:"pa|p"}],
  ["h-in10","in","Dire てはいけません à un supérieur sonne…",["comme un reproche ou un ordre : à éviter","très respectueux","familier et amical","comme une demande de permission"],"てはいけません énonce une règle d'en haut. Vers un supérieur, on préfère ないでください ou une tournure plus douce.",{cell:"in|p"}],
  ["h-in11","in","Que veut dire 「[行|い]かなくてはいけない」 ?",["Il faut y aller","Il est interdit d'y aller","Pas besoin d'y aller","Il vaut mieux ne pas y aller"],"Forme ない + くては + いけない = obligation. L'interdiction part de la forme て : 行ってはいけない.",{cell:"ob|n"}],
  ["h-in12","in","Que veut dire 「[行|い]ってはいけない」 ?",["Il est interdit d'y aller","Il faut y aller","Pas besoin d'y aller","On peut y aller"],"Forme て + は + いけない = interdiction.",{cell:"in|n"}],
  ["h-in13","in","Interdiction familière avec 遊ぶ :",["あそんじゃだめ","あそんちゃだめ","あそびちゃだめ","あそばじゃだめ"],"遊ぶ → 遊んで. では → じゃ, donc 遊んじゃだめ.",{cell:"in|f"}],
  // ---- permission et « pas besoin »
  ["h-pe1","pe","Tu frappes au bureau du professeur : « Puis-je entrer ? »",["[入|はい]ってもいいですか。","[入|はい]ってもいい？","[入|はい]らなくてもいいですか。","[入|はい]ってください。"],"Permission demandée poliment : てもいいですか. てください serait une demande adressée au professeur.",{cell:"pa|p"}],
  ["h-pe2","pe","À un ami, devant un gâteau : « Je peux manger ça ? »",["これ、[食|た]べてもいい？","これ、[食|た]べてもかまいませんか。","これ、[食|た]べなくてもいい？","これ、[食|た]べなきゃ？"],"Entre amis : てもいい？ avec intonation montante.",{cell:"pa|f"}],
  ["h-pe3","pe","「ここに[座|すわ]ってもいいですか。」 Tu acceptes :",["はい、どうぞ。","はい、[座|すわ]らなくてもいいです。","はい、[座|すわ]ってはいけません。","いいえ、どうぞ。"],"Accepter : はい、どうぞ ou はい、いいですよ.",{cell:"pa|p"}],
  ["h-pe4","pe","「えんぴつで[書|か]いてもかまいません。」 Sens et registre :",["« Vous pouvez écrire au crayon », formel","« Vous devez écrire au crayon », formel","« N'écrivez pas au crayon », poli","« Tu peux écrire au crayon », familier"],"てもかまいません = « cela ne dérange pas que… », permission en registre formel.",{cell:"pe|p"}],
  ["h-pe5","pe","« Pas besoin de vous dépêcher. » (poli)",["[急|いそ]がなくてもいいです。","[急|いそ]いでもいいです。","[急|いそ]いではいけません。","[急|いそ]がないでください。"],"Pas besoin = forme ない → なくて + もいい.",{cell:"nn|p"}],
  ["h-pe6","pe","Différence entre 「[来|こ]なくてもいいです」 et 「[来|こ]ないでください」 ?",["La première laisse libre (pas nécessaire), la seconde demande de ne pas venir","Aucune différence","La première est une interdiction","La seconde est plus familière"],"なくてもいい enlève l'obligation. ないでください demande de s'abstenir.",{cell:"nn|p"}],
  ["h-pe7","pe","Une de ces phrases est fausse. Laquelle ?",["[飲|の]まなくてはいい。","[飲|の]まなくてもいい。","[飲|の]んでもいい。","[飲|の]んでもかまいません。"],"« Pas besoin » se dit なくて + も + いい. なくては appelle いけない (obligation).",{cell:"nn|n"}],
  ["h-pe8","pe","Sens littéral de 「[食|た]べてもいい」 :",["« même si tu manges, c'est bien »","« si tu ne manges pas, ça ne va pas »","« le côté où tu as mangé est bien »","« si tu manges, ça ne va pas »"],"て + も = « même si ». Les autres : なければいけない, たほうがいい, てはいけない.",{cell:"pe|n"}],
  ["h-pe9","pe","Le médecin : « Vous pouvez prendre un bain ce soir. »",["[今晩|こんばん]、おふろに[入|はい]ってもいいですよ。","[今晩|こんばん]、おふろに[入|はい]らなければなりません。","[今晩|こんばん]、おふろに[入|はい]ってはいけません。","[今晩|こんばん]、おふろに[入|はい]らなくてもいいですよ。"],"Permission donnée : てもいいです(よ).",{cell:"pe|p"}],
  ["h-pe10","pe","「[高|たか]くてもいいです。」 veut dire :",["Ça peut être cher, ça ne me dérange pas","Ça doit être cher","Ce n'est pas cher","Il vaut mieux que ce soit cher"],"Adjectif en い : い → くて + もいい.",{cell:"pe|p"}],
  ["h-pe11","pe","「[窓|まど]を[開|あ]けてもいいですか。」 Tu refuses poliment :",["すみません、ちょっと…。","はい、[開|あ]けてはいけません。","いいえ、どうぞ。","はい、[開|あ]けなければなりません。"],"Le refus poli reste flou : すみません、ちょっと…",{cell:"pa|p"}],
  // ---- conseil
  ["h-co1","co","« Tu ferais mieux de ne pas boire. » Quelle phrase est correcte ?",["[飲|の]まないほうがいい。","[飲|の]まなかったほうがいい。","[飲|の]んだないほうがいい。","[飲|の]まなくほうがいい。"],"Conseil négatif : forme ない au présent + ほうがいい. Jamais なかった.",{cell:"cn|n"}],
  ["h-co2","co","Quel conseil positif est correct ?",["[薬|くすり]を[飲|の]んだほうがいいですよ。","[薬|くすり]を[飲|の]んでほうがいいですよ。","[薬|くすり]を[飲|の]みたほうがいいですよ。","[薬|くすり]を[飲|の]まだほうがいいですよ。"],"Conseil positif : forme た. 飲む → 飲んだ.",{cell:"cp|p"}],
  ["h-co3","co","Ton chef a l'air malade. Tu lui conseilles de rentrer, en adoucissant :",["[早|はや]く[帰|かえ]ったほうがいいと[思|おも]います。","[早|はや]く[帰|かえ]ったほうがいいよ。","[早|はや]く[帰|かえ]らなければなりません。","[早|はや]く[帰|かえ]って。"],"Avec un supérieur, と思います adoucit le conseil.",{cell:"cp|p"}],
  ["h-co4","co","たほうがいい sous-entend souvent…",["« sinon, tu risques un problème » : c'est un conseil appuyé","une obligation légale","une permission","un simple souhait personnel"],"C'est un conseil assez fort, d'où le besoin de l'adoucir vers un supérieur.",{cell:"cp|n"}],
  ["h-co5","co","Un ami a de la fièvre. Tu lui dis :",["[病院|びょういん]に[行|い]ったほうがいいよ。","[病院|びょういん]に[行|い]ってもいいですか。","[病院|びょういん]に[行|い]ってはいけないよ。","[病院|びょういん]に[行|い]かなくてもかまいません。"],"Conseil d'ami : たほうがいいよ.",{cell:"cp|n"}],
  ["h-co6","co","Pourquoi la forme た, alors qu'on parle de l'avenir ?",["La construction est figée : た n'exprime pas le passé ici","Parce que le conseil porte sur une action passée","C'est une erreur, il faut la forme dictionnaire","Parce que ほう est un nom au passé"],"たほうがいい est une construction figée du conseil.",{cell:"cp|n"}],
  ["h-co7","co","« Tu ferais mieux de dormir » avec 寝る :",["ねたほうがいい","ねったほうがいい","ねるたほうがいい","ねてほうがいい"],"寝る est du groupe 2 : 寝た.",{cell:"cp|n"}],
  ["h-co8","co","「[早|はや]く[寝|ね]たほうがいいですよ。」 C'est…",["un conseil : l'autre reste libre","une obligation","une demande","une permission"],"たほうがいい conseille. L'obligation serait なければいけません, la demande てください.",{cell:"cp|p"}],
  ["h-co9","co","Le conseil le plus adouci :",["[休|やす]んだほうがいいかもしれません。","[休|やす]んだほうがいい。","[休|やす]まなければならない。","[休|やす]んでください。"],"かもしれません = « peut-être » : le conseil devient une simple suggestion.",{cell:"cp|p"}],
  ["h-co10","co","« Il vaut mieux ne pas le faire » avec する :",["しないほうがいい","しなかったほうがいい","せないほうがいい","したないほうがいい"],"する → しない + ほうがいい.",{cell:"cn|n"}],
  ["h-co11","co","« Il vaut mieux ne pas manger trop de sucreries. »",["あまいものをあまり[食|た]べないほうがいいです。","あまいものをあまり[食|た]べなくてもいいです。","あまいものをあまり[食|た]べてはなりません。","あまいものをあまり[食|た]べないでください。"],"« Il vaut mieux ne pas » = ないほうがいい. Les autres : pas besoin, interdiction écrite, demande.",{cell:"cn|p"}],
  // ---- demande
  ["h-de1","de","« De l'eau, s'il vous plaît. »",["[水|みず]をください。","[水|みず]をしてください。","[水|みず]がください。","[水|みず]てください。"],"Demander un objet : nom + をください.",{cell:"dp|p"}],
  ["h-de2","de","Au travail, tu demandes un service à ton chef :",["ちょっと[見|み]てくださいませんか。","ちょっと[見|み]て。","ちょっと[見|み]なさい。","ちょっと[見|み]てはいけません。"],"Vers un supérieur : question négative, てくださいませんか. なさい est un ordre.",{cell:"dp|pp"}],
  ["h-de3","de","てください est-il toujours assez poli ?",["Poli dans la forme mais direct, comme une consigne. Pour un vrai service, on adoucit","Oui, c'est la forme la plus polie qui existe","Non, c'est familier","Non, c'est réservé à l'écrit"],"てください convient aux consignes. Pour une faveur : てくださいませんか, てもらえませんか.",{cell:"dp|p"}],
  ["h-de4","de","À un ami : « Attends un peu. »",["ちょっと[待|ま]って。","ちょっと[待|ま]ってくださいませんか。","ちょっと[待|ま]たないで。","ちょっと[待|ま]ってもいい。"],"Entre amis, la forme て seule suffit.",{cell:"dp|f"}],
  ["h-de5","de","À un proche : « N'oublie pas. »",["[忘|わす]れないで。","[忘|わす]れなくて。","[忘|わす]れてないで。","[忘|わす]れないて。"],"Demande négative familière : forme ない + で.",{cell:"dn|f"}],
  ["h-de6","de","Une de ces phrases est fausse. Laquelle ?",["ここで[話|はな]さなくてください。","ここで[話|はな]さないでください。","ここで[話|はな]してください。","ここで[話|はな]さないで。"],"Demande négative : ないでください. なくてください n'existe pas.",{cell:"dn|p"}],
  ["h-de7","de","Du plus familier au plus poli :",["[待|ま]って → [待|ま]ってください → [待|ま]ってくださいませんか","[待|ま]ってください → [待|ま]って → [待|ま]ってくださいませんか","[待|ま]ってくださいませんか → [待|ま]ってください → [待|ま]って","[待|ま]って → [待|ま]ってくださいませんか → [待|ま]ってください"],"Plus la forme est longue et interrogative, plus elle est polie.",{cell:"dp|pp"}],
  ["h-de8","de","« Lisez, s'il vous plaît » avec 読む :",["よんでください","よみてください","よんてください","よむください"],"読む → 読んで (む → んで) + ください.",{cell:"dp|p"}],
  ["h-de9","de","てくれませんか comparé à てください :",["Plus doux : c'est une faveur demandée, l'autre peut refuser","Identique","Plus autoritaire","C'est une interdiction"],"La question négative laisse le choix, donc elle est plus polie.",{cell:"dp|pp"}],
  ["h-de10","de","「すみません、もう[一度|いちど][言|い]ってください。」 Dans quelle situation ?",["Tu n'as pas compris et tu demandes de répéter","Tu interdis à quelqu'un de parler","Tu conseilles à quelqu'un de répéter","Tu demandes la permission de parler"],"もう一度 = encore une fois. 言ってください = dites, s'il vous plaît.",{cell:"dp|p"}],
  ["h-de11","de","Tu demandes à un inconnu de te prendre en photo :",["すみません、[写真|しゃしん]を[撮|と]ってもらえませんか。","[写真|しゃしん]を[撮|と]って。","[写真|しゃしん]を[撮|と]ってもいいですか。","[写真|しゃしん]を[撮|と]ったほうがいいですよ。"],"てもらえませんか = pourriez-vous… pour moi ? 撮ってもいいですか demanderait la permission de prendre toi-même la photo.",{cell:"dp|pp"}],
  ["h-de12","de","Qui ouvre la fenêtre ? 「[窓|まど]を[開|あ]けてもいいですか」 puis 「[窓|まど]を[開|あ]けてください」",["Première phrase : moi. Seconde : toi","Première phrase : toi. Seconde : moi","Moi dans les deux cas","Toi dans les deux cas"],"てもいいですか : je demande la permission de le faire. てください : je te demande de le faire.",{cell:"pa|p"}],
  // ---- mélange
  ["h-mx1","mx","Le médecin : « Vous ne devez pas boire d'alcool ce soir. »",["[今晩|こんばん]、お[酒|さけ]を[飲|の]んではいけません。","[今晩|こんばん]、お[酒|さけ]を[飲|の]まなくてもいいです。","[今晩|こんばん]、お[酒|さけ]を[飲|の]んだほうがいいです。","[今晩|こんばん]、お[酒|さけ]を[飲|の]んでください。"],"Interdiction : forme て + はいけません.",{cell:"in|p"}],
  ["h-mx2","mx","À un ami : « Tu n'es pas obligé de tout manger. »",["[全部|ぜんぶ][食|た]べなくてもいいよ。","[全部|ぜんぶ][食|た]べちゃだめだよ。","[全部|ぜんぶ][食|た]べなきゃ。","[全部|ぜんぶ][食|た]べないで。"],"Pas obligé = なくてもいい.",{cell:"nn|n"}],
  ["h-mx3","mx","Laquelle laisse le plus de liberté à l'autre ?",["[寝|ね]たほうがいいですよ。","[寝|ね]なければいけません。","[寝|ね]てください。","[寝|ね]てはいけません。"],"Le conseil laisse libre. L'obligation et la demande attendent qu'on obéisse.",{cell:"cp|p"}],
  ["h-mx4","mx","Associe correctement :",["[書|か]かなくてはいけない = il faut écrire ; [書|か]かなくてもいい = pas besoin d'écrire","[書|か]かなくてはいけない = pas besoin d'écrire ; [書|か]かなくてもいい = il faut écrire","Les deux veulent dire « il faut écrire »","Les deux veulent dire « pas besoin d'écrire »"],"は + いけない = il faut. も + いい = pas besoin.",{cell:"ob|n"}],
  ["h-mx5","mx","Laquelle de ces idées ne part pas de la forme て ?",["Le conseil (たほうがいい)","L'interdiction (てはいけない)","La permission (てもいい)","La demande (てください)"],"Le conseil positif part de la forme た.",{cell:"cp|n"}],
  ["h-mx6","mx","Quelles idées partent de la forme ない ?",["Obligation, « pas besoin », conseil négatif, demande négative","Interdiction et permission","Conseil positif et demande","Seulement l'obligation"],"なければ…, なくてもいい, ないほうがいい, ないでください.",{cell:"ob|n"}],
  ["h-mx7","mx","À la bibliothèque, un employé s'adresse à un lecteur qui téléphone :",["すみません、ここで[電話|でんわ]をしないでください。","ここで[電話|でんわ]をしちゃだめ！","ここで[電話|でんわ]をしなくてもいいです。","ここで[電話|でんわ]をしたほうがいいです。"],"Vers un usager, on demande poliment : ないでください.",{cell:"dn|p"}],
  ["h-mx8","mx","「この[薬|くすり]は[毎日|まいにち][飲|の]まなければなりませんか。」 « Oui, il le faut. »",["はい、[毎日|まいにち][飲|の]まなければなりません。","はい、[飲|の]んでもいいです。","はい、[飲|の]まなくてもいいです。","はい、[飲|の]んではいけません。"],"On reprend l'obligation : なければなりません.",{cell:"ob|p"}],
  ["h-mx9","mx","Trouve l'intrus (registre) :",["[行|い]かなければなりません","[行|い]かなきゃ","[行|い]かなくちゃ","[行|い]かないと"],"Les trois autres sont familières. なければなりません est poli et formel.",{cell:"ob|p"}],
  ["h-mx10","mx","「くつを[脱|ぬ]がなくてもいいですか。」 veut dire :",["Est-ce que je peux garder mes chaussures ?","Est-ce que je peux enlever mes chaussures ?","Est-ce que je dois enlever mes chaussures ?","Est-il interdit d'enlever ses chaussures ?"],"なくてもいいですか = « est-ce que ça va si je ne … pas ? »",{cell:"nn|p"}],
  ["h-mx11","mx","À un ami : « Tu ne dois le dire à personne. »",["だれにも[言|い]っちゃだめだよ。","だれにも[言|い]わなくてもいいよ。","だれにも[言|い]わなきゃ。","だれにも[言|い]ったほうがいいよ。"],"Interdiction familière : ちゃだめ.",{cell:"in|f"}],
  ["h-mx12","mx","« Dois-je écrire en kanji ? » (poli)",["[漢字|かんじ]で[書|か]かなければいけませんか。","[漢字|かんじ]で[書|か]いてもいいですか。","[漢字|かんじ]で[書|か]いてはいけませんか。","[漢字|かんじ]で[書|か]かなくてもいいですか。"],"« Dois-je » = obligation en question : なければいけませんか.",{cell:"ob|p"}]
],

// [id, thème, sens, [morceaux], options]
ordre:[
  ["r1","ob","Je dois me lever tôt demain.",["[明日|あした]は","[早|はや]く[起|お]き","なければ","なりません"],{cell:"ob|p"}],
  ["r2","ob","Faut que je fasse mes devoirs.",["[宿題|しゅくだい]を","し","なく","ちゃ"],{cell:"ob|f"}],
  ["r3","in","Il est interdit de prendre des photos ici.",["ここで[写真|しゃしん]を","[撮|と]って","は","いけません"],{cell:"in|p"}],
  ["r4","in","Tu ne manges pas encore !",["まだ","[食|た]べ","ちゃ","だめ"],{cell:"in|f"}],
  ["r5","pe","Puis-je m'asseoir ici ?",["ここに","[座|すわ]って","も","いい","ですか"],{cell:"pa|p"}],
  ["r6","pe","Tu n'as pas besoin de venir demain.",["[明日|あした]は","[来|こ]","なくて","も","いいです"],{cell:"nn|p"}],
  ["r7","co","Tu ferais mieux de prendre un médicament.",["[薬|くすり]を","[飲|の]んだ","ほうが","いい","ですよ"],{cell:"cp|p"}],
  ["r8","co","Il vaut mieux ne pas trop boire d'alcool.",["お[酒|さけ]をあまり","[飲|の]ま","ない","ほうが","いいです"],{cell:"cn|p"}],
  ["r9","de","Répétez encore une fois, s'il vous plaît.",["もう[一度|いちど]","[言|い]って","くだ","さい"],{cell:"dp|p"}],
  ["r10","de","Ne fumez pas ici, s'il vous plaît.",["ここでたばこを","[吸|す]わ","ないで","ください"],{cell:"dn|p"}],
  ["r11","de","Pourriez-vous m'aider un peu ?",["ちょっと","[手伝|てつだ]って","ください","ません","か"],{cell:"dp|pp"}],
  ["r12","ob","Il faut étudier le japonais tous les jours.",["[毎日|まいにち][日本語|にほんご]を","[勉強|べんきょう]し","なくては","いけない"],{cell:"ob|n"}],
  ["r13","in","On ne doit pas mentir.",["うそを","ついて","は","ならない"],{cell:"in|n"}],
  ["r14","pe","Vous pouvez écrire au crayon.",["えんぴつで","[書|か]いて","も","かまいません"],{cell:"pe|p"}],
  ["r15","co","Je pense que vous feriez mieux de rentrer tôt.",["[早|はや]く","[帰|かえ]った","ほうが","いいと","[思|おも]います"],{cell:"cp|p"}],
  ["r16","mx","Je dois rentrer avant dix heures.",["[十時|じゅうじ]までに","[帰|かえ]ら","なきゃ","いけない"],{cell:"ob|f"}],
  ["r17","de","N'entre pas dans ma chambre.",["[私|わたし]の[部屋|へや]に","[入|はい]ら","ないで"],{cell:"dn|f"}],
  ["r18","pe","Pas besoin de te dépêcher.",["[急|いそ]が","なくて","も","いい","よ"],{cell:"nn|n"}]
],

// erreurs reconnues dans les réponses écrites
pieges:[
  ["なかったほうが","Le conseil négatif garde la forme ない au présent : ないほうがいい, jamais なかったほうがいい."],
  ["なくてください","La demande négative se fait avec ないで : ないでください. なくてください n'existe pas."]
],

carte:{lignes:"fn",colonnes:"reg"},

// les genres d'exercices d'origine, dans les mêmes proportions à 2 points près (séries et mur mélangé) : ni « forme correcte »,
// ni retour au dictionnaire
genres:{forme:0,retour:0,sens:.4,prod:.4,registre:.2,transformation:1},
dosage:{
  all:{ecrire:.68,qcm:.24,ordre:.07},
  qcm:{qcm:.85,ordre:.15}
}

};
