// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* =====================================================================
   Données de la page « Conjugaison : godan, ない, て, passé » (N5).
   Verbes, formes et règles : langue.js, partagé avec l'entraînement de rapidité. Ici : QCM et phrases rédigés, et les
   générateurs, un par case « famille × forme ».

   Compétences (gardées dans les sauvegardes depuis l'origine : ne jamais les renommer) :
     te:ku      forme て d'un godan en く, à écrire ou à choisir : c'est la case de la carte de maîtrise
     rev:ku     retrouver le dictionnaire d'un verbe de cette famille
     grp:ku     dire à quelle famille appartient le verbe
     h-…, r…    QCM rédigé, phrase à remettre en ordre
   ===================================================================== */
import {kana,kanji} from "../../moteur/texte.js";
import {VERBS,FORMS,FORM,HEADS,CLS,CL,CW,HOMO,FINALES,conjV,alts,diagConj,howTo,revRule} from "./langue.js";

const PASSE=new Set(["ta","nakatta","mashita","masendeshita"]),NEGATION=new Set(["nai","masen"]);
const REMONTER=["te","ta","nai","masu"]; // formes dont on fait retrouver le dictionnaire
const mot=(O,V)=>O.jp(V.v)+' <span class="fr">('+V.fr+")</span>";
const exemples=V=>["nai","masu","te"].map(f=>conjV(V,f)).join(", ");

// thème affiché sur un exercice du mur
const theme=(cls,f)=>cls==="r2"?"fx":f==="te"?"te":NEGATION.has(f)?"na":PASSE.has(f)?"pa":"gd";
// séries qui tirent une case, avec leur poids : celle de la forme, celle de la famille (les faux ichidan y comptent double)
function series(cls,f){
  const s={all:1};
  if(NEGATION.has(f)) s.na=1;
  if(f==="te") s.te=1;
  if(PASSE.has(f)) s.pa=1;
  if(cls==="r2") s.fx=2;
  else if(cls==="ichi") s.fx=1;
  else if(cls!=="suru"&&cls!=="kuru") s.gd=1;
  return s;
}
// un verbe de la famille, si possible pas encore vu dans la série, selon son poids
function verbe(O,cls,deja){
  const tous=VERBS.filter(V=>V.cls===cls),libres=tous.filter(V=>!deja.has(V)),l=libres.length?libres:tous;
  let r=O.rnd(l.reduce((a,V)=>a+V.w,0));
  const V=l.find(V=>(r-=V.w)<0);deja.add(V);return V;
}

/* ---------- générateurs ---------- */
// écrire la forme, souvent dans un bout de phrase
function conjuguer(O,V,F){
  const f=F.id,hasard=p=>O.rnd(100)<p;let avant="",apres="";
  if(hasard(55)){
    avant=V.pre;
    if(PASSE.has(f)&&hasard(70)&&!/^\[(明日|毎日)/.test(avant)) avant="[昨日|きのう]、"+avant;
    if(f==="te"&&hasard(60)){const l=[V.post.includes("k")&&"ください",V.post.includes("i")&&"います"].filter(Boolean);if(l.length) apres=l[O.rnd(l.length)];}
    if(f==="nai"&&V.post.includes("d")&&hasard(35)) apres="でください";
    if(f==="ta"&&V.post.includes("h")&&hasard(25)) apres="ほうがいいです";
  }
  return {type:"champ",chips:[F.fr],forme:F.lab,avant,apres,
    q:"Mets "+mot(O,V)+" "+(apres&&f==="ta"?"à la forme た":F.to)+(apres?" devant "+O.jp(apres):"")+".",
    rep:[conjV(V,f)].concat(O.masque()?alts(V,f):[]),e:howTo(V,f),diag:n=>diagConj({V,f,pre:avant,post:apres},n)};
}
// formes fausses proposées avec la bonne : d'abord la confusion typique de la famille
function fausses(O,V,F){
  const lu=V.cls==="kuru"?kana:kanji,f=F.id,b=F.base,juste=lu(conjV(V,f)),l=[];
  const ajouter=x=>{const k=lu(x);if(k!==juste&&!l.some(o=>lu(o)===k)) l.push(x);};
  const irregulier={
    suru:{A:["す","さ","せ"],I:["す","さ","せ"],TE:["すて","さって","しって"],TA:["すた","さった","しった"]},
    kuru:{A:["[来|き]","[来|く]","[来|こ]ら"],I:["[来|こ]","[来|く]","[来|き]り"],TE:["[来|こ]て","[来|く]って","[来|き]って"],TA:["[来|こ]た","[来|く]った","[来|き]った"]}}[V.cls];
  if(irregulier){irregulier[b].forEach(x=>ajouter(V.stem+x+F.suf));return O.shuffle(l).slice(0,3);}
  if(V.cls==="ichi") ajouter(conjV(V,f,"g:る"));else if(V.end==="る") ajouter(conjV(V,f,"ichi"));
  if(V.cls==="iku"&&b[0]==="T") ajouter(conjV(V,f,"g:く"));
  if(V.cls==="aru"&&b==="A"){ajouter("あら"+F.suf);ajouter("あり"+F.suf);}
  const typiques=l.length,P=O.formes(V),autres=[...FINALES.map(e=>conjV(V,f,"g:"+e)),conjV(V,f,"ichi")];
  if(b==="A") autres.push(P.I+F.suf,V.v+F.suf);
  if(b==="I") autres.push(P.A+F.suf,V.v+F.suf);
  if(b[0]==="T") autres.push(P.I+(b==="TE"?"て":"た"));
  O.shuffle(autres).forEach(ajouter);
  return l.slice(0,typiques).concat(O.shuffle(l.slice(typiques))).slice(0,3);
}
function choisir(O,V,F){
  const ecrit=V.cls==="kuru"?kana:x=>x; // [来|く]る : les fautes ne se voient qu'à la lecture
  return {type:"qcm",q:"Quelle est la forme correcte : "+mot(O,V)+" "+F.to+" ?",o:[conjV(V,F.id),...fausses(O,V,F)].map(ecrit),e:howTo(V,F.id)};
}
function remonter(O,V,F){
  const aide=revRule(F.id)+" Ici, c'est "+CL[V.cls].long+".";
  return {type:"champ",chips:["forme du dictionnaire"],q:"Retrouve la forme du dictionnaire : "+O.jp(conjV(V,F.id))+' <span class="fr">('+V.fr+", "+F.fr+")</span>",
    rep:[V.v],e:revRule(F.id)+" Ici : "+V.v+" ("+V.fr+"), "+CL[V.cls].long+".",indice:aide,diag:()=>aide};
}
function reconnaitre(O,V){
  const rang=V.cls==="ichi"?1:V.cls==="suru"||V.cls==="kuru"?2:0;let e;
  if(V.cls==="r2") e=V.v+" finit en ‑iru/‑eru mais c'est un godan déguisé : "+exemples(V)+".";
  else if(V.cls==="ichi"){
    e="Vrai ichidan : on enlève る. "+exemples(V)+".";
    const jumeau=HOMO[kana(V.v)].find(W=>W.cls==="r2");
    if(jumeau) e+=" Ne le confonds pas avec "+jumeau.v+" ("+jumeau.fr+"), godan : "+exemples(jumeau)+".";
  }
  else if(V.cls==="ru") e="Finit en ‑aru, ‑uru ou ‑oru : toujours godan. "+exemples(V)+".";
  else if(rang===2) e="Irrégulier : "+exemples(V)+".";
  else e="Ne finit pas par る : toujours godan. "+exemples(V)+".";
  return {type:"qcm",q:"À quelle famille appartient "+mot(O,V)+" ?",o:["Godan (groupe 1)","Ichidan (groupe 2)","Irrégulier (する, 来る)"],ordreFixe:true,juste:rang,e};
}

const generateurs=[];
for(const {id:cls} of CLS) for(const F of FORMS){
  const f=F.id,commun={t:theme(cls,f),series:series(cls,f),poids:CW[cls]||1},cells=[cls+"|"+f];
  generateurs.push({...commun,id:f+":"+cls,cat:"ecrire",cells,fabrique:(O,deja)=>conjuguer(O,verbe(O,cls,deja),F)},
    {...commun,id:f+":"+cls,cat:"forme",cells,fabrique:(O,deja)=>choisir(O,verbe(O,cls,deja),F)});
  if(REMONTER.includes(f)) generateurs.push({...commun,id:"rev:"+cls,cat:"retour",fabrique:(O,deja)=>remonter(O,verbe(O,cls,deja),F)});
}
// reconnaître la famille : [famille, thème sur le mur, séries et poids]
for(const [cls,t,s] of [["r2","fx",{all:1,gd:1,fx:2}],["ichi","fx",{all:1,gd:1,fx:1}],["ru","gd",{all:1,gd:2}],["u","gd",{gd:1}],["ku","gd",{gd:1}],["su","gd",{gd:1}],["mu","gd",{gd:1}]]){
  const g={id:"grp:"+cls,t,series:s,fabrique:(O,deja)=>reconnaitre(O,verbe(O,cls,deja))};
  generateurs.push({...g,cat:"famille"});
  if(t==="fx") generateurs.push({...g,cat:"faux",series:{fx:s.fx}}); // la série des faux ichidan en pose deux
}

export default {

page:{
  id:"conjugaison-n5",   // clé de sauvegarde (n5-conjugaison-v1) : ne jamais la changer
  niveau:"N5",
  mur:40,
  libelleForme:"Terminaison demandée",
  libelles:{carteAxes:{fn:"familles",reg:"formes"}}
},

themes:[
  ["gd","Godan",1],
  ["fx","Faux ichidan",4],
  ["na","Négation",2],
  ["te","Forme て",3],
  ["pa","Passé",5]
],

// carte de maîtrise : familles de verbes × formes. Le niveau d'une case est celui de la compétence « forme:famille »
fonctions:Object.fromEntries(CLS.map(c=>[c.id,[c.short,c.long]])),
registres:HEADS,
carte:{lignes:"fn",colonnes:"reg",competence:(cls,f)=>f+":"+cls},

generateurs,
// part de chaque catégorie : ecrire et forme = la case, à écrire ou à choisir ; retour ; qcm = rédigés ; famille et faux
dosage:{
  all:{ecrire:.49,retour:.1,forme:.14,qcm:.14,famille:.07,faux:.09,ordre:.06},
  ecrire:{ecrire:.82,retour:.18},
  qcm:{forme:.4,qcm:.35,famille:.15,ordre:.1}
},

// [id, thème, question, [bonne réponse, puis les fausses], rappel]
qcm:[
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
  ["h-gd12","gd","Laquelle de ces formes ます vient d'un godan en る ?",["[帰|かえ]ります","[借|か]ります","[食|た]べます","[見|み]ます"],"帰る → 帰ります : る devient り. 借ります a aussi un り, mais il vient de 借りる, un ichidan : le り y est déjà dans le radical."],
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
],

// phrases à remettre en ordre : [id, thème, français, morceaux dans l'ordre]
ordre:[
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
]

};
