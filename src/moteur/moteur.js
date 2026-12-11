// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

"use strict";
/* =====================================================================
   Moteur des pages d'entraînement (site Astro, layout PageEntrainement).
   Ne pas modifier pour une leçon : tout le contenu vient de l'objet LECON
   de src/lecons/<page>/donnees.js.

   1. outils texte (furigana, comparaison des réponses, français)
   2. conjugaison (verbes, adjectifs, noms) et erreurs typiques
   3. fabriques d'exercices (gabarits, QCM, champs, ordre, situations…)
   4. progression (mémoire commune du site : src/moteur/memoire.js)
   5. tirage pondéré (ce qui est raté revient plus souvent)
   6. interface (tableau de bord, carte, séries, mur)
   ===================================================================== */

/* ---------- 1. outils texte ---------- */
const KANJI_N5="一二三四五六七八九十百千万円日月火水木金土年時分半間今先午前後毎何週上下左右中外東西南北人男女子父母友名大小高安新古長多少白行来食見聞読書話買出入立休会学校生本語電車駅道店社国山川天気雨飲";
const KANJI_N4="同事自発者地業方場員開手力問代明動京目通言理体田主題意不作用度強公持野以思家世正院心界教文元重近考画海売知集別物使品計死特私始朝運終台広住真有口町料工建空急止送切転研足究楽起着病質待試族銀早映親験英医仕去味写字答夜音注帰歌悪図室歩風紙黒花春赤青館屋色走秋夏習洋旅服夕借曜肉貸堂鳥飯勉冬昼茶弟牛魚兄犬妹姉漢";

function rb(s){return String(s).replace(/\[([^|\]]+)\|([^\]]+)\]/g,(m,b,r)=>{const ok=[...b].every(c=>KNOWN.includes(c)||!/[一-鿿々]/.test(c));return "<ruby"+(ok?' class="connu"':"")+">"+b+"<rt>"+r+"</rt></ruby>";});}
function kana(s){return String(s).replace(/\[([^|\]]+)\|([^\]]+)\]/g,"$2");}
function kanji(s){return String(s).replace(/\[([^|\]]+)\|([^\]]+)\]/g,"$1");}
const PONCT=/[\s。、．.,!！?？〜~「」『』（）()＿_・…]/g;
function clean(x){return String(x).replace(PONCT,"");}
function norm(x){const s=clean(String(x).normalize("NFKC")).replace(/(よね|よ|ね)$/,"");return SAISIE_LATINE?s.toLowerCase().replace(/[’‘`´]/g,"'"):s;}
function toRe(s){return s.replace(/\[([^|\]]+)\|([^\]]+)\]|([.*+?^${}()|\\[\]])/g,(m,b,r,sp)=>sp?"\\"+sp:"(?:"+b+"|"+r+")");}
// accepte kana ou kanji pour chaque [漢字|かな], contexte avant/après facultatif
function matcher(list,pre,post){const R=x=>toRe(clean(SAISIE_LATINE?String(x).normalize("NFC").toLowerCase():x));return new RegExp("^"+(pre?"(?:"+R(pre)+")?":"")+"(?:"+list.map(R).join("|")+")"+(post?"(?:"+R(post)+")?":"")+"$");}
function same(a,b){return kanji(a)===kanji(b)||kana(a)===kana(b);}
/* français : {fr} = sens à l'infinitif, {de_fr} = « de / d' » + sens, {fr_tu} {fr_vous} {fr_je} = verbe pronominal accordé */
function de(x){return (/^[aeiouyéèêâîôh]/i.test(x)?"d'":"de ")+x;}
function per(fr,w){
  const m={vous:["vous ","vous ","votre","vos"],tu:["te ","t'","ton","tes"],je:["me ","m'","mon","mes"]}[w];
  return fr.replace(/^se /,m[0]).replace(/^s'/,m[1]).replace(/\bson\b/,m[2]).replace(/\bses\b/,m[3]);
}
function frTpl(tpl,W){
  if(!tpl||!W.fr) return null;
  return tpl.replace(/\{de_fr\}/g,de(W.fr)).replace(/\{fr_tu\}/g,per(W.fr,"tu")).replace(/\{fr_vous\}/g,per(W.fr,"vous"))
    .replace(/\{fr_je\}/g,per(W.fr,"je")).replace(/\{de_fr_tu\}/g,de(per(W.fr,"tu"))).replace(/\{fr\}/g,W.fr);
}

/* ---------- préparation des données ---------- */
function prepare(X){
  const P=Object.assign({id:"lecon",niveau:"N5",kanjiConnus:"",mur:40,libelleForme:"Forme demandée"},X.page||{});
  const themes=(X.themes||[]).map((a,i)=>Array.isArray(a)?{id:a[0],nom:a[1],couleur:a[2]||i+1,mur:a[3]!==false}:Object.assign({couleur:i+1,mur:true},a));
  const REG=Object.assign({f:"familier",n:"neutre",e:"écrit, formel",p:"poli",pp:"très poli"},X.registres||{});
  const REGEQ=Object.assign({e:"n"},X.registresEquivalents||{});
  const fonctions={};
  for(const k in X.fonctions||{}){const v=X.fonctions[k];fonctions[k]=Array.isArray(v)?{nom:v[0],desc:v[1],fr:v[2]}:v;}
  const lexique=(X.lexique||[]).map(a=>analyse(Array.isArray(a)?{avant:a[0],mot:a[1],cl:a[2],fr:a[3],tags:a[4]||"",poids:a[5]||1}:Object.assign({avant:"",tags:"",poids:1},a)));
  const gabarits=(X.gabarits||[]).map(a=>{
    const g=Array.isArray(a)?Object.assign({id:a[0],t:a[1],fn:a[2],reg:a[3],lab:a[4],tpl:a[5],how:a[6],fr:a[7]},a[8]||{}):Object.assign({},a);
    g.toks=[...new Set((g.tpl.match(/\{(\w+)\}/g)||[]).map(x=>x.slice(1,-1)))];
    g.cls=g.fn+"-"+(REGEQ[g.reg]||g.reg);
    if(g.fr===undefined&&fonctions[g.fn]) g.fr=fonctions[g.fn].fr;
    return g;
  });
  const qcm=(X.qcm||[]).map(a=>Array.isArray(a)?Object.assign({id:a[0],t:a[1],q:a[2],o:a[3],e:a[4]},a[5]||{}):a);
  const champs=(X.champs||[]).map(a=>Array.isArray(a)?Object.assign({id:a[0],t:a[1],q:a[2],avant:a[3]||"",apres:a[4]||"",rep:a[5],e:a[6]},a[7]||{}):a);
  const ordre=(X.ordre||[]).map(a=>Array.isArray(a)?Object.assign({id:a[0],t:a[1],fr:a[2],ch:a[3]},a[4]||{}):a);
  const transformations=(X.transformations||[]).map(a=>Array.isArray(a)?Object.assign({id:a[0],t:a[1],de:a[2],vers:a[3],how:a[4],consigne:a[5]||"Écris la forme contractée (familière) de :"},a[6]||{}):a);
  const situations=(X.situations||[]).map(a=>Array.isArray(a)?{id:a[0],t:a[1],texte:a[2],fn:a[3],ok:a[4],e:a[5]||"",tolere:a[6]||[]}:Object.assign({tolere:[]},a));
  const pieges=(X.pieges||[]).map(a=>({re:new RegExp(a[0]),msg:a[1]}));
  const genres=Object.assign({remplir:1,forme:.35,retour:.25,sens:.5,prod:.5,registre:.5,situation:1,famille:0,transformation:.6,qcm:1,champ:1,ordre:1},X.genres||{});
  const dosage=Object.assign({
    all:{ecrire:.52,qcm:.2,nuance:.2,ordre:.08},
    ecrire:{ecrire:1},
    qcm:{qcm:.5,nuance:.35,ordre:.15},
    nuance:{nuance:1}},X.dosage||{});
  return {page:P,themes,THEME:Object.fromEntries(themes.map(t=>[t.id,t])),REG,REGEQ,fonctions,lexique,gabarits,variantes:X.variantes||{},
    qcm,champs,ordre,transformations,situations,pieges,genres,dosage,carte:X.carte||null,generateurs:X.generateurs||[]};
}

/* ---------- 2. conjugaison ---------- */
const GO={"う":"わいうえお","つ":"たちつてと","る":"らりるれろ","む":"まみむめも","ぶ":"ばびぶべぼ","ぬ":"なにぬねの","く":"かきくけこ","ぐ":"がぎぐげご","す":"さしすせそ"};
const GOTE={"う":"って","つ":"って","る":"って","む":"んで","ぶ":"んで","ぬ":"んで","く":"いて","ぐ":"いで","す":"して"};
const IROW="いきしちにひみりぎじぢびぴ", EROW="えけせてねへめれげぜでべぺ";
const FAM_ORDER=["g-う","g-つ","g-る","g-む","g-ぶ","g-ぬ","g-く","g-ぐ","g-す","iku","aru","g-r2","ichi","suru","kuru","ai","ii","ana","nom"];
const FAM_COURT={"g-r2":"faux ichidan",iku:"行く",aru:"ある",ichi:"ichidan",suru:"する",kuru:"来る",ai:"adj. い",ii:"いい",ana:"adj. な",nom:"nom"};
const FAM_LONG={"g-r2":"un godan déguisé en ‑iru/‑eru",iku:"l'exception 行く",aru:"l'exception ある",ichi:"un ichidan",suru:"irrégulier (する)",kuru:"irrégulier (来る)",ai:"un adjectif en い",ii:"l'adjectif irrégulier いい",ana:"un adjectif en な",nom:"un nom"};
function famCourt(f){return FAM_COURT[f]||"〜"+f.slice(2);}
function famLong(f){return FAM_LONG[f]||"un godan en "+f.slice(2)+(f==="g-る"?" (‑aru, ‑uru, ‑oru)":"");}
const ESTVERBE={g:1,i:1,s:1,k:1};
function analyse(W){
  const m=W.mot,c=W.cl;W.verbe=!!ESTVERBE[c];
  if(c==="g"){W.stem=m.slice(0,-1);W.end=m.slice(-1);
    if(kanji(m).endsWith("行く")&&kana(m).endsWith("いく")){W.rule="iku";W.fam="iku";}
    else if(m==="ある"){W.rule="aru";W.fam="aru";}
    else{W.rule="g:"+W.end;W.fam="g-"+W.end;
      if(W.end==="る"){const k=kana(m),p=k.slice(-2,-1);if(IROW.includes(p)||EROW.includes(p)) W.fam="g-r2";}}
  }
  else if(c==="i"){W.stem=m.slice(0,-1);W.rule="ichi";W.fam="ichi";}
  else if(c==="s"){W.stem=m.replace(/する$/,"");W.rule="suru";W.fam="suru";}
  else if(c==="k"){W.stem=m.replace(/(\[来\|く\]る|来る|くる)$/,"");W.kj=/来/.test(m);W.rule="kuru";W.fam="kuru";}
  else if(c==="ai"){
    if(kana(m).endsWith("いい")&&m.endsWith("いい")){W.stem=m.slice(0,-2)+"よ";W.fam="ii";}
    else{W.stem=m.slice(0,-1);W.fam="ai";}
    W.rule="ai";
  }
  else if(c==="ana"){W.stem=m;W.rule="ana";W.fam="ana";}
  else {W.stem=m;W.rule="nom";W.fam="nom";W.cl="n";}
  return W;
}
// formes d'un mot : chaque valeur est une chaîne ou une liste (la première est affichée)
function formes(W,rule){
  rule=rule||W.rule;const st=W.stem,F={};
  if(rule==="ichi"){Object.assign(F,{DIC:st+"る",A:st,I:st,TE:st+"て",TA:st+"た",BA:st+"れば",POT:st+"られる",VOL:st+"よう",IMP:st+"ろ",PASS:st+"られる",CAUS:st+"させる"});}
  else if(rule==="suru"){Object.assign(F,{DIC:st+"する",A:st+"し",I:st+"し",TE:st+"して",TA:st+"した",BA:st+"すれば",POT:st+"できる",VOL:st+"しよう",IMP:st+"しろ",PASS:st+"される",CAUS:st+"させる"});}
  else if(rule==="kuru"){const K=x=>st+(W.kj?"[来|"+x+"]":x);
    Object.assign(F,{DIC:W.mot,A:K("こ"),I:K("き"),TE:K("き")+"て",TA:K("き")+"た",BA:K("く")+"れば",POT:K("こ")+"られる",VOL:K("こ")+"よう",IMP:K("こ")+"い",PASS:K("こ")+"られる",CAUS:K("こ")+"させる"});}
  else if(rule==="ai"){Object.assign(F,{DIC:W.mot,ATTR:W.mot,A:st+"く",I:st,ADV:st+"く",TE:st+"くて",TA:st+"かった",BA:st+"ければ"});}
  else if(rule==="ana"||rule==="nom"){const m=W.mot;
    Object.assign(F,{DIC:m+"だ",ATTR:m+(rule==="ana"?"な":"の"),A:[m+"で",m+"じゃ",m+"では"],I:m,TE:m+"で",TA:m+"だった",BA:[m+"なら",m+"であれば"],CH:m+"じゃ"});
    if(rule==="ana") F.ADV=m+"に";}
  else{ // godan, y compris iku et aru
    const e=rule==="iku"?"く":rule==="aru"?"る":rule.slice(2),r=GO[e];
    Object.assign(F,{DIC:st+r[2],A:rule==="aru"?"":st+r[0],I:st+r[1],TE:st+(rule==="iku"?"って":GOTE[e]),BA:st+r[3]+"ば",IMP:st+r[3],VOL:st+r[4]+"う",PASS:st+r[0]+"れる",CAUS:st+r[0]+"せる"});
    if(rule!=="aru") F.POT=st+r[3]+"る";
    F.TA=F.TE.slice(0,-1)+(F.TE.endsWith("で")?"だ":"た");
  }
  if(W.verbe) F.ATTR=F.DIC;
  if(!F.CH&&F.TE) F.CH=F.TE.slice(0,-1)+(F.TE.endsWith("で")?"じゃ":"ちゃ");
  return F;
}
const first=v=>Array.isArray(v)?v[0]:v;
function fill(tpl,F){let ok=true;const s=tpl.replace(/\{(\w+)\}/g,(m,k)=>{if(F[k]==null){ok=false;return "";}return first(F[k]);});return ok?s:null;}
function fillAll(tpl,F){
  let out=[""];const parts=tpl.split(/(\{\w+\})/);
  for(const p of parts){
    const m=p.match(/^\{(\w+)\}$/);
    if(!m){out=out.map(o=>o+p);continue;}
    const v=F[m[1]];if(v==null) return null;
    const vs=Array.isArray(v)?v:[v];out=out.flatMap(o=>vs.map(x=>o+x));
  }
  return out;
}
const TOK_NOM={DIC:"forme du dictionnaire",A:"forme ない",I:"radical en i (forme ます)",TE:"forme て",TA:"forme た",BA:"forme en ば",POT:"forme potentielle",VOL:"forme volitive",IMP:"forme impérative",PASS:"forme passive",CAUS:"forme causative",CH:"forme て contractée (ちゃ / じゃ)",ATTR:"forme devant un nom",ADV:"forme adverbiale"};
const IRR={
  suru:{DIC:"する",A:"しない",I:"します",TE:"して",TA:"した",BA:"すれば",POT:"できる",VOL:"しよう",IMP:"しろ",PASS:"される",CAUS:"させる",CH:"しちゃ",ATTR:"する"},
  kuru:{DIC:"くる",A:"こない",I:"きます",TE:"きて",TA:"きた",BA:"くれば",POT:"こられる",VOL:"こよう",IMP:"こい",PASS:"こられる",CAUS:"こさせる",CH:"きちゃ",ATTR:"くる"}};
const ICHI_SUF={A:"ない",I:"ます",TE:"て",TA:"た",BA:"れば",POT:"られる",VOL:"よう",IMP:"ろ",PASS:"られる",CAUS:"させる",CH:"ちゃ"};
// explication de la formation d'un jeton pour ce mot
function regle(W,tok){
  const v=W.mot;
  if(tok==="DIC"||(W.verbe&&tok==="ATTR")) return v+" est la forme du dictionnaire.";
  if(W.fam==="suru"||W.fam==="kuru"){const I=IRR[W.fam];return (W.fam==="suru"?"する":"[来|く]る")+" est irrégulier : "+I.A+", "+I.I+", "+I.TE+", "+I.TA+". Ici : "+I[tok]+".";}
  if(W.fam==="ichi") return v+" est un ichidan : on enlève る, puis "+ICHI_SUF[tok]+".";
  if(W.verbe){
    if(W.fam==="iku"&&(tok==="TE"||tok==="TA"||tok==="CH")) return "[行|い]く est l'exception des verbes en く : [行|い]って, [行|い]った, jamais いいて.";
    if(W.fam==="aru"&&tok==="A") return "ある est l'exception : sa forme ない est simplement ない, et son passé négatif なかった.";
    const e=W.end,r=GO[e],who=v+" est "+famLong(W.fam)+" : ";
    switch(tok){
      case "A": return who+e+" → "+r[0]+" (rangée a), puis ない.";
      case "I": return who+e+" → "+r[1]+" (rangée i), puis ます.";
      case "TE": case "CH": return who+e+" → "+GOTE[e]+(tok==="CH"?", puis て → ちゃ (で → じゃ).":".");
      case "TA": return who+e+" → "+GOTE[e].slice(0,-1)+(GOTE[e].endsWith("で")?"だ":"た")+".";
      case "BA": return who+e+" → "+r[3]+" (rangée e), puis ば.";
      case "POT": return who+e+" → "+r[3]+" (rangée e), puis る.";
      case "IMP": return who+e+" → "+r[3]+" (rangée e).";
      case "VOL": return who+e+" → "+r[4]+" (rangée o), puis う.";
      case "PASS": return who+e+" → "+r[0]+" (rangée a), puis れる.";
      case "CAUS": return who+e+" → "+r[0]+" (rangée a), puis せる.";
    }
  }
  if(W.fam==="ii") return "いい se conjugue sur よい : よくない, よくて, よかった, よければ.";
  if(W.fam==="ai") return v+" est un adjectif en い : on enlève い, puis "+({A:"く + ない",I:"rien (+ そう)",ADV:"く",TE:"くて",TA:"かった",BA:"ければ",CH:"くちゃ",ATTR:"on le garde tel quel devant le nom"}[tok]||"")+".";
  const nm=W.fam==="ana"?"un adjectif en な":"un nom";
  return v+" est "+nm+" : "+({A:"じゃ (ou では, で) + ない",I:"tel quel",ADV:"に",TE:"で",TA:"だった",BA:"なら",CH:"じゃ",ATTR:W.fam==="ana"?"な devant un nom":"の devant un nom"}[tok]||"")+".";
}
function regleTpl(W,g){return g.toks.filter(t=>t!=="DIC").map(t=>regle(W,t)).join(" ");}
const RULES=["ichi","g:う","g:つ","g:る","g:む","g:ぶ","g:ぬ","g:く","g:ぐ","g:す","iku"];
function ruleMsg(W,r,tok){
  const v=W.mot,R=regle(W,tok);
  if(W.fam==="g-r2"&&r==="ichi") return "Piège ! "+v+" a l'air d'un ichidan, mais c'est un godan déguisé, comme "+(kanji(v)==="帰る"?"[入|はい]る":"[帰|かえ]る")+". "+R;
  if(W.fam==="ichi"&&r==="g:る") return v+" est un vrai ichidan : on enlève る, sans passer par ら, り ou って. Les godan déguisés forment une petite liste ([帰|かえ]る, [入|はい]る, [走|はし]る, [知|し]る, [切|き]る, [要|い]る…).";
  if(W.fam==="iku") return R;
  if(W.fam==="aru") return R;
  if(r==="ichi") return v+" est "+famLong(W.fam)+" : la dernière syllabe change, on ne se contente pas de l'enlever. "+R;
  if(r==="iku") return "Seul [行|い]く fait って parmi les verbes en く. "+R;
  return "Tu as appliqué la règle des verbes en "+r.slice(2)+". "+R;
}
// variantes fautives d'un gabarit pour ce mot : [{txt, msg}]
function fausses(W,tpl){
  const ok=fill(tpl,formes(W));if(ok==null) return [];
  const toks=(tpl.match(/\{(\w+)\}/g)||[]).map(x=>x.slice(1,-1)),tok=toks.find(t=>t!=="DIC")||toks[0];
  const out=[],add=(f,msg)=>{const t=fill(tpl,f);if(t&&!same(t,ok)&&!out.some(o=>same(o.txt,t))) out.push({txt:t,msg});};
  const F=formes(W),R=regle(W,tok);
  if(W.fam==="suru"||W.fam==="kuru"){
    const st=W.stem,K=x=>W.fam==="kuru"?st+(W.kj?"[来|"+x[0]+"]"+x.slice(1):x):st+x;
    const bad=W.fam==="suru"?{A:["す","さ","せ"],I:["す","さ"],TE:["すて","さって","しって"],TA:["すた","さった","しった"],CH:["すちゃ"],BA:["しれば","すえば"],POT:["しられる","すれる"],VOL:["すよう","そう"],PASS:["しられる"],CAUS:["しさせる"],IMP:["せろ"]}
      :{A:["き","く","こら"],I:["こ","く","きり"],TE:["こて","くって","きって"],TA:["こた","くった","きった"],CH:["こちゃ"],BA:["これば","きれば"],POT:["きられる","くれる"],VOL:["きよう","くろう"],PASS:["きられる"],CAUS:["きさせる"],IMP:["きろ","くれ"]};
    (bad[tok]||[]).forEach(x=>add(Object.assign({},F,{[tok]:K(x)}),"Tu as traité "+W.mot+" comme un verbe régulier. "+R));
    return out;
  }
  if(W.verbe){
    if(W.fam==="ichi") add(formes(W,"g:る"),ruleMsg(W,"g:る",tok));
    else if(W.end==="る") add(formes(W,"ichi"),ruleMsg(W,"ichi",tok));
    if(W.fam==="iku") add(formes(W,"g:く"),ruleMsg(W,"g:く",tok));
    if(W.fam==="aru"&&tok==="A"){add(Object.assign({},F,{A:"あら"}),R);add(Object.assign({},F,{A:"あり"}),R);}
    if(tok==="A"&&F.I!==F.A) add(Object.assign({},F,{A:F.I}),"Rangée i, c'est pour ます. Pour ない, on prend la rangée a. "+R);
    if(tok==="I"&&F.I!==F.A&&F.A) add(Object.assign({},F,{I:F.A}),"Rangée a, c'est pour ない. Pour ます, on prend la rangée i. "+R);
    if(tok==="A"||tok==="I") add(Object.assign({},F,{[tok]:W.mot}),"On ne colle pas la terminaison à la forme du dictionnaire : la dernière syllabe change d'abord. "+R);
    if((tok==="TE"||tok==="TA")&&W.fam!=="ichi") add(Object.assign({},F,{[tok]:F.I+(tok==="TE"?"て":"た")}),"La forme "+(tok==="TE"?"て":"た")+" d'un godan ne se fait pas sur la rangée i : う・つ・る → って, む・ぶ・ぬ → んで, く → いて, ぐ → いで, す → して. "+R);
    if(W.rule!=="iku"&&W.rule!=="aru") RULES.forEach(r=>{if(r!==W.rule&&r!=="iku") add(formes(W,r),ruleMsg(W,r,tok));});
    return out;
  }
  if(W.fam==="ai"){
    if(tok==="A") add(Object.assign({},F,{A:W.mot}),"い → く, puis ない. "+R);
    if(tok==="TE") add(Object.assign({},F,{TE:W.mot+"で"}),"い → くて. "+R);
    if(tok==="TA") add(Object.assign({},F,{TA:W.mot+"でした"}),"Le passé d'un adjectif en い se fait en かった. "+R);
    if(tok==="BA") add(Object.assign({},F,{BA:W.mot+"なら"}),"い → ければ. "+R);
  }
  if(W.fam==="ana"||W.fam==="nom"){
    if(tok==="A") add(Object.assign({},F,{A:W.mot+"く"}),"Un "+(W.fam==="ana"?"adjectif en な":"nom")+" ne prend pas く : じゃない ou ではない. "+R);
    if(tok==="TA") add(Object.assign({},F,{TA:W.mot+"かった"}),"かった est pour les adjectifs en い. Ici : だった. "+R);
    if(tok==="ATTR") add(Object.assign({},F,{ATTR:W.mot+(W.fam==="ana"?"の":"な")}),R);
  }
  return out;
}

/* ---------- 3. fabriques d'exercices ---------- */
const L=prepare(typeof LECON!=="undefined"?LECON:{}),N=L;
/* Saisie : par défaut en japonais (kana ou kanji, lettres latines refusées). page.saisie:"latin" = réponses en lettres
   latines (page de démonstration en français) : minuscules et majuscules confondues, accents exigés (un oubli d'accent
   reçoit un rappel ciblé). Libellés : page.libelles remplace, pour cette page seulement, les textes ci-dessous. */
const SAISIE_LATINE=N.page.saisie==="latin";
const TX=Object.assign({
  verifier:"Vérifier",indice:"Indice",voir:"Voir la réponse",reponse:"Réponse :",phrase:"Phrase :",taReponse:"Ta réponse",
  placeholder:SAISIE_LATINE?"":"en kana ou en kanji",vide:"Écris d'abord ta réponse dans le champ.",
  latin:"Écris en japonais, en kana ou avec les kanji, pas en lettres latines.",accents:"Presque : vérifie les accents.",
  juste:"✓ Juste",justeAide:"✓ Juste, avec de l'aide",justeDeux:"✓ Juste au deuxième essai",pasEncore:"✗ Pas encore",
  unEssai:"✗ Pas tout à fait. Il te reste un essai.",ordreEssai:"✗ Pas dans cet ordre. Il te reste un essai.",affichee:"Réponse affichée",
  pasCa:"✗ Ce n'était pas ça",indiceTitre:"Indice.",rappel:"Rappel : ",taReponseQcm:"Ta réponse : ",
  ordreConsigne:"Remets les morceaux en ordre :",ordreRappel:"Rappel : le complément vient avant le verbe, et la terminaison se colle au verbe sans rien entre les deux.",
  intrus:" Attention, un morceau ne sert à rien.",avecIntrus:"avec intrus",enOrdre:"à remettre en ordre",chipNuance:"nuance",
  variante:"Une variante a été ajoutée à la fin de la série.",numero:"n° ",melange:"Mélange",
  score:"{fait} / {total} faits · {juste} justes du premier coup",exercices:"Exercices",theme:"Thème",tous:"tous",type:"Type",
  modes:["mélangé","champs à remplir","QCM et ordre","nuances et cas d'usage"],nouveauMur:"Tirer un nouveau mur",nouvelleSerie:"Nouvelle série",
  ajouter:"Ajouter 20 exercices",aucun:"Pas encore d'exercice de ce type pour ce thème.",
  revision:"Révision de tes erreurs : <b>{n}</b> exercice{s} à revoir. Chacun sort de la liste après deux réussites du premier coup.",
  revenir:"Revenir au mur complet",ciblee:"Série ciblée : ",carteClic:"clique une case pour lancer une série ciblée",
  carteAxes:{fn:"sens",reg:"registres",t:"thèmes",gabarit:"formes",famille:"familles"},carteLignes:"lignes",carteColonnes:"colonnes",
  niveau:" : niveau {n} sur 5, {r} réponses",pasVu:" : pas encore vu",auDela:"au-delà du {niveau}",
  alerteNuances:"Section « Nuances et cas d'usage » manquante pour ce thème. Elle est obligatoire."
},N.page.libelles||{});
const tx=(k,v)=>String(TX[k]).replace(/\{(\w+)\}/g,(m,x)=>v&&v[x]!=null?v[x]:m);
const KNOWN=(N.page.niveau==="N5"?KANJI_N5:KANJI_N5+KANJI_N4)+(N.page.kanjiConnus||"");
function rnd(n){return Math.floor(Math.random()*n);}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
const jp=m=>'<span class="jp">'+rb(m)+"</span>";
function compat(g,W){
  const F=formes(W);if(fill(g.tpl,F)==null) return false;
  if(g.pour&&!g.pour.split(/[ ,]+/).includes(W.cl)) return false;
  if(g.exige&&![...g.exige].every(c=>W.tags.includes(c))) return false;
  return true;
}
const MOTS={};N.gabarits.forEach(g=>{MOTS[g.id]=N.lexique.filter(W=>compat(g,W));});
function cellOf(g,W){
  const C=N.carte;if(!C) return null;
  const v=k=>k==="fn"?g.fn:k==="reg"?(N.REGEQ[g.reg]||g.reg):k==="t"?g.t:k==="gabarit"?g.id:k==="famille"?W.fam:null;
  return v(C.lignes)+"|"+v(C.colonnes);
}
function pickWord(g,used,focus){
  let c=MOTS[g.id];
  if(focus) c=c.filter(W=>cellOf(g,W)===focus);
  if(!c.length) return null;
  const free=c.filter(W=>!used.has(W));if(free.length) c=free;
  const wf=W=>W.poids*(N.carte&&N.carte.lignes==="famille"?weight("@"+cellOf(g,W))/10+.3:1);
  const W=c[pickW(c,wf)];used.add(W);return W;
}
function accepted(g,F,strict){
  if(strict||g.strict) return fillAll(g.tpl,F).concat(...(g.variantes||[]).map(t=>fillAll(t,F)||[]));
  const out=[];
  N.gabarits.filter(x=>x.cls===g.cls).forEach(x=>{const l=fillAll(x.tpl,F);if(l) out.push(...l);(x.variantes||[]).forEach(t=>{const v=fillAll(t,F);if(v) out.push(...v);});});
  (N.variantes[g.cls]||[]).forEach(t=>{const l=fillAll(t,F);if(l) out.push(...l);});
  return out;
}
function fnDesc(fn){const f=N.fonctions[fn];return f?(f.desc||f.nom):fn;}
function chipsFor(g,hinted){const c=[];if(g.reg&&N.REG[g.reg]) c.push(N.REG[g.reg]);if(hinted) c.push({jp:g.lab});return c;}
function mkFill(g,used,focus){
  const W=pickWord(g,used,focus);if(!W) return null;
  const F=formes(W),hinted=!!S.set.hint,ctx=g.contexte!==false&&W.avant?W.avant:"";
  const gloss=frTpl(g.fr,W),R=regleTpl(W,g);
  const q=gloss?"« "+gloss+" »<br>"+jp(ctx+W.mot)+" →":(g.consigne||"Mets "+jp(W.mot)+' <span class="fr">('+W.fr+")</span> à la "+(hinted?g.lab:"forme qui convient")+".");
  return {render:"field",cat:"ecrire",t:g.t,skill:g.id,cell:cellOf(g,W),chips:chipsFor(g,hinted),q,pre:ctx,post:"",
    answer:fill(g.tpl,F),acc:matcher(accepted(g,F,hinted),ctx,""),why:g.how,hint:g.how+" "+R,why2:g.how+" "+R,
    diag:n=>diagGab(g,W,F,n,ctx,"",hinted),remake:u=>mkFill(g,u,focus)};
}
function diagGab(g,W,F,n,pre,post,hinted){
  const M=s=>matcher([s],pre,post).test(n);
  for(const o of N.gabarits){
    if(o===g) continue;const l=fillAll(o.tpl,F);if(!l||!l.some(M)) continue;
    if(o.cls===g.cls) return "Le sens et le registre sont bons, mais la forme demandée ici est "+g.lab+". "+g.how;
    if(o.fn===g.fn) return "Le sens est bon, pas le registre : tu as écrit une forme « "+(N.REG[o.reg]||o.reg)+" », on attend « "+(N.REG[g.reg]||g.reg)+" ».";
    return "Tu as écrit "+o.lab+", qui exprime "+fnDesc(o.fn)+". Ici on veut "+fnDesc(g.fn)+". "+g.how;
  }
  for(const p of (g.pieges||[]).map(a=>({re:new RegExp(a[0]),msg:a[1]})).concat(N.pieges)) if(p.re.test(n)) return p.msg;
  const cands=hinted?[g]:N.gabarits.filter(x=>x.cls===g.cls);
  for(const c of cands) for(const w of fausses(W,c.tpl)) if(M(w.txt)) return w.msg;
  for(const c of cands){
    const suf=fill(c.tpl,{DIC:"",A:"",I:"",TE:"",TA:"",BA:"",POT:"",VOL:"",IMP:"",PASS:"",CAUS:"",CH:"",ATTR:"",ADV:""});
    if(suf&&new RegExp(toRe(clean(suf))+(post?"(?:"+toRe(clean(post))+")?":"")+"$").test(n)){const tk=c.toks.find(t=>t!=="DIC")||c.toks[0];return "La fin est bonne. C'est la "+TOK_NOM[tk]+" du mot qui cloche. "+regle(W,tk);}
  }
  return "Rappel : "+g.how+" "+regleTpl(W,g);
}
function mkForme(g,used,focus){
  const W=pickWord(g,used,focus);if(!W) return null;
  const F=formes(W),ctx=g.contexte!==false?W.avant:"",right=fill(g.tpl,F),wr=fausses(W,g.tpl);
  if(wr.length<2) return null;
  const pref=wr.slice(0,1).concat(shuffle(wr.slice(1))).slice(0,3);
  const opts=[{h:jp(ctx+right),ok:1}].concat(pref.map(w=>({h:jp(ctx+w.txt),why:w.msg})));
  return {render:"choice",cat:"qcm",t:g.t,skill:"f:"+g.id,cell:cellOf(g,W),chips:["forme correcte"],
    q:"Une seule de ces phrases est bien formée"+(g.lab?" ("+jp(g.lab)+")":"")+". Laquelle ?",opts:shuffle(opts),e:g.how+" "+regleTpl(W,g),remake:u=>mkForme(g,u,focus)};
}
const REV={TE:"Pour remonter : って ← う, つ ou る ; んで ← む, ぶ ou ぬ ; いて ← く (et [行|い]って ← [行|い]く) ; いで ← ぐ ; して ← す ou する ; て seul après un son e ou i ← souvent un ichidan.",
  A:"Pour remonter : godan, rangée a → rangée u (か → く, わ → う, ら → る…) ; ichidan, on remet る ; し ← する ; こ ← [来|く]る ; ない seul ← ある.",
  I:"Pour remonter : godan, rangée i → rangée u (き → く, い → う, り → る…) ; ichidan, on remet る ; し ← する ; き ← [来|く]る."};
REV.TA=REV.TE;REV.CH=REV.TE;
function mkRetour(g,used,focus){
  const W=pickWord(g,used,focus);if(!W||!W.verbe) return null;
  const tk=g.toks.find(t=>REV[t]);if(!tk) return null;
  const F=formes(W),shown=(g.contexte!==false?W.avant:"")+fill(g.tpl,F);
  const why=REV[tk]+" Ici : "+W.mot+", "+famLong(W.fam)+".";
  return {render:"field",cat:"ecrire",t:g.t,skill:"r:"+g.id,cell:cellOf(g,W),chips:["forme du dictionnaire"],
    q:"Retrouve la forme du dictionnaire du verbe : "+jp(shown)+(W.fr?' <span class="fr">('+W.fr+")</span>":""),pre:"",post:"",
    answer:W.mot,acc:matcher([W.mot],"",""),why,hint:REV[tk],why2:why,
    diag:n=>{for(const X of N.lexique) if(X!==W&&X.verbe&&matcher([X.mot]).test(n)&&same(fill(g.tpl,formes(X))||"",fill(g.tpl,F))) return "Bonne lecture, mauvais verbe : ici c'est "+W.mot+" ("+W.fr+").";return REV[tk];},
    remake:u=>mkRetour(g,u,focus)};
}
function autres(g,W){ // une forme par autre fonction, de préférence au même registre
  const fns=shuffle([...new Set(N.gabarits.filter(x=>x.fn!==g.fn&&x.fr&&compat(x,W)).map(x=>x.fn))]).slice(0,3);
  return fns.map(fn=>{const c=N.gabarits.filter(x=>x.fn===fn&&x.fr&&compat(x,W));return c.find(x=>x.reg===g.reg)||c[rnd(c.length)];});
}
function mkSens(g,used,focus,kind){
  const W=pickWord(g,used,focus);if(!W||!g.fr) return null;
  const F=formes(W),ctx=W.avant||"",sent=ctx+fill(g.tpl,F)+"。",others=autres(g,W);
  if(others.length<2) return null;
  const e=g.lab+" exprime "+fnDesc(g.fn)+". "+g.how;let q,opts;
  if(kind==="sens"){
    q='Que veut dire cette phrase ?<br><span class="jp">'+rb(sent)+"</span>";
    opts=[{h:frTpl(g.fr,W),ok:1}].concat(others.map(o=>({h:frTpl(o.fr,W),why:o.lab+" exprime "+fnDesc(o.fn)+"."})));
  }else{
    q="Quelle phrase dit : « "+frTpl(g.fr,W)+" »";
    opts=[{h:jp(sent),ok:1}].concat(others.map(o=>({h:jp(ctx+fill(o.tpl,F)+"。"),why:o.lab+" exprime "+fnDesc(o.fn)+"."})));
  }
  const seen=new Set();opts=opts.filter(o=>!seen.has(o.h)&&seen.add(o.h));
  return {render:"choice",cat:"qcm",t:g.t,skill:"s:"+g.id,cell:cellOf(g,W),chips:[kind==="sens"?"sens":"expression"],q,opts:shuffle(opts),e,remake:u=>mkSens(g,u,focus,kind)};
}
const BUCKET={f:"f",n:"n",e:"n",p:"p",pp:"p"};
function mkRegistre(g,used,focus){
  const W=pickWord(g,used,focus);if(!W||!g.reg) return null;
  const sent=(W.avant||"")+fill(g.tpl,formes(W))+"。",mine=BUCKET[g.reg]||g.reg;
  const R=[["f","Familier (formes contractées ou tronquées)"],["n","Neutre ou écrit (forme simple, sans です／ます)"],["p","Poli (です／ます, ください)"]];
  return {render:"choice",cat:"nuance",t:g.t,skill:"g:"+g.id,cell:cellOf(g,W),chips:["registre"],
    q:'Quel est le registre de cette phrase ?<br><span class="jp">'+rb(sent)+"</span>",opts:R.map(r=>({h:r[1],ok:r[0]===mine?1:0})),
    e:g.lab+" : registre "+(N.REG[g.reg]||g.reg)+". "+(g.usage||""),remake:u=>mkRegistre(g,u,focus)};
}
function mkSituation(s,used){
  const goods=N.gabarits.filter(g=>g.fn===s.fn&&s.ok.includes(g.reg));if(!goods.length) return null;
  const g=goods[rnd(goods.length)],W=pickWord(g,used);if(!W) return null;
  const F=formes(W),ctx=W.avant||"";
  const okRegs=new Set(s.ok.concat(s.tolere)); // registres justes ou tolérés : jamais proposés comme faux
  let bad=shuffle(N.gabarits.filter(x=>x.fn===s.fn&&!okRegs.has(x.reg)&&compat(x,W)));
  const byReg=[];bad.forEach(x=>{if(!byReg.some(y=>y.reg===x.reg)) byReg.push(x);});
  bad=byReg.concat(bad.filter(x=>!byReg.includes(x))).slice(0,3);
  if(bad.length<3) bad=bad.concat(shuffle(N.gabarits.filter(x=>x.fn!==s.fn&&compat(x,W)&&!bad.includes(x))).slice(0,3-bad.length));
  const opts=[{h:jp(ctx+fill(g.tpl,F)+"。"),ok:1}].concat(bad.map(x=>({h:jp(ctx+fill(x.tpl,F)+"。"),why:x.lab+" : "+(x.fn===s.fn?"registre "+(N.REG[x.reg]||x.reg):"exprime "+fnDesc(x.fn))+"."})));
  const gloss=frTpl(g.fr,W);
  return {render:"choice",cat:"nuance",t:s.t,skill:"sit:"+s.id,cell:cellOf(g,W),chips:["situation"],
    q:rb(s.texte)+(gloss?"<br>Tu veux dire : « "+gloss+" »":"")+"<br>Quelle phrase convient le mieux ?",opts:shuffle(opts),
    e:rb(s.e)+" "+g.lab+" : registre "+(N.REG[g.reg]||g.reg)+".",remake:u=>mkSituation(s,u)};
}
function mkFamille(used){
  const vs=N.lexique.filter(W=>W.verbe&&!used.has(W));if(!vs.length) return null;
  const W=vs[pickW(vs,X=>weight("fam:"+X.fam)*X.poids)];used.add(W);
  const F=formes(W),smp=first(F.A)+"ない, "+F.I+"ます, "+F.TE;
  const gi=W.fam==="ichi"?1:(W.fam==="suru"||W.fam==="kuru")?2:0;
  let e=W.fam==="g-r2"?W.mot+" finit en ‑iru/‑eru mais c'est un godan déguisé : "+smp+".":W.fam==="ichi"?"Vrai ichidan : on enlève る. "+smp+".":W.fam==="g-る"?"Finit en ‑aru, ‑uru ou ‑oru : toujours godan. "+smp+".":gi===2?"Irrégulier : "+smp+".":"Ne finit pas par る : toujours godan. "+smp+".";
  return {render:"choice",cat:"qcm",t:N.page.themeFamille||(N.themes[0]||{}).id,skill:"fam:"+W.fam,cell:null,chips:["famille"],
    q:"À quelle famille appartient "+jp(W.mot)+(W.fr?' <span class="fr">('+W.fr+")</span>":"")+" ?",
    opts:["Godan (groupe 1)","Ichidan (groupe 2)","Irrégulier (する, 来る)"].map((l,i)=>({h:l,ok:i===gi?1:0})),e:rb(e),remake:u=>mkFamille(u)};
}
function mkTransfo(k,used){
  const words=N.lexique.filter(W=>fill(k.de,formes(W))!=null&&fill(k.vers,formes(W))!=null&&(!k.exige||[...k.exige].every(c=>W.tags.includes(c))));
  if(!words.length) return null;
  let c=words.filter(W=>!used.has(W));if(!c.length) c=words;const W=c[rnd(c.length)];used.add(W);
  const F=formes(W),ctx=W.avant||"";
  return {render:"field",cat:k.nuance?"nuance":"ecrire",t:k.t,skill:k.id,cell:k.cell||null,chips:[k.etiquette||"contraction"],
    q:k.consigne+"<br>"+jp(ctx+fill(k.de,F)),pre:ctx,post:"",answer:fill(k.vers,F),acc:matcher(fillAll(k.vers,F),ctx,""),
    why:k.how,hint:k.how,why2:k.how,diag:()=>"Rappel : "+k.how,remake:u=>mkTransfo(k,u)};
}
// exercices rédigés (et ceux que renvoient les générateurs personnalisés)
function opt(o){return Array.isArray(o)?{txt:o[0],why:o[1]}:{txt:o};}
function mkQcm(h){
  const o=h.o.map(opt);
  return {render:"choice",cat:h.nuance?"nuance":"qcm",t:h.t,skill:h.id,cell:h.cell||null,chips:h.nuance?[TX.chipNuance]:[],q:rb(h.q),
    opts:h.ordreFixe?o.map((x,i)=>({h:jp(x.txt),ok:i===0?1:0,why:x.why&&rb(x.why)})):shuffle(o.map((x,i)=>({h:jp(x.txt),ok:i===0?1:0,why:x.why&&rb(x.why)}))),e:rb(h.e||"")};
}
function mkChamp(c){
  const pieges=(c.pieges||[]).map(a=>({re:new RegExp(a[0]),msg:a[1]}));
  return {render:"field",cat:c.nuance?"nuance":"ecrire",t:c.t,skill:c.id,cell:c.cell||null,chips:(c.forme&&S.set.hint?[{jp:c.forme}]:[]).concat(c.nuance?[TX.chipNuance]:[]),
    q:rb(c.q),pre:c.avant||"",post:c.apres||"",answer:c.rep[0],acc:matcher(c.rep,c.avant||"",c.apres||""),why:c.e||"",hint:c.indice||c.e||"",why2:c.e||"",
    diag:n=>{for(const p of pieges.concat(N.pieges)) if(p.re.test(n)) return p.msg;
      if(SAISIE_LATINE){const sa=x=>String(x).normalize("NFD").replace(/[\u0300-\u036f]/g,"").normalize("NFC");
        if(matcher(c.rep.map(sa),sa(c.avant||""),sa(c.apres||"")).test(sa(n))) return TX.accents+" "+(c.indice||c.e||"");}
      return TX.rappel+(c.indice||c.e||"");}};
}
function mkOrdre(r){return {render:"order",cat:r.nuance?"nuance":"ordre",t:r.t,skill:r.id,cell:r.cell||null,chips:[TX.enOrdre].concat(r.chips||[]),r};}
const OUTILS={formes,fill,fillAll,rb,jp,kana,kanji,shuffle,rnd,regle,
  mots:f=>N.lexique.filter(f||(()=>true)),
  pioche:(f,used)=>{let c=N.lexique.filter(f||(()=>true));const fr=c.filter(W=>!used||!used.has(W));if(fr.length) c=fr;const W=c[rnd(c.length)];if(used&&W) used.add(W);return W;}};
function fromSpec(sp,gen){
  if(!sp) return null;
  const base=Object.assign({id:gen.id,t:gen.t},sp);
  const it=sp.type==="qcm"?mkQcm(base):sp.type==="ordre"?mkOrdre(base):mkChamp(base);
  if(gen.cat) it.cat=gen.cat;
  if(!it.cell&&gen.cells&&gen.cells.length===1) it.cell=gen.cells[0];
  it.remake=u=>fromSpec(gen.fabrique(OUTILS,u),gen); // une erreur ajoute une variante en fin de série
  return it;
}

// toutes les fabriques : {cat, t, skill, poids, gen, cells, make(used, focus)}
function factories(){
  const out=[],G=N.genres;
  const add=(cat,t,skill,poids,gen,cells,make)=>{if(poids>0) out.push({cat,t,skill,poids,gen,cells,make});};
  const nfn=new Set(N.gabarits.filter(g=>g.fr).map(g=>g.fn)).size;
  N.gabarits.forEach(g=>{
    const ws=MOTS[g.id];if(!ws.length) return;
    const cells=new Set(ws.map(W=>cellOf(g,W)));
    add("ecrire",g.t,g.id,G.remplir*(g.poids||1),true,cells,(u,f)=>mkFill(g,u,f));
    if(ws.some(W=>W.verbe)&&g.toks.some(t=>t!=="DIC")) add("qcm",g.t,"f:"+g.id,G.forme,true,cells,(u,f)=>mkForme(g,u,f));
    if(ws.some(W=>W.verbe)&&g.toks.some(t=>REV[t])&&g.retour!==false) add("ecrire",g.t,"r:"+g.id,G.retour,true,cells,(u,f)=>mkRetour(g,u,f));
    if(g.fr&&nfn>=3&&g.sens!==false){add("qcm",g.t,"s:"+g.id,G.sens,true,cells,(u,f)=>mkSens(g,u,f,"sens"));add("qcm",g.t,"s:"+g.id,G.prod,true,cells,(u,f)=>mkSens(g,u,f,"prod"));}
    if(g.reg&&g.registre!==false) add("nuance",g.t,"g:"+g.id,G.registre,true,cells,(u,f)=>mkRegistre(g,u,f));
  });
  N.situations.forEach(s=>add("nuance",s.t,"sit:"+s.id,G.situation,true,null,u=>mkSituation(s,u)));
  N.transformations.forEach(k=>add(k.nuance?"nuance":"ecrire",k.t,k.id,G.transformation,true,k.cell?new Set([k.cell]):null,u=>mkTransfo(k,u)));
  if(G.famille>0&&N.lexique.some(W=>W.verbe)) add("qcm",N.page.themeFamille||(N.themes[0]||{}).id,"fam",G.famille,true,null,u=>mkFamille(u));
  N.qcm.forEach(h=>add(h.nuance?"nuance":"qcm",h.t,h.id,G.qcm,false,h.cell?new Set([h.cell]):null,()=>mkQcm(h)));
  N.champs.forEach(c=>add(c.nuance?"nuance":"ecrire",c.t,c.id,G.champ,false,c.cell?new Set([c.cell]):null,()=>mkChamp(c)));
  N.ordre.forEach(r=>add(r.nuance?"nuance":"ordre",r.t,r.id,G.ordre,false,r.cell?new Set([r.cell]):null,()=>mkOrdre(r)));
  N.generateurs.forEach(gn=>add(gn.cat||"ecrire",gn.t,gn.id,gn.poids||1,true,gn.cells?new Set(gn.cells):null,(u,f)=>fromSpec(gn.fabrique(OUTILS,u,f),gn)));
  return out;
}

/* ---------- 4. progression ----------
   Stockage, statistiques, erreurs et reprise : mémoire commune du site (src/moteur/memoire.js, window.Memoire),
   clé gram-<page.id>-v1 dans ce navigateur. Hors navigateur (outils/verifier.cjs), seul S sert au tirage. */
let S={v:1,sk:{},days:{},set:{furi:"connu",hint:1},err:[],meta:{}};
const MEM=typeof Memoire!=="undefined"?Memoire:null;
function save(){if(MEM) MEM.ecrire(N.page.id,S);}
function box(id){return S.sk[id]?S.sk[id][0]:0;}
function du(id){return !!MEM&&MEM.du(S,id);} // raté et pas encore revu deux fois
function record(id,score,cell,carte){ // 1 = juste du premier coup, 0.5 = avec aide, 0 = faux
  if(!MEM) return;
  MEM.noter(S,[id,cell?"@"+cell:null],score);
  if(score<1) MEM.erreur(S,id,carte);
  if(typeof window!=="undefined"&&window.renderDash) window.renderDash();
  save();
}

/* ---------- 5. tirage ---------- */
function weight(id){const b=box(id);return (6-b)*(6-b)+(S.sk[id]?0:6)+(du(id)?30:0);}
function pickW(pool,wf){
  let tot=0;const w=pool.map(x=>{const v=wf(x);tot+=v;return v;});
  let r=Math.random()*tot;for(let i=0;i<pool.length;i++){r-=w[i];if(r<=0) return i;}return pool.length-1;
}
let FACT=null;
function build(topic,n,mode,focus){
  if(!FACT) FACT=factories();
  const used=new Set(),shares=N.dosage[mode]||N.dosage.all;
  let pool=focus?FACT.filter(f=>f.cells&&f.cells.has(focus)) // série ciblée : tous thèmes confondus
    :FACT.filter(f=>topic==="all"?(N.THEME[f.t]||{mur:true}).mur!==false:f.t===topic);
  const mult=new Map(),items=[];
  const drawFrom=(P,k)=>{
    let tries=0;
    while(k>0&&P.length&&tries<k*6){
      tries++;
      const i=pickW(P,f=>weight(f.skill)*f.poids*(mult.get(f)||1)),f=P[i];
      const it=f.make(used,focus);
      if(!f.gen) P.splice(i,1); else mult.set(f,(mult.get(f)||1)*.35);
      if(it){it.make=f;items.push(it);k--;}
    }
  };
  const cats=Object.keys(shares);
  cats.forEach(c=>drawFrom(pool.filter(f=>f.cat===c),Math.round(n*shares[c])));
  if(items.length<n){ // compléter avec ce qui existe
    const left=pool.filter(f=>cats.includes(f.cat)&&(f.gen||!items.some(it=>it.make===f)));
    drawFrom(left.filter(f=>f.cat==="ecrire").length?left.filter(f=>f.cat==="ecrire"||!f.gen):left,n-items.length);
  }
  return shuffle(items).slice(0,n);
}
// révision : les compétences ratées, chacune une fois (deux fois s'il y en a peu : les générées changent de mots)
function buildRevision(skills){
  if(!FACT) FACT=factories();
  const used=new Set(),items=[],per=skills.length<=6?2:1;
  skills.slice(0,24).forEach(sk=>{
    const fs=FACT.filter(f=>f.skill===sk);if(!fs.length) return;
    for(let i=0;i<per;i++){
      const f=fs[rnd(fs.length)];if(i>0&&!f.gen) break;
      const it=f.make(used,null);if(it){it.make=f;items.push(it);}
    }
  });
  return shuffle(items);
}
if(typeof module!=="undefined") module.exports={buildRevision,L,N,formes,fill,fillAll,fausses,regle,matcher,norm,kana,kanji,rb,build,factories,S,MOTS,accepted,cellOf,diagGab,mkFill,mkForme,mkSens,mkRegistre,mkSituation,mkRetour,mkTransfo,mkQcm,mkChamp,frTpl};

/* ---------- 6. interface ---------- */
if(typeof document!=="undefined"){
const $=(t,c,h)=>{const e=document.createElement(t);if(c) e.className=c;if(h!=null) e.innerHTML=h;return e;};
const tcol=t=>"var(--t-"+t+")";
let wallW=null,wallFocus=null;

// couleurs des thèmes
N.themes.forEach(t=>document.documentElement.style.setProperty("--t-"+t.id,"var(--c"+((t.couleur-1)%8+1)+")"));
document.documentElement.style.setProperty("--t-mx","var(--c8)");

function cellLabel(axis,k){
  if(axis==="fn") return (N.fonctions[k]||{}).nom||k;
  if(axis==="reg") return N.REG[k]||k;
  if(axis==="t") return (N.THEME[k]||{}).nom||k;
  if(axis==="famille") return famCourt(k);
  if(axis==="gabarit"){const g=N.gabarits.find(x=>x.id===k);return g?g.lab:k;}
  return k;
}
function axisKeys(axis,cells,pos){
  const seen=[...new Set([...cells].map(c=>c.split("|")[pos]))];
  const order=axis==="fn"?Object.keys(N.fonctions):axis==="reg"?Object.keys(N.REG).map(r=>N.REGEQ[r]||r):axis==="t"?N.themes.map(t=>t.id):axis==="famille"?FAM_ORDER:axis==="gabarit"?N.gabarits.map(g=>g.id):[];
  return [...new Set(order)].filter(k=>seen.includes(k)).concat(seen.filter(k=>!order.includes(k)));
}
function renderDash(){
  if(!FACT) FACT=factories();
  if(MEM){ // compteurs, calendrier, erreurs ; maîtrise globale pour l'accueil
    const all=[...new Set(FACT.map(f=>f.skill))];
    MEM.maitrise(S,all.length?all.reduce((a,id)=>a+box(id),0)/(all.length*5):0);
    MEM.tableau();
  }
  const bars=document.getElementById("bars");bars.innerHTML="";
  N.themes.forEach(t=>{
    const ids=[...new Set(FACT.filter(f=>f.t===t.id).map(f=>f.skill))];if(!ids.length) return;
    const m=ids.reduce((a,id)=>a+box(id),0)/(ids.length*5);
    const r=$("div","barrow");r.style.setProperty("--c",tcol(t.id));
    r.append($("span","",t.nom));
    const tr=$("div","track"),fl=$("div","fill");fl.style.width=Math.round(m*100)+"%";tr.append(fl);r.append(tr);
    r.append($("span","",Math.round(m*100)+" %"));bars.append(r);
  });
  const C=N.carte,box2=document.getElementById("carte-maitrise");
  if(!C){if(box2) box2.hidden=true;return;}
  const cells=new Set();FACT.forEach(f=>f.cells&&f.cells.forEach(c=>c&&cells.add(c)));
  const rows=axisKeys(C.lignes,cells,0),cols=axisKeys(C.colonnes,cells,1);
  const resume=document.getElementById("carte-resume");
  if(resume){const AX=TX.carteAxes;
    resume.textContent=rows.length+" "+(AX[C.lignes]||TX.carteLignes)+" × "+cols.length+" "+(AX[C.colonnes]||TX.carteColonnes)+" · "+TX.carteClic;}
  let h="<thead><tr><th></th>"+cols.map(c=>'<th>'+rb(cellLabel(C.colonnes,c))+"</th>").join("")+"</tr></thead><tbody>";
  rows.forEach(r=>{
    h+="<tr><td>"+rb(cellLabel(C.lignes,r))+"</td>"+cols.map(c=>{
      const id=r+"|"+c;if(!cells.has(id)) return "<td></td>";
      const s=S.sk["@"+id],l=s?String(s[0]):"n";
      const lab=kanji(cellLabel(C.lignes,r))+", "+kanji(cellLabel(C.colonnes,c))+(s?tx("niveau",{n:s[0],r:s[1]}):TX.pasVu);
      return '<td><button type="button" class="cell" data-cell="'+id+'" data-l="'+l+'" title="'+lab+'" aria-label="'+lab+'">'+(s?s[0]:"")+'</button></td>';
    }).join("")+"</tr>";
  });
  document.getElementById("heat").innerHTML=h+"</tbody>";
}
window.renderDash=renderDash;

function seg(el,cur,on){
  const upd=v=>el.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.v===String(v))));
  upd(cur);
  el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b) return;upd(b.dataset.v);on(b.dataset.v);});
}
function segHtml(opts){return '<span class="seg">'+opts.map(o=>'<button type="button" data-v="'+o[0]+'">'+o[1]+"</button>").join("")+"</span>";}

function renderItem(it,idx,W){
  const card=$("div","card");card.style.setProperty("--c",tcol(it.t));
  const meta=$("div","meta");meta.append($("span","",TX.numero+idx),$("span","chip t",(N.THEME[it.t]||{}).nom||TX.melange));
  (it.chips||[]).forEach(c=>meta.append(typeof c==="string"?$("span","chip",c):$("span","chip jp",rb(c.jp))));
  card.append(meta);
  const q=$("div","q");card.append(q);
  const fb=$("div","fb");
  let done=false;
  const finish=(score,verdict,body)=>{
    done=true;card.classList.add(score===1?"ok":"bad");
    fb.innerHTML='<div class="verdict">'+verdict+"</div>"+body;
    record(it.skill,score,it.cell,card);W.done++;if(score===1) W.right++;
    if(score<1&&it.remake&&W.items.length<W.cap){const nx=it.remake(new Set());if(nx){nx.make=it.make;W.add(nx);fb.append($("div","why",TX.variante));}}
    W.update();
  };
  if(it.render==="field"){
    let tries=0,helped=false;
    q.innerHTML=rb(it.q);
    const row=$("div","row");
    const inp=$("input","ans");inp.type="text";inp.id="a"+W.uid+"-"+idx;inp.setAttribute("aria-label",TX.taReponse);
    inp.autocomplete="off";inp.autocapitalize="off";inp.spellcheck=false;inp.lang=SAISIE_LATINE?"fr":"ja";inp.placeholder=TX.placeholder;
    const ok=$("button","b",TX.verifier);ok.type="button";
    const hint=$("button","b ghost",TX.indice);hint.type="button";
    const giveup=$("button","b quiet",TX.voir);giveup.type="button";
    if(it.pre) row.append($("span","ctx",rb(it.pre)));
    row.append(inp);
    if(it.post) row.append($("span","ctx",rb(it.post)));
    const btns=$("div","row");btns.append(ok,hint,giveup);
    card.append(row,btns,fb);
    const full=it.pre||it.post?'<div class="fr">'+TX.phrase+" "+jp(it.pre+it.answer+it.post)+"</div>":"";
    const ansHtml='<div data-reponse="">'+TX.reponse+" "+jp(it.answer)+"</div>"+full;
    const lock=()=>{inp.disabled=ok.disabled=hint.disabled=giveup.disabled=true;};
    const check=()=>{
      if(done) return;
      const n=norm(inp.value);
      if(!n){fb.innerHTML='<div class="why">'+TX.vide+'</div>';return;}
      if(!SAISIE_LATINE&&/[a-z]/i.test(n)){fb.innerHTML='<div class="why">'+TX.latin+'</div>';return;}
      if(it.acc.test(n)){lock();const cl=tries===0&&!helped;finish(cl?1:0.5,cl?TX.juste:TX.justeAide,ansHtml+'<div class="why">'+rb(it.why)+"</div>");return;}
      tries++;
      if(tries>=2){lock();finish(0,TX.pasEncore,ansHtml+'<div class="why">'+rb(it.why2||it.why)+"</div>");return;}
      fb.innerHTML='<div class="verdict" style="color:var(--bad)">'+TX.unEssai+'</div><div class="why">'+rb(it.diag?it.diag(n):it.why)+"</div>";
      inp.focus();inp.select();
    };
    ok.addEventListener("click",check);
    inp.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.isComposing&&e.keyCode!==229){e.preventDefault();check();}});
    hint.addEventListener("click",()=>{if(done) return;helped=true;fb.innerHTML='<div class="why"><b>'+TX.indiceTitre+"</b> "+rb(it.hint||it.why)+"</div>";inp.focus();});
    giveup.addEventListener("click",()=>{if(done) return;lock();finish(0,TX.affichee,ansHtml+'<div class="why">'+rb(it.why)+"</div>");});
  }else if(it.render==="choice"){
    q.innerHTML=rb(it.q);
    const opts=$("div","opts");
    it.opts.forEach(o=>{
      const b=$("button","",o.h);b.type="button";
      b.addEventListener("click",()=>{
        if(done) return;
        opts.querySelectorAll("button").forEach((x,i)=>{x.disabled=true;if(it.opts[i].ok) x.classList.add("right");});
        if(!o.ok) b.classList.add("wrong");
        finish(o.ok?1:0,o.ok?TX.juste:TX.pasCa,'<div class="why">'+(o.ok?"":(o.why?TX.taReponseQcm+rb(o.why)+"<br>":"")+TX.rappel)+rb(it.e)+"</div>");
      });
      opts.append(b);
    });
    card.append(opts,fb);
  }else{
    const r=it.r;
    q.innerHTML=r.consigne?rb(r.consigne):TX.ordreConsigne+" « "+rb(r.fr)+" »";
    const line=$("div","tiles line"),pool=$("div","tiles");
    const target=r.ch.map(kanji).join("");let tries=0;
    const ok=$("button","b",TX.verifier);ok.type="button";ok.disabled=true;
    shuffle(r.ch.concat(r.intrus||[]).map((c,i)=>[c,i])).forEach(([c])=>{
      const b=$("button","",rb(c));b.type="button";b.dataset.k=kanji(c);
      b.addEventListener("click",()=>{if(done) return;(b.parentNode===pool?line:pool).append(b);ok.disabled=r.intrus&&r.intrus.length?line.children.length===0:pool.children.length>0;});
      pool.append(b);
    });
    const row=$("div","row");row.append(ok);
    card.append(line,pool,row,fb);
    if(r.intrus&&r.intrus.length) meta.append($("span","chip",TX.avecIntrus));
    const why=r.e?'<div class="why">'+rb(r.e)+"</div>":"";
    ok.addEventListener("click",()=>{
      if(done) return;
      const got=[...line.children].map(b=>b.dataset.k).join("");
      const ans='<div data-reponse="">'+TX.reponse+" "+jp(r.ch.join(r.joint||""))+"</div>"+why;
      if(got===target){ok.disabled=true;finish(tries?0.5:1,tries?TX.justeDeux:TX.juste,ans);return;}
      tries++;
      if(tries>=2){ok.disabled=true;finish(0,TX.pasEncore,ans);return;}
      fb.innerHTML='<div class="verdict" style="color:var(--bad)">'+TX.ordreEssai+'</div><div class="why">'+(r.indice?rb(r.indice):TX.ordreRappel)+(r.intrus&&r.intrus.length?TX.intrus:"")+"</div>";
    });
  }
  return card;
}

let UID=0;
const MODES=["all","ecrire","qcm","nuance"].map((m,i)=>[m,TX.modes[i]]);
function mountDrill(host){
  const topic=host.dataset.topic||"all",n=+host.dataset.n||12,isWall=host.classList.contains("wall");
  const W={uid:++UID,items:[],done:0,right:0,cap:n+25,topic,mode:host.dataset.mode||"all"};
  const head=$("div","drill-head");head.append($("h3","",host.dataset.title||TX.exercices));
  const score=$("span","score");head.append(score);host.append(head);
  let focusBar=null;
  if(isWall){
    const f=$("div","filters");
    const th=N.themes.filter(t=>t.mur!==false).map(t=>[t.id,t.nom.toLowerCase()]);
    f.innerHTML="<span>"+TX.theme+" "+segHtml([["all",TX.tous]].concat(th))+"</span><span>"+TX.type+" "+segHtml(MODES)+"</span>";
    host.append(f);
    focusBar=$("div","focus");focusBar.hidden=true;host.append(focusBar);
    const [sT,sM]=f.querySelectorAll(".seg");
    seg(sT,"all",v=>{W.topic=v;W.setFocus(null);});
    seg(sM,W.mode,v=>{W.mode=v;reset();});
  }
  const cards=$("div","cards");host.append(cards);
  const more=$("div","more");
  const again=$("button","b",isWall?TX.nouveauMur:TX.nouvelleSerie);again.type="button";more.append(again);
  let plus=null;
  if(isWall){plus=$("button","b ghost",TX.ajouter);plus.type="button";more.append(plus);}
  host.append(more);
  W.update=()=>{score.textContent=tx("score",{fait:W.done,total:W.items.length,juste:W.right});};
  W.add=it=>{W.items.push(it);cards.append(renderItem(it,W.items.length,W));};
  const fillW=k=>{(W.revision?buildRevision(MEM?MEM.aRevoir(S):W.revision):build(W.topic,k,W.mode,isWall?wallFocus:null)).forEach(W.add);W.cap=W.items.length+25;W.update();};
  const reset=()=>{cards.innerHTML="";W.items=[];W.done=0;W.right=0;fillW(isWall&&wallFocus?12:n);
    if(!W.items.length) cards.append($("div","why",TX.aucun));};
  again.addEventListener("click",()=>{reset();host.scrollIntoView({block:"start"});});
  if(plus) plus.addEventListener("click",()=>fillW(isWall&&wallFocus?12:20));
  if(isWall){
    W.setRevision=sk=>{ // « Réviser mes erreurs » (tableau de bord, touche r)
      wallFocus=null;W.revision=sk;focusBar.hidden=false;
      focusBar.innerHTML="<span>"+tx("revision",{n:sk.length,s:sk.length>1?"s":""})+"</span>";
      const x=$("button","b quiet",TX.revenir);x.type="button";x.addEventListener("click",()=>W.setFocus(null));focusBar.append(x);
      reset();return W.items.length;
    };
    W.setFocus=fc=>{
      wallFocus=fc;W.revision=null;
      if(fc){const [a,b]=fc.split("|");focusBar.hidden=false;
        focusBar.innerHTML="<span>"+TX.ciblee+"<b>"+rb(cellLabel(N.carte.lignes,a))+"</b>, "+rb(cellLabel(N.carte.colonnes,b))+"</span>";
        const x=$("button","b quiet",TX.revenir);x.type="button";x.addEventListener("click",()=>W.setFocus(null));focusBar.append(x);}
      else focusBar.hidden=true;
      reset();
    };
    wallW=W;
  }
  reset();
  return reset;
}

// furigana dans le texte de la leçon : [漢字|かな] → <ruby>
function rubyText(root){
  const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[];
  while(tw.nextNode()) if(/\[[^|\]]+\|[^\]]+\]/.test(tw.currentNode.nodeValue)) nodes.push(tw.currentNode);
  nodes.forEach(t=>{const s=document.createElement("span");s.innerHTML=rb(t.nodeValue.replace(/&/g,"&amp;").replace(/</g,"&lt;"));t.replaceWith(...s.childNodes);});
}

if(MEM) S=MEM.charger(N.page.id,{furi:"connu",hint:1});
document.body.className="furi-"+S.set.furi;
const lesson=document.getElementById("lesson");
rubyText(lesson);rubyText(document.querySelector("header.top"));
// thèmes : couleur de section et contrôle de la section nuances
lesson.querySelectorAll("section[data-t]").forEach(sec=>{
  const t=N.THEME[sec.dataset.t];sec.style.setProperty("--c",tcol(sec.dataset.t));
  if(t&&t.nuances!==false&&!sec.querySelector(".nuances")){
    const a=$("div","alerte",TX.alerteNuances);
    (sec.querySelector("h2")||sec.firstChild).after(a);
    console.warn("Thème sans section nuances :",sec.dataset.t);
  }
});
// mise en page pleine largeur : un bloc (section, .cours ou .nuances) qui finit par une série
// passe sur deux colonnes, texte à gauche (.col-texte) et exercices à droite (voir style.css)
function colonnes(racine){
  racine.querySelectorAll("section, .cours, .nuances").forEach(b=>{
    if(b.matches("section")&&b.querySelector(":scope>.cours, :scope>.nuances")) return;
    const d=b.lastElementChild;if(!d||!d.classList.contains("drill")||d.classList.contains("wall")) return;
    const txt=$("div","col-texte"),g=$("div","bloc2");
    [...b.children].forEach(c=>{if(c!==d&&!(b.matches("section")&&c.matches(".kicker,h2"))) txt.append(c);});
    b.append(g);g.append(txt,d);
  });
}
colonnes(lesson);
// barre de navigation
const nav=document.querySelector("#nav .wrap");
lesson.querySelectorAll("section[data-t],section[data-nav]").forEach(sec=>{
  if(!sec.id) return;
  const a=$("a","",sec.dataset.nav||(N.THEME[sec.dataset.t]||{}).nom||sec.id);a.href="#"+sec.id;
  a.style.setProperty("--c",sec.dataset.t?tcol(sec.dataset.t):sec.id==="mur"?"var(--accent)":"var(--c8)");nav.append(a);
});
// réglages
const furiSeg=document.getElementById("seg-furi");
furiSeg.querySelector('[data-v="connu"]').textContent=tx("auDela",{niveau:N.page.niveau});
document.getElementById("lab-forme").textContent=N.page.libelleForme;
document.querySelector("#mur .drill.wall").dataset.n=N.page.mur;
const resets=[...document.querySelectorAll(".drill")].map(mountDrill);
if(MEM) MEM.brancher({id:N.page.id,S,reviser:sk=>wallW?wallW.setRevision(sk):0,rafraichir:renderDash,
  reinitialiser:()=>{if(wallW&&wallW.revision) wallW.setFocus(null);resets.forEach(r=>r());}});
renderDash();
const heat=document.getElementById("heat");
if(heat) heat.addEventListener("click",e=>{
  const b=e.target.closest(".cell");if(!b||!wallW) return;
  wallW.setFocus(b.dataset.cell);document.getElementById("mur").scrollIntoView({block:"start"});
});
seg(furiSeg,S.set.furi,v=>{S.set.furi=v;document.body.className="furi-"+v;save();});
seg(document.getElementById("seg-hint"),S.set.hint?1:0,v=>{S.set.hint=+v;save();resets.forEach(r=>r());});
// effacement (pied de page, panneau Sauvegarde, accueil, autre onglet) : géré par la mémoire, qui appelle reinitialiser
}
