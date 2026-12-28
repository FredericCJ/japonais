// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Page de démonstration en japonais : la page de leçon, avec l'écoute des mots français et ses raccourcis en japonais.
   Les raccourcis de la page de leçon (src/interface/lecon/clavier.js) écrivent leur aide et quelques messages en
   français : l'aide est remplacée et les messages sont traduits ici. */
import lecon from "#lecon";
import {demarrerLecon} from "../interface/lecon/page.js";
import {demarrerEcoute} from "../site/ecoute.js";
import {demarrerSocle} from "../site/socle.js";

const AIDE=[
  ["問題の移動",[
    [["h j k l"],"一覧：左・下・上・右へ。1問ずつ：<kbd>h</kbd> <kbd>k</kbd> は前、<kbd>j</kbd> <kbd>l</kbd> は次へ"],
    [["w"],"次の問題。<kbd>b</kbd>：前の問題"],
    [["n"],"次の未解答の問題。<kbd>Shift</kbd> <kbd>N</kbd>：前の未解答"],
    [["0"],"シリーズの最初。<kbd>$</kbd>：最後"],
    [["Shift","H"],"一覧：画面のいちばん上の問題。<kbd>M</kbd>：中央。<kbd>L</kbd>：下"],
    [["zz"],"問題を画面の中央に表示"]]],
  ["解答する",[
    [["i"],"入力欄に書く（a も同じ）"],
    [["gi"],"次の未解答の入力欄に書く"],
    [["Esc"],"入力欄から出る（Ctrl + [ も同じ）"],
    [["1","…","9"],"n 番の選択肢を選ぶ、または n 番のかたまりを置く"],
    [["x"],"最後に置いたかたまりを戻す"],
    [["Enter"],"入力、答え合わせ、次の問題へ"],
    [["Shift","K"],"ヒント。<kbd>Shift</kbd> <kbd>R</kbd>：答えを見る"]]],
  ["解説の中で",[
    [["]s"],"次のテーマの練習問題へ。<kbd>[s</kbd>：前のテーマ"],
    [["]]"],"次のテーマの見出しへ。<kbd>[[</kbd>：前のテーマ"],
    [["}"],"次の部分（解説、使い分け）。<kbd>{</kbd>：前の部分"],
    [["o"],"テーマのもう一方のシリーズ"],
    [["d"],"半画面下へ。<kbd>u</kbd>：上へ"],
    [["gg"],"ページの先頭。<kbd>p</kbd>：続きから読む"]]],
  ["表示の切り替え",[
    [["gt"],"次の画面。<kbd>gT</kbd>：前の画面"],
    [["gl"],"解説。<kbd>Shift</kbd> <kbd>G</kbd>：練習。<kbd>gh</kbd>：サイトのトップ"],
    [["r"],"間違いを復習。<kbd>Shift</kbd> <kbd>O</kbd>：新しいシリーズ"],
    [["c"],"習熟度マップ。<kbd>s</kbd>：学習の記録"],
    [["v"],"1問ずつ／一覧"],
    [["?"],"このヘルプを開く・閉じる"]]]
];
const MESSAGES={
  "Premier exercice de la série":"シリーズの最初の問題です","Dernier exercice de la série":"シリーズの最後の問題です",
  "Plus aucun exercice à faire après celui-ci":"この後に未解答の問題はありません","Plus aucun exercice à faire avant celui-ci":"この前に未解答の問題はありません",
  "Aucun exercice à l'écran":"画面に問題がありません","Dernier thème":"最後のテーマです","Premier thème":"最初のテーマです","Début de la leçon":"解説の先頭です",
  "Pas d'autre série ici":"ここには他のシリーズがありません","Haut de page":"ページの先頭","Exercice déjà fait":"解答済みの問題です",
  "Plus aucun exercice à écrire dans cette série":"このシリーズに書く問題はもうありません","Pas de champ à écrire dans cet exercice":"この問題に入力欄はありません",
  "Rien à reprendre : c'est ta première visite sur cette page":"続きはありません（このページは初めてです）",
  "Pose d'abord les morceaux, avec les touches 1 à 9.":"先に 1〜9 のキーでかたまりを並べてください。"
};
const MOTIFS=[[/^Reprendre : (.*)$/,"続きから：$1"],[/^Choisis une réponse avec les touches 1 à (\d+)\.$/,"1〜$1 のキーで答えを選んでください。"],[/^Furigana : (.*)$/,"ふりがな：$1"]];
const traduire=t=>MESSAGES[t]??MOTIFS.reduce((x,[m,r])=>x.replace(m,r),t);

demarrerEcoute();
demarrerSocle(()=>{
  try{
    const {clavier}=demarrerLecon(lecon);
    return {clavier:{aide:AIDE,brancher:outils=>clavier.brancher({...outils,dire:t=>outils.dire(traduire(t))})}};
  }finally{document.getElementById("lesson").classList.add("pret");} // même si la page échoue, le texte s'affiche
});
