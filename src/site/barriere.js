// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Barrière d'accès (demande de Fred, 11 déc. 2026) : limiter l'audience, rien de plus. Pas de chiffrement,
   le contenu reste dans la page ; quiconque le veut vraiment peut le lire, c'est accepté.
   Paquet séparé (src/entrees/barriere.js), écrit dans <head> par Base.astro, avant le rendu du corps, seulement si une
   empreinte est définie (src/cle.js, passée par window.BARRIERE).
   - <html class="verrou"> est écrit dans la page : barriere.css masque alors tout le contenu (visibility:hidden,
     la mise en page reste calculée pour les moteurs) et affiche la fenêtre de la clé. Pas de flash de contenu.
   - Si ce navigateur a déjà donné la bonne clé (localStorage, clé « japonais-cle »), la classe est retirée
     tout de suite, avant le premier affichage : on navigue librement sur toutes les pages.
   - Sinon la clé tapée est normalisée (NFC, espaces des bords retirés), hachée en SHA-256 (Web Crypto)
     et comparée à l'empreinte. Changer l'empreinte redemande la clé partout.
   Sans localStorage (navigation privée stricte), la page s'ouvre quand même, pour cette visite seulement. */
export function demarrerBarriere(){
  var R=document.documentElement,C=window.BARRIERE||{},H=C.empreinte,K=C.stockage||"japonais-cle";
  if(!H){R.classList.remove("verrou");return;}
  try{if(localStorage.getItem(K)===H){R.classList.remove("verrou");return;}}catch(e){}
  R.classList.add("verrou");

  function hex(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return(x<16?"0":"")+x.toString(16);}).join("");}
  function ouvrir(){
    try{localStorage.setItem(K,H);}catch(e){}
    R.classList.remove("verrou");
    var b=document.getElementById("barriere");if(b) b.remove();
    var h=document.querySelector("header.top h1, main h1");
    if(h){h.tabIndex=-1;h.focus({preventScroll:true});}
  }
  function T(k,def){var t=window.TEXTES_SITE;return t&&t[k]||def;} // page en japonais : textes-ja.js
  function brancher(){
    var b=document.getElementById("barriere");if(!b) return;
    var f=b.querySelector("form"),champ=b.querySelector("#barriere-cle"),msg=b.querySelector(".barriere-msg"),ok=b.querySelector("button");
    var dire=function(t){msg.textContent="";setTimeout(function(){msg.textContent=t;},30);}; // relu même si identique
    if(!(window.crypto&&crypto.subtle&&window.TextEncoder)){
      dire(T("cleHttps","Ce navigateur ne peut pas vérifier la clé sur cette adresse (il faut une adresse en https)."));
      champ.disabled=ok.disabled=true;return;
    }
    champ.focus();
    f.addEventListener("submit",function(e){
      e.preventDefault();
      var v=champ.value.normalize("NFC").trim();
      if(!v){dire(T("cleVide","Écris la clé, puis Entrée."));champ.focus();return;}
      ok.disabled=true;
      crypto.subtle.digest("SHA-256",new TextEncoder().encode(v)).then(function(d){
        ok.disabled=false;
        if(hex(d)===H){ouvrir();return;}
        champ.setAttribute("aria-invalid","true");champ.select();
        dire(T("cleFaux","Clé incorrecte. Vérifie les majuscules, puis réessaie."));
      },function(){ok.disabled=false;dire(T("cleEchec","La vérification a échoué. Recharge la page et réessaie."));});
    });
    champ.addEventListener("input",function(){champ.removeAttribute("aria-invalid");});
    // tant que c'est verrouillé : n'importe quelle lettre ramène dans le champ (les raccourcis vim sont inactifs)
    document.addEventListener("keydown",function(e){
      if(!R.classList.contains("verrou")||e.target===champ||e.ctrlKey||e.metaKey||e.altKey) return;
      if(e.key&&e.key.length===1){champ.focus();}
    },true);
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",brancher);else brancher();
}
