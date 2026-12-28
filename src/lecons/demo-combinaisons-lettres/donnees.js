// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* =====================================================================
   PAGE DE DÉMONSTRATION (seule de son genre sur le site) : une page en japonais
   pour des Japonais qui apprennent le français. Sujet : les combinaisons de lettres
   du français (digrammes, trigrammes) et leur prononciation. Elle sert à faire
   essayer les fonctionnalités du site à des collègues japonais.
   Même moteur que les autres pages ; réponses en lettres latines (page.saisie),
   libellés du moteur en japonais (page.libelles), pour cette page seulement.

   Tout est fabriqué par des générateurs à partir de trois tables :
   - SONS : chaque son (API), sa description courte en japonais, ses graphies ;
   - RANGS : une ligne de la carte de maîtrise = un son ou une famille de graphies ;
   - MOTS : "graphèmes séparés par des espaces, la cible précédée de *|API|sens|rang|son de la cible si différent".
   Colonnes de la carte : つづり (écrire la graphie), 音 (quel son ?), 単語 (quel mot a ce son ?),
   組み立て (assembler la graphie, avec un intrus), 書き取り (dictée), 聞き分け (paires minimales), 例外.
   ===================================================================== */
/* ---------- sons : [description courte, graphies de ce son, graphies trompeuses] ---------- */
const SONS={
  "u":["唇を丸めて突き出す「ウ」",["ou","où"],["u","o"]],
  "y":["「イ」の舌のまま唇を丸める",["u","û"],["ou","yu"]],
  "ø":["「エ」の舌で唇を丸めた狭い音",["eu","œu"],["e","o"]],
  "œ":["[ø] より口を大きく開けた音",["eu","œu"],["e","o"]],
  "o":["唇を丸めた狭い「オ」",["o","au","eau","ô"],["ou","eu"]],
  "ɔ":["口を開いた広い「オ」",["o"],["au"]],
  "ɛ":["口をやや開いた広い「エ」",["ai","ei","è","ê","et"],["e"]],
  "e":["口を横に引いた狭い「エ」",["é","er","ez","es","et"],["ai"]],
  "ə":["力を抜いたあいまいな音",["e"],["é"]],
  "i":["日本語の「イ」より緊張した「イ」",["i","y"],["e"]],
  "wa":["「ワ」",["oi"],["oa","ua"]],
  "ɑ̃":["口を開けて鼻に抜く「アー」",["an","am","en","em"],["on","in"]],
  "ɔ̃":["唇を丸めて鼻に抜く「オー」",["on","om"],["an","un"]],
  "ɛ̃":["「エ」の口で鼻に抜く音",["in","im","ain","ein","un"],["en","an"]],
  "jɛ̃":["「イ」から鼻に抜く「エー」へ",["ien"],["ian","in"]],
  "wɛ̃":["「ウ」から鼻に抜く「エー」へ",["oin"],["oen","ouin"]],
  "ʃ":["唇を少し丸めた「シュ」",["ch"],["sh","sch"]],
  "f":["上の歯を下唇に当てる「フ」",["f","ff","ph"],["p"]],
  "t":["「ト」の子音",["t","tt","th"],["d"]],
  "ɲ":["「ニャ」行の子音",["gn"],["ni","ny"]],
  "k":["「ク」の子音",["c","k","qu"],["q"]],
  "ɡ":["「グ」の子音",["g","gu"],["j"]],
  "s":["「ス」の子音",["s","ss","ç","c"],["z"]],
  "z":["「ズ」の子音",["s","z"],["ss"]],
  "ʒ":["舌を付けない「ジュ」",["j","g"],["ch"]],
  "ij":["「イユ」",["ill","y"],["il"]],
  "il":["「イル」",["il","ill"],["ij"]],
  "aj":["「アユ」に近い音",["ail","aill"],["al"]],
  "ɛj":["「エユ」に近い音",["eil","eill"],["el"]],
  "œj":["[œ] から「ユ」へ",["euil","euill","œil"],["eul"]],
  "uj":["「ウユ」に近い音",["ouill"],["oul"]],
  "ɥi":["[y] から素早く「イ」へ",["ui"],["oui"]],
  "wi":["「ウイ」",["oui"],["ui"]],
  "kw":["「クワ」の子音",["qu","cu"],["c"]],
  "ɡn":["「グ」＋「ヌ」",["gn"],["n"]],
  "ɔm":["「オム」",["um","om"],["un"]],
  "a":["日本語の「ア」",["a","à"],["e"]],
};
/* lecture « à la romaji » d'une graphie : le piège typique d'un lecteur japonais */
const ROMAJI={ou:"オウ",où:"オウ",u:"ウ",eu:"エウ",œu:"オエウ",au:"アウ",eau:"エアウ",ai:"アイ",ei:"エイ",et:"エト",er:"エル",ez:"エズ",es:"エス",
  oi:"オイ",an:"アン",am:"アム",en:"エン",em:"エム",on:"オン",om:"オム",in:"イン",im:"イム",ain:"アイン",ein:"エイン",ien:"イエン",oin:"オイン",
  ch:"チ（英語の ch）",ph:"プ＋フ",th:"英語の th",gn:"グ＋ン",qu:"クゥ（英語の qu）",gu:"グ＋ウ",ç:"ク",ss:"ス＋ス",s:"ス",
  ill:"イル",ail:"アイル",aill:"アイル",eil:"エイル",eill:"エイル",euil:"エウイル",euill:"エウイル",ouill:"オウイル",ui:"ウイ"};
/* sons voisins, proposés comme pièges dans le QCM « quel son ? » */
const VOISINS={u:["y","o","ø"],y:["u","i","ø"],ø:["œ","o","u","e"],œ:["ø","o","u","ɛ"],o:["ø","u","ɔ"],ɛ:["e","ə","a"],e:["ɛ","ə","i"],wa:["ɔ","wɛ̃","a"],
  "ɑ̃":["ɔ̃","ɛ̃"],"ɔ̃":["ɑ̃","ɛ̃","o"],"ɛ̃":["ɑ̃","ɔ̃","i"],"jɛ̃":["wɛ̃","ɛ̃","ɑ̃"],"wɛ̃":["jɛ̃","ɛ̃","wa"],ʃ:["k","s","ʒ"],f:["t","s"],t:["f","s"],ɲ:["ɡn","ʒ"],
  k:["kw","s","ɡ"],ɡ:["ʒ","k"],s:["z","k"],z:["s","ʒ"],ij:["il","aj"],aj:["ɛj","il","a"],ɛj:["aj","œj","ɛ"],œj:["uj","ɛj"],uj:["œj","u"],ɥi:["wi","y","i"]};

/* ---------- lignes de la carte ---------- */
const RANGS={
  u:["ou","[u] ou"], y:["ou","[y] u"], eu:["ou","[ø] [œ] eu・œu"], o:["ou","[o] au・eau"],
  ai:["ai","[ɛ] ai・ei・-et"], e:["ai","[e] -er・-ez・es"], wa:["ai","[wa] oi"],
  an:["na","[ɑ̃] an・en"], on:["na","[ɔ̃] on"], in:["na","[ɛ̃] in・ain・ein"], ien:["na","[jɛ̃] [wɛ̃] ien・oin"],
  ch:["co","[ʃ] ch"], ph:["co","[f] ph・[t] th"], gn:["co","[ɲ] gn"], qu:["co","[k] qu・[ɡ] gu"], s:["co","[s] [z] ç・ss・s"],
  ill:["il","[ij] ill"], ail:["il","[aj] ail"], eil:["il","[ɛj] eil"], euil:["il","[œj] [uj] euil・ouill"], ui:["il","[ɥi] ui"],
};
const SONRANG={u:"u",y:"y",eu:"ø",o:"o",ai:"ɛ",e:"e",wa:"wa",an:"ɑ̃",on:"ɔ̃",in:"ɛ̃",ien:"jɛ̃",ch:"ʃ",ph:"f",gn:"ɲ",qu:"k",s:"s",ill:"ij",ail:"aj",eil:"ɛj",euil:"œj",ui:"ɥi"};

/* ---------- mots : graphèmes (cible marquée *) | API | sens | rang | son de la cible s'il diffère du rang ---------- */
const MOTS=`v *ou s|vu|あなた（たち）|u
n *ou s|nu|私たち|u
r *ou g e|ʁuʒ|赤い|u
j *ou r|ʒuʁ|日|u
s *ou p e|sup|スープ|u
d *ou z e|duz|12|u
t *ou t|tu|すべて|u
r *ou e|ʁu|車輪|u
c *ou r s|kuʁ|授業|u
s *ou r i r e|suʁiʁ|ほほえむ|u
p *ou r|puʁ|～のために|u
*où|u|どこ|u
t *u|ty|君|y
r *u e|ʁy|通り|y
l *u n e|lyn|月|y
m *u s i qu e|myzik|音楽|y
s *u c r e|sykʁ|砂糖|y
j *u p e|ʒyp|スカート|y
v *u e|vy|眺め|y
b *u s|bys|バス|y
bl *eu|blø|青い|eu
d *eu x|dø|2|eu
j *eu|ʒø|ゲーム|eu
p *eu|pø|少し|eu
ch e v *eu x|ʃəvø|髪|eu
fl *eu r|flœʁ|花|eu|œ
h *eu r e|œʁ|時間|eu|œ
p *eu r|pœʁ|恐怖|eu|œ
j *eu n e|ʒœn|若い|eu|œ
s *œu r|sœʁ|姉妹|eu|œ
c *œu r|kœʁ|心臓、心|eu|œ
*œu f|œf|卵|eu|œ
n *eu f|nœf|9|eu|œ
*eau|o|水|o
b *eau|bo|美しい|o
b a t *eau|bato|船|o
g â t *eau|ɡato|ケーキ|o
ch â t *eau|ʃato|城|o
m an t *eau|mɑ̃to|コート|o
n ou v *eau|nuvo|新しい|o
ch *au d|ʃo|暑い、熱い|o
j *au n e|ʒon|黄色い|o
*au ss i|osi|～も|o
*au t r e|otʁ|ほかの|o
p *au v r e|povʁ|貧しい|o
l *ai t|lɛ|牛乳|ai
m *ai s|mɛ|しかし|ai
f r an ç *ai s|fʁɑ̃sɛ|フランス語|ai
s e m *ai n e|səmɛn|週|ai
f *ai r e|fɛʁ|する、作る|ai
n *ei g e|nɛʒ|雪|ai
s *ei z e|sɛz|16|ai
t r *ei z e|tʁɛz|13|ai
b *ei g e|bɛʒ|ベージュ|ai
p ou l *et|pulɛ|鶏肉|ai
c a r n *et|kaʁnɛ|手帳|ai
p a r l *er|paʁle|話す|e
m an g *er|mɑ̃ʒe|食べる|e
d î n *er|dine|夕食をとる|e
p a p i *er|papje|紙|e
ch *ez|ʃe|～の家で|e
n *ez|ne|鼻|e
a ss *ez|ase|十分に|e
é c ou t *ez|ekute|聞いてください|e
l *es|le|その（複数の定冠詞）|e
m *es|me|私の（複数）|e
m *oi|mwa|私|wa
t r *oi s|tʁwa|3|wa
n *oi r|nwaʁ|黒い|wa
s *oi r|swaʁ|夕方、晩|wa
v *oi t u r e|vwatyʁ|車|wa
b *oi r e|bwaʁ|飲む|wa
p *oi ss on|pwasɔ̃|魚|wa
*oi s eau|wazo|鳥|wa
p ou r qu *oi|puʁkwa|なぜ|wa
m *oi s|mwa|（暦の）月|wa
F r *an c e|fʁɑ̃s|フランス|an
g r *an d|ɡʁɑ̃|大きい|an
d *an s|dɑ̃|～の中に|an
ch *am b r e|ʃɑ̃bʁ|寝室|an
j *am b e|ʒɑ̃b|脚|an
l *am p e|lɑ̃p|ランプ|an
*en f an t|ɑ̃fɑ̃|子ども|an
t *em p s|tɑ̃|時間、天気|an
v *en t|vɑ̃|風|an
t r *en t e|tʁɑ̃t|30|an
*en s em b l e|ɑ̃sɑ̃bl|一緒に|an
d *en t|dɑ̃|歯|an
b *on|bɔ̃|よい、おいしい|on
p *on t|pɔ̃|橋|on
n *om|nɔ̃|名前|on
n *om b r e|nɔ̃bʁ|数|on
*on z e|ɔ̃z|11|on
l *on g|lɔ̃|長い|on
m *on d e|mɔ̃d|世界|on
s *on|sɔ̃|音|on
m ai s *on|mɛzɔ̃|家|on
l e ç *on|ləsɔ̃|授業、課|on
g a r ç *on|ɡaʁsɔ̃|男の子|on
v *in|vɛ̃|ワイン|in
j a r d *in|ʒaʁdɛ̃|庭|in
m a t *in|matɛ̃|朝|in
s *im p l e|sɛ̃pl|簡単な|in
c *in q|sɛ̃k|5|in
p *ain|pɛ̃|パン|in
m *ain|mɛ̃|手|in
d e m *ain|dəmɛ̃|明日|in
pl *ein|plɛ̃|いっぱいの|in
p *ein t r e|pɛ̃tʁ|画家|in
b *ien|bjɛ̃|よく、上手に|ien
ch *ien|ʃjɛ̃|犬|ien
r *ien|ʁjɛ̃|何も（～ない）|ien
l *ien|ljɛ̃|つながり|ien
c o m é d *ien|kɔmedjɛ̃|俳優|ien
l *oin|lwɛ̃|遠くに|ien|wɛ̃
c *oin|kwɛ̃|角、隅|ien|wɛ̃
p *oin t|pwɛ̃|点|ien|wɛ̃
b e s *oin|bəzwɛ̃|必要|ien|wɛ̃
*ch a t|ʃa|猫|ch
*ch o c o l a t|ʃɔkɔla|チョコレート|ch
*ch ai s e|ʃɛz|椅子|ch
d i m an *ch e|dimɑ̃ʃ|日曜日|ch
*ch e r ch er|ʃɛʁʃe|探す|ch
m a r *ch é|maʁʃe|市場|ch
*ch ou|ʃu|キャベツ|ch
v a *ch e|vaʃ|雌牛|ch
*ph o t o|fɔto|写真|ph
t é l é *ph o n e|telefɔn|電話|ph
*ph a r m a c i e|faʁmasi|薬局|ph
*th é|te|お茶|ph|t
*th é â t r e|teatʁ|劇場|ph|t
*th è m e|tɛm|テーマ|ph|t
*th on|tɔ̃|マグロ|ph|t
m on t a *gn e|mɔ̃taɲ|山|gn
c am p a *gn e|kɑ̃paɲ|田舎|gn
E s p a *gn e|ɛspaɲ|スペイン|gn
ch am p a *gn e|ʃɑ̃paɲ|シャンパン|gn
ch am p i *gn on|ʃɑ̃piɲɔ̃|キノコ|gn
s i *gn e|siɲ|しるし|gn
a *gn eau|aɲo|子羊|gn
*qu i|ki|誰|qu
*qu a t r e|katʁ|4|qu
*qu e s t i on|kɛstjɔ̃|質問|qu
m u s i *qu e|myzik|音楽|qu
b ou t i *qu e|butik|店|qu
*qu oi|kwa|何|qu
*gu i t a r e|ɡitaʁ|ギター|qu|ɡ
l an *gu e|lɑ̃ɡ|言語、舌|qu|ɡ
b a *gu e tt e|baɡɛt|バゲット|qu|ɡ
*gu i d e|ɡid|ガイド|qu|ɡ
g a r *ç on|ɡaʁsɔ̃|男の子|s
l e *ç on|ləsɔ̃|授業、課|s
*ç a|sa|それ|s
p oi *ss on|pwasɔ̃|魚|s
d e *ss e r t|desɛʁ|デザート|s
c ou *ss in|kusɛ̃|クッション|s
p oi *s on|pwazɔ̃|毒|s|z
r o *s e|ʁoz|バラ|s|z
m ai *s on|mɛzɔ̃|家|s|z
c ou *s in|kuzɛ̃|いとこ|s|z
f i *ll e|fij|娘、女の子|ill
f a m i *ll e|famij|家族|ill
b i *ll et|bijɛ|切符|ill
j u i *ll et|ʒɥijɛ|7月|ill
g en t i *ll e|ʒɑ̃tij|親切な（女性形）|ill
c o qu i *ll a g e|kɔkijaʒ|貝殻|ill
t r a v *ail|tʁavaj|仕事|ail
t r a v *aill er|tʁavaje|働く|ail
m *aill o t|majo|水着|ail
b a t *aill e|bataj|戦い|ail
V e r s *aill e s|vɛʁsaj|ヴェルサイユ|ail
s o l *eil|sɔlɛj|太陽|eil
s o mm *eil|sɔmɛj|眠り|eil
b ou t *eill e|butɛj|瓶|eil
o r *eill e|ɔʁɛj|耳|eil
a b *eill e|abɛj|ミツバチ|eil
M a r s *eill e|maʁsɛj|マルセイユ|eil
f *euill e|fœj|葉|euil|œj
f au t *euil|fotœj|ひじ掛け椅子|euil|œj
g r e n *ouill e|ɡʁənuj|カエル|euil|uj
n *ouill e s|nuj|麺|euil|uj
b r *ouill a r d|bʁujaʁ|霧|euil|uj
n *ui t|nɥi|夜|ui
h *ui t|ɥit|8|ui
p l *ui e|plɥi|雨|ui
c *ui s i n e|kɥizin|台所、料理|ui
s *ui s|sɥi|（私は）～である|ui
l *ui|lɥi|彼に、彼女に|ui`.split("\n").map(l=>{
  const [seg,api,ja,rang,son]=l.split("|"),g=seg.split(" ");
  const i=g.findIndex(x=>x[0]==="*");g[i]=g[i].slice(1);
  return {g,i,cible:g[i],mot:g.join("").replace(/'/g,"’"),api,ja,rang,son:son||SONRANG[rang],t:RANGS[rang][0]};
});

/* ---------- paires minimales (聞き分け) : [thème, [mot, API, sens, rang]…] ---------- */
const PAIRES=[
  ["ou",[["pur","pyʁ","純粋な","y"],["pour","puʁ","～のために","u"],["peur","pœʁ","恐怖","eu"]]],
  ["ou",[["vu","vy","見た（voir の過去分詞）","y"],["vous","vu","あなた（たち）","u"],["veut","vø","（彼は）欲しがる","eu"]]],
  ["ou",[["tu","ty","君","y"],["tout","tu","すべて","u"],["tôt","to","早く","o"]]],
  ["ou",[["rue","ʁy","通り","y"],["roue","ʁu","車輪","u"]]],
  ["ou",[["dessus","dəsy","上に","y"],["dessous","dəsu","下に","u"]]],
  ["ou",[["deux","dø","2","eu"],["doux","du","やわらかい、甘い","u"],["dos","do","背中","o"]]],
  ["ou",[["beau","bo","美しい","o"],["bout","bu","端","u"],["bu","by","飲んだ（boire の過去分詞）","y"]]],
  ["ai",[["les","le","その（複数の定冠詞）","e"],["lait","lɛ","牛乳","ai"],["le","lə","その（男性単数の定冠詞）","e"]]],
  ["ai",[["moi","mwa","私","wa"],["mais","mɛ","しかし","ai"],["mes","me","私の（複数）","e"]]],
  ["ai",[["trois","tʁwa","3","wa"],["très","tʁɛ","とても","ai"],["trou","tʁu","穴","u"]]],
  ["ai",[["chez","ʃe","～の家で","e"],["chaise","ʃɛz","椅子","ai"],["choix","ʃwa","選択","wa"]]],
  ["na",[["vin","vɛ̃","ワイン","in"],["vent","vɑ̃","風","an"],["vont","vɔ̃","（彼らは）行く","on"]]],
  ["na",[["bain","bɛ̃","風呂","in"],["banc","bɑ̃","ベンチ","an"],["bon","bɔ̃","よい","on"]]],
  ["na",[["pain","pɛ̃","パン","in"],["pont","pɔ̃","橋","on"],["peau","po","皮膚","o"]]],
  ["na",[["bon","bɔ̃","よい（男性形）","on"],["bonne","bɔn","よい（女性形）","on"],["beau","bo","美しい","o"]]],
  ["na",[["fin","fɛ̃","終わり","in"],["fine","fin","細い（女性形）","in"]]],
  ["na",[["lent","lɑ̃","遅い","an"],["long","lɔ̃","長い","on"],["lin","lɛ̃","亜麻","in"]]],
  ["co",[["poisson","pwasɔ̃","魚","s"],["poison","pwazɔ̃","毒","s"]]],
  ["co",[["dessert","desɛʁ","デザート","s"],["désert","dezɛʁ","砂漠","s"]]],
  ["co",[["coussin","kusɛ̃","クッション","s"],["cousin","kuzɛ̃","いとこ","s"]]],
  ["co",[["chou","ʃu","キャベツ","ch"],["joue","ʒu","頬","ch"],["sous","su","～の下に","s"]]],
  ["co",[["char","ʃaʁ","戦車","ch"],["car","kaʁ","なぜなら","qu"],["gare","ɡaʁ","駅","qu"]]],
  ["il",[["fille","fij","娘、女の子","ill"],["fil","fil","糸","ill"],["fils","fis","息子","ill"]]],
  ["il",[["oui","wi","はい","ui"],["huit","ɥit","8","ui"]]],
  ["il",[["Louis","lwi","ルイ（人名）","ui"],["lui","lɥi","彼に","ui"]]],
  ["il",[["feuille","fœj","葉","euil"],["fouille","fuj","発掘、検査","euil"]]],
  ["il",[["paille","paj","わら、ストロー","ail"],["pareil","paʁɛj","同じ","eil"],["pastille","pastij","トローチ","ill"]]],
];

/* ---------- exceptions (例外) : [thème, rang, graphie, mot, API, sens, explication, [mots réguliers]] ---------- */
const EXC=[
  ["ou","eu","eu","eu（j’ai eu）","y","持った（avoir の過去分詞）","avoir の過去分詞 eu は例外的に [y]（u と同じ音）。j’ai eu は [ʒe y]。",["bleu","deux","jeu","peu"]],
  ["ou","u","ou","jouer","ʒwe","遊ぶ","ou の直後に母音が来ると、ou は短い [w] になる：jouer [ʒwe]、oui [wi]、Louis [lwi]。",["rouge","jour","soupe","douze"]],
  ["ai","wa","oi","oignon","ɔɲɔ̃","玉ねぎ","oignon の oi は例外的に [ɔ]。1990年のつづりの改訂で ognon とも書ける。",["moi","trois","noir","soir"]],
  ["ai","e","er","mer","mɛʁ","海","動詞の不定詞の -er は [e]。ところが mer、hiver、cher、fer、hier などは r を読んで [ɛʁ]。",["parler","manger","dîner","papier"]],
  ["ai","ai","ai","faisons（nous faisons）","fəzɔ̃","（私たちは）する","faire の活用 nous faisons、je faisais などの ai は弱い [ə]。",["lait","mais","semaine","français"]],
  ["na","an","en","examen","ɛɡzamɛ̃","試験","語末の -en は、ラテン語などから来た語では [ɛ̃]：examen、européen。-ien も [jɛ̃]。",["temps","vent","dent","trente"]],
  ["na","an","em","femme","fam","女性、妻","femme の emm は鼻母音にならず、しかも e が [a] になる例外。",["temps","ensemble","novembre"]],
  ["na","an","ent","parlent（ils parlent）","paʁl","（彼らは）話す","動詞の3人称複数の語尾 -ent は読まない：ils parlent [il paʁl]。名詞や副詞の -ent（vent、souvent）は [ɑ̃]。",["vent","dent","souvent"]],
  ["na","on","on","monsieur","məsjø","～さん（男性）","monsieur の on は例外的に弱い [ə]。",["bon","pont","long","monde"]],
  ["na","in","um","album","albɔm","アルバム","ラテン語などから来た語の語末 -um は [ɔm]：album、maximum、aquarium。",["parfum","humble"]],
  ["co","ch","ch","orchestre","ɔʁkɛstʁ","オーケストラ","ギリシャ語から来た語では ch は [k]：orchestre、chorale、technique、psychologie、écho。",["chat","chaise","dimanche","marché"]],
  ["co","gn","gn","diagnostic","djaɡnɔstik","診断","diagnostic などの専門語では gn を g＋n と分けて [ɡn] と読む。",["montagne","campagne","signe","champignon"]],
  ["co","qu","qu","aquarium","akwaʁjɔm","水族館","ラテン語から来た aquarium、équateur などでは qu は [kw]。",["quatre","qui","musique","question"]],
  ["co","qu","gu","aiguille","eɡɥij","針","aiguille では u を読み、gui は [ɡɥi]。ふつうの gu の u は読まない。",["guitare","langue","guide","baguette"]],
  ["il","ill","ill","ville","vil","町","ville、mille、tranquille とその仲間（village、million、milliard）では ill は [il]。",["fille","famille","billet","gentille"]],
  ["il","ill","ill","mille","mil","千","mille の ill は [il]。millefeuille（ミルフィーユ）は [milfœj]：mille は [il]、feuille は [œj]。",["fille","juillet","famille","coquillage"]],
  ["il","ui","ui","oui","wi","はい","oui は o＋ui ではなく ou＋i なので [wi]。huit [ɥit] と聞き分けよう。",["nuit","huit","pluie","cuisine"]],
];

/* mots réguliers des exceptions qui ne sont pas dans MOTS */
const SUPP={souvent:{api:"suvɑ̃",ja:"しばしば"},parfum:{api:"paʁfœ̃",ja:"香水"},humble:{api:"œ̃bl",ja:"謙虚な"},novembre:{api:"nɔvɑ̃bʁ",ja:"11月"}};

/* ---------- outils d'affichage ---------- */
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
const re=s=>String(s).replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
const mot=m=>'<span class="mot" lang="fr">'+esc(m)+"</span>";
const api=s=>'<span class="api">['+s+"]</span>";
const ecoute=(m,cache)=>'<button type="button" class="ecoute" data-dire="'+esc(m)+'" aria-label="'+(cache?"発音を聞く":esc(m)+" の発音を聞く")+'"></button>';
const marque=W=>'<span class="mot" lang="fr">'+W.g.map((x,i)=>i===W.i?"<b>"+esc(x)+"</b>":esc(x)).join("")+"</span>";
const sonTxt=s=>api(s)+"<small>"+SONS[s][0]+"</small>";
const dur=O=>O.masque(); // « 発音記号：非表示 »
const pick=(O,a)=>a[O.rnd(a.length)];
const COL={sp:"つづり",son:"音",mot:"単語",ord:"組み立て",dic:"書き取り",pai:"聞き分け",exc:"例外"};
const cell=(rang,col)=>RANGS[rang][1]+"|"+COL[col];
const rangsDe=t=>Object.keys(RANGS).filter(r=>RANGS[r][0]===t);
// un mot du thème t (ou de la case visée), pas encore tiré dans cette série
function tirer(O,deja,t,col,focus,filtre){
  let c=MOTS.filter(W=>W.t===t&&(!filtre||filtre(W)));
  if(focus) c=c.filter(W=>cell(W.rang,col)===focus);
  if(!c.length) return null;
  const libres=c.filter(W=>!deja.has(W));if(libres.length) c=libres;
  const W=pick(O,c);deja.add(W);return W;
}
// le son s est-il dans la transcription ? (ɛ ne compte pas dans ɛ̃)
const aLeSon=(a,s)=>new RegExp(re(s)+(/̃$/.test(s)?"":"(?!̃)")).test(a);
const alternatives=W=>SONS[W.son][1].filter(x=>x!==W.cible);
const regle=W=>"この単語の <b>"+esc(W.cible)+"</b> は "+api(W.son)+"（"+SONS[W.son][0]+"）。"+(alternatives(W).length?api(W.son)+" のつづりはほかに "+alternatives(W).map(x=>"<b>"+esc(x)+"</b>").join("・")+" もある。":"");

/* ---------- générateurs, par thème ---------- */
const THEMES=["ou","ai","na","co","il"];
const generateurs=[];
THEMES.forEach(t=>{
  const R=rangsDe(t);
  // つづり : écrire la graphie qui manque
  generateurs.push({id:"g-sp-"+t,t,cat:"ecrire",poids:1.2,cells:R.map(r=>cell(r,"sp")),fabrique:(O,deja,focus)=>{
    const W=tirer(O,deja,t,"sp",focus);if(!W) return null;
    const avant=W.g.slice(0,W.i).join(""),apres=W.g.slice(W.i+1).join("");
    const pieges=alternatives(W).map(x=>["^(?:"+re(avant.toLowerCase())+")?"+re(x)+"(?:"+re(apres.toLowerCase())+")?$",
      "<b>"+esc(x)+"</b> も "+api(W.son)+" と読むつづりですが、"+mot(W.mot)+" では <b>"+esc(W.cible)+"</b> と書きます。"])
      .concat(SONS[W.son][2].filter(x=>x!==W.cible).map(x=>["^(?:"+re(avant.toLowerCase())+")?"+re(x)+"(?:"+re(apres.toLowerCase())+")?$",
      "<b>"+esc(x)+"</b> では "+api(W.son)+" の音になりません。"]));
    return {type:"champ",cell:cell(W.rang,"sp"),q:"「"+W.ja+"」"+(dur(O)?"":" "+api(W.api))+" "+ecoute(W.mot)+"<br>空欄に入るつづりを書こう。",
      avant,apres,rep:[W.cible],indice:"空欄の音は "+api(W.son)+"（"+SONS[W.son][0]+"）。",e:regle(W),pieges};
  }});
  // 音 : quel son fait la graphie dans ce mot ?
  generateurs.push({id:"g-son-"+t,t,cat:"qcm",poids:1,cells:R.map(r=>cell(r,"son")),fabrique:(O,deja,focus)=>{
    const W=tirer(O,deja,t,"son",focus,W=>!!VOISINS[W.son]);if(!W) return null;
    const v=O.shuffle(VOISINS[W.son].filter(s=>s!==W.son&&SONS[s])).slice(0,2);
    const o=[sonTxt(W.son)].concat(v.map(s=>[sonTxt(s),"それは "+SONS[s][1].map(x=>"<b>"+esc(x)+"</b>").join("・")+" などの音。"]));
    if(ROMAJI[W.cible]) o.push(["ローマ字読みの「"+ROMAJI[W.cible]+"」","フランス語のつづりはローマ字とは読み方が違う。<b>"+esc(W.cible)+"</b> で1つの音。"]);
    return {type:"qcm",cell:cell(W.rang,"son"),q:marque(W)+"（"+W.ja+"） "+ecoute(W.mot)+"<br>太字のつづりはどう読む？",o,e:regle(W)+" "+mot(W.mot)+" "+api(W.api)};
  }});
  // 単語 : quel mot contient ce son ?
  generateurs.push({id:"g-mot-"+t,t,cat:"qcm",poids:.8,cells:R.map(r=>cell(r,"mot")),fabrique:(O,deja,focus)=>{
    const W=tirer(O,deja,t,"mot",focus);if(!W) return null;
    const autres=O.shuffle(MOTS.filter(X=>X.t===t&&X.rang!==W.rang&&!aLeSon(X.api,W.son)&&X.mot!==W.mot));
    const vus=new Set([W.mot]),fx=[];
    for(const X of autres){if(fx.length===3) break;if(vus.has(X.mot)) continue;vus.add(X.mot);fx.push(X);}
    if(fx.length<2) return null;
    const lab=X=>mot(X.mot)+"<small>"+X.ja+"</small>";
    return {type:"qcm",cell:cell(W.rang,"mot"),q:api(W.son)+"（"+SONS[W.son][0]+"）<br>この音を含む単語はどれ？",
      o:[lab(W)].concat(fx.map(X=>[lab(X),mot(X.mot)+" は "+api(X.api)+"。"])),e:mot(W.mot)+" "+api(W.api)+"：<b>"+esc(W.cible)+"</b> が "+api(W.son)+"。"};
  }});
  // 組み立て : assembler le mot, avec un intrus
  generateurs.push({id:"g-ord-"+t,t,cat:"ordre",poids:.8,cells:R.map(r=>cell(r,"ord")),fabrique:(O,deja,focus)=>{
    const W=tirer(O,deja,t,"ord",focus,W=>W.g.length>=3);if(!W) return null;
    const accent1=x=>x.length===1&&/[^a-z]/.test(x); // û, ô, è… : intrus trop visible
    const pool=SONS[W.son][2].concat(alternatives(W)).filter(x=>!W.g.includes(x)&&x!==W.cible&&!accent1(x));
    return {type:"ordre",cell:cell(W.rang,"ord"),ch:W.g.map(x=>x.replace(/'/g,"’")),intrus:pool.length?[pick(O,pool)]:[],
      consigne:"「"+W.ja+"」"+(dur(O)?"":" "+api(W.api))+" "+ecoute(W.mot,true)+"<br>つづりのかたまりを並べて単語を作ろう。",
      indice:api(W.son)+" の音のつづりに気をつけよう。",e:regle(W)};
  }});
  // 書き取り : dictée d'un mot
  generateurs.push({id:"g-dic-"+t,t,cat:"ecrire",poids:1,cells:R.map(r=>cell(r,"dic")),fabrique:(O,deja,focus)=>{
    const W=tirer(O,deja,t,"dic",focus);if(!W) return null;
    const av=W.g.slice(0,W.i).join("").toLowerCase(),ap=W.g.slice(W.i+1).join("").toLowerCase();
    const pieges=alternatives(W).map(x=>["^"+re(av+x+ap)+"$","音は合っています。でも "+api(W.son)+" のつづりはいくつもあり、この単語は <b>"+esc(W.cible)+"</b> と書きます。"]);
    return {type:"champ",cell:cell(W.rang,"dic"),q:ecoute(W.mot,true)+" 「"+W.ja+"」"+(dur(O)?"":" "+api(W.api))+"<br>単語をつづろう。",
      avant:"",apres:"",rep:[W.mot],indice:"太字のつづりを思い出そう："+api(W.son)+" は "+SONS[W.son][1].map(x=>"<b>"+esc(x)+"</b>").join("・")+"。",
      e:regle(W)+" "+mot(W.mot)+" "+api(W.api),pieges};
  }});
  // 聞き分け : paires minimales
  const P=PAIRES.filter(p=>p[0]===t);
  generateurs.push({id:"g-pai-"+t,t,cat:"nuance",poids:1,cells:[...new Set(P.flatMap(p=>p[1].map(x=>cell(x[3],"pai"))))],fabrique:(O,deja,focus)=>{
    let c=P.flatMap(p=>p[1].map(x=>[x,p[1]]));
    if(focus) c=c.filter(([x])=>cell(x[3],"pai")===focus);
    if(!c.length) return null;
    const libres=c.filter(([x])=>!deja.has("pai:"+x[0]));if(libres.length) c=libres;
    const [x,serie]=pick(O,c);deja.add("pai:"+x[0]);
    const lab=y=>mot(y[0])+"<small>"+y[2]+"</small>";
    return {type:"qcm",cell:cell(x[3],"pai"),q:ecoute(x[0],true)+" "+api(x[1])+"<br>この発音の単語はどれ？",
      o:[lab(x)].concat(serie.filter(y=>y!==x).map(y=>[lab(y),mot(y[0])+" は "+api(y[1])+"。"])),
      e:serie.map(y=>mot(y[0])+" "+api(y[1])).join("、")+"。音を1つずつ比べよう。"};
  }});
  // 例外 : le mot qui ne suit pas la règle
  const X=EXC.filter(x=>x[0]===t);
  generateurs.push({id:"g-exc-"+t,t,cat:"nuance",poids:.8,cells:[...new Set(X.map(x=>cell(x[1],"exc")))],fabrique:(O,deja,focus)=>{
    let c=X;if(focus) c=c.filter(x=>cell(x[1],"exc")===focus);
    if(!c.length) return null;
    const libres=c.filter(x=>!deja.has("exc:"+x[3]));if(libres.length) c=libres;
    const x=pick(O,c);deja.add("exc:"+x[3]);
    const reg=O.shuffle(x[7]).slice(0,3).map(m=>{const W=MOTS.find(Y=>Y.mot===m)||SUPP[m];return W?[mot(m)+"<small>"+W.ja+"</small>",mot(m)+" "+api(W.api)+" は規則どおり。"]:[mot(m),mot(m)+" は規則どおり。"];});
    return {type:"qcm",cell:cell(x[1],"exc"),q:"<b>"+esc(x[2])+"</b> を規則どおりに読まない単語はどれ？",
      o:[mot(x[3])+"<small>"+x[5]+"</small>"].concat(reg),e:mot(x[3])+" "+api(x[4])+"："+x[6]};
  }});
});

/* ---------- exercices rédigés ---------- */
const Q=(id,t,q,o,e,nu)=>[id,t,q,o,e,nu?{nuance:true}:{}];
const qcm=[
  Q("q-ou-1","ou","tout（すべて）と tu（君）の違いとして正しいのは？",
    ["tout は [tu]：唇を丸めて突き出す「ウ」。tu は [ty]：「イ」の舌のまま唇を丸める",["どちらも「トゥ」で、区別しなくてよい","区別しないと tu と tout、rue と roue が通じない。"],["tout は [tut]：語末の t を読む","語末の t は読まない。"],["tu は「テュ」と2音で読む","[ty] は1つの母音。前に「イ」を入れない。"]],
    "ou は [u]、u は [y]。日本語の「ウ」はちょうどその中間で、どちらにも聞こえてしまう。"),
  Q("q-ou-2","ou","次のうち、[o] と読まないつづりは？",["eu",["au","au は [o]。"],["eau","eau は [o]。"],["ô","ô は [o]。"]],"eu は [ø] か [œ]。au・eau・ô はどれも [o]。"),
  Q("q-ou-3","ou","fleur（花）の eu はどちらの音？",["[œ]：発音される子音（r）で音節が閉じるので、口を開く",["[ø]：eu はいつも狭い音","語末の eu（bleu、deux）は [ø] だが、発音される子音が後ろにあると [œ]。"],["[u]：ou と同じ","ou ではない。"],["[y]：u と同じ","u ではない。"]],
    "目安：eu で終わる音節は [ø]（bleu、deux、jeu）、子音で閉じる音節は [œ]（fleur、heure、jeune）。ただし -euse は [øz]。",true),
  Q("q-ou-4","ou","peu（少し）と peur（恐怖）の違いは？",["peu は [pø]（狭い）、peur は [pœʁ]（広い、r を読む）",["どちらも [pø]、r は読まない","peur の r は読む。"],["peu は [pu]、peur は [puʁ]","eu は ou ではない。"],["peu は [py]","eu は u ではない。"]],
    "1文字（r）の有無で、母音の開き方まで変わる。",true),
  Q("q-ou-5","ou","au と eau、どう使い分ける？",["音は同じ [o]。どちらを書くかは単語ごとに覚える（eau は語末に多い）",["eau は [eo] と2音で読む","eau で1つの音。"],["au は「アウ」と読む","au で1つの音 [o]。"],["eau は [ø]","[ø] は eu。"]],
    "bateau、gâteau、beau は eau、chaud、jaune、autre は au。複数形の -eaux も [o]。",true),
  Q("q-ou-6","ou","パリのカフェで「Un verre d’eau, s’il vous plaît.」と頼んだら、聞き返された。いちばんありそうな原因は？",
    ["eau を「エアウ」とローマ字読みした",["s’il vous plaît を付けた","付けるのが礼儀。"],["un verre を [œ̃ vɛʁ] と言った","正しい発音。"],["d’eau を [do] と言った","正しい発音。"]],
    "eau は1つの音 [o]。d’eau は [do]、つまり「ド」の一息で終わる。",true),
  Q("q-ai-1","ai","ai・ei・è・ê に共通する音は？",["[ɛ]（口をやや開いた広い「エ」）",["[ai]（アイ）","ai は「アイ」と読まない。"],["[e]（狭い「エ」）","é、-er、-ez が [e]。"],["[ə]","[ə] は弱い e。"]],"lait、neige、père、fête：すべて [ɛ]。"),
  Q("q-ai-2","ai","parler、chez の語末 -er・-ez の読み方は？",["[e]：r や z は読まない",["[ɛʁ]（エール）","名詞の mer、hiver などは例外的に [ɛʁ]。"],["[ez]（エズ）","z は読まない。"],["読まない","[e] と読む。"]],"動詞の不定詞 -er と、-ez は [e]。"),
  Q("q-ai-3","ai","oi の読み方は？（moi、trois）",["[wa]（ワ）",["[oi]（オイ）","oi で1つの音のかたまり [wa]。"],["[ɔ]（オ）","oignon だけの例外。"],["[wɛ̃]","それは oin。"]],"クロワッサン（croissant）の「ワ」が oi。"),
  Q("q-ai-4","ai","mer（海）の読み方は？",["[mɛʁ]：r を読む",["[me]：-er はいつも [e]","-er が [e] になるのは主に動詞の不定詞。"],["[mœʁ]","e は [œ] にならない。"],["[mɛ]","r を読む。"]],"mer、hiver、cher、fer、hier：r を読んで [ɛʁ]。parler、manger：[e]。",true),
  Q("q-ai-5","ai","les（その、複数）と lait（牛乳）の違いは？",["les は狭い [le]、lait は広い [lɛ]",["まったく同じ音で、区別はできない","辞書の発音は区別する。ただ地域によって区別がゆるいこともある。"],["les は s を読んで [les]","語末の s は読まない。"],["lait は [lait]","ai は1つの音 [ɛ]。"]],
    "es・é・-er・-ez は狭い [e]、ai・ei・è・ê は広い [ɛ]。",true),
  Q("q-ai-6","ai","je parlerai（話すだろう）と je parlerais（話すのだが）の発音は？",
    ["伝統的には -ai [e] と -ais [ɛ] で区別する。今は同じに言う人も多く、文脈で判断する",["まったく別の音で、間違えると通じない","区別しない話者も多い。"],["-ai は [ai]、-ais は [ais]","ai は1つの音。"],["どちらも [ə]","[e] か [ɛ]。"]],
    "書くときは区別が必須、聞くときは文脈も手がかりにする。",true),
  Q("q-ai-7","ai","et（そして）と est（～である）の読み方は？",["et は [e]、est は [ɛ]。どちらも t は読まない",["et は [et]、est は [ɛst]","t、st は読まない。"],["どちらも [ɛt]","t は読まない。"],["et は読まない","[e] と読む。"]],"et の t は決してリエゾンしない：et un [e œ̃]。",true),
  Q("q-na-1","na","an・on・in が鼻母音になる条件は？",["n（m）の後に子音（n・m 以外）が来るか、語末のとき",["母音＋n／m ならいつでも","bonne、ami、année は鼻母音にならない。"],["n の後に母音が来るとき","そのときは鼻母音にならない。"],["語頭だけ","位置は関係ない。"]],"bon [bɔ̃] と bonne [bɔn]、fin [fɛ̃] と fine [fin]。"),
  Q("q-na-2","na","chambre、simple、nombre のように m で書くのはいつ？",["b と p の前",["語末","語末はふつう n（nom、parfum は例外的）。"],["母音の前","母音の前では鼻母音にならない。"],["t と d の前","t、d の前は n（vent、monde）。"]],"m は b・p の前：chambre、temps、simple、nombre。"),
  Q("q-na-3","na","bonne（よい、女性形）の読み方は？",["[bɔn]：n が重なり母音が続くので鼻母音にならない",["[bɔ̃]","それは男性形 bon。"],["[bɔ̃n]（ボンヌ）","鼻母音と n を両方言うのは日本語話者に多い誤り。"],["[bun]","o は [u] にならない。"]],"bon [bɔ̃] → bonne [bɔn]、plein [plɛ̃] → pleine [plɛn]、un [œ̃] → une [yn]。",true),
  Q("q-na-4","na","フランス語の鼻母音と日本語の「ン」の違いは？",["鼻母音では母音そのものが鼻に抜け、舌で n を作らない",["まったく同じ","「アン」と言うと最後に n が聞こえてしまう。"],["「ン」を強く言えばよい","n の音は作らない。"],["鼻をつまんで言う","息は口と鼻の両方から出る。"]],"vin（ワイン）を「ヴァン」と言うと最後の n で別の語に聞こえる。母音で終えよう。",true),
  Q("q-na-5","na","ils parlent（彼らは話す）の -ent は？",["読まない：[il paʁl]",["[ɑ̃]：[il paʁlɑ̃]","動詞の語尾 -ent は読まない。"],["[ɛ̃]","読まない。"],["[ənt]","読まない。"]],"il parle と ils parlent は同じ発音 [paʁl]。名詞の vent [vɑ̃] とは違う。",true),
  Q("q-na-6","na","un（1）の読み方は？",["本来は [œ̃] だが、今のパリでは [ɛ̃] と同じに言う人が多い",["[un]（ウン）","n は作らない。"],["[ɑ̃]","an の音。"],["[ɔ̃]","on の音。"]],"lundi、parfum、brun も同じ。どちらで言っても通じる。",true),
  Q("q-na-7","na","mon ami（私の友だち）の読み方は？",["[mɔ̃nami]：鼻母音のまま n をつなぐ（リエゾン）",["[mɔ̃ ami]：つなげない","mon と ami はリエゾンする。"],["[moami]","n の音が必要。"],["[mɔnami] だけが正しい","鼻母音を残すのが標準。"]],"bon ami は [bɔnami] と鼻母音が消えることが多い。",true),
  Q("q-co-1","co","ch の基本の読み方は？",["[ʃ]（シュ）",["[tʃ]（チ）","英語の ch の読み。"],["[k]","ギリシャ語から来た語（orchestre）だけ。"],["[x]","フランス語にこの音はない。"]],"chat [ʃa]、chocolat [ʃɔkɔla]、dimanche [dimɑ̃ʃ]。"),
  Q("q-co-2","co","gn の読み方は？（montagne）",["[ɲ]：「ニャ」行の子音",["[ɡn]（グン）","diagnostic などの例外だけ。"],["[n]","g が「ニャ」行の音を作る。"],["[ŋ]","鼻濁音ではない。"]],"シャンパン（champagne）、ブルゴーニュ（Bourgogne）の「ニュ」。"),
  Q("q-co-3","co","poisson（魚）と poison（毒）の違いは？",["ss は [s]、母音にはさまれた s は [z]。取り違えると「毒」になる",["同じ音","ss と s で音が違う。"],["poisson が [z]、poison が [s]","逆。"],["どちらも [ʃ]","s は [ʃ] にならない。"]],"dessert [desɛʁ] と désert [dezɛʁ]、coussin と cousin も同じ仕組み。",true),
  Q("q-co-4","co","guitare の u は？",["読まない：g を [ɡ] のままにするための文字",["[y] と読む","読まない。"],["[u] と読む","読まない。"],["[w] と読む","linguistique などの例外だけ。"]],"g は e・i の前で [ʒ] になる（girafe）。それを防ぐのが u：guitare、langue。",true),
  Q("q-co-5","co","qu の読み方は？",["ほとんど [k]：u は読まない（qui [ki]、quatre [katʁ]）",["いつも [kw]","aquarium などの例外だけ。"],["いつも [ky]","u は読まない。"],["[kʃ]","そういう音はない。"]],"英語の queen [kw] とは違う。question も [kɛstjɔ̃]。",true),
  Q("q-co-6","co","ç（セディーユ）の役割は？",["a・o・u の前で c を [s] と読ませる",["c を [k] と読ませる","逆。"],["鼻母音にする","関係ない。"],["読まない印","[s] と読む。"]],"garçon、leçon、ça、français。e・i の前の c はもともと [s] なので ç は要らない。",true),
  Q("q-co-7","co","thé（お茶）の th は？",["[t]：英語の th にはならない",["[θ]（英語の think）","フランス語に [θ] はない。"],["[s]","[t]。"],["[f]","[t]。"]],"théâtre、thème、thon：すべて [t]。",true),
  Q("q-il-1","il","ill の基本の読み方は？",["[ij]（イユ）",["[il]（イル）","ville、mille などの例外だけ。"],["[ill]","l は読まない。"],["[i]","[j] が続く。"]],"fille [fij]、famille [famij]、billet [bijɛ]。"),
  Q("q-il-2","il","travail、soleil の ail・eil は？",["[aj]・[ɛj]：l は読まず「ユ」に近い音になる",["[ail]・[eil]","l は読まない。"],["[a]・[ɛ]","[j] が残る。"],["[al]・[ɛl]","l は読まない。"]],"マルセイユ（Marseille）、ヴェルサイユ（Versailles）のカタカナの「ユ」がこの音。"),
  Q("q-il-3","il","ville（町）と fille（娘）の読み方は？",["ville は [vil]（例外）、fille は [fij]（規則どおり）",["どちらも [ij]","ville は例外。"],["どちらも [il]","fille は規則どおり。"],["ville は [vij]、fille は [fil]","逆。"]],"ville、mille、tranquille は暗記。fille を [fil] と言うと「糸（fil）」に聞こえる。",true),
  Q("q-il-4","il","nuit（夜）の ui は？",["[ɥi]：[y] の口から素早く「イ」へ。「ヌイ」ではない",["[ui]（ウイ）","[u] ではなく [y] から始まる。"],["[wi]","それは oui の音。"],["[y]","「イ」まで言う。"]],"nuit、huit、pluie、cuisine、je suis。",true),
  Q("q-il-5","il","oui（はい）と huit（8）の違いは？",["oui は [wi]（ou＋i）、huit は [ɥit]（ui、t を読む）",["同じ音","唇の形が違う。"],["oui は [ɥi]","oui は ou＋i。"],["huit は [wit]","ui は [ɥi]。"]],"oui は唇を丸めて突き出す「ウ」から、huit は「イ」の舌で唇を丸めた [y] から。",true),
  Q("q-il-6","il","travail と bataille の -ail と -aille の発音は？",["どちらも [aj]。-ail は男性名詞、-aille は女性名詞に多い",["-aille は [ajə] と2音節で読む","語末の e は読まない。"],["-ail は [ail]","l は読まない。"],["-aille は [al]","[j] が残る。"]],"le travail、la bataille：書き分けは性の目安になる。",true),
];
const champs=[
  ["c-ou-1","ou","カタカナ語「ブーケ」（花束）のもとのフランス語を書こう。","","",["bouquet"],"[bukɛ]：[u] は ou、語末の [ɛ] は -et、[k] は qu。",{indice:"[bukɛ]：「ウ」は2文字、語末の「エ」も2文字。"}],
  ["c-ou-2","ou","地名「ボルドー」をフランス語で書こう。","","",["bordeaux"],"Bordeaux [bɔʁdo]：語末の [o] は -eaux（x は読まない）。",{indice:"最後の「ドー」は d＋eau＋x。"}],
  ["c-ai-1","ai","カタカナ語「クロワッサン」のもとのフランス語を書こう。","","",["croissant"],"croissant [kʁwasɑ̃]：[wa] は oi、[s] は ss、[ɑ̃] は an。",{indice:"「ワ」は oi、「ッサ」は ss。"}],
  ["c-ai-2","ai","カタカナ語「エクレア」のもとのフランス語を書こう。","","",["éclair"],"éclair [eklɛʁ]：最初の [e] は é、[ɛ] は ai。",{indice:"最初は é、「レ」の母音は2文字。"}],
  ["c-na-1","na","カタカナ語「シャンソン」（歌）のもとのフランス語を書こう。","","",["chanson"],"chanson [ʃɑ̃sɔ̃]：[ʃ] は ch、[ɑ̃] は an、[ɔ̃] は on。",{indice:"「シャン」は ch＋an、「ソン」は s＋on。"}],
  ["c-na-2","na","カタカナ語「アンコール」のもとのフランス語を書こう。","","",["encore"],"encore [ɑ̃kɔʁ]：最初の [ɑ̃] は en。",{indice:"最初の「アン」は an ではない。"}],
  ["c-co-1","co","カタカナ語「シャンパン」のもとのフランス語を書こう。","","",["champagne"],"champagne [ʃɑ̃paɲ]：p の前なので am、語末の [ɲ] は gn。",{indice:"p の前の鼻母音は m で書く。「パン」の最後は gne。"}],
  ["c-co-2","co","カタカナ語「ブティック」（店）のもとのフランス語を書こう。","","",["boutique"],"boutique [butik]：[u] は ou、[k] は qu。",{indice:"「ブ」は b＋ou、「ック」は que。"}],
  ["c-il-1","il","カタカナ語「ミルフィーユ」のもとのフランス語を書こう。","","",["mille-feuille","millefeuille"],"mille-feuille [milfœj]：mille は例外の [il]、feuille は [œj]。1990年のつづりの改訂で millefeuille とも書ける。",{indice:"「ミル」は1000（mille）、「フィーユ」は葉（feuille）。"}],
  ["c-il-2","il","カタカナ語「ブイヨン」（だし）のもとのフランス語を書こう。","","",["bouillon"],"bouillon [bujɔ̃]：[uj] は ouill、[ɔ̃] は on。",{indice:"「ブイ」は b＋ouill。"}],
];
/* phrases à remettre en ordre (mots séparés), avec leur transcription */
const O_=(id,t,fr,ap,ja,ch)=>[id,t,"",ch,{consigne:"「"+ja+"」 "+api(ap)+" "+ecoute(fr,true)+"<br>単語を並べて文を作ろう。",joint:" ",
  indice:"発音記号の順に単語を探そう。",e:mot(fr)+" "+api(ap)}];
const ordre=[
  O_("o-ou-1","ou","Vous allez où ?","vuzale u","どこへ行くのですか？",["Vous","allez","où ?"]),
  O_("o-ou-2","ou","Le bateau bleu est beau.","lə bato blø ɛ bo","その青い船は美しい。",["Le","bateau","bleu","est","beau."]),
  O_("o-ai-1","ai","Je bois du lait le soir.","ʒə bwa dy lɛ lə swaʁ","私は夜に牛乳を飲みます。",["Je","bois","du","lait","le","soir."]),
  O_("o-ai-2","ai","Il neige chez moi.","il nɛʒ ʃe mwa","うちのあたりは雪が降っています。",["Il","neige","chez","moi."]),
  O_("o-na-1","na","Mon enfant mange du pain.","mɔ̃nɑ̃fɑ̃ mɑ̃ʒ dy pɛ̃","うちの子がパンを食べている。",["Mon","enfant","mange","du","pain."]),
  O_("o-na-2","na","Il fait bon ce matin.","il fɛ bɔ̃ sə matɛ̃","今朝は気持ちのいい天気だ。",["Il","fait","bon","ce","matin."]),
  O_("o-co-1","co","Le chat cherche du poisson.","lə ʃa ʃɛʁʃ dy pwasɔ̃","猫が魚を探している。",["Le","chat","cherche","du","poisson."]),
  O_("o-co-2","co","Qui joue de la guitare ?","ki ʒu d(ə) la ɡitaʁ","誰がギターを弾いているの？",["Qui","joue","de","la","guitare ?"]),
  O_("o-il-1","il","Ma fille travaille la nuit.","ma fij tʁavaj la nɥi","娘は夜に働いています。",["Ma","fille","travaille","la","nuit."]),
  O_("o-il-2","il","Le soleil brille sur la ville.","lə sɔlɛj bʁij syʁ la vil","町に太陽が照っている。",["Le","soleil","brille","sur","la","ville."]),
];

export default {
  page:{id:"demo-combinaisons-lettres",niveau:"A1",mur:40,saisie:"latin",libelleForme:"発音記号",
    libelles:{
      verifier:"答え合わせ",indice:"ヒント",voir:"答えを見る",reponse:"正解：",phrase:"文：",taReponse:"あなたの答え",placeholder:"アルファベットで入力",
      vide:"先に答えを入力してください。",accents:"惜しい！アクセント記号（é、è、ç など）を確認しよう。",
      juste:"✓ 正解",justeAide:"✓ 正解（ヒントあり）",justeDeux:"✓ 2回目で正解",pasEncore:"✗ 不正解",unEssai:"✗ ちょっと違います。あと1回挑戦できます。",
      ordreEssai:"✗ 順番が違います。あと1回挑戦できます。",chipNuance:"使い分け",affichee:"答えを表示しました",pasCa:"✗ 不正解",indiceTitre:"ヒント：",rappel:"ポイント：",taReponseQcm:"あなたの答え：",
      ordreConsigne:"並べ替えよう：",ordreRappel:"発音記号の順に並べよう。",intrus:" 1つは使わないかたまりです。",avecIntrus:"不要なかたまりあり",enOrdre:"並べ替え",
      variante:"この問題の類題を、シリーズの最後に追加しました。",numero:"No. ",melange:"ミックス",score:"{fait} / {total} 問 · 1回目で正解 {juste} 問",
      exercices:"練習問題",theme:"テーマ",tous:"すべて",type:"種類",modes:["ミックス","書く問題","選択と並べ替え","使い分け"],
      nouveauMur:"新しい問題を引く",nouvelleSerie:"新しいシリーズ",ajouter:"20問追加",aucun:"このテーマには、この種類の問題がまだありません。",
      revision:"間違えた問題の復習：<b>{n}</b> 問。1回目の解答で2度正解すると、リストから消えます。",revenir:"元のシリーズに戻る",ciblee:"ピンポイント練習：",
      carteClic:"マスをクリックで集中練習",carteAxes:{},carteLignes:"音",carteColonnes:"種類",
      niveau:"：レベル {n}／5、{r} 回解答",pasVu:"：未出題",auDela:"{niveau} 以上",alerteNuances:"このテーマには「使い分けと注意点」のセクションが必要です。",
      // page de leçon : vues, séries, bilan (src/interface/lecon/libelles.js)
      lecon:"解説",entrainement:"練習",progression:"記録",modeEmploi:"このページについて",
      precedent:"前へ",suivant:"次へ",themePrecedent:"前のテーマ",themeSuivant:"次のテーマ",
      application:"基本練習",nuances:"使い分け",exercicePrecedent:"前の問題",exerciceSuivant:"次の問題",
      unParUn:"1問ずつ",grille:"一覧",affichage:"問題の表示方法",nouvelle:"新しいシリーズ",piste:"このシリーズの問題",faits:"解答した問題",exercicesFaits:"{total} 問中 {fait} 問解答",
      exercice:"問題 {n}",compteUn:"{n} / {total} · 正解 {juste}",compteGrille:"解答 {fait} / {total} · 正解 {juste}",
      etats:{juste:"正解",aide:"ヒントありで正解",faux:"不正解",afaire:"未解答",courant:"解答中"},
      choisis:"答えを選んでください。",refaire:"もう一度",libre:"自由練習（記録されません）",voirBilan:"結果を見る",
      donnee:"あなたの答え：",ecart:"直すところ：{x}。",manque:"何か足りません。",place:"場所が違います：{x}。",taPhrase:"あなたの文",morceaux:"並べるかたまり",
      bilan:"シリーズ終了",bilanScore:"{total} 問中 {juste} 問",bilanPremier:"1回目で正解",bilanAide:"ヒントあり・2回目で正解 {n} 問",bilanFaux:"不正解 {n} 問",variante:"類題をシリーズの最後に追加しました。",
      bilanParfait:"間違いはありません。",reprendre:"見直す問題",reviser:"間違いを復習する",ajouter:"20問追加",ajouterCible:"12問追加",poser:"かたまりを順番に並べてください。",
      versNuances:"続き：使い分け",versTheme:"続き：{nom}",
      titreCible:"ピンポイント練習",titreRevision:"復習",rienARevoir:"復習する間違いは今のところありません。",
      commencer:"始める：{nom}",inviteTheme:"練習問題は最初のテーマから始まります。",
      inviteTout:"解説を一通り読みました。全テーマをまぜて練習しましょう。"
    }},
  themes:[["ou","ou・eu・au",1],["ai","ai・ei・oi",2],["na","鼻母音",3],["co","子音の組み合わせ",4],["il","ill・ui",5]],
  carte:{lignes:"son",colonnes:"exercice"},
  genres:{qcm:.8,champ:.7,ordre:.6},
  dosage:{all:{ecrire:.4,qcm:.3,nuance:.2,ordre:.1}},
  qcm,champs,ordre,generateurs,
};
