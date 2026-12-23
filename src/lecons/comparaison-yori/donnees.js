// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* =====================================================================
   Données de la page « Comparer avec より, のほうが, どちら, 一番, ほど ».
   Presque tout est fabriqué par des générateurs à partir de tables :
   - PR : les prédicats (adjectifs, expressions verbales) et leur français ;
   - FAITS : des comparaisons vraies (A gagne toujours : « A est plus P que B ») ;
   - NEUTRES : des paires sans gagnant connu (deux sacs, deux collègues…),
     tirées dans un sens ou dans l'autre : pour les exercices de compréhension,
     où la connaissance du monde ne doit pas aider ;
   - ACTIONS : deux actions comparées (verbe + より / ほうが) ;
   - GROUPES : trois choses ou plus (一番, 何 / 誰 / どこ / いつ / どれ).
   Carte de maîtrise : une ligne par notion (fonctions), une colonne par type
   d'exercice (registres : comprendre, écrire, transformer, choisir, ordre).
   Réglage « Aide » masqué : plus d'amorce devant les champs (toute phrase juste
   est acceptée) ni de traduction sous les questions japonaises.
   Furigana : [漢字|かな]. Format : GUIDE.md du dépôt.
   ===================================================================== */

/* ---------- outils ---------- */
const voy=s=>/^[aeiouyéèêâîôh]/i.test(s);
const que=s=>(voy(s)?"qu'":"que ")+s;
const deF=s=>(voy(s)?"d'":"de ")+s;
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const reJ=s=>String(s).replace(/\[([^|\]]+)\|([^\]]+)\]|([.*+?^${}()|\\[\]])/g,(m,b,r,x)=>x?"\\"+x:"(?:"+b+"|"+r+")");
const PCT=/[\s。、．.,!！?？〜~「」『』（）()＿_・…\/]/g;
const net=s=>String(s).replace(PCT,"").replace(/(よね|よ|ね)$/,"");
const pick=(O,a)=>a[O.rnd(a.length)];
const uniqT=o=>{const vu=new Set();return o.filter(x=>{const t=net(Array.isArray(x)?x[0]:x);if(vu.has(t)) return false;vu.add(t);return true;});};
const dur=()=>typeof S!=="undefined"&&S.set&&String(S.set.hint)==="0"; // aide masquée
const tire=(O,a,deja)=>{const l=a.filter(x=>!deja||!deja.has(x));const x=pick(O,l.length?l:a);if(deja) deja.add(x);return x;};
const REGNOM={n:"neutre",p:"poli",f:"familier"};
const jpS=s=>"<span class=\"jp\">"+s+"</span>";
const bulle=(qui,s)=>"<span class=\"fr\">"+qui+" :</span> "+jpS("「"+s+"」");
const PERSP={p:["Ton chef","Une collègue","Un voisin","Ta professeure"],f:["Un ami","Ta sœur","Ton colocataire","Une amie"]};
const trad=fr=>dur()?"":"<br><span class=\"fr\">« "+fr+" »</span>";

/* ---------- prédicats ---------- */
// français : plus (« est plus grand »), pas (« n'est pas aussi grand »), aussi, sup (« est le plus grand »)
const ADJ=(m,f)=>{const a=g=>g==="f"?f:m;return {plus:g=>"est plus "+a(g),pas:g=>"n'est pas aussi "+a(g),aussi:g=>"est aussi "+a(g),sup:g=>"est "+(g==="f"?"la":"le")+" plus "+a(g)};};
const PR={
  ookii:{j:"[大|おお]きい",cl:"ai",fr:ADJ("grand","grande")},
  chiisai:{j:"[小|ちい]さい",cl:"ai",fr:ADJ("petit","petite")},
  takai_h:{j:"[高|たか]い",cl:"ai",fr:ADJ("haut","haute")},
  takai_p:{j:"[高|たか]い",cl:"ai",fr:ADJ("cher","chère")},
  yasui:{j:"[安|やす]い",cl:"ai",fr:{plus:g=>"est moins "+(g==="f"?"chère":"cher"),pas:()=>"n'est pas aussi bon marché",aussi:()=>"est aussi bon marché",sup:g=>"est "+(g==="f"?"la moins chère":"le moins cher")}},
  hayai:{j:"[速|はや]い",cl:"ai",fr:ADJ("rapide","rapide")},
  osoi:{j:"[遅|おそ]い",cl:"ai",fr:ADJ("lent","lente")},
  omoi:{j:"[重|おも]い",cl:"ai",fr:ADJ("lourd","lourde")},
  karui:{j:"[軽|かる]い",cl:"ai",fr:ADJ("léger","légère")},
  atarashii:{j:"[新|あたら]しい",cl:"ai",fr:ADJ("récent","récente")},
  furui:{j:"[古|ふる]い",cl:"ai",fr:ADJ("ancien","ancienne")},
  nagai:{j:"[長|なが]い",cl:"ai",fr:ADJ("long","longue")},
  muzukashii:{j:"[難|むずか]しい",cl:"ai",fr:ADJ("difficile","difficile")},
  yasashii:{j:"[易|やさ]しい",cl:"ai",fr:ADJ("facile","facile")},
  omoshiroi:{j:"[面白|おもしろ]い",cl:"ai",fr:ADJ("intéressant","intéressante")},
  hiroi:{j:"[広|ひろ]い",cl:"ai",fr:ADJ("spacieux","spacieuse")},
  atsui:{j:"[暑|あつ]い",cl:"ai",fr:ADJ("chaud","chaude")},
  samui:{j:"[寒|さむ]い",cl:"ai",fr:ADJ("froid","froide")},
  karai:{j:"[辛|から]い",cl:"ai",fr:ADJ("épicé","épicée")},
  amai:{j:"[甘|あま]い",cl:"ai",fr:ADJ("sucré","sucrée")},
  oishii:{j:"おいしい",cl:"ai",fr:{plus:g=>"est "+(g==="f"?"meilleure":"meilleur"),pas:g=>"n'est pas aussi "+(g==="f"?"bonne":"bon"),aussi:g=>"est aussi "+(g==="f"?"bonne":"bon"),sup:g=>"est "+(g==="f"?"la meilleure":"le meilleur")}},
  isog_j:{j:"[忙|いそが]しい",cl:"ai",fr:ADJ("chargé","chargée")},
  isog_p:{j:"[忙|いそが]しい",cl:"ai",fr:ADJ("occupé","occupée")},
  wakai:{j:"[若|わか]い",cl:"ai",fr:ADJ("jeune","jeune")},
  sega:{j:"[背|せ]が[高|たか]い",cl:"ai",fr:ADJ("grand","grande")},
  ashi:{j:"[足|あし]が[速|はや]い",cl:"ai",fr:{plus:()=>"court plus vite",pas:()=>"ne court pas aussi vite",aussi:()=>"court aussi vite",sup:()=>"court le plus vite"}},
  gentil:{j:"[優|やさ]しい",cl:"ai",fr:ADJ("gentil","gentille")},
  shizuka:{j:"[静|しず]か",cl:"na",fr:ADJ("calme","calme")},
  benri:{j:"[便利|べんり]",cl:"na",fr:ADJ("pratique","pratique")},
  nigiyaka:{j:"にぎやか",cl:"na",fr:ADJ("animé","animée")},
  kirei:{j:"きれい",cl:"na",fr:ADJ("beau","belle")},
  anzen:{j:"[安全|あんぜん]",cl:"na",fr:ADJ("sûr","sûre")},
  genki:{j:"[元気|げんき]",cl:"na",fr:ADJ("énergique","énergique")},
  yuumei:{j:"[有名|ゆうめい]",cl:"na",fr:ADJ("célèbre","célèbre")},
  ryouri:{j:"[料理|りょうり]が[上手|じょうず]",cl:"na",fr:ADJ("doué en cuisine","douée en cuisine")},
  uta:{j:"[歌|うた]が[上手|じょうず]",cl:"na",fr:ADJ("doué pour le chant","douée pour le chant")},
  eigo:{j:"[英語|えいご]が[上手|じょうず]",cl:"na",fr:ADJ("doué en anglais","douée en anglais")},
  nihongo:{j:"[日本語|にほんご]が[上手|じょうず]",cl:"na",fr:ADJ("doué en japonais","douée en japonais")},
  ninki:{j:"[人気|にんき]がある",cl:"v",vp:"[人気|にんき]があります",vn:"[人気|にんき]がない",vnp:["[人気|にんき]がありません","[人気|にんき]がないです"],fr:ADJ("populaire","populaire")},
  jikan:{j:"[時間|じかん]がかかる",cl:"v",vp:"[時間|じかん]がかかります",vn:"[時間|じかん]がかからない",vnp:["[時間|じかん]がかかりません","[時間|じかん]がかからないです"],
    fr:{plus:()=>"prend plus de temps",pas:()=>"ne prend pas autant de temps",aussi:()=>"prend autant de temps",sup:()=>"prend le plus de temps"}},
  suki:{j:"[好|す]き",cl:"na"},
  raku:{j:"[楽|らく]",cl:"na"},
  tanoshii:{j:"[楽|たの]しい",cl:"ai"}
};
// formes japonaises d'un prédicat. r : n (neutre), p (poli), f (familier)
function aff(P,r){
  if(P.cl==="ai") return r==="p"?[P.j+"です"]:[P.j];
  if(P.cl==="na") return r==="p"?[P.j+"です"]:r==="f"?[P.j]:[P.j+"だ",P.j];
  return r==="p"?[P.vp]:[P.j];
}
const ku=j=>/いい$/.test(j)?j.replace(/いい$/,"よく"):j.slice(0,-1)+"く";
function neg(P,r){
  if(P.cl==="ai"){const k=ku(P.j);return r==="p"?[k+"ないです",k+"ありません"]:[k+"ない"];}
  if(P.cl==="na") return r==="p"?[P.j+"じゃないです",P.j+"じゃありません",P.j+"ではありません",P.j+"ではないです"]:[P.j+"じゃない",P.j+"ではない"];
  return r==="p"?P.vnp:[P.vn];
}
// morceaux d'une forme négative pour la remise en ordre
function negMorceaux(P,r){
  if(P.cl==="ai") return [ku(P.j),r==="p"?"ないです":"ない"];
  if(P.cl==="na") return [P.j,"じゃ",r==="p"?"ないです":"ない"];
  return [r==="p"?P.vnp[0]:P.vn];
}

/* ---------- comparaisons vraies : [A (gagne), français, genre, B, français, genre, prédicat] ---------- */
const FAITS=[
  ["[東京|とうきょう]","Tokyo","m","[大阪|おおさか]","Osaka","m","ookii"],
  ["スカイツリー","la Skytree","f","[東京|とうきょう]タワー","la tour de Tokyo","f","takai_h"],
  ["[富士山|ふじさん]","le mont Fuji","m","[高尾山|たかおさん]","le mont Takao","m","takai_h"],
  ["[新幹線|しんかんせん]","le shinkansen","m","バス","le bus","m","hayai"],
  ["[飛行機|ひこうき]","l'avion","m","[新幹線|しんかんせん]","le shinkansen","m","hayai"],
  ["[北海道|ほっかいどう]","Hokkaidō","m","[九州|きゅうしゅう]","Kyūshū","m","ookii"],
  ["[奈良|なら]","Nara","m","[京都|きょうと]","Kyoto","m","furui"],
  ["[京都|きょうと]","Kyoto","m","[東京|とうきょう]","Tokyo","m","shizuka"],
  ["[新宿|しんじゅく]","Shinjuku","m","[鎌倉|かまくら]","Kamakura","m","nigiyaka"],
  ["タクシー","le taxi","m","バス","le bus","m","takai_p"],
  ["スーパー","le supermarché","m","コンビニ","la supérette","f","yasui"],
  ["[牛肉|ぎゅうにく]","le bœuf","m","[鶏肉|とりにく]","le poulet","m","takai_p"],
  ["[日本語|にほんご]","le japonais","m","[英語|えいご]","l'anglais","m","muzukashii"],
  ["[象|ぞう]","l'éléphant","m","[馬|うま]","le cheval","m","omoi"],
  ["[自転車|じてんしゃ]","le vélo","m","[車|くるま]","la voiture","f","osoi"],
  ["[車|くるま]","la voiture","f","[新幹線|しんかんせん]","le shinkansen","m","jikan"],
  ["[今年|ことし]の[夏|なつ]","cet été","m","[去年|きょねん]の[夏|なつ]","l'été dernier","m","atsui"],
  ["このレストラン","ce restaurant","m","あのレストラン","celui-là","m","ninki","ce restaurant-là"],
  ["[地下鉄|ちかてつ]","le métro","m","バス","le bus","m","benri"],
  ["[地図|ちず]アプリ","l'appli de cartes","f","[紙|かみ]の[地図|ちず]","la carte papier","f","benri"],
  ["カレー","le curry","m","シチュー","le ragoût","m","karai"],
  ["ケーキ","le gâteau","m","せんべい","le senbei","m","amai"],
  ["[今日|きょう]のテスト","l'examen d'aujourd'hui","m","[昨日|きのう]のテスト","celui d'hier","m","yasashii","l'examen d'hier"],
  ["[新|あたら]しいパソコン","le nouvel ordinateur","m","[古|ふる]いパソコン","l'ancien","m","hayai","l'ancien ordinateur"],
  ["[兄|あに]の[部屋|へや]","la chambre de mon frère","f","[私|わたし]の[部屋|へや]","la mienne","f","hiroi","ma chambre"],
  ["[月曜日|げつようび]","le lundi","m","[日曜日|にちようび]","le dimanche","m","isog_j"],
  ["[冬|ふゆ]の[北海道|ほっかいどう]","Hokkaidō en hiver","m","[冬|ふゆ]の[東京|とうきょう]","Tokyo en hiver","m","samui"],
  ["[沖縄|おきなわ]の[海|うみ]","la mer à Okinawa","f","[東京|とうきょう]の[海|うみ]","celle de Tokyo","f","kirei","la mer à Tokyo"],
  ["[電車|でんしゃ]","le train","m","[車|くるま]","la voiture","f","anzen"],
  ["この[辞書|じしょ]","ce dictionnaire","m","あの[辞書|じしょ]","celui-là","m","omoi","ce dictionnaire-là"],
  ["[富士山|ふじさん]","le mont Fuji","m","[高尾山|たかおさん]","le mont Takao","m","yuumei"],
  ["[大阪|おおさか]","Osaka","m","[奈良|なら]","Nara","m","nigiyaka"]
].map(a=>({A:a[0],fa:a[1],ga:a[2],B:a[3],fb:a[4],gb:a[5],P:PR[a[6]],k:a[6],fbs:a[7]}));

/* ---------- paires neutres (aucun gagnant connu) ---------- */
const NEUTRES=[
  {qui:"Qui",preds:["sega","wakai","isog_p","genki","ryouri","uta","ashi","eigo","gentil"],items:[
    ["[田中|たなか]さん","M. Tanaka","m"],["[山田|やまだ]さん","Mme Yamada","f"],["[鈴木|すずき]さん","M. Suzuki","m"],["[佐藤|さとう]さん","Mme Satō","f"],
    ["マリーさん","Marie","f"],["ポールさん","Paul","m"],
    ["[兄|あに]","mon grand frère","m",1],["[姉|あね]","ma grande sœur","f",1],["[弟|おとうと]","mon petit frère","m",1],["[妹|いもうと]","ma petite sœur","f",1]]},
  {qui:"Lequel",preds:["omoi","karui","takai_p","yasui","ookii","chiisai","atarashii","furui"],items:[
    ["[赤|あか]いかばん","le sac rouge","m"],["[青|あお]いかばん","le sac bleu","m"],["[黒|くろ]いかばん","le sac noir","m"],["[白|しろ]いかばん","le sac blanc","m"]]},
  {qui:"Lequel",preds:["omoshiroi","muzukashii","yasashii","nagai","atarashii","takai_p","yuumei"],items:[
    ["[赤|あか]い[本|ほん]","le livre rouge","m"],["[青|あお]い[本|ほん]","le livre bleu","m"],["[緑|みどり]の[本|ほん]","le livre vert","m"],["[黄色|きいろ]い[本|ほん]","le livre jaune","m"]]},
  {qui:"Lequel",preds:["yasui","shizuka","ninki","oishii","hiroi","takai_p","nigiyaka"],items:[
    ["[駅前|えきまえ]のカフェ","le café de la gare","m"],["[公園|こうえん]のカフェ","le café du parc","m"],["[大学|だいがく]のカフェ","le café de la fac","m"],["[会社|かいしゃ]の[近|ちか]くのカフェ","le café près du bureau","m"]]}
];
function neutre(O){
  const c=pick(O,NEUTRES),k=pick(O,c.preds);
  const it=c.items.filter(i=>!(k==="wakai"&&i[3]));
  const [x,y]=O.shuffle(it).slice(0,2);
  return {A:x[0],fa:x[1],ga:x[2],B:y[0],fb:y[1],gb:y[2],P:PR[k],k,qui:c.qui};
}
// src : "reel" (FAITS), "neutre" ou "tout"
const paire=(O,deja,src)=>src==="neutre"||(src==="tout"&&O.rnd(2))?neutre(O):tire(O,FAITS,deja);

/* ---------- phrases françaises ---------- */
const frPlus=p=>cap(p.fa)+" "+p.P.fr.plus(p.ga)+" "+que(p.fb)+".";
const fbS=p=>p.fbs||p.fb; // B en tête de phrase : pas de pronom (« celui-là » → « ce restaurant-là »)
const frPlusInv=p=>cap(fbS(p))+" "+p.P.fr.plus(p.gb)+" "+que(p.fa)+".";
const frPas=p=>cap(fbS(p))+" "+p.P.fr.pas(p.gb)+" "+que(p.fa)+".";       // B n'est pas aussi P que A (vrai)
const frPasInv=p=>cap(p.fa)+" "+p.P.fr.pas(p.ga)+" "+que(p.fb)+".";    // faux
const frAussi=p=>cap(p.fa)+" "+p.P.fr.aussi(p.ga)+" "+que(p.fb)+".";
const frAussiB=p=>cap(fbS(p))+" "+p.P.fr.aussi(p.gb)+" "+que(p.fa)+".";

/* ---------- phrases japonaises (A gagne) ---------- */
const ADV=["","ずっと","[少|すこ]し","ちょっと"];
const HO=["の[方|ほう]が"];
const J={
  yo:(p,r)=>p.A+"は"+p.B+"より"+aff(p.P,r)[0],
  ho:(p,r)=>p.B+"より"+p.A+"の[方|ほう]が"+aff(p.P,r)[0],
  ho2:(p,r)=>p.A+"の[方|ほう]が"+p.B+"より"+aff(p.P,r)[0],
  hd:(p,r)=>p.B+"は"+p.A+"ほど"+neg(p.P,r)[0],
  on:(p,r)=>p.A+"は"+p.B+"と[同|おな]じぐらい"+aff(p.P,r)[0]
};
function repYo(p,r){const L=[];aff(p.P,r).forEach(x=>["より","よりも"].forEach(y=>ADV.forEach(a=>L.push(p.B+y+a+x))));return L;}
function repHo(p,r){const L=[];aff(p.P,r).forEach(x=>HO.concat(["が"]).forEach(h=>ADV.forEach(a=>{L.push(p.A+h+a+x);L.push("も"+p.A+h+a+x);})));return L;}
function repLibre(p,r){
  const L=[];
  aff(p.P,r).forEach(x=>ADV.forEach(a=>["より","よりも"].forEach(y=>{
    L.push(p.A+"は"+p.B+y+a+x);
    HO.forEach(h=>{L.push(p.A+h+p.B+y+a+x);L.push(p.B+y+p.A+h+a+x);});
    L.push(p.B+y+p.A+"が"+a+x);
  })));
  return L;
}
function repHd(p,r){return neg(p.P,r).map(x=>p.A+"ほど"+x);}
function repOn(p,r){
  const L=[];
  aff(p.P,r).forEach(x=>["ぐらい","くらい"].forEach(g=>{
    const s="[同|おな]じ"+g+x;
    L.push(p.A+"は"+p.B+"と"+s,p.A+"と"+p.B+"は"+s,p.A+"も"+p.B+"も"+s);
  }));
  return L;
}

/* ---------- rappels et pièges ---------- */
const E_YO=p=>"「"+p.B+"より」 = « "+que(p.fb)+" » : より suit la référence, celle qui est « moins ». Le gagnant ("+p.fa+") prend は (thème) ou のほうが. L'adjectif ne change pas : pas de mot pour « plus ».";
const E_HD=p=>"「"+p.A+"ほど〜ない」 = « pas aussi … "+que(p.fa)+" ». ほど marque celui qui gagne, et le verbe est au négatif. Même information que 「"+p.A+"は"+p.B+"より…」.";
const TRES="Dans une comparaison, pas de とても (« très », absolu). « Bien plus » : ずっと. « Un peu plus » : 少し, ちょっと.";
const MOTTO="もっと = « encore plus » : il suppose que l'autre est déjà P. Pour « bien plus » : ずっと, ou rien.";
const KARA="から = « depuis, à partir de » (lieu, temps) ou « parce que ». Le point de comparaison prend より.";
function pgComp(p){
  const ra=reJ(net(p.A)),rb=reJ(net(p.B));
  const L=[
    ["(?:^|は|が)"+ra+"より","Inversé ! 「"+p.A+"より」 voudrait dire « "+que(p.fa)+" » : "+p.fa+" deviendrait la référence, donc le perdant. より suit "+p.fb+"."],
    ["^"+rb+"(?:は|の(?:ほう|方)が|が)","Inversé ! Tu présentes "+p.fb+" comme le gagnant. Ici c'est "+p.fa+" qui gagne : 「"+p.A+"は」 ou 「"+p.A+"のほうが」, et 「"+p.B+"より」."],
    ["とても",TRES],["もっと",MOTTO],["(?:^|は)"+rb+"から",KARA],
    ["ほど","ほど sert à « pas aussi … que », avec un verbe au négatif. Pour « plus … que » : より."],
    ["の(?:ほう|方)は","のほうが : が désigne le gagnant. は le transformerait en simple thème, et la phrase ne choisit plus."],
    ["(?:^|より|も)"+ra+"(?:ほう|方)","Entre un nom et ほう, il faut の : 「"+p.A+"のほう」."]
  ];
  if(p.P.cl==="ai") L.push(["いだ$","Adjectif en い : jamais だ après (高いだ ✗). Neutre : 高い ; poli : 高いです."]);
  if(p.P.cl==="na") L.push(["(?:な|だ)です$","Adjectif en な : 静かです, sans な ni だ devant です."]);
  return L;
}
function pgHd(p){
  const ra=reJ(net(p.A)),rb=reJ(net(p.B));
  return [
    ["より","より + négatif est rare et maladroit. Pour « pas aussi … que », le japonais prend ほど : 「"+p.A+"ほど〜ない」."],
    ["(?:^|は)"+rb+"ほど","Inversé : ほど suit celui qui gagne ("+p.fa+"). 「"+p.B+"ほど」 dirait que c'est "+p.fb+" qui l'emporte."],
    ["^"+ra+"は","Inversé : la phrase parle ici de "+p.fb+", celui qui ne gagne pas : 「"+p.B+"は」."],
    ["ほど(?!.*(?:ない|ません|ないです)$)","ほど veut un verbe au négatif : 〜くない, 〜じゃない, 〜ません."],
    ["とても",TRES]
  ];
}

// registre : en dernier, quand la structure est juste mais pas la politesse
const pgReg=r=>r==="p"?[["^(?!.*(?:です|ます|ません|でした|ですか|ますか)$)","Registre poli demandé : termine par です, ます ou ません."]]
  :[["(?:です|ます|ません|でした)(?:か)?$","Registre "+REGNOM[r]+" demandé : sans です ni ます."]];

/* ---------- générateurs : より et のほうが ---------- */
// « Qui / Lequel / Laquelle est le plus … ? » (féminin si les deux noms le sont)
const qg=p=>p.ga==="f"&&p.gb==="f"&&p.qui!=="Qui"?"f":"m";
const QUI=p=>(p.qui==="Qui"?"Qui":qg(p)==="f"?"Laquelle":"Lequel")+" "+p.P.fr.sup(qg(p))+" ?";
const qui_=p=>QUI(p).charAt(0).toLowerCase()+QUI(p).slice(1);
const QUI2=p=>QUI(p).replace(/ \?$/,"")+" : "+p.fa+" ou "+p.fb+" ?";
const FORMES_COMP={
  yo:{cell:"yo|comp",lab:"AはBより"},ho:{cell:"ho|comp",lab:"BよりAのほうが"},ho2:{cell:"ho|comp",lab:"AのほうがBより"},
  hd:{cell:"hd|comp",lab:"BはAほど〜ない"},on:{cell:"on|comp",lab:"同じぐらい"}
};
function genQui(f,poids){ // compréhension : qui gagne ?
  return {id:"g-qui-"+f,t:{yo:"yo",ho:"ho",ho2:"ho",hd:"hd",on:"hd"}[f],cat:"qcm",poids,cells:[FORMES_COMP[f].cell],fabrique:(O)=>{
    const p=neutre(O),r=O.rnd(2)?"p":"n",s=J[f](p,r)+"。";
    const o=f==="on"?["Aucun : ils sont à égalité",[cap(p.fa),"同じぐらい = « autant » : aucun ne gagne."],[cap(p.fb),"同じぐらい = « autant » : aucun ne gagne."]]
      :[cap(p.fa),[cap(p.fb),f==="hd"?"ほど suit celui qui gagne : 「"+p.A+"ほど〜ない」 = « pas aussi … "+que(p.fa)+" ».":"より suit la référence, le perdant : 「"+p.B+"より」 = « "+que(p.fb)+" »."],["Aucun : ils sont à égalité","Il n'y a pas de 同じ : la phrase compare."]];
    return {type:"qcm",q:jpS(s)+"<br>D'après cette phrase, "+qui_(p),o,e:f==="on"?"「"+p.B+"と同じぐらい」 = « aussi … "+que(p.fb)+" ».":f==="hd"?E_HD(p):E_YO(p)};
  }};
}
function genSens(f){ // compréhension : quelle traduction ?
  return {id:"g-sens-"+f,t:{yo:"yo",ho:"ho",hd:"hd",on:"hd"}[f],cat:"qcm",poids:1,cells:[FORMES_COMP[f].cell],fabrique:(O)=>{
    const p=neutre(O),r=O.rnd(2)?"p":"n",s=J[f](p,r)+"。";
    let o;
    if(f==="hd") o=[frPas(p),[frPasInv(p),"Inversé : ほど suit celui qui gagne."],[frPlusInv(p),"Inversé : c'est "+p.fa+" qui l'emporte."],[frAussiB(p),"同じ n'apparaît pas : la phrase dit « pas aussi »."]];
    else if(f==="on") o=[frAussi(p),[frPlus(p),"同じぐらい = « autant », pas « plus »."],[frPlusInv(p),"同じぐらい = « autant »."],[frPasInv(p),"Il n'y a pas de négatif."]];
    else o=[frPlus(p),[frPlusInv(p),"Inversé : より suit la référence (« "+que(p.fb)+" »)."],[frPasInv(p),"C'est l'inverse : "+p.fa+" gagne."],[frAussi(p),"Pas de 同じ : la phrase compare."]];
    return {type:"qcm",q:jpS(s)+"<br>Que dit cette phrase ?",o,e:f==="hd"?E_HD(p):f==="on"?"「"+p.B+"と同じぐらい」 = « aussi … "+que(p.fb)+" ».":E_YO(p)};
  }};
}
// compréhension d'un échange : 「AとB、どっちがP？」「Aのほうが…」
const G_DIAL={id:"g-qui-dial",t:"do",cat:"qcm",poids:1,cells:["do|comp"],fabrique:(O)=>{
  const p=neutre(O),r=O.rnd(2)?"p":"f";
  const [x,y]=O.rnd(2)?[p.A,p.B]:[p.B,p.A];
  const q=r==="p"?x+"と"+y+"と、どちらが"+aff(p.P,"p")[0]+"か。":x+"と"+y+"、どっちが"+aff(p.P,"f")[0]+"？";
  const forme=O.rnd(3);
  const rep=forme===0?p.A+"の[方|ほう]"+(r==="p"?"です。":"。"):forme===1?p.A+"の[方|ほう]が"+aff(p.P,r)[0]+"。":p.B+"は"+p.A+"ほど"+neg(p.P,r)[0]+"。";
  return {type:"qcm",q:bulle("A",q)+"<br>"+bulle("B",rep)+"<br>"+QUI(p),
    o:[cap(p.fa),[cap(p.fb),forme===2?"ほど suit celui qui gagne.":"のほう désigne le gagnant."],["On ne sait pas","B a répondu : のほう (ou ほど) désigne le gagnant."]],
    e:forme===2?E_HD(p):"「"+p.A+"のほう」 = « (c'est) le côté de "+p.fa+" » : la réponse type à どちら / どっち."};
}};
// production : « A est plus P que B »
const G_ECR_YO={id:"g-ecr-yo",t:"yo",cat:"ecrire",poids:1.6,cells:["yo|ecr"],fabrique:(O,deja)=>{
  const p=paire(O,deja,"tout"),r=O.rnd(2)?"p":"n",libre=dur();
  return {type:"champ",q:"Traduis ("+REGNOM[r]+") :<br><span class=\"fr\">« "+frPlus(p)+" »</span>"+(libre?"":"<br>Commence par le thème (は)."),
    avant:libre?"":p.A+"は",apres:"",rep:libre?repLibre(p,r):repYo(p,r).concat(repLibre(p,r)),e:E_YO(p),
    indice:"Thème + は, puis la référence + より, puis l'adjectif tel quel"+(r==="p"?" + です":"")+" : 「"+p.A+"は ___より ___」.",pieges:pgComp(p).concat(pgReg(r))};
}};
const G_ECR_HO={id:"g-ecr-ho",t:"ho",cat:"ecrire",poids:1.6,cells:["ho|ecr"],fabrique:(O,deja)=>{
  const p=paire(O,deja,"tout"),r=O.rnd(2)?"p":"n",libre=dur();
  return {type:"champ",q:"Traduis ("+REGNOM[r]+") :<br><span class=\"fr\">« "+frPlus(p)+" »</span>"+(libre?"":"<br>Commence par la référence (より), puis le gagnant avec のほうが."),
    avant:libre?"":p.B+"より",apres:"",rep:libre?repLibre(p,r):repHo(p,r).concat(repLibre(p,r)),e:E_YO(p),
    indice:"「"+p.B+"より」 (que "+p.fb+") est déjà écrit. Reste le gagnant + のほうが + l'adjectif"+(r==="p"?" + です":"")+".",pieges:pgComp(p).concat(pgReg(r))};
}};
// transformations : même sens, autre structure
const G_TR_HO={id:"g-tr-ho",t:"ho",cat:"ecrire",poids:1.2,cells:["ho|tr"],fabrique:(O,deja)=>{
  const p=paire(O,deja,"tout"),r=O.rnd(2)?"p":"n";
  return {type:"champ",q:"Récris avec のほうが, en commençant par 「"+p.B+"より」 :<br>"+jpS(J.yo(p,r)+"。")+trad(frPlus(p)),
    avant:p.B+"より",apres:"",rep:repHo(p,r),e:"Même sens : 「"+p.A+"は"+p.B+"より…」 = 「"+p.B+"より"+p.A+"のほうが…」. Le gagnant passe de は à のほうが, la référence garde より.",
    indice:"Le gagnant ("+p.A+") + のほうが + le même adjectif.",pieges:pgComp(p).concat(pgReg(r))};
}};
const G_TR_YO={id:"g-tr-yo",t:"yo",cat:"ecrire",poids:1.2,cells:["yo|tr"],fabrique:(O,deja)=>{
  const p=paire(O,deja,"tout"),r=O.rnd(2)?"p":"n",s=O.rnd(2)?J.ho(p,r):J.ho2(p,r);
  return {type:"champ",q:"Récris en commençant par 「"+p.A+"は」 :<br>"+jpS(s+"。")+trad(frPlus(p)),
    avant:p.A+"は",apres:"",rep:repYo(p,r),e:"Le gagnant devient le thème (は) ; la référence garde より ; のほう disparaît.",
    indice:"「"+p.A+"は」 + la référence + より + l'adjectif.",pieges:pgComp(p).concat(pgReg(r))};
}};
// choisir la phrase juste
const G_CH_YO={id:"g-ch-yo",t:"yo",cat:"qcm",poids:1.1,cells:["yo|ch"],fabrique:(O,deja)=>{
  const p=paire(O,deja,"tout"),r=O.rnd(2)?"p":"n",x=aff(p.P,r)[0];
  const bon=J[pick(O,["yo","ho","ho2"])](p,r)+"。";
  const faux=O.shuffle([
    [p.B+"は"+p.A+"より"+x+"。","Inversé : より suit la référence. Ici, c'est "+p.fb+" qui gagnerait."],
    [p.A+"より"+p.B+"の[方|ほう]が"+x+"。","Inversé : c'est "+p.fb+" qui gagnerait."],
    [p.A+"は"+p.B+"よりとても"+x+"。",TRES],
    [p.A+"は"+p.B+"ほど"+x+"。","ほど s'emploie avec le négatif (« pas aussi … que »)."],
    [p.A+"は"+p.B+"から"+x+"。",KARA]
  ]).slice(0,3);
  return {type:"qcm",q:"Quelle phrase dit : <span class=\"fr\">« "+frPlus(p)+" »</span>",o:uniqT([bon].concat(faux)),e:E_YO(p)};
}};
// remise en ordre
const G_OR_YO={id:"g-or-yo",t:"yo",cat:"ordre",poids:.9,cells:["yo|ord"],fabrique:(O,deja)=>{
  const p=paire(O,deja,"tout"),r=O.rnd(2)?"p":"n",a=O.rnd(2)?"ずっと":"";
  const ch=[p.A+"は",p.B+"より"].concat(a?[a]:[],[aff(p.P,r)[0]]);
  return {type:"ordre",fr:frPlus(p),ch,intrus:[a?"とても":"から"],e:E_YO(p),indice:"Thème (は) → référence (より) → "+(a?"ずっと → ":"")+"adjectif."};
}};
const G_OR_HO={id:"g-or-ho",t:"ho",cat:"ordre",poids:.9,cells:["ho|ord"],fabrique:(O,deja)=>{
  const p=paire(O,deja,"tout"),r=O.rnd(2)?"p":"n";
  return {type:"ordre",consigne:"Remets en ordre, la référence d'abord (より, puis のほうが) : « "+frPlus(p)+" »",fr:frPlus(p),
    ch:[p.B+"より",p.A+"の","[方|ほう]が",aff(p.P,r)[0]],intrus:["は"],e:E_YO(p),indice:"Référence + より → gagnant + の + ほうが → adjectif."};
}};

/* ---------- générateurs : ほど et 同じ ---------- */
const G_ECR_HD={id:"g-ecr-hd",t:"hd",cat:"ecrire",poids:1.4,cells:["hd|ecr"],fabrique:(O,deja)=>{
  const p=paire(O,deja,"tout"),r=O.rnd(2)?"p":"n";
  return {type:"champ",q:"Traduis ("+REGNOM[r]+"), avec ほど :<br><span class=\"fr\">« "+frPas(p)+" »</span>",
    avant:p.B+"は",apres:"",rep:repHd(p,r),e:E_HD(p),indice:"「"+p.A+"ほど」 (aussi … "+que(p.fa)+") + l'adjectif au négatif"+(r==="p"?", poli":"")+".",pieges:pgHd(p).concat(pgReg(r))};
}};
const G_TR_HD={id:"g-tr-hd",t:"hd",cat:"ecrire",poids:1.3,cells:["hd|tr"],fabrique:(O,deja)=>{
  const p=paire(O,deja,"tout"),r=O.rnd(2)?"p":"n";
  return {type:"champ",q:"Même information, du point de vue de l'autre : commence par 「"+p.B+"は」 et utilise ほど.<br>"+jpS(J.yo(p,r)+"。")+trad(frPlus(p)),
    avant:p.B+"は",apres:"",rep:repHd(p,r),e:"「"+p.A+"は"+p.B+"より…」 → 「"+p.B+"は"+p.A+"ほど…ない」 : les deux noms échangent leurs particules (より ↔ ほど) et l'adjectif passe au négatif.",
    indice:"Le gagnant prend ほど, l'adjectif passe au négatif.",pieges:pgHd(p).concat(pgReg(r))};
}};
const G_TR_HD2={id:"g-tr-hd2",t:"hd",cat:"ecrire",poids:1,cells:["hd|tr"],fabrique:(O,deja)=>{
  const p=paire(O,deja,"tout"),r=O.rnd(2)?"p":"n";
  return {type:"champ",q:"Même information, avec より : commence par 「"+p.A+"は」.<br>"+jpS(J.hd(p,r)+"。")+trad(frPas(p)),
    avant:p.A+"は",apres:"",rep:repYo(p,r),e:"「"+p.B+"は"+p.A+"ほど…ない」 → 「"+p.A+"は"+p.B+"より…」 : celui qui portait ほど gagne, l'adjectif repasse à l'affirmatif.",
    indice:"La référence ("+p.B+") + より + l'adjectif à l'affirmatif.",pieges:pgComp(p).concat(pgReg(r))};
}};
const G_CH_HD={id:"g-ch-hd",t:"hd",cat:"qcm",poids:1,cells:["hd|ch"],fabrique:(O,deja)=>{
  const p=paire(O,deja,"tout"),r=O.rnd(2)?"p":"n";
  const o=[J.hd(p,r)+"。",
    [p.B+"は"+p.A+"より"+neg(p.P,r)[0]+"。","より + négatif : rare et maladroit. « Pas aussi … que » = ほど〜ない."],
    [p.A+"は"+p.B+"ほど"+neg(p.P,r)[0]+"。","Inversé : ici c'est "+p.fa+" qui ne serait « pas aussi … »."],
    [p.B+"は"+p.A+"ほど"+aff(p.P,r)[0]+"。","ほど veut le négatif."]];
  return {type:"qcm",q:"Quelle phrase dit : <span class=\"fr\">« "+frPas(p)+" »</span>",o,e:E_HD(p)};
}};
const G_OR_HD={id:"g-or-hd",t:"hd",cat:"ordre",poids:.8,cells:["hd|ord"],fabrique:(O,deja)=>{
  const p=paire(O,deja,"tout"),r=O.rnd(2)?"p":"n";
  return {type:"ordre",fr:frPas(p),ch:[p.B+"は",p.A+"ほど"].concat(negMorceaux(p.P,r)),intrus:["より"],e:E_HD(p),indice:"Thème (は) → celui qui gagne + ほど → adjectif au négatif."};
}};
const G_ECR_ON={id:"g-ecr-on",t:"hd",cat:"ecrire",poids:1,cells:["on|ecr"],fabrique:(O)=>{
  const p=neutre(O),r=O.rnd(2)?"p":"n";
  return {type:"champ",q:"Traduis ("+REGNOM[r]+"), avec 同じぐらい :<br><span class=\"fr\">« "+frAussi(p)+" »</span>",
    avant:"",apres:"",rep:repOn(p,r),e:"「AはBと同じぐらい P」 ou 「AとBは同じぐらい P」 : 同じ appelle と. ぐらい et くらい se valent.",
    indice:"「"+p.A+"は"+p.B+"と同じぐらい …」",
    pieges:[["より(?:[同|おな]じ|おなじ)|より同じ","同じ va avec と : 「"+p.B+"と同じぐらい」."],["ほど","ほど + affirmatif ne dit pas « aussi … que »."]].concat(pgReg(r))};
}};

/* ---------- générateurs : どちら / どっち ---------- */
function repDoQ(p,r){
  const x=r==="p"?[aff(p.P,"p")[0]+"か"]:aff(p.P,"f");
  const conj=["と","とでは","では",""],ints=["どちらが","どちらの[方|ほう]が","どっちが","どっちの[方|ほう]が"],L=[];
  [[p.A,p.B],[p.B,p.A]].forEach(([u,v])=>conj.forEach(c=>ints.forEach(i=>x.forEach(y=>L.push(u+"と"+v+c+i+y)))));
  return L;
}
const PG_DOQ=[["どれ","どれ : trois choix ou plus. Entre deux : どちら (poli) ou どっち (familier)."],["(?:何|なに|なん)が","何 : question ouverte sur une catégorie. Entre deux : どちら / どっち."],
  ["(?:一番|いちばん)","Entre deux choses, pas de 一番 : どちらが… suffit."],["(?:どちら|どっち)は","Mot interrogatif + が, jamais は : どちらが."],["の(?:中|なか)で","の中で annonce un groupe (trois ou plus). Pour deux : AとBと(では)."]];
const G_DO_Q={id:"g-do-q",t:"do",cat:"ecrire",poids:1.3,cells:["do|ecr"],fabrique:(O,deja)=>{
  const p=paire(O,deja,"tout"),r=O.rnd(5)<3?"p":"f",qui=pick(O,PERSP[r]).toLowerCase();
  const fq=QUI2(p);
  return {type:"champ",q:"Tu demandes à "+qui+" ("+REGNOM[r]+") :<br><span class=\"fr\">« "+fq+" »</span>",avant:"",apres:"",rep:repDoQ(p,r),
    e:"Poli : 「AとBと（では）、どちらが P ですか」. Familier : 「AとB、どっちが P？」. Mot interrogatif + が.",
    indice:r==="p"?"「"+p.A+"と"+p.B+"と、どちらが … ですか」":"「"+p.A+"と"+p.B+"、どっちが …？」",pieges:PG_DOQ.concat(pgReg(r))};
}};
const G_DO_R={id:"g-do-r",t:"do",cat:"ecrire",poids:1.3,cells:["do|ecr"],fabrique:(O,deja)=>{
  const p=paire(O,deja,"tout"),r=O.rnd(5)<3?"p":"f";
  const q=r==="p"?p.A+"と"+p.B+"と、どちらが"+aff(p.P,"p")[0]+"か。":p.B+"と"+p.A+"、どっちが"+aff(p.P,"f")[0]+"？";
  const rep=aff(p.P,r).map(x=>p.A+"の[方|ほう]が"+x).concat(r==="p"?[p.A+"の[方|ほう]です"]:[p.A+"の[方|ほう]",p.A+"の[方|ほう]だ"]);
  return {type:"champ",q:bulle(pick(O,PERSP[r]),q)+trad(QUI(p))+"<br>Réponds que c'est "+p.fa+", avec のほう ("+REGNOM[r]+").",avant:"",apres:"",rep,
    e:"Réponse type : 「"+p.A+"のほうが…」 ou, plus court, 「"+p.A+"のほう"+(r==="p"?"です":"")+"」.",indice:"「"+p.A+"のほう…」",
    pieges:[["(?:^|は)"+reJ(net(p.A))+"より","「"+p.A+"より」 = « "+que(p.fa)+" » : tu dirais que c'est l'autre qui gagne."],["(?:一番|いちばん)","Entre deux : のほう, pas 一番."],["^(?:はい|うん)","Question ouverte (どちら) : pas de はい / うん."],["(?:^)"+reJ(net(p.A))+"(?:ほう|方)","Entre un nom et ほう : の."]].concat(pgReg(r))};
}};
const G_DO_CH={id:"g-do-ch",t:"do",cat:"qcm",poids:1.1,cells:["do|ch"],fabrique:(O,deja)=>{
  const p=paire(O,deja,"tout"),r=O.rnd(5)<3?"p":"f",x=aff(p.P,r)[0];
  const q=r==="p"?p.A+"と"+p.B+"と、どちらが"+aff(p.P,"p")[0]+"か。":p.A+"と"+p.B+"、どっちが"+aff(p.P,"f")[0]+"？";
  const o=[p.A+"の[方|ほう]が"+x+"。"].concat(O.shuffle([
    [p.A+"が[一番|いちばん]"+x+"。","Entre deux choses, pas de 一番 : のほう."],
    [p.A+"より"+x+"。","「"+p.A+"より」 = « "+que(p.fa)+" » : tu dis que c'est l'autre qui gagne."],
    [(r==="p"?"はい、":"うん、")+p.A+(r==="p"?"です。":"。"),"Question ouverte (どちら) : pas de はい / うん."],
    [p.B+"の[方|ほう]が"+x+"。","C'est "+p.fb+" : l'inverse."],
    [p.A+"の[方|ほう]は"+x+"。","のほうが : が désigne le gagnant. は ne choisit pas."]
  ]).slice(0,3));
  return {type:"qcm",q:bulle(pick(O,PERSP[r]),q)+trad(QUI(p))+"<br>Tu réponds que c'est "+p.fa+".",o,e:"À どちら / どっち, on répond avec のほう : 「"+p.A+"のほうが…」."};
}};
const G_DO_OR={id:"g-do-or",t:"do",cat:"ordre",poids:.7,cells:["do|ord"],fabrique:(O,deja)=>{
  const p=paire(O,deja,"tout");
  const fq=QUI2(p);
  return {type:"ordre",consigne:"Remets la question en ordre (poli), dans l'ordre de la phrase française : « "+fq+" »",fr:fq,
    ch:[p.A+"と",p.B+"と","どちらが",aff(p.P,"p")[0]+"か"],intrus:["どれが"],e:"「AとBと、どちらが P ですか」.",indice:"Les deux choses avec と, puis どちらが, puis l'adjectif poli + か."};
}};

/* ---------- générateurs : verbes (actions comparées) ---------- */
const ACTIONS=[
  {x:"[歩|ある]く",xt:"[歩|ある]いた",fx:"marcher",y:"バスに[乗|の]る",yt:"バスに[乗|の]った",fy:"prendre le bus",ps:["suki","ii","yasui"]},
  {x:"[電車|でんしゃ]で[行|い]く",xt:"[電車|でんしゃ]で[行|い]った",fx:"y aller en train",y:"[車|くるま]で[行|い]く",yt:"[車|くるま]で[行|い]った",fy:"y aller en voiture",ps:["hayai","raku","yasui"]},
  {x:"[家|いえ]で[料理|りょうり]する",xt:"[家|いえ]で[料理|りょうり]した",fx:"cuisiner à la maison",y:"[外|そと]で[食|た]べる",yt:"[外|そと]で[食|た]べた",fy:"manger dehors",ps:["suki","yasui","tanoshii"]},
  {x:"[本|ほん]を[読|よ]む",xt:"[本|ほん]を[読|よ]んだ",fx:"lire un livre",y:"テレビを[見|み]る",yt:"テレビを[見|み]た",fy:"regarder la télé",ps:["suki","tanoshii"]},
  {x:"メールで[聞|き]く",xt:"メールで[聞|き]いた",fx:"demander par mail",y:"[電話|でんわ]する",yt:"[電話|でんわ]した",fy:"téléphoner",ps:["raku","ii"]},
  {x:"[友達|ともだち]と[話|はな]す",xt:"[友達|ともだち]と[話|はな]した",fx:"parler avec des amis",y:"[一人|ひとり]でいる",yt:"[一人|ひとり]でいた",fy:"rester seul",ps:["suki","tanoshii"]},
  {x:"[早|はや]く[寝|ね]る",xt:"[早|はや]く[寝|ね]た",fx:"dormir tôt",y:"[夜|よる][遅|おそ]くまで[勉強|べんきょう]する",yt:"[夜|よる][遅|おそ]くまで[勉強|べんきょう]した",fy:"étudier tard le soir",ps:["ii"]},
  {x:"[自分|じぶん]で[作|つく]る",xt:"[自分|じぶん]で[作|つく]った",fx:"le fabriquer soi-même",y:"[買|か]う",yt:"[買|か]った",fy:"l'acheter",ps:["yasui","tanoshii"]},
  {x:"[山|やま]に[登|のぼ]る",xt:"[山|やま]に[登|のぼ]った",fx:"faire de la randonnée en montagne",y:"[海|うみ]で[泳|およ]ぐ",yt:"[海|うみ]で[泳|およ]いだ",fy:"nager à la mer",ps:["suki","tanoshii"]},
  {x:"[歩|ある]いて[行|い]く",xt:"[歩|ある]いて[行|い]った",fx:"y aller à pied",y:"タクシーを[待|ま]つ",yt:"タクシーを[待|ま]った",fy:"attendre un taxi",ps:["hayai","ii"]}
];
const PA={suki:PR.suki,ii:{j:"いい",cl:"ai"},hayai:{j:"[早|はや]い",cl:"ai"},yasui:PR.yasui,tanoshii:PR.tanoshii,raku:PR.raku};
const FRA={
  suki:a=>"J'aime mieux "+a.fx+" "+que(a.fy)+".",
  ii:a=>"Il vaut mieux "+a.fx+" "+que(a.fy)+".",
  hayai:a=>"C'est plus rapide "+deF(a.fx)+" "+que(deF(a.fy))+".",
  yasui:a=>"Ça revient moins cher "+deF(a.fx)+" "+que(deF(a.fy))+".",
  tanoshii:a=>"C'est plus amusant "+deF(a.fx)+" "+que(deF(a.fy))+".",
  raku:a=>"C'est plus reposant "+deF(a.fx)+" "+que(deF(a.fy))+"."
};
const tireA=(O,deja)=>{const a=tire(O,ACTIONS,deja);return {a,k:pick(O,a.ps)};};
function repVb(a,k,r){
  const vs=k==="suki"?[a.x]:[a.x,a.xt],L=[];
  aff(PA[k],r).forEach(P=>vs.forEach(v=>{
    [a.y+"より"+v+"[方|ほう]が"+P,a.y+"よりも"+v+"[方|ほう]が"+P,v+"[方|ほう]が"+a.y+"より"+P].forEach(s=>{L.push(s);if(k==="suki") L.push("[私|わたし]は"+s);});
  }));
  return L;
}
const E_VB=(a,k)=>"Verbe à la forme du dictionnaire + より (l'option écartée), verbe + ほうが (l'option gagnante), sans の : 「"+a.y+"より"+a.x+"ほうが…」."+(k==="suki"?" Avec 好き, toujours la forme du dictionnaire.":" Avec いい, 早い, 安い…, la forme en た devant ほう est aussi très courante (「"+a.xt+"ほうが…」) et sonne comme un conseil.");
function pgVb(a,k){
  const L=[["の(?:ほう|方)","Après un verbe, ほう se colle directement : 「"+a.x+"ほう」, sans の."],
    ["(?:^|は)"+reJ(net(a.yt))+"より","Devant より : forme du dictionnaire (「"+a.y+"より」)."],
    ["(?:^|は)(?:"+reJ(net(a.x))+"|"+reJ(net(a.xt))+")より","Inversé : より suit l'option écartée ("+a.fy+")."]];
  if(k==="suki") L.push(["(?:^|より|は)"+reJ(net(a.xt))+"(?:ほう|方)","Avec 好き, forme du dictionnaire : 「"+a.x+"ほうが好き」. た + ほう sonne comme un conseil."]);
  return L;
}
const G_VB_ECR={id:"g-vb-ecr",t:"ho",cat:"ecrire",poids:1.4,cells:["vb|ecr"],fabrique:(O,deja)=>{
  const {a,k}=tireA(O,deja),r=O.rnd(2)?"p":"n";
  return {type:"champ",q:"Traduis ("+REGNOM[r]+") :<br><span class=\"fr\">« "+FRA[k](a)+" »</span>",avant:"",apres:"",rep:repVb(a,k,r),e:E_VB(a,k),
    indice:"「"+a.y+"より ___ほうが "+aff(PA[k],r)[0]+"」",pieges:pgVb(a,k).concat(pgReg(r))};
}};
const G_VB_CH={id:"g-vb-ch",t:"ho",cat:"qcm",poids:1,cells:["vb|ch"],fabrique:(O,deja)=>{
  const {a,k}=tireA(O,deja),r=O.rnd(2)?"p":"n",P=aff(PA[k],r)[0];
  const f=[[a.y+"より"+a.x+"の[方|ほう]が"+P+"。","Après un verbe : ほう sans の."],
    [a.yt+"より"+a.x+"[方|ほう]が"+P+"。","Devant より : forme du dictionnaire."],
    [a.x+"より"+a.y+"[方|ほう]が"+P+"。","Inversé : より suit l'option écartée."]];
  if(k==="suki") f.push([a.y+"より"+a.xt+"[方|ほう]が"+P+"。","Avec 好き, forme du dictionnaire : た + ほう sonne comme un conseil."]);
  return {type:"qcm",q:"Quelle phrase dit : <span class=\"fr\">« "+FRA[k](a)+" »</span>",o:[a.y+"より"+a.x+"[方|ほう]が"+P+"。"].concat(O.shuffle(f).slice(0,3)),e:E_VB(a,k)};
}};
const G_VB_OR={id:"g-vb-or",t:"ho",cat:"ordre",poids:.7,cells:["vb|ord"],fabrique:(O,deja)=>{
  const {a,k}=tireA(O,deja),r=O.rnd(2)?"p":"n";
  return {type:"ordre",consigne:"Remets en ordre, l'option écartée d'abord (より) : « "+FRA[k](a)+" »",fr:FRA[k](a),
    ch:[a.y+"より",a.x,"[方|ほう]が",aff(PA[k],r)[0]],intrus:["の"],e:E_VB(a,k),indice:"Option écartée + より → option choisie + ほうが (sans の) → prédicat."};
}};

/* ---------- générateurs : 一番 ---------- */
const INT={nani:"[何|なに]",dare:"[誰|だれ]",doko:"どこ",itsu:"いつ",dore:"どれ",dochira:"どちら"};
const INT_WHY={nani:"何 : une chose d'une catégorie (果物の中で何が…).",dare:"誰 : une personne.",doko:"どこ : un lieu.",itsu:"いつ : un moment (saison, jour).",
  dore:"どれ : un élément d'une liste énumérée (A、B、Cの中で).",dochira:"どちら : seulement entre deux."};
const GROUPES=[
  {pre:["[果物|くだもの]の[中|なか]で","[果物|くだもの]で"],int:"nani",fcat:"Parmi les fruits",liste:1,k:"suki",fq:"Parmi les fruits, lequel préfères-tu ?",
    items:[["りんご","la pomme"],["バナナ","la banane"],["いちご","la fraise"],["みかん","la mandarine"],["ぶどう","le raisin"]]},
  {pre:["スポーツの[中|なか]で","スポーツで"],int:"nani",fcat:"Parmi les sports",liste:1,k:"suki",fq:"Parmi les sports, lequel préfères-tu ?",
    items:[["サッカー","le foot"],["[野球|やきゅう]","le baseball"],["テニス","le tennis"],["[水泳|すいえい]","la natation"]]},
  {pre:["[季節|きせつ]の[中|なか]で","[季節|きせつ]で"],int:"itsu",fcat:"Parmi les saisons",k:"suki",fq:"Quelle saison préfères-tu ?",
    items:[["[春|はる]","le printemps"],["[夏|なつ]","l'été"],["[秋|あき]","l'automne"],["[冬|ふゆ]","l'hiver"]]},
  {pre:["[家族|かぞく]の[中|なか]で","[家族|かぞく]で"],int:"dare",fcat:"Dans ma famille",k:"sega",fq:"Dans ta famille, qui est le plus grand ?",
    items:[["[父|ちち]","mon père","m"],["[母|はは]","ma mère","f"],["[兄|あに]","mon grand frère","m"],["[姉|あね]","ma grande sœur","f"]]},
  {pre:["[家族|かぞく]の[中|なか]で","[家族|かぞく]で"],int:"dare",fcat:"Dans ma famille",k:"ryouri",fq:"Dans ta famille, qui est le plus doué en cuisine ?",
    items:[["[父|ちち]","mon père","m"],["[母|はは]","ma mère","f"],["[兄|あに]","mon grand frère","m"],["[姉|あね]","ma grande sœur","f"]]},
  {pre:["[日本|にほん]で","[日本|にほん]の[中|なか]で"],int:"doko",fcat:"Au Japon",k:"suki",fq:"Au Japon, quel endroit préfères-tu ?",
    items:[["[京都|きょうと]","Kyoto"],["[北海道|ほっかいどう]","Hokkaidō"],["[沖縄|おきなわ]","Okinawa"],["[東京|とうきょう]","Tokyo"]]},
  {pre:["クラスで","クラスの[中|なか]で"],int:"dare",fcat:"Dans la classe",k:"nihongo",fq:"Dans la classe, qui est le plus doué en japonais ?",
    items:[["マリーさん","Marie","f"],["ポールさん","Paul","m"],["リーさん","M. Li","m"],["アナさん","Ana","f"]]},
  {pre:["[一週間|いっしゅうかん]で","[一週間|いっしゅうかん]の[中|なか]で"],int:"itsu",intAlt:["[何曜日|なんようび]"],fcat:"Dans la semaine",k:"isog_j",fq:"Dans la semaine, quel jour est le plus chargé ?",
    items:[["[月曜日|げつようび]","le lundi","m"],["[水曜日|すいようび]","le mercredi","m"],["[金曜日|きんようび]","le vendredi","m"]]}
];
// tirage d'un groupe ; en mode « liste » (trois choses nommées), le mot interrogatif devient どれ
function groupe(O,deja,liste){
  const g=tire(O,liste?GROUPES.filter(x=>x.liste):GROUPES,deja);
  const its=O.shuffle(g.items),it=its[0];
  if(liste){const l=its.slice(0,3);return {g,it,pre:[l.map(x=>x[0]).join("と")+"の[中|なか]で",l.map(x=>x[0]).join("、")+"の[中|なか]で"],int:"dore",
    fq:"Parmi "+l.map(x=>x[1]).join(", ").replace(/, ([^,]*)$/," et $1")+", lequel préfères-tu ?"};}
  return {g,it,pre:g.pre,int:g.int,fq:g.fq};
}
const frIc=(G)=>G.g.fcat+", c'est "+G.it[1]+(G.g.k==="suki"?" que je préfère.":" qui "+PR[G.g.k].fr.sup(G.it[2]||"m")+".");
const G_IC_ECR={id:"g-ic-ecr",t:"ic",cat:"ecrire",poids:1.3,cells:["ic|ecr"],fabrique:(O,deja)=>{
  const G=groupe(O,deja,false),r=O.rnd(2)?"p":"n",P=PR[G.g.k],L=[];
  aff(P,r).forEach(x=>{const c=G.it[0]+"が[一番|いちばん]"+x;G.pre.concat([""]).forEach(p=>{L.push(p+c);if(G.g.k==="suki"){L.push("[私|わたし]は"+p+c);L.push(p+"[私|わたし]は"+c);}});});
  return {type:"champ",q:"Traduis ("+REGNOM[r]+"), avec 一番 :<br><span class=\"fr\">« "+frIc(G)+" »</span>",avant:"",apres:"",rep:L,
    e:"Groupe + の中で (ou で) + gagnant + が + 一番 + adjectif : 「"+G.pre[0]+G.it[0]+"が一番"+aff(P,r)[0]+"」.",indice:"「"+G.pre[0]+" ___が一番 …」",
    pieges:[["の(?:ほう|方)","のほう : entre deux seulement. Dans un groupe : 一番."],[reJ(net(G.it[0]))+"は(?:一番|いちばん)","On désigne le gagnant : が, pas は (「"+G.it[0]+"が一番」)."],["より","より compare à une chose précise. Pour « le plus » d'un groupe : 一番."]].concat(pgReg(r))};
}};
const G_IC_Q={id:"g-ic-q",t:"ic",cat:"ecrire",poids:1.2,cells:["ic|ecr"],fabrique:(O,deja)=>{
  const G=groupe(O,deja,O.rnd(3)===0),P=PR[G.g.k],ints=[INT[G.int]].concat(G.int===G.g.int&&G.g.intAlt||[]),L=[];
  G.pre.forEach(p=>ints.forEach(i=>L.push(p+i+"が[一番|いちばん]"+aff(P,"p")[0]+"か")));
  return {type:"champ",q:"Pose la question (poli) :<br><span class=\"fr\">« "+G.fq+" »</span>",avant:"",apres:"",rep:L,
    e:"Groupe + の中で + mot interrogatif + が + 一番 + adjectif + ですか. "+INT_WHY[G.int],indice:"「"+G.pre[0]+" ___が一番 … ですか」 ("+INT_WHY[G.int]+")",
    pieges:[["どちら|どっち","どちら / どっち : seulement entre deux. Dans un groupe : "+INT[G.int].replace(/\[([^|]+)\|[^\]]+\]/,"$1")+"."],["は(?:一番|いちばん)","Mot interrogatif + が, jamais は."]].concat(pgReg("p"))};
}};
const G_IC_INT={id:"g-ic-int",t:"ic",cat:"qcm",poids:1.1,cells:["ic|ch"],fabrique:(O,deja)=>{
  const G=groupe(O,deja,O.rnd(3)===0),P=PR[G.g.k];
  const exclus={nani:["dore"],dore:["nani"],itsu:["dore","nani"],doko:["nani"],dare:["dore"]}[G.int]||[];
  const faux=O.shuffle(Object.keys(INT).filter(k=>k!==G.int&&k!=="dochira"&&!exclus.includes(k))).slice(0,2).concat(["dochira"]);
  return {type:"qcm",q:jpS("「"+G.pre[0]+"（　）が[一番|いちばん]"+aff(P,"p")[0]+"か。」")+trad(G.fq)+"<br>Quel mot interrogatif ?",
    o:[INT[G.int]].concat(faux.map(k=>[INT[k],INT_WHY[k]])),e:INT_WHY[G.int]};
}};
const G_IC_REP={id:"g-ic-rep",t:"ic",cat:"qcm",poids:1,cells:["ic|ch"],fabrique:(O,deja)=>{
  const G=groupe(O,deja,false),P=PR[G.g.k],x=aff(P,"p")[0],it=G.it[0];
  const q=G.pre[0]+INT[G.int]+"が[一番|いちばん]"+x+"か。";
  return {type:"qcm",q:bulle(pick(O,PERSP.p),q)+trad(G.fq)+"<br>Tu réponds : "+G.it[1]+".",
    o:[it+"が[一番|いちばん]"+x+"。"].concat(O.shuffle([[it+"は[一番|いちばん]"+x+"。","Réponse à "+INT[G.int].replace(/\[([^|]+)\|[^\]]+\]/,"$1")+"が : が, pas は."],[it+"の[方|ほう]が"+x+"。","のほう : entre deux seulement."],["はい、"+it+"です。","Question ouverte : pas de はい."],[it+"より"+x+"。","« plus … que "+G.it[1]+" » : ça ne répond pas."]]).slice(0,3)),
    e:"À 「…が一番…ですか」, on répond 「"+it+"が一番…」 ou simplement 「"+it+"です」. Le mot interrogatif et sa réponse prennent が."};
}};
const G_IC_OR={id:"g-ic-or",t:"ic",cat:"ordre",poids:.7,cells:["ic|ord"],fabrique:(O,deja)=>{
  const G=groupe(O,deja,false),r=O.rnd(2)?"p":"n",P=PR[G.g.k];
  return {type:"ordre",fr:frIc(G),ch:[G.pre[0],G.it[0]+"が","[一番|いちばん]",aff(P,r)[0]],intrus:["より"],e:"Groupe (の中で) → gagnant + が → 一番 → adjectif.",indice:"Groupe → gagnant → 一番 → adjectif."};
}};

/* ---------- aide pour les champs rédigés ---------- */
// toutes les écritures d'une question どちら (poli ou familier)
const Q2=(a,b,adjP,adjF)=>repDoQ({A:a,B:b,P:{cl:"v",j:adjF,vp:adjP}},adjP?"p":"f");

/* ---------- l'objet LECON ---------- */
const LECON={

page:{
  id:"comparaison-yori",   // clé de sauvegarde : ne plus la changer
  niveau:"N5",
  kanjiConnus:"",
  mur:40,
  libelleForme:"Aide (amorce, traduction)",
  libelles:{carteAxes:{fn:"notions",reg:"types d'exercice",t:"thèmes",gabarit:"formes",famille:"familles"}}
},

themes:[
  ["yo","より : la référence",1],
  ["ho","のほうが : le gagnant",2],
  ["do","どちら : lequel des deux ?",3],
  ["ic","一番 : le plus",4],
  ["hd","ほど, 同じ : autant ou pas",5],
  ["ex","Expressions",6]
],

// lignes de la carte de maîtrise
fonctions:{
  yo:["AはBより","La référence en より",null],
  ho:["BよりAのほうが","Le gagnant en のほうが",null],
  vb:["verbe + ほう","Comparer deux actions",null],
  do:["どちら / どっち","Lequel des deux ?",null],
  ic:["[一番|いちばん]","Le plus d'un groupe",null],
  hd:["ほど〜ない","Pas aussi … que",null],
  on:["[同|おな]じぐらい","Aussi … que",null],
  ex:["Expressions","思ったより, 何より, というより…",null]
},
// colonnes de la carte : le type d'exercice
registres:{comp:"comprendre",ecr:"écrire",tr:"transformer",ch:"choisir",ord:"ordre"},

lexique:[],
gabarits:[],
variantes:{},
transformations:[],
situations:[],

// QCM rédigés : [id, thème, question, [bonne, fausses…], rappel, options]
qcm:[
  /* ---- より ---- */
  ["q-yo1","yo","「[東京|とうきょう]は[大阪|おおさか]より[大|おお]きい。」 Quel mot porte l'idée de « plus » ?",["より : le point de comparaison suffit, l'adjectif ne change pas",["[大|おお]きい","大きい veut dire « grand », pas « plus grand » : les adjectifs japonais n'ont pas de comparatif."],["は","は annonce le thème (Tokyo)."],["Aucun : la phrase ne compare rien","より suffit à faire une comparaison."]],"Le japonais n'a pas de mot « plus » : より + l'adjectif nu suffit. 大きい seul = grand ; 大阪より大きい = plus grand qu'Osaka.",{nuance:true,cell:"yo|comp"}],
  ["q-yo2","yo","Comment dire : « Le métro est bien plus pratique que le bus. »",["[地下鉄|ちかてつ]はバスよりずっと[便利|べんり]です。",["[地下鉄|ちかてつ]はバスよりとても[便利|べんり]です。","とても = « très », dans l'absolu : il ne se combine pas avec より."],["[地下鉄|ちかてつ]はバスよりもっと[便利|べんり]です。","もっと = « encore plus » : il suppose que le bus est déjà très pratique."],["バスは[地下鉄|ちかてつ]よりずっと[便利|べんり]です。","Inversé : ici c'est le bus qui gagnerait."]],"« Bien plus » = ずっと. « Un peu plus » = 少し / ちょっと. Jamais とても avec より.",{nuance:true,cell:"yo|ch"}],
  ["q-yo3","yo","Ta collègue : 「[今日|きょう]は[昨日|きのう]より[寒|さむ]いですね。」 Elle dit…",["Il fait plus froid qu'hier.",["Il faisait plus froid hier.","昨日より = « qu'hier » : hier est la référence, donc le « moins froid »."],"Il fait aussi froid qu'hier.","Il fait moins froid qu'hier."],"「昨日より」 = « qu'hier ». La référence prend より.",{cell:"yo|comp"}],
  ["q-yo4","yo","「[去年|きょねん]より[忙|いそが]しい。」 Qu'est-ce qui est comparé à l'an dernier ?",["Cette année, maintenant : le contexte le dit",["L'an dernier lui-même","去年 porte より : c'est la référence."],["Rien, la phrase est fausse","On omet très souvent ce qui est évident."],["Une autre personne","Ici, c'est le moment présent."]],"On omet ce qui est évident : 「（今年は）去年より忙しい」. より + adjectif suffit pour comparer au passé : 去年より, 前より, いつもより.",{nuance:true,cell:"yo|comp"}],
  ["q-yo5","yo","Ajoute « un peu » : 「この[店|みせ]はあの[店|みせ]より（　）[安|やす]い。」",["[少|すこ]し",["とても","とても ne va pas avec より."],["あまり","あまり appelle un négatif (あまり安くない = pas très bon marché)."],["[一番|いちばん]","一番 = le plus, pas « un peu plus »."]],"「より少し」, 「よりちょっと」 = un peu plus ; 「よりずっと」 = bien plus.",{nuance:true,cell:"yo|ch"}],
  ["q-yo6","yo","よりも au lieu de より :",["insiste un peu sur la référence ; même sens, fréquent dans un discours ou à l'écrit",["change le sens en « autant que »","« Autant que » = と同じぐらい."],["est familier","Non, plutôt neutre ou soutenu."],["inverse la comparaison","Non : も ajoute de l'insistance, rien d'autre."]],"よりも = より + も d'insistance : 「何よりも大切」 (plus important que tout).",{nuance:true,cell:"yo|comp"}],
  ["q-yo7","yo","Laquelle est fausse ?",["[兄|あに]は[私|わたし]より[背|せ]が[高|たか]いだ。","[兄|あに]は[私|わたし]より[背|せ]が[高|たか]い。","[兄|あに]は[私|わたし]より[背|せ]が[高|たか]いです。","[兄|あに]は[私|わたし]よりずっと[背|せ]が[高|たか]い。"],"Adjectif en い : jamais だ après. Neutre 高い, poli 高いです.",{nuance:true,cell:"yo|ch"}],
  ["q-yo8","yo","Dans 「AはBより〜」, que fait は ?",["Il annonce de quoi on parle : la phrase décrit A en le mesurant à B",["Il marque la référence","La référence, c'est より."],["Il désigne le gagnant de façon exclusive, comme が","C'est le rôle de のほうが : « c'est A (et pas B) »."],["Rien : on peut le supprimer","Sans は, on ne sait plus de quoi on parle."]],"AはBより : on parle de A (thème). BよりAのほうが : on choisit A parmi les deux. Même information, autre angle.",{nuance:true,cell:"yo|comp"}],
  ["q-yo9","yo","Ton ami, à propos de son nouveau vélo : 「[前|まえ]のより[軽|かる]いよ！」 Il dit que…",["le nouveau est plus léger que l'ancien",["l'ancien était plus léger","前の (l'ancien) porte より : c'est la référence."],"les deux sont légers","il est léger depuis avant"],"「前のより」 = « que l'ancien ». の remplace le nom (前の自転車).",{cell:"yo|comp"}],
  ["q-yo10","yo","Comment dire : « Il est plus grand que moi. »",["[彼|かれ]は[私|わたし]より[背|せ]が[高|たか]い。",["[彼|かれ]より[私|わたし]は[背|せ]が[高|たか]い。","« Moi, plus que lui, je suis grand » : inversé."],["[彼|かれ]は[私|わたし]から[背|せ]が[高|たか]い。","から ne compare pas."],["[私|わたし]は[彼|かれ]より[背|せ]が[高|たか]い。","Inversé : c'est toi qui serais le plus grand."]],"« que moi » = 私より : より se colle derrière ce qui suit « que » en français.",{cell:"yo|ch"}],
  ["q-yo11","yo","「[私|わたし]より[上手|じょうず]ですね。」 Ton collègue te dit…",["« Tu es plus doué que moi. »",["« Je suis plus doué que toi. »","私より = « que moi » : il se met en référence, donc en dessous."],"« Tu es aussi doué que moi. »","« Je ne suis pas doué. »"],"Le sujet (あなた) est omis, comme souvent : seul 私より reste.",{nuance:true,cell:"yo|comp"}],

  /* ---- のほうが ---- */
  ["q-ho1","ho","「[大阪|おおさか]より[東京|とうきょう]のほうが[大|おお]きい。」 ほう (方) veut dire…",["« côté » : c'est du côté de Tokyo que la balance penche",["« plus »","Il n'y a toujours pas de mot « plus » : ほう désigne un des deux côtés."],["« aussi »","« Aussi » = も."],["« que »","« Que », c'est より."]],"方 (ほう) = côté, direction. 東京のほうが = « le côté Tokyo » : celui des deux qui l'emporte.",{nuance:true,cell:"ho|comp"}],
  ["q-ho2","ho","Différence entre 「[東京|とうきょう]は[大阪|おおさか]より[大|おお]きい」 et 「[大阪|おおさか]より[東京|とうきょう]のほうが[大|おお]きい」 ?",["La première décrit Tokyo ; la seconde désigne le gagnant entre deux (réponse à « lequel ? »)",["La première est polie","Les deux sont neutres."],["La seconde dit l'inverse","Même information : Tokyo gagne dans les deux."],["Aucune, sauf l'ordre des mots","L'angle change : thème (は) contre choix (のほうが)."]],"は : on parle de A. のほうが : on choisit A entre deux. À une question en どちら, on répond avec のほうが.",{nuance:true,cell:"ho|comp"}],
  ["q-ho3","ho","「[大|おお]きいのと[小|ちい]さいの、どっちがいい？」「（　）がいい。」 Tu veux le petit.",["[小|ちい]さいほう",["[小|ちい]さいのほう","Après un adjectif en い, pas de の : 小さいほう."],["[小|ちい]さいより","より marque la référence : « mieux que le petit »."],["[小|ちい]さい[一番|いちばん]","一番 : superlatif, et l'ordre est faux."]],"Adjectif + ほう : 小さいほう (le petit des deux), 安いほう (le moins cher), 静かなほう (le plus calme).",{nuance:true,cell:"ho|ch"}],
  ["q-ho4","ho","「[静|しず]か（　）ほうがいい。」",["な",["の","Adjectif en な + ほう : comme devant un nom, avec な."],["だ","だ ne se met pas devant ほう."],["に","に en fait un adverbe : 静かに (calmement)."]],"Devant ほう, on met ce qu'on mettrait devant un nom : 静かなほう, 安いほう, 東京のほう, 行くほう.",{nuance:true,cell:"ho|ch"}],
  ["q-ho5","ho","Comment dire : « J'aime mieux marcher que prendre le bus. »",["バスに[乗|の]るより[歩|ある]くほうが[好|す]きです。",["バスに[乗|の]るより[歩|ある]くのほうが[好|す]きです。","Après un verbe, pas de の : 歩くほうが."],["バスに[乗|の]ったより[歩|ある]くほうが[好|す]きです。","Devant より : forme du dictionnaire."],["[歩|ある]くよりバスに[乗|の]るほうが[好|す]きです。","Inversé : より suit l'option écartée."]],"Verbe (dictionnaire) + より, verbe + ほうが, sans の.",{cell:"vb|ch"}],
  ["q-ho6","ho","「[行|い]くほうがいい」 et 「[行|い]ったほうがいい」 :",["comparaison neutre (« y aller vaut mieux que l'autre option ») / conseil (« tu devrais y aller »)",["présent / passé","た ne marque pas ici le passé : c'est la forme du conseil."],["poli / familier","Les deux sont neutres."],["aucune différence","Le second est un conseil adressé à quelqu'un."]],"た + ほうがいい = conseil (N5). Forme du dictionnaire + ほうがいい = comparaison, préférence générale.",{nuance:true,cell:"vb|comp"}],
  ["q-ho7","ho","Entre amis, 「[紅茶|こうちゃ]のほうがいい」 se raccourcit souvent en…",["[紅茶|こうちゃ]がいい",["[紅茶|こうちゃ]はいい","は = « le thé, ça va » (contraste) : ce n'est pas un choix."],["[紅茶|こうちゃ]よりいい","« mieux que le thé » : l'inverse."],["[紅茶|こうちゃ]もいい","も = aussi."]],"Quand le choix entre deux est clair, が seul suffit : 紅茶がいい. のほうが souligne la comparaison.",{nuance:true,cell:"ho|ch"}],
  ["q-ho8","ho","Au magasin : 「[安|やす]いほうがいいです。」",["Je préfère le moins cher (des deux).",["Je veux quelque chose de très bon marché.","ほう : l'un des deux, pas « très »."],"Le moins cher est mauvais.","C'est moins cher que prévu."],"Adjectif + ほう = celui des deux qui a cette qualité.",{cell:"ho|comp"}],
  ["q-ho9","ho","「この[部屋|へや]のほうが[広|ひろ]い。」 Qu'est-ce qui est sous-entendu ?",["L'autre pièce, connue par le contexte",["Toutes les pièces de la maison","Le plus d'un groupe = 一番."],["Rien : c'est une affirmation absolue","のほう suppose toujours un autre côté."],["La pièce d'avant, au passé","Pas d'idée de temps ici."]],"Aのほうが P : la référence (Bより) est souvent omise quand le contexte la donne.",{nuance:true,cell:"ho|comp"}],
  ["q-ho10","ho","Comment dire : « Il vaut mieux demander par mail que téléphoner. » (conseil à un collègue)",["[電話|でんわ]するよりメールで[聞|き]いたほうがいいですよ。",["[電話|でんわ]したよりメールで[聞|き]いたほうがいいですよ。","Devant より : forme du dictionnaire."],["メールで[聞|き]くより[電話|でんわ]したほうがいいですよ。","Inversé : より suit l'option écartée."],["[電話|でんわ]するよりメールで[聞|き]いたのほうがいいですよ。","Après un verbe : ほう sans の."]],"Conseil : た + ほうがいい ; l'option écartée garde la forme du dictionnaire devant より.",{nuance:true,cell:"vb|ch"}],
  ["q-ho11","ho","Ordre des éléments : lequel est faux ?",["[東京|とうきょう]より[大阪|おおさか]はのほうが[大|おお]きい。","[大阪|おおさか]より[東京|とうきょう]のほうが[大|おお]きい。","[東京|とうきょう]のほうが[大阪|おおさか]より[大|おお]きい。","[東京|とうきょう]は[大阪|おおさか]より[大|おお]きい。"],"は et のほうが ne se suivent pas. Les trois autres disent la même chose : Tokyo est plus grand.",{nuance:true,cell:"ho|ch"}],

  /* ---- どちら ---- */
  ["q-do1","do","La vendeuse montre deux pulls à un client. Sa question :",["どちらがよろしいですか。",["どっちがいい？","Familier : jamais d'une vendeuse à un client."],["どれがいいですか。","どれ : trois choix ou plus."],["[何|なに]がいいですか。","何 : question ouverte, pas un choix entre deux."]],"Client : どちらがよろしいですか (très poli). Collègue : どちらがいいですか. Ami : どっちがいい？",{nuance:true,cell:"do|ch"}],
  ["q-do2","do","Entre amis, la question naturelle :",["[犬|いぬ]と[猫|ねこ]、どっちが[好|す]き？",["[犬|いぬ]と[猫|ねこ]と、どちらがお[好|す]きでしょうか。","Très poli : bizarre entre amis."],["[犬|いぬ]と[猫|ねこ]、どれが[好|す]き？","どれ : trois ou plus."],["[犬|いぬ]と[猫|ねこ]、どっちは[好|す]き？","Mot interrogatif + が, jamais は."]],"Familier : AとB、どっちが P？ (le second と tombe souvent).",{nuance:true,cell:"do|ch"}],
  ["q-do3","do","「[犬|いぬ]と[猫|ねこ]と、どちらが[好|す]きですか。」「どちらも[好|す]きです。」",["J'aime les deux.",["Je n'aime ni l'un ni l'autre.","Ce serait どちらも好きじゃないです."],["Je préfère le chien.","Ce serait 犬のほうが好きです."],["N'importe lequel.","Ce serait どちらでもいいです."]],"どちらも + affirmatif = les deux ; どちらも + négatif = ni l'un ni l'autre ; どちらでもいい = l'un ou l'autre, ça m'est égal.",{nuance:true,cell:"do|comp"}],
  ["q-do4","do","Les deux te vont. Réponse polie à 「どちらがいいですか。」 :",["どちらでもいいです。",["どちらもいいです。","« Les deux sont bien » : pas tout à fait « l'un ou l'autre me va »."],["どれでもいいです。","どれ : trois ou plus."],["はい、いいです。","Question ouverte : pas de はい."]],"どちらでもいい = peu importe lequel. Plus formel : どちらでも結構です / かまいません.",{nuance:true,cell:"do|ch"}],
  ["q-do5","do","Dans 「AとBと、どちらが〜」, le second と est…",["facultatif : à l'oral, on dit souvent 「AとB、どっちが〜」",["obligatoire","On l'entend souvent sans."],["une faute","Il est correct, juste un peu formel."],["réservé au familier","C'est l'inverse : sans lui, c'est plus familier."]],"Formes courantes : AとBと、どちらが… / AとBでは、どちらが… / AとB、どっちが…",{nuance:true,cell:"do|ch"}],
  ["q-do6","do","Comment dire : « Lequel est le plus pratique, le métro ou le bus ? » (poli)",["[地下鉄|ちかてつ]とバスと、どちらが[便利|べんり]ですか。",["[地下鉄|ちかてつ]とバスと、どちらが[一番|いちばん][便利|べんり]ですか。","一番 sert pour trois choses ou plus."],["[地下鉄|ちかてつ]とバスの[中|なか]で、どちらが[便利|べんり]ですか。","の中で annonce un groupe. Pour deux : AとBと(では)."],["[地下鉄|ちかてつ]かバスか、[便利|べんり]ですか。","Ce n'est plus une question de comparaison."]],"Deux choses : AとBと、どちらが… Trois ou plus : …の中で、どれ / 何が一番…",{cell:"do|ch"}],
  ["q-do7","do","どちら a aussi un autre emploi poli :",["« où » ou « qui », très poli : どちらへ？ どちら[様|さま]ですか",["« quand »","« Quand » = いつ."],["« combien »","« Combien » = いくら, いくつ."],["« pourquoi »","« Pourquoi » = どうして, なぜ."]],"こちら, そちら, あちら, どちら : direction et personnes, en langage poli. Au téléphone : どちら様ですか (qui est à l'appareil ?).",{nuance:true,cell:"do|comp"}],
  ["q-do8","do","「[東京|とうきょう]と[大阪|おおさか]、どちらが[暑|あつ]いですか。」「[東京|とうきょう]も[暑|あつ]いですが、[大阪|おおさか]ほどじゃないです。」 Où fait-il le plus chaud ?",["À Osaka",["À Tokyo","「大阪ほどじゃない」 = « pas autant qu'Osaka »."],"Pareil","On ne sait pas"],"ほど suit celui qui gagne : 大阪ほど〜ない = pas aussi … qu'Osaka.",{cell:"do|comp"}],
  ["q-do9","do","「どちらのほうが」 et 「どちらが」 :",["même sens ; のほう souligne le choix entre deux, très courant à l'oral",["どちらのほうが est une faute","C'est correct et fréquent."],["どちらが est familier","Il est neutre."],["どちらのほうが veut dire « lequel est le moins »","Non."]],"どちらのほうが高いですか = どちらが高いですか. Familier : どっちのほうが.",{nuance:true,cell:"do|comp"}],
  ["q-do10","do","Ton ami : 「ラーメンとうどん、どっちにする？」 Tu choisis les ramen.",["ラーメンにする。",["ラーメンのほうが[好|す]き。","Juste, mais il demande ce que tu prends maintenant : 〜にする."],["ラーメンが[一番|いちばん]。","Deux choix : pas 一番."],["うん、ラーメン。","Question ouverte : pas de うん."]],"どっちにする？ / どちらになさいますか → 〜にする / 〜にします : choisir sur le moment.",{nuance:true,cell:"do|ch"}],
  ["q-do11","do","Au restaurant, le serveur : 「お[飲|の]み[物|もの]はコーヒーと[紅茶|こうちゃ]、どちらになさいますか。」",["[紅茶|こうちゃ]でお[願|ねが]いします。",["[紅茶|こうちゃ]のほうが[好|す]きです。","Tu donnes un goût, pas une commande."],["[紅茶|こうちゃ]になさいます。","なさる est un honorifique : on ne l'utilise pas pour soi."],["どちらでもいいです。","Possible, mais tu voulais du thé."]],"Commander : 〜でお願いします, 〜にします. なさる (honorifique) est réservé à l'autre.",{nuance:true,cell:"do|ch"}],

  /* ---- 一番 ---- */
  ["q-ic1","ic","Comment dire : « Le Fuji est la plus haute montagne du Japon. » (article écrit)",["[富士山|ふじさん]は[日本|にほん]で[最|もっと]も[高|たか]い[山|やま]である。",["[富士山|ふじさん]は[日本|にほん]でいちばん[高|たか]い[山|やま]だよ。","だよ : familier, pas pour un article."],["[富士山|ふじさん]は[日本|にほん]より[高|たか]い[山|やま]だ。","« plus haute que le Japon » : absurde."],["[富士山|ふじさん]は[日本|にほん]のほうが[高|たか]い[山|やま]だ。","ほう : entre deux."]],"最も (もっとも) = 一番, à l'écrit et dans les registres soutenus.",{nuance:true,cell:"ic|ch"}],
  ["q-ic2","ic","Trois choses nommées : 「りんごとバナナとみかんの[中|なか]で、（　）が[一番|いちばん][好|す]きですか。」",["どれ",["どちら","どちら : deux choses."],["どこ","どこ : un lieu."],["[誰|だれ]","誰 : une personne."]],"Liste énumérée (A、B、Cの中で) : どれ. Catégorie (果物の中で) : 何.",{cell:"ic|ch"}],
  ["q-ic3","ic","「[日本|にほん]で（　）が[一番|いちばん][好|す]きですか。」",["どこ",["[誰|だれ]","誰 : une personne."],["いつ","いつ : un moment."],["どれ","どれ : un élément d'une liste énumérée (A、B、Cの中で)."]],"Un lieu : どこ. 日本で = au Japon (cadre du groupe).",{cell:"ic|ch"}],
  ["q-ic4","ic","「[家族|かぞく]の[中|なか]で[誰|だれ]が[一番|いちばん][背|せ]が[高|たか]いですか。」 C'est ton père :",["[父|ちち]が[一番|いちばん][高|たか]いです。",["[父|ちち]は[一番|いちばん][高|たか]いです。","Réponse à 誰が : が."],["お[父|とう]さんが[一番|いちばん][高|たか]いです。","Face à quelqu'un d'extérieur, ton propre père se dit 父."],["[父|ちち]のほうが[高|たか]いです。","ほう : entre deux."]],"Question en 誰が → réponse en 〜が. Ta famille, face aux autres : 父, 母, 兄, 姉.",{nuance:true,cell:"ic|ch"}],
  ["q-ic5","ic","一番 avec seulement deux choses ?",["À éviter : entre deux, on dit のほう (どちらが…？ → Aのほうが…)",["Obligatoire","Non : 一番 sert pour trois ou plus."],["Plus poli","Ce n'est pas une question de politesse."],["Seulement à l'écrit","Non."]],"Deux : どちら + のほう. Trois ou plus : 何 / 誰 / どこ / いつ / どれ + 一番.",{nuance:true,cell:"ic|comp"}],
  ["q-ic6","ic","「クラスで[一番|いちばん]」 et 「クラスの[中|なか]で[一番|いちばん]」 :",["même sens ; の中で insiste sur le groupe",["Le premier est faux","で seul est très courant : 日本で一番, クラスで一番."],["Le second est familier","Non."],["で = à l'intérieur, の中で = à l'extérieur","Non : même idée."]],"Cadre du groupe : 〜で ou 〜の中で.",{nuance:true,cell:"ic|comp"}],
  ["q-ic7","ic","Comment dire : « C'est le meilleur restaurant du coin. »",["この[辺|へん]で[一番|いちばん]おいしい[店|みせ]です。",["この[辺|へん]で[一番|いちばん]のおいしい[店|みせ]です。","一番 + adjectif + nom, sans の entre les deux."],["この[辺|へん]よりおいしい[店|みせ]です。","« plus délicieux que le coin » : absurde."],["この[辺|へん]のほうがおいしい[店|みせ]です。","ほう : entre deux."]],"一番 se place devant l'adjectif : 一番おいしい店. 一番の + nom existe aussi (一番の問題, le plus gros problème), mais pas devant un adjectif.",{nuance:true,cell:"ic|ch"}],
  ["q-ic8","ic","「[一週間|いっしゅうかん]で[何曜日|なんようび]が[一番|いちばん][忙|いそが]しいですか。」",["Quel jour de la semaine est le plus chargé ?",["Combien de jours par semaine es-tu occupé ?","Ce serait 何日."],"Es-tu le plus occupé de la semaine ?","Quel jour de la semaine es-tu libre ?"],"何曜日 = quel jour de la semaine. いつが一番忙しいですか se dit aussi.",{cell:"ic|comp"}],
  ["q-ic9","ic","Superlatif expressif : 「[母|はは]の[料理|りょうり]ほどおいしいものはない。」",["Rien n'est aussi bon que la cuisine de ma mère.",["La cuisine de ma mère n'est pas très bonne.","ほど〜ものはない : rien n'égale…"],"La cuisine de ma mère est aussi bonne qu'une autre.","Ma mère ne cuisine rien de bon."],"Xほど〜ものはない (N3) : « rien n'est aussi … que X » = X est le plus….",{nuance:true,cell:"ic|comp"}],
  ["q-ic10","ic","Comment dire : « Lequel préfères-tu, parmi ces trois ? » (familier, en montrant)",["この[三|みっ]つの[中|なか]で、どれが[一番|いちばん][好|す]き？",["この[三|みっ]つの[中|なか]で、どっちが[一番|いちばん][好|す]き？","どっち : deux choses."],["この[三|みっ]つの[中|なか]で、[何|なに]が[一番|いちばん][好|す]き？","Les choses sont là, devant toi : どれ."],["この[三|みっ]つより、どれが[好|す]き？","より compare à une chose précise."]],"Choses présentes ou énumérées : どれ.",{nuance:true,cell:"ic|ch"}],

  /* ---- ほど et 同じ ---- */
  ["q-hd1","hd","「[東京|とうきょう]は[大阪|おおさか]ほど[暑|あつ]くない。」 Où fait-il le plus chaud ?",["À Osaka",["À Tokyo","「大阪ほど〜ない」 = « pas aussi … qu'Osaka » : Osaka gagne."],"Pareil","On ne sait pas"],"ほど suit celui qui gagne.",{cell:"hd|comp"}],
  ["q-hd2","hd","Pourquoi 「[東京|とうきょう]は[大阪|おおさか]より[暑|あつ]くない」 sonne bizarre ?",["より + négatif est rare : pour « pas aussi … que », le japonais prend ほど〜ない",["Parce que より ne va jamais devant un adjectif","Si : 大阪より暑い est parfait."],["Parce qu'il manque です","Le registre n'y est pour rien."],["Ça ne sonne pas bizarre","Les Japonais disent 大阪ほど暑くない."]],"Comparaison négative : ほど〜ない.",{nuance:true,cell:"hd|ch"}],
  ["q-hd3","hd","Comment dire : « Mon petit frère est aussi grand que moi. »",["[弟|おとうと]は[私|わたし]と[同|おな]じぐらい[背|せ]が[高|たか]い。",["[弟|おとうと]は[私|わたし]より[同|おな]じぐらい[背|せ]が[高|たか]い。","同じ va avec と : 私と同じ."],["[弟|おとうと]は[私|わたし]ほど[背|せ]が[高|たか]い。","ほど + affirmatif ne dit pas « aussi … que »."],["[弟|おとうと]は[私|わたし]も[背|せ]が[高|たか]い。","Phrase incorrecte."]],"AはBと同じぐらい P = A est aussi P que B.",{cell:"on|ch"}],
  ["q-hd4","hd","ぐらい ou くらい dans 同じぐらい ?",["Les deux se disent, même sens",["くらい est faux","Non."],["ぐらい est réservé à l'écrit","Non."],["ぐらい veut dire « moins »","Non."]],"同じぐらい = 同じくらい.",{nuance:true,cell:"on|comp"}],
  ["q-hd5","hd","「[東京|とうきょう]と[大阪|おおさか]、どっちが[寒|さむ]い？」「[同|おな]じぐらいだよ。」",["Il fait à peu près aussi froid dans les deux villes.","Tokyo est plus froid.","Osaka est plus froid.","Ni l'un ni l'autre n'est froid."],"同じぐらい = à peu près pareil. Autre réponse : どちらも寒い.",{cell:"on|comp"}],
  ["q-hd6","hd","ほど + affirmatif existe-t-il ?",["Oui, au sens de « au point de » : [死|し]ぬほど[疲|つか]れた (crevé à en mourir), mais pas pour « aussi … que »",["Non, jamais","Si, avec un autre sens."],["Oui, c'est le même sens que より","Non."],["Oui, mais seulement à l'écrit","Non, c'est très oral."]],"Comparaison : ほど + négatif. Degré : 〜ほど + affirmatif (泣くほどうれしい, heureux à en pleurer).",{nuance:true,cell:"hd|comp"}],
  ["q-hd7","hd","Comment dire : « Pas tant que ça. » (réponse spontanée, familier)",["そんなに[高|たか]くないよ。",["そんなに[高|たか]いよ。","そんなに appelle ici le négatif."],["それより[高|たか]くないよ。","« pas plus cher que ça » : autre construction, peu naturelle."],["とても[高|たか]くないよ。","とても + négatif : « pas du tout » (un peu raide), pas « pas tant que ça »."]],"そんなに〜ない / それほど〜ない : « pas tant que ça », la forme abrégée de ほど〜ない.",{nuance:true,cell:"hd|ch"}],
  ["q-hd8","hd","「[日本語|にほんご]は[思|おも]ったほど[難|むずか]しくない。」",["Le japonais n'est pas aussi difficile que je le pensais.",["Le japonais est plus difficile que je le pensais.","ほど〜ない : pas autant."],"Le japonais est aussi difficile que je le pensais.","Je pensais que le japonais était facile."],"思ったほど〜ない = pas autant que je le pensais. 思ったより〜 = plus que je ne pensais.",{cell:"hd|comp"}],
  ["q-hd9","hd","Quel est le plus naturel pour « pas aussi cher que je pensais » ?",["[思|おも]ったほど[高|たか]くなかった。",["[思|おも]ったほど[高|たか]かった。","ほど veut le négatif."],["[思|おも]うほど[高|たか]くなかった。","« que je pensais » : 思った (passé)."],["[思|おも]ったほど[高|たか]いじゃなかった。","Adjectif en い : 高くなかった."]],"思ったほど + négatif.",{nuance:true,cell:"hd|ch"}],
  ["q-hd10","hd","「AはBほどP くない」 et 「BはAより P」 :",["même information, vue depuis l'un ou l'autre",["sens opposés","Dans les deux, B gagne."],["la première dit que A et B sont égaux","Ce serait 同じぐらい."],["la seconde est négative","Non, affirmative."]],"Basculer de l'un à l'autre : les noms échangent より et ほど, l'adjectif passe du négatif à l'affirmatif.",{nuance:true,cell:"hd|tr"}],
  ["q-hd11","hd","Comment dire : « Ni l'un ni l'autre n'est cher. » (poli)",["どちらも[高|たか]くないです。",["どちらでも[高|たか]くないです。","どちらでも = « peu importe lequel »."],["どちらも[高|たか]いです。","« Les deux sont chers »."],["どちらほど[高|たか]くないです。","ほど suit un nom précis."]],"どちらも + négatif = ni l'un ni l'autre.",{nuance:true,cell:"on|ch"}],

  /* ---- expressions ---- */
  ["q-ex1","ex","Comment dire : « Le japonais est plus difficile que je ne pensais. »",["[日本語|にほんご]は[思|おも]ったより[難|むずか]しい。",["[日本語|にほんご]は[思|おも]うより[難|むずか]しい。","« que je ne pensais » : 思った (passé)."],["[日本語|にほんご]は[思|おも]ったから[難|むずか]しい。","から = parce que."],["[日本語|にほんご]は[思|おも]ったほど[難|むずか]しい。","ほど veut le négatif."]],"思ったより = plus que je ne pensais. Très fréquent à l'oral.",{cell:"ex|ch"}],
  ["q-ex2","ex","Annonce en gare : 「[本日|ほんじつ]は[午後|ごご]3[時|じ]より[運転|うんてん]を[再開|さいかい]いたします。」 Ici, より veut dire…",["à partir de (= から, en langage formel)",["plus que","Il n'y a pas d'adjectif à comparer."],["au lieu de","Non."],["avant","Non."]],"より = から dans les annonces, les règlements, les mails formels : 9時より, 東京駅より.",{nuance:true,cell:"ex|comp"}],
  ["q-ex3","ex","Slogan : 「より[良|よ]い[社会|しゃかい]を。」 Ici, より est…",["un adverbe écrit, « plus, davantage » : une société meilleure",["une faute","C'est très courant à l'écrit."],["« à partir de »","Non."],["« que »","Il n'y a pas de référence."]],"より + adjectif, sans référence : style écrit (より多くの人, plus de gens ; より速く, plus vite). À l'oral : もっと.",{nuance:true,cell:"ex|comp"}],
  ["q-ex4","ex","「[何|なに]より[健康|けんこう]が[大切|たいせつ]です。」",["La santé est plus importante que tout.",["Qu'est-ce qui est plus important que la santé ?","何より n'est pas une question ici : « plus que n'importe quoi »."],"La santé est importante à partir de maintenant.","Rien n'est important pour la santé."],"何より (何よりも) = plus que tout. 何よりです = rien ne pourrait être mieux (réponse à une bonne nouvelle).",{cell:"ex|comp"}],
  ["q-ex5","ex","Au soleil d'août : 「[暑|あつ]いというより[痛|いた]い。」",["Ce n'est plus chaud, c'est carrément douloureux.",["Il fait plus chaud que douloureux.","というより corrige un mot : « plutôt que de dire chaud »."],"Il fait chaud et ça fait mal.","Il fait moins chaud qu'hier."],"A というより B = « plutôt B que A » : on corrige le mot choisi. Familier : っていうより.",{nuance:true,cell:"ex|comp"}],
  ["q-ex6","ex","「[雨|あめ]の[日|ひ]は、[出|で]かけるより、むしろ[家|いえ]にいたい。」 むしろ :",["plutôt (je préfère carrément l'autre option)",["aussi","Non."],["pas du tout","Non."],["un peu","Non."]],"むしろ renforce le choix inverse : 「AよりむしろB」 = plutôt B que A.",{nuance:true,cell:"ex|comp"}],
  ["q-ex7","ex","「[何|なに]もないよりはましだ。」",["C'est mieux que rien (pas génial, mais…).",["C'est pire que rien.","まし = moins pire."],"Il n'y a rien de mieux.","Rien n'est mieux."],"ましだ = « préférable, moins pire » : on compare deux options médiocres.",{cell:"ex|comp"}],
  ["q-ex8","ex","「タクシーに[乗|の]るくらいなら[歩|ある]く。」 (N2)",["Plutôt que de prendre un taxi, je marche (le taxi est exclu).",["Je marche à peu près autant que je prends le taxi.","くらい ici n'est pas « environ » : くらいなら = plutôt que de."],"Je marche jusqu'au taxi.","Je prends un taxi si je dois marcher."],"AくらいならB = plutôt que A (que je rejette), B.",{nuance:true,cell:"ex|comp"}],
  ["q-ex9","ex","「[待|ま]つよりほかない。」 (N2)",["Il n'y a rien d'autre à faire qu'attendre.",["Il vaut mieux ne pas attendre.","ほかない = pas d'autre (choix)."],"Attendre plus longtemps que les autres.","Attendre ailleurs."],"〜よりほかない, 〜より仕方がない = 〜しかない (courant).",{cell:"ex|comp"}],
  ["q-ex10","ex","Registre : 「[待|ま]つより[仕方|しかた]がない」 et 「[待|ま]つしかない」 :",["Le premier est soutenu (écrit, discours), le second courant",["Le premier est familier","Non, c'est l'inverse."],["Sens opposés","Même sens."],["Identiques en tout","Le registre change."]],"Écrit, soutenu : よりほかない, より仕方がない. Courant : しかない.",{nuance:true,cell:"ex|ch"}],
  ["q-ex11","ex","「[東京|とうきょう]に[比|くら]べて、[大阪|おおさか]は[物価|ぶっか]が[安|やす]い。」 に比べて =",["« par rapport à, comparé à » (N3)",["« à cause de »","Non."],["« comme »","Non."],["« au lieu de »","Non."]],"に比べて / に比べると (くらべる = comparer) : le « par rapport à » français, mot pour mot. Plus écrit que より.",{nuance:true,cell:"ex|comp"}],
  ["q-ex12","ex","Dans une chaîne de restaurants : 「お[水|みず]のほう、お[持|も]ちしました。」 ほう ici…",["ne compare rien : tic du langage de service (バイト[敬語|けいご]), critiqué ; à comprendre, pas à imiter",["veut dire « l'eau plutôt que le thé »","Il n'y a pas de choix."],["veut dire « de ce côté-ci »","Non."],["est obligatoire en keigo","Non : お水をお持ちしました suffit."]],"〜のほう sans comparaison : flou « poli » des petits boulots. Tu l'entendras partout.",{nuance:true,cell:"ex|comp"}],
  ["q-ex13","ex","「いつもより[早|はや]く[起|お]きた。」",["Je me suis levé plus tôt que d'habitude.","Je me lève toujours tôt.","Je me suis levé tôt comme toujours.","Je me lève plus tôt que tout le monde."],"いつもより = que d'habitude. 前より = qu'avant. 去年より = que l'an dernier.",{cell:"ex|comp"}],
  ["q-ex14","ex","「[前|まえ]より[上手|じょうず]になりましたね。」",["Tu as progressé.",["Tu étais meilleur avant.","前より : avant est la référence (le moins bon)."],"Tu es meilleur que la personne devant.","Tu deviendras bon."],"より + なる : comparaison avec le passé, très fréquente en compliment.",{cell:"ex|comp"}],
  ["q-ex15","ex","「それより、[明日|あした]の[資料|しりょう]できた？」 それより en début de phrase :",["« plus important / au fait » : on passe à un sujet plus pressant",["« par conséquent »","Non."],["« ensuite »","Non."],["« plus que ça, non »","Non."]],"それより = « plus que ça » → « bon, plus important… ».",{nuance:true,cell:"ex|comp"}],
  ["q-ex16","ex","「[一人|ひとり]で[行|い]くより、みんなで[行|い]ったほうが[楽|たの]しいよ。」 Le ton est…",["une suggestion : « ce sera plus sympa d'y aller ensemble »",["un ordre","Non."],["un regret au passé","た + ほう n'est pas un passé ici."],["une interdiction","Non."]],"たほうが + adjectif : comparaison qui sonne comme un conseil.",{nuance:true,cell:"vb|comp"}]
],

// champs rédigés : [id, thème, consigne, avant, après, [réponses], rappel, options]
champs:[
  ["c-yo1","yo","« Aujourd'hui, il fait plus chaud qu'hier. » (poli)","[今日|きょう]は","。",["[昨日|きのう]より[暑|あつ]いです","[昨日|きのう]よりも[暑|あつ]いです"],"La référence (hier) + より, puis l'adjectif tel quel.",{cell:"yo|ecr",pieges:[["から","から ne compare pas : より."],["(?:昨日|きのう)は","Hier est la référence : 昨日より."]]}],
  ["c-yo2","yo","« Ce sac est un peu plus léger que celui-là. » (neutre)","このかばんは","。",["あのかばんより[少|すこ]し[軽|かる]い","あのかばんよりちょっと[軽|かる]い","あのかばんよりも[少|すこ]し[軽|かる]い","あのかばんよりもちょっと[軽|かる]い","あれより[少|すこ]し[軽|かる]い","あれよりちょっと[軽|かる]い"],"« Un peu plus » : より + 少し / ちょっと.",{cell:"yo|ecr"}],
  ["c-yo3","yo","« Mon grand frère est bien plus grand que moi. » (neutre)","[兄|あに]は","。",["[私|わたし]よりずっと[背|せ]が[高|たか]い","[私|わたし]よりもずっと[背|せ]が[高|たか]い","[私|わたし]より[背|せ]がずっと[高|たか]い"],"« que moi » = 私より. « Bien plus » = ずっと.",{cell:"yo|ecr",pieges:[["^(?:私|わたし)は","私 est la référence : 私より."]]}],
  ["c-yo4","yo","« Le loyer est plus cher qu'avant. » (poli)","[家賃|やちん]が","。",["[前|まえ]より[高|たか]いです","[前|まえ]よりも[高|たか]いです","[前|まえ]より[高|たか]くなりました","[前|まえ]よりも[高|たか]くなりました"],"前より = qu'avant. Avec なる : 高くなりました (est devenu plus cher).",{cell:"yo|ecr"}],
  ["c-yo5","yo","Un collègue te félicite. Réponds modestement (poli) : « Tanaka-san est bien plus doué que moi. »","[田中|たなか]さんのほうが","。",["[私|わたし]よりずっと[上手|じょうず]です","[私|わたし]よりもずっと[上手|じょうず]です","ずっと[上手|じょうず]です"],"Modestie typique : 「田中さんのほうが（私より）ずっと上手です」.",{nuance:true,cell:"ho|ecr"}],
  ["c-ho1","ho","Au café : 「ホットとアイス、どちらがいいですか。」 Tu veux le glacé (poli, avec ほう).","","",["アイスのほうがいいです","アイスのほうでお[願|ねが]いします","アイスのほうをお[願|ねが]いします","アイスのほうです"],"Réponse au choix entre deux : 〜のほう.",{cell:"do|ecr",pieges:[["アイスほう","Entre un nom et ほう : の."],["(?:一番|いちばん)","Deux choix : のほう, pas 一番."]]}],
  ["c-ho2","ho","「[大|おお]きいのと[小|ちい]さいの、どっちがいい？」 Tu préfères le petit (familier).","","",["[小|ちい]さいほうがいい","[小|ちい]さいほう","[小|ちい]さいのがいい","[小|ちい]さいほうだ"],"Adjectif en い + ほう, sans の : 小さいほう.",{nuance:true,cell:"ho|ecr",pieges:[["(?:小|ちい)さいのほう","Après un adjectif en い : ほう sans の."],["です$","Entre amis, pas de です."]]}],
  ["c-ho3","ho","« Il vaut mieux y aller en train qu'en voiture. » (poli)","[車|くるま]で[行|い]くより","。",["[電車|でんしゃ]で[行|い]くほうがいいです","[電車|でんしゃ]で[行|い]ったほうがいいです","[電車|でんしゃ]のほうがいいです"],"Verbe + ほう (sans の), ou nom + のほう.",{cell:"vb|ecr",pieges:[["(?:行|い)(?:く|った)のほう","Après un verbe : ほう sans の."]]}],
  ["c-ho4","ho","Le guide : 「[静|しず]かな[部屋|へや]とにぎやかな[部屋|へや]、どちらがいいですか。」 Tu préfères le calme (poli, avec ほう).","","",["[静|しず]かなほうがいいです","[静|しず]かなほうです","[静|しず]かな[部屋|へや]のほうがいいです","[静|しず]かな[部屋|へや]のほうです"],"Adjectif en な + ほう : 静かなほう.",{nuance:true,cell:"ho|ecr",pieges:[["(?:静|しず)か(?:の)?(?:ほう|方)","Adjectif en な + ほう : avec な (静かなほう)."]]}],
  ["c-ho5","ho","« J'aime mieux l'été que l'hiver. » (poli)","","。",["[冬|ふゆ]より[夏|なつ]のほうが[好|す]きです","[冬|ふゆ]よりも[夏|なつ]のほうが[好|す]きです","[夏|なつ]のほうが[冬|ふゆ]より[好|す]きです","[私|わたし]は[冬|ふゆ]より[夏|なつ]のほうが[好|す]きです","[冬|ふゆ]より[夏|なつ]が[好|す]きです","[夏|なつ]は[冬|ふゆ]より[好|す]きです"],"Préférence : Bより Aのほうが好き.",{cell:"ho|ecr",pieges:[["(?:夏|なつ)より","Inversé : より suit ce qu'on aime moins (l'hiver)."]]}],
  ["c-do1","do","Demande à ta collègue (poli) : « Lequel est le plus cher, le bœuf ou le poulet ? »","","",Q2("[牛肉|ぎゅうにく]","[鶏肉|とりにく]","[高|たか]いです","[高|たか]い"),"「AとBと、どちらが P ですか」.",{cell:"do|ecr",pieges:[["どれ","Deux choses : どちら."],["(?:一番|いちばん)","Deux choses : pas de 一番."]]}],
  ["c-do2","do","Demande à un ami (familier) : « Tu préfères la mer ou la montagne ? »","","",Q2("[海|うみ]","[山|やま]","","[好|す]き"),"Familier : 「AとB、どっちが好き？」.",{cell:"do|ecr",pieges:[["です","Entre amis : pas de です."],["どれ","Deux choses : どっち."]]}],
  ["c-do3","do","Réponds « l'un ou l'autre me va » (poli) à 「どちらがいいですか。」","","",["どちらでもいいです","どちらでも[大丈夫|だいじょうぶ]です","どちらでもかまいません","どちらでも[結構|けっこう]です","どっちでもいいです"],"どちらでも + いい / 大丈夫 / かまいません.",{nuance:true,cell:"do|ecr",pieges:[["どちらもいい","どちらもいい = les deux sont bien. « Peu importe lequel » : どちらでも."],["どれでも","Deux choses : どちらでも."]]}],
  ["c-do4","do","「[犬|いぬ]と[猫|ねこ]と、どちらが[好|す]きですか。」 Tu n'aimes ni l'un ni l'autre (poli).","","",["どちらも[好|す]きじゃないです","どちらも[好|す]きじゃありません","どちらも[好|す]きではありません","どっちも[好|す]きじゃないです","どちらもあまり[好|す]きじゃないです","どちらもあまり[好|す]きではありません"],"どちらも + négatif = ni l'un ni l'autre.",{nuance:true,cell:"do|ecr",pieges:[["どちらでも","どちらでも = peu importe lequel. « Ni l'un ni l'autre » : どちらも + négatif."]]}],
  ["c-ic1","ic","« Le mont Fuji est la plus haute montagne du Japon. » (poli)","[富士山|ふじさん]は","。",["[日本|にほん]で[一番|いちばん][高|たか]い[山|やま]です","[日本|にほん]で[最|もっと]も[高|たか]い[山|やま]です","[日本|にほん]の[中|なか]で[一番|いちばん][高|たか]い[山|やま]です"],"Cadre (日本で) + 一番 + adjectif + nom.",{cell:"ic|ecr",pieges:[["より","より compare à une chose précise."],["(?:一番|いちばん)の","一番 + adjectif, sans の."]]}],
  ["c-ic2","ic","Demande (poli) : « Parmi les plats japonais, lequel préfères-tu ? »","","",["[日本|にほん]の[料理|りょうり]の[中|なか]で[何|なに]が[一番|いちばん][好|す]きですか","[日本料理|にほんりょうり]の[中|なか]で[何|なに]が[一番|いちばん][好|す]きですか","[日本|にほん]の[料理|りょうり]で[何|なに]が[一番|いちばん][好|す]きですか","[日本料理|にほんりょうり]で[何|なに]が[一番|いちばん][好|す]きですか","[和食|わしょく]の[中|なか]で[何|なに]が[一番|いちばん][好|す]きですか","[和食|わしょく]で[何|なに]が[一番|いちばん][好|す]きですか"],"Catégorie + の中で + 何が + 一番 + 好きですか.",{cell:"ic|ecr",pieges:[["どちら","どちら : deux choses seulement."],["(?:何|なに)は","Mot interrogatif + が."]]}],
  ["c-ic3","ic","「クラスで[誰|だれ]が[一番|いちばん][歌|うた]が[上手|じょうず]ですか。」 C'est Marie (réponse courte, poli).","","",["マリーさんです","マリーさんが[一番|いちばん][上手|じょうず]です","マリーさんが[一番|いちばん][歌|うた]が[上手|じょうず]です"],"Réponse courte : 〜です, ou 〜が一番….",{cell:"ic|ecr",pieges:[["マリーさんは","Réponse à 誰が : が."],["^はい","Question ouverte : pas de はい."]]}],
  ["c-hd1","hd","« Osaka n'est pas aussi grand que Tokyo. » (poli)","[大阪|おおさか]は","。",["[東京|とうきょう]ほど[大|おお]きくないです","[東京|とうきょう]ほど[大|おお]きくありません"],"Celui qui gagne + ほど + négatif.",{cell:"hd|ecr",pieges:[["より","より + négatif : peu naturel. « Pas aussi … que » = ほど."]]}],
  ["c-hd2","hd","« Ma chambre est aussi grande que celle de ma sœur. » (neutre)","[私|わたし]の[部屋|へや]は","。",["[姉|あね]の[部屋|へや]と[同|おな]じぐらい[広|ひろ]い","[姉|あね]の[部屋|へや]と[同|おな]じくらい[広|ひろ]い","[姉|あね]のと[同|おな]じぐらい[広|ひろ]い","[姉|あね]のと[同|おな]じくらい[広|ひろ]い","[姉|あね]の[部屋|へや]と[同|おな]じぐらい[大|おお]きい","[姉|あね]の[部屋|へや]と[同|おな]じくらい[大|おお]きい","[姉|あね]のと[同|おな]じぐらい[大|おお]きい","[姉|あね]のと[同|おな]じくらい[大|おお]きい"],"Bと同じぐらい + adjectif.",{cell:"on|ecr",pieges:[["より","« Aussi … que » : と同じぐらい, pas より."],["ほど","ほど + affirmatif ne dit pas « autant »."]]}],
  ["c-hd3","hd","« Ce n'était pas aussi difficile que je le pensais. » (poli, avec ほど)","","。",["[思|おも]ったほど[難|むずか]しくなかったです","[思|おも]ったほど[難|むずか]しくありませんでした"],"思ったほど + négatif au passé.",{cell:"hd|ecr",pieges:[["(?:思|おも)うほど","« que je le pensais » : 思った."],["より","On veut ici la construction avec ほど."]]}],
  ["c-hd4","hd","Ton ami : 「[日本語|にほんご]、[難|むずか]しい？」 Réponds « pas tant que ça » (familier).","","",["そんなに[難|むずか]しくない","それほど[難|むずか]しくない","あまり[難|むずか]しくない","そんなに","それほどでもない","そうでもない"],"そんなに / それほど〜ない : « pas tant que ça ». Raccourci : それほどでもない, そうでもない.",{nuance:true,cell:"hd|ecr",pieges:[["です$","Entre amis : pas de です."],["とても","とても + négatif : « pas du tout », trop fort ici."]]}],
  ["c-hd5","hd","「[東京|とうきょう]と[大阪|おおさか]、どちらが[寒|さむ]いですか。」 Réponds « à peu près pareil » (poli).","","",["[同|おな]じぐらいです","[同|おな]じくらいです","どちらも[同|おな]じぐらいです","どちらも[同|おな]じくらいです","[同|おな]じぐらい[寒|さむ]いです","[同|おな]じくらい[寒|さむ]いです","どちらも[同|おな]じぐらい[寒|さむ]いです","どちらも[同|おな]じくらい[寒|さむ]いです"],"同じぐらいです (à peu près pareil).",{nuance:true,cell:"on|ecr"}],
  ["c-ex1","ex","« C'était plus facile que je ne pensais. » (poli)","","。",["[思|おも]ったより[簡単|かんたん]でした","[思|おも]ったより[易|やさ]しかったです","[思|おも]ったよりも[簡単|かんたん]でした","[思|おも]ったよりも[易|やさ]しかったです"],"思ったより + adjectif au passé.",{cell:"ex|ecr",pieges:[["(?:思|おも)うより","« que je ne pensais » : 思った (passé)."],["ほど","思ったほど appelle le négatif."]]}],
  ["c-ex2","ex","« Aujourd'hui, le train est plus bondé que d'habitude. » (poli ; 混む = être bondé)","[今日|きょう]は[電車|でんしゃ]が","。",["いつもより[混|こ]んでいます","いつもよりも[混|こ]んでいます","いつもより[混|こ]んでます"],"いつもより = que d'habitude. 混んでいる : état.",{cell:"ex|ecr"}],
  ["c-ex3","ex","« La santé avant tout. » (« plus importante que tout », poli)","","。",["[何|なに]より[健康|けんこう]が[大切|たいせつ]です","[健康|けんこう]が[何|なに]より[大切|たいせつ]です","[何|なに]よりも[健康|けんこう]が[大切|たいせつ]です","[健康|けんこう]が[何|なに]よりも[大切|たいせつ]です","[何|なに]より[健康|けんこう]が[大事|だいじ]です","[健康|けんこう]が[何|なに]より[大事|だいじ]です","[何|なに]よりも[健康|けんこう]が[大事|だいじ]です","[健康|けんこう]が[何|なに]よりも[大事|だいじ]です"],"何より(も) = plus que tout.",{cell:"ex|ecr"}],
  ["c-ex4","ex","« Ce n'est pas frais, c'est plutôt froid. » (familier, avec というより)","","",["[涼|すず]しいというより[寒|さむ]い","[涼|すず]しいっていうより[寒|さむ]い","[涼|すず]しいというよりむしろ[寒|さむ]い"],"A というより B : on corrige le mot.",{nuance:true,cell:"ex|ecr"}],
  ["c-ex5","ex","« C'est mieux que rien. » (familier)","","",["[何|なに]もないよりはまし","[何|なに]もないよりまし","[何|なに]もないよりはましだ","[何|なに]もないよりましだ"],"〜よりはまし : préférable à…",{cell:"ex|ecr"}],
  ["c-ex6","ex","« Il n'y a pas d'autre choix que d'attendre. » (soutenu, avec より)","","。",["[待|ま]つよりほかない","[待|ま]つより[仕方|しかた]がない","[待|ま]つより[仕方|しかた]ない","[待|ま]つよりほかはない","[待|ま]つよりほかありません","[待|ま]つより[仕方|しかた]がありません"],"〜よりほかない / 〜より仕方がない (N2).",{nuance:true,cell:"ex|ecr",pieges:[["しかない$","Juste et courant, mais on veut ici la forme soutenue avec より."]]}],
  ["c-ex7","ex","« Par rapport à l'an dernier, il y a plus de touristes. » (poli, avec に比べて ; 観光客 = touristes)","","。",["[去年|きょねん]に[比|くら]べて[観光客|かんこうきゃく]が[多|おお]いです","[去年|きょねん]に[比|くら]べると[観光客|かんこうきゃく]が[多|おお]いです","[去年|きょねん]に[比|くら]べて[観光客|かんこうきゃく]が[増|ふ]えました","[去年|きょねん]に[比|くら]べると[観光客|かんこうきゃく]が[増|ふ]えました"],"に比べて / に比べると = par rapport à.",{cell:"ex|ecr"}],
  ["c-ex8","ex","Compliment (poli) : « Tu as progressé en japonais ! » (« plus doué qu'avant »)","[日本語|にほんご]が","。",["[前|まえ]より[上手|じょうず]になりました","[前|まえ]よりも[上手|じょうず]になりました","[前|まえ]よりずっと[上手|じょうず]になりました"],"前より + 上手になる.",{cell:"ex|ecr"}],
  ["c-ex9","ex","« Plutôt que de prendre un taxi, je marche. » (familier, avec くらいなら, N2)","","",["タクシーに[乗|の]るくらいなら[歩|ある]く","タクシーに[乗|の]るぐらいなら[歩|ある]く","タクシーに[乗|の]るくらいなら[歩|ある]いたほうがいい","タクシーに[乗|の]るくらいなら[歩|ある]くほうがいい","タクシーに[乗|の]るぐらいなら[歩|ある]いたほうがいい","タクシーに[乗|の]るぐらいなら[歩|ある]くほうがいい"],"AくらいならB : plutôt que A (rejeté), B.",{nuance:true,cell:"ex|ecr"}],
  ["c-ex10","ex","Annonce formelle : « Le magasin ouvre à partir de 10 h. » (avec より ; 開店する = ouvrir)","","。",["10[時|じ]より[開店|かいてん]いたします","10[時|じ]より[開店|かいてん]します","[十|じゅう][時|じ]より[開店|かいてん]いたします","[十|じゅう][時|じ]より[開店|かいてん]します"],"より = から en langage formel.",{nuance:true,cell:"ex|ecr",pieges:[["から","Juste à l'oral, mais l'annonce formelle prend より."]]}]
],

// phrases à remettre en ordre (rédigées)
ordre:[
  ["r-yo1","yo","Le train est bien plus rapide que le bus.",["[電車|でんしゃ]は","バスより","ずっと","[速|はや]いです"],{intrus:["とても"],cell:"yo|ord"}],
  ["r-yo2","yo","Cette année, il neige plus que l'an dernier.",["[今年|ことし]は","[去年|きょねん]より","[雪|ゆき]が","[多|おお]いです"],{intrus:["から"],cell:"yo|ord"}],
  ["r-ho1","ho","J'aime mieux l'été que l'hiver.",["[冬|ふゆ]より","[夏|なつ]の","ほうが","[好|す]きです"],{consigne:"« J'aime mieux l'été que l'hiver. » Commence par la référence (より).",intrus:["は"],cell:"ho|ord"}],
  ["r-ho2","ho","Le petit des deux, ça me va mieux.",["[小|ちい]さい","ほうが","いいです"],{intrus:["の"],cell:"ho|ord"}],
  ["r-do1","do","« Lequel tu préfères, le café ou le thé ? » (familier)",["コーヒーと","[紅茶|こうちゃ]、","どっちが","[好|す]き？"],{intrus:["どれが"],cell:"do|ord"}],
  ["r-ic1","ic","Le lundi est le jour le plus chargé de la semaine.",["[一週間|いっしゅうかん]で","[月曜日|げつようび]が","[一番|いちばん]","[忙|いそが]しいです"],{intrus:["のほう"],cell:"ic|ord"}],
  ["r-hd1","hd","Ce n'était pas aussi cher que je le pensais.",["[思|おも]った","ほど","[高|たか]く","なかったです"],{intrus:["より"],cell:"hd|ord"}],
  ["r-hd2","hd","Ma sœur est aussi grande que moi.",["[妹|いもうと]は","[私|わたし]と","[同|おな]じぐらい","[背|せ]が[高|たか]いです"],{intrus:["より"],cell:"on|ord"}],
  ["r-ex1","ex","C'était plus amusant que je ne pensais.",["[思|おも]った","より","[楽|たの]しかった","です"],{intrus:["ほど"],cell:"ex|ord"}],
  ["r-ex2","ex","La santé est plus importante que tout.",["[何|なに]","よりも","[健康|けんこう]が","[大切|たいせつ]です"],{consigne:"« La santé est plus importante que tout. » Commence par 何.",cell:"ex|ord"}],
  ["r-ex3","ex","Il n'y a pas d'autre choix que d'attendre.",["[待|ま]つ","より","ほか","ない"],{intrus:["しか"],cell:"ex|ord"}]
],

// erreurs fréquentes reconnues dans toutes les réponses écrites
pieges:[
  ["とても",TRES]
],

carte:{lignes:"fn",colonnes:"reg"},

genres:{remplir:0,forme:0,retour:0,sens:0,prod:0,registre:0,situation:0,transformation:0,famille:0,qcm:1,champ:1,ordre:1},
dosage:{all:{ecrire:.45,qcm:.32,nuance:.13,ordre:.1}},

generateurs:[
  genQui("yo",1.6),genQui("ho",1.4),genQui("ho2",1),genQui("hd",1.4),genQui("on",.7),
  genSens("yo"),genSens("ho"),genSens("hd"),genSens("on"),G_DIAL,
  G_ECR_YO,G_ECR_HO,G_TR_HO,G_TR_YO,G_CH_YO,G_OR_YO,G_OR_HO,
  G_ECR_HD,G_TR_HD,G_TR_HD2,G_CH_HD,G_OR_HD,G_ECR_ON,
  G_DO_Q,G_DO_R,G_DO_CH,G_DO_OR,
  G_VB_ECR,G_VB_CH,G_VB_OR,
  G_IC_ECR,G_IC_Q,G_IC_INT,G_IC_REP,G_IC_OR
]
};
