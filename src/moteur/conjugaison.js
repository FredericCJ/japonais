// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Conjugaison du moteur : analyse des mots du lexique (verbes, adjectifs, noms), formes, gabarits à jetons ({TE}もいい),
   règles expliquées et erreurs typiques. Fonctions pures, sans réglage de page ni hasard.
   Les verbes, explications et diagnostics de la page conjugaison-n5 et de son entraînement de rapidité s'appuient dessus :
   src/lecons/conjugaison-n5/langue.js. */
import {kana,kanji,same} from "./texte.js";

const GO={"う":"わいうえお","つ":"たちつてと","る":"らりるれろ","む":"まみむめも","ぶ":"ばびぶべぼ","ぬ":"なにぬねの","く":"かきくけこ","ぐ":"がぎぐげご","す":"さしすせそ"};
const GOTE={"う":"って","つ":"って","る":"って","む":"んで","ぶ":"んで","ぬ":"んで","く":"いて","ぐ":"いで","す":"して"};
const IROW="いきしちにひみりぎじぢびぴ", EROW="えけせてねへめれげぜでべぺ";
export const FAM_ORDER=["g-う","g-つ","g-る","g-む","g-ぶ","g-ぬ","g-く","g-ぐ","g-す","iku","aru","g-r2","ichi","suru","kuru","ai","ii","ana","nom"];
const FAM_COURT={"g-r2":"faux ichidan",iku:"行く",aru:"ある",ichi:"ichidan",suru:"する",kuru:"来る",ai:"adj. い",ii:"いい",ana:"adj. な",nom:"nom"};
const FAM_LONG={"g-r2":"un godan déguisé en ‑iru/‑eru",iku:"l'exception 行く",aru:"l'exception ある",ichi:"un ichidan",suru:"irrégulier (する)",kuru:"irrégulier (来る)",ai:"un adjectif en い",ii:"l'adjectif irrégulier いい",ana:"un adjectif en な",nom:"un nom"};
export function famCourt(f){return FAM_COURT[f]||"〜"+f.slice(2);}
export function famLong(f){return FAM_LONG[f]||"un godan en "+f.slice(2)+(f==="g-る"?" (‑aru, ‑uru, ‑oru)":"");}
const ESTVERBE={g:1,i:1,s:1,k:1};
export function analyse(W){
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
export function formes(W,rule){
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
export const first=v=>Array.isArray(v)?v[0]:v;
export function fill(tpl,F){let ok=true;const s=tpl.replace(/\{(\w+)\}/g,(m,k)=>{if(F[k]==null){ok=false;return "";}return first(F[k]);});return ok?s:null;}
export function fillAll(tpl,F){
  let out=[""];const parts=tpl.split(/(\{\w+\})/);
  for(const p of parts){
    const m=p.match(/^\{(\w+)\}$/);
    if(!m){out=out.map(o=>o+p);continue;}
    const v=F[m[1]];if(v==null) return null;
    const vs=Array.isArray(v)?v:[v];out=out.flatMap(o=>vs.map(x=>o+x));
  }
  return out;
}
export const TOK_NOM={DIC:"forme du dictionnaire",A:"forme ない",I:"radical en i (forme ます)",TE:"forme て",TA:"forme た",BA:"forme en ば",POT:"forme potentielle",VOL:"forme volitive",IMP:"forme impérative",PASS:"forme passive",CAUS:"forme causative",CH:"forme て contractée (ちゃ / じゃ)",ATTR:"forme devant un nom",ADV:"forme adverbiale"};
const IRR={
  suru:{DIC:"する",A:"しない",I:"します",TE:"して",TA:"した",BA:"すれば",POT:"できる",VOL:"しよう",IMP:"しろ",PASS:"される",CAUS:"させる",CH:"しちゃ",ATTR:"する"},
  kuru:{DIC:"くる",A:"こない",I:"きます",TE:"きて",TA:"きた",BA:"くれば",POT:"こられる",VOL:"こよう",IMP:"こい",PASS:"こられる",CAUS:"こさせる",CH:"きちゃ",ATTR:"くる"}};
const ICHI_SUF={A:"ない",I:"ます",TE:"て",TA:"た",BA:"れば",POT:"られる",VOL:"よう",IMP:"ろ",PASS:"られる",CAUS:"させる",CH:"ちゃ"};
// explication de la formation d'un jeton pour ce mot
export function regle(W,tok){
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
export function regleTpl(W,g){return g.toks.filter(t=>t!=="DIC").map(t=>regle(W,t)).join(" ");}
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
export function fausses(W,tpl){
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

// pour remonter d'une forme au dictionnaire
export const REV={TE:"Pour remonter : って ← う, つ ou る ; んで ← む, ぶ ou ぬ ; いて ← く (et [行|い]って ← [行|い]く) ; いで ← ぐ ; して ← す ou する ; て seul après un son e ou i ← souvent un ichidan.",
  A:"Pour remonter : godan, rangée a → rangée u (か → く, わ → う, ら → る…) ; ichidan, on remet る ; し ← する ; こ ← [来|く]る ; ない seul ← ある.",
  I:"Pour remonter : godan, rangée i → rangée u (き → く, い → う, り → る…) ; ichidan, on remet る ; し ← する ; き ← [来|く]る."};
REV.TA=REV.TE;REV.CH=REV.TE;
