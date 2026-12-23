// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

"use strict";
/* Langue de la page conjugaison-n5, commune à la page elle-même (app.js) et à son entraînement de rapidité
   (rapidite.js, page conjugaison-n5-rapidite) : verbes, familles, formes, conjugaison et diagnostic des erreurs.
   Script classique inclus AVANT app.js ou rapidite.js : ses constantes et fonctions sont globales. */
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
if(typeof module!=="undefined") module.exports={VERBS,FORMS,FORM,CLS,CL,conjV,conj,parts,kana,kanji,norm,clean,matcher,diagConj,howTo,alts,rb,N5};
