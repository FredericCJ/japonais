// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Outils texte du moteur : furigana [漢字|かな], comparaison des réponses, français des consignes.
   Ce qui ne dépend pas de la page est exporté tel quel ; ce qui dépend de ses réglages (kanji connus, saisie en
   japonais ou en lettres latines) est créé par creerTexte(page). */

const KANJI_N5="一二三四五六七八九十百千万円日月火水木金土年時分半間今先午前後毎何週上下左右中外東西南北人男女子父母友名大小高安新古長多少白行来食見聞読書話買出入立休会学校生本語電車駅道店社国山川天気雨飲";
const KANJI_N4="同事自発者地業方場員開手力問代明動京目通言理体田主題意不作用度強公持野以思家世正院心界教文元重近考画海売知集別物使品計死特私始朝運終台広住真有口町料工建空急止送切転研足究楽起着病質待試族銀早映親験英医仕去味写字答夜音注帰歌悪図室歩風紙黒花春赤青館屋色走秋夏習洋旅服夕借曜肉貸堂鳥飯勉冬昼茶弟牛魚兄犬妹姉漢";
// lectures qu'un kanji connu ne laisse pas deviner : [行|おこな]う n'est pas [行|い]く. Elles gardent leurs furigana.
const LECTURES_A_PART=new Set(["行|おこな","行|おこ","外|はず","間|ま","生|い","後|のち","出来|でき","本日|ほんじつ","先日|せんじつ",
  "一行|いちぎょう","今日中|きょうじゅう","一日中|いちにちじゅう","年中|ねんじゅう"]);

/* ---------- furigana ---------- */
export function kana(s){return String(s).replace(/\[([^|\]]+)\|([^\]]+)\]/g,"$2");}
export function kanji(s){return String(s).replace(/\[([^|\]]+)\|([^\]]+)\]/g,"$1");}

/* ---------- comparaison ---------- */
const PONCT=/[\s。、．.,!！?？〜~「」『』（）()＿_・…]/g;
export function clean(x){return String(x).replace(PONCT,"");}
export function toRe(s){return s.replace(/\[([^|\]]+)\|([^\]]+)\]|([.*+?^${}()|\\[\]])/g,(m,b,r,sp)=>sp?"\\"+sp:"(?:"+b+"|"+r+")");}
export function same(a,b){return kanji(a)===kanji(b)||kana(a)===kana(b);}

/* ---------- français ----------
   {fr} = sens à l'infinitif, {de_fr} = « de / d' » + sens, {fr_tu} {fr_vous} {fr_je} = verbe pronominal accordé */
export function de(x){return (/^[aeiouyéèêâîôh]/i.test(x)?"d'":"de ")+x;}
export function per(fr,w){
  const m={vous:["vous ","vous ","votre","vos"],tu:["te ","t'","ton","tes"],je:["me ","m'","mon","mes"]}[w];
  return fr.replace(/^se /,m[0]).replace(/^s'/,m[1]).replace(/\bson\b/,m[2]).replace(/\bses\b/,m[3]);
}
export function frTpl(tpl,W){
  if(!tpl||!W.fr) return null;
  return tpl.replace(/\{de_fr\}/g,de(W.fr)).replace(/\{fr_tu\}/g,per(W.fr,"tu")).replace(/\{fr_vous\}/g,per(W.fr,"vous"))
    .replace(/\{fr_je\}/g,per(W.fr,"je")).replace(/\{de_fr_tu\}/g,de(per(W.fr,"tu"))).replace(/\{fr\}/g,W.fr);
}

/* ---------- selon la page ----------
   page = {niveau, kanjiConnus, saisie} (réglages de donnees.js). Saisie : par défaut en japonais (kana ou kanji, lettres
   latines refusées). saisie:"latin" = réponses en lettres latines (page de démonstration en français) : minuscules et
   majuscules confondues, accents exigés (un oubli d'accent reçoit un rappel ciblé). */
export function creerTexte(page){
  const latine=page.saisie==="latin";
  const connus=(page.niveau==="N5"?KANJI_N5:KANJI_N5+KANJI_N4)+(page.kanjiConnus||"");
  // furigana en HTML ; class="connu" quand tous les kanji sont du niveau de la page, et la lecture ordinaire
  function rb(s){return String(s).replace(/\[([^|\]]+)\|([^\]]+)\]/g,(m,b,r)=>{const ok=!LECTURES_A_PART.has(b+"|"+r)&&[...b].every(c=>connus.includes(c)||!/[一-鿿々]/.test(c));return "<ruby"+(ok?' class="connu"':"")+">"+b+"<rt>"+r+"</rt></ruby>";});}
  const jp=m=>'<span class="jp">'+rb(m)+"</span>";
  function norm(x){const s=clean(String(x).normalize("NFKC")).replace(/(よね|よ|ね)$/,"");return latine?s.toLowerCase().replace(/[’‘`´]/g,"'"):s;}
  // accepte kana ou kanji pour chaque [漢字|かな], contexte avant/après facultatif
  // l'expression garde ses formes justes et leur contexte (formes, avant, apres), pour montrer l'écart (ecart.js)
  function matcher(list,pre,post){const R=x=>toRe(clean(latine?String(x).normalize("NFC").toLowerCase():x));return Object.assign(new RegExp("^"+(pre?"(?:"+R(pre)+")?":"")+"(?:"+list.map(R).join("|")+")"+(post?"(?:"+R(post)+")?":"")+"$"),{formes:list,avant:pre||"",apres:post||""});}
  return {latine,rb,jp,norm,matcher};
}
