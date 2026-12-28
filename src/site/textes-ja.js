// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Textes en japonais de ce qui est commun au site (barre du haut, pied d'état, aide clavier, fenêtre de la clé, progression),
   pour la page de démonstration (html lang="ja"). Base.astro les écrit dans la page (window.TEXTES_SITE) ; les scripts
   communs les lisent là et gardent leur texte français quand la clé manque. {x} est remplacé à l'affichage. */
export const TEXTES_JA = {
  // barre du haut (Barre.astro, rendue à la construction)
  logo: "サイトのトップ（すべてのページ）", parties: "ページ内の切り替え", aRevoir: "問を復習", affichage: "表示設定",
  furigana: "ふりがな", auDela: "{niveau} より上", partout: "すべて", aucun: "なし", affichee: "表示", masquee: "非表示（難しい）",
  // pied d'état
  barreEtat: "ステータスバー", position: "ページ内の位置", normal: "ノーマル", insertion: "入力", desactive: "オフ",
  desactiveTitre: "キーボード操作はオフです（右の「ショートカット」で切り替え）", tout: "全体", haut: "先頭", bas: "末尾",
  // clavier : interrupteur, bouton et fenêtre d'aide
  gauche: "左には何もありません", droite: "右には何もありません", dessous: "下には何もありません", dessus: "上には何もありません",
  aideTitre: "キーボードショートカット（vim 風）", fenetre: "画面", fenetreTitre: "このウィンドウの表示領域（CSS ピクセル）",
  fermer: "閉じる", echap: "Esc",
  aideIntro: "<b>ノーマルモード</b>：どのキーもコマンドとして働きます。<b>入力モード</b>（<kbd>i</kbd>）：文字を入力できます。<kbd>Esc</kbd> で抜けます。現在のモードは左下に表示され、右下の「ショートカット」で全体をオン・オフできます。数字キーは解答に使います。",
  raccourcis: "ショートカット：", raccourcisNom: "vim 風のキーボード操作", oui: "オン", non: "オフ",
  couperTitre: "キーボード操作はオンです。クリックでオフにします", activerTitre: "キーボード操作はオフです。クリックでオンにします",
  active: "キーボード操作をオンにしました", desactivee: "キーボード操作をオフにしました",
  aide: "ヘルプ", aideBouton: "キーボードショートカット", aideNom: "キーボードショートカット（? キー）",
  // fenêtre de la clé (Base.astro et barriere.js)
  cleMention: "限定公開", cleTitre: "日本語の練習サイト", cleTexte: "このサイトは、アクセスキーを持っている人だけが利用できます。一度入力すれば、このブラウザではどのページでも再入力は不要です。",
  cleLabel: "アクセスキー", cleEntrer: "入る", cleNote: "キーはこのブラウザの中で確認されます。どこにも送信されません。", cleNoscript: "アクセスキーを入力するには JavaScript を有効にしてください。",
  cleHttps: "このアドレスではキーを確認できません（https のアドレスが必要です）。", cleVide: "アクセスキーを入力して Enter を押してください。",
  cleFaux: "アクセスキーが違います。大文字と小文字を確認して、もう一度入力してください。", cleEchec: "確認に失敗しました。ページを再読み込みして、もう一度お試しください。",
  // progression (memoire.js)
  mois: "1月 2月 3月 4月 5月 6月 7月 8月 9月 10月 11月 12月", joursCourts: "月,,水,,金,,", jours: "日 月 火 水 木 金 土",
  date: "{mois}{jour}日（{semaine}）", duree: "{m}分", dureeH: "{h}時間{m}分", pct: "{n}%",
  aujourdhui: "今日", hier: "昨日", ilYa: "{j}日前",
  aucuneReponse: "解答なし", jourCalendrier: "{date}：{rep}", jourReponses: "{n}問、正答率 {pct}",
  calendrier: "過去{semaines}週間の学習カレンダー：学習した日は{actifs}日です。マスにカーソルを合わせると、その日の内訳が表示されます。",
  chJours: "学習した日数", chSerie: "現在の連続日数", chRecord: "最長記録", chTemps: "合計時間", chReussite: "全体の正答率", chMeilleur: "いちばん多い日", chCompetences: "取り組んだ項目",
  nbJours: "{n}日", meilleur: "{n}問、{date}",
  aRevoirEtat: "要復習", revu: "✓ 復習済み", taReponse: "あなたの答え", reponse: "正解", repAffichee: "（答えを表示）",
  aucuneErreur: "間違いの記録はまだありません。間違えた問題はここに追加され、1回目の解答で2度正解するまで「復習する」に出てきます。",
  exportRien: "書き出す記録がまだありません。", exportSite: "ファイルを書き出しました（{n}ページ分）。別のブラウザで読み込むと、すべて引き継げます。",
  exportPage: "このページの記録を書き出しました。別のブラウザで読み込むと引き継げます。",
  effaceSite: "このブラウザの学習記録をすべて消しました（設定は残ります）。", effacePage: "このページの記録を消しました（設定は残ります）。",
  importe: "記録を読み込んで統合しました（{n}ページ分）。", importeVide: "ファイルにページの記録がありません。",
  importImpossible: "読み込めません：{erreur}", jsonInvalide: "ファイルの形式（JSON）が正しくありません。",
  pasSauvegarde: "このサイトの学習記録ファイルではありません。", refusEcriture: "ブラウザに保存できませんでした（容量がいっぱいか、ブロックされています）。",
  stockageRefuse: "このブラウザは端末への保存を許可していないため、書き出し・読み込み・消去はできません。",
  syncRefus: "このブラウザは端末への保存を許可していません（プライベートブラウジングなど）。ページを閉じると記録は失われます。",
  syncRate: "現在、保存できません（ブラウザの容量がいっぱいです）。記録を失わないように書き出してください。",
  confirmer: "もう一度クリックで消去", confirmerMsg: "確定するには、もう一度クリックしてください。",
};
