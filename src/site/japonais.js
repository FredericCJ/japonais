// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Texte affiché des pages en refonte : espaces insécables du français, mots japonais courts gardés entiers, et
   lang="ja" sur tout passage japonais, posé à l'exécution s'il manque (pages en refonte) : sans lui, le navigateur ne sait
   ni couper entre les groupes de mots (word-break:auto-phrase) ni choisir les bons glyphes.
   - .jp, .ctx et <ruby> reçoivent l'attribut ; un <ruby> qui en suit un autre sans rien entre eux (一番忙しい) reçoit aussi
     la classe suite, qui écarte un peu les deux lectures (base.css) ;
   - ailleurs, chaque suite de caractères japonais est mise dans <span lang="ja"> (classe ja-mot si elle est courte : elle
     ne se coupe alors pas dans un titre, un bouton ou un onglet, voir base.css) ;
   - « 〜 » ou « × » (phrase fautive) et le début du mot qui suit, et はい devant une virgule, vont dans un
     <span class="ja-lie"> : le navigateur coupe sinon après ces signes et au milieu de はい. Un « × » resté seul en fin de
     ligne laisserait lire la phrase fautive comme une phrase juste.
   Un élément [data-brut] et son contenu sont laissés tels quels (longues listes de données : titres de vidéos).
   Le texte lui-même ne change pas (textContent identique). Un parent en flex ou en grille reçoit le texte entier dans un
   seul <span>, pour que ses morceaux ne deviennent pas des éléments séparés. */
const SUITE=/[\u3005-\u30ff\u3400-\u9fff\uf900-\ufaff\uff01-\uff9f]+/g;
const A_DU_JAPONAIS=/[\u3041-\u30fa\u3400-\u9fff]/;
const IGNORES="script,style,textarea,input,select,option,svg,rt,rp,ruby,[lang|=ja],.jp,.ctx";
const COURT=12; // caractères : au-delà, c'est une phrase, qui doit pouvoir passer à la ligne
const MOT=8;    // jusque-là, un mot reste entier aussi dans le texte courant (classe ja-court)
const LIES=/[〜×][\u3041-\u30ff\u3400-\u9fff]{1,10}|はい(?=、)/g; // 10 caractères tiennent dans l'écran le plus étroit
const SANS_ESPACES="script,style,textarea,code,pre,kbd,svg";

/* Espaces insécables du français, à l'affichage seulement (les données ne changent pas) : après « et avant » : %,
   fine insécable avant ; ? !. Sur une page en japonais, seulement dans le français étudié (lang="fr"). Le copier-coller rend des espaces ordinaires (voir copieOrdinaire). */
export function insecables(s){
  return s.replace(/«[ \t\n]+/g,"«\u00a0").replace(/[ \t\n]+(?=[»:%])/g,"\u00a0").replace(/[ \t\n]+(?=[;?!])/g,"\u202f");
}
function espacer(t){
  if(!t.parentElement||t.parentElement.closest(SANS_ESPACES)) return;
  // page en japonais : les règles françaises ne s'appliquent qu'au français étudié, marqué lang="fr"
  if(document.documentElement.lang.startsWith("ja")&&!t.parentElement.closest("[lang]").lang.startsWith("fr")) return;
  const s=insecables(t.nodeValue);
  if(s!==t.nodeValue) t.nodeValue=s;
}
export function copieOrdinaire(){
  document.addEventListener("copy",e=>{
    const s=String(getSelection());
    if(!e.clipboardData||!/[\u00a0\u202f]/.test(s)) return;
    e.clipboardData.setData("text/plain",s.replace(/[\u00a0\u202f]/g," "));e.preventDefault();
  });
}
// un .jp ou un .ctx réduit à un mot court ne se coupe pas non plus
function motEntier(e){
  if(!e.matches(".jp,.ctx")) return;
  const c=e.cloneNode(true);c.querySelectorAll("rt,rp").forEach(x=>x.remove());
  const s=c.textContent.trim();
  if(s&&s.length<=MOT&&!/\s/.test(s)) e.classList.add("ja-court");
}

// ce qui précède r, même hors des <span> ou <b> qui l'entourent, est-il un autre <ruby> ?
function suitUnRuby(r){
  let n=r;
  while(!n.previousSibling&&n.parentElement&&n.parentElement.matches("span,b,strong,em")) n=n.parentElement;
  n=n.previousSibling;
  while(n&&n.nodeType===1&&n.tagName!=="RUBY") n=n.lastChild;
  return !!n&&n.tagName==="RUBY";
}

function marquerTexte(t){
  const parent=t.parentElement,s=t.nodeValue;
  if(!parent||!A_DU_JAPONAIS.test(s)||parent.closest(IGNORES)) return;
  const morceaux=document.createDocumentFragment();
  let fin=0;
  for(const m of s.matchAll(SUITE)){
    if(!A_DU_JAPONAIS.test(m[0])) continue;
    morceaux.append(s.slice(fin,m.index));
    const span=document.createElement("span");
    span.lang="ja";if(m[0].length<=COURT) span.className=m[0].length<=MOT?"ja-mot ja-court":"ja-mot";
    span.textContent=m[0];morceaux.append(span);
    fin=m.index+m[0].length;
  }
  morceaux.append(s.slice(fin));
  if(/flex|grid/.test(getComputedStyle(parent).display)){
    const boite=document.createElement("span");boite.append(morceaux);t.replaceWith(boite);
  }else t.replaceWith(morceaux);
}

// un morceau de texte et ce qui ne doit pas en être séparé à la ligne
function lier(t){
  const p=t.parentElement,mot=t.nextSibling;let s=t.nodeValue;
  if(!p||!/[〜×]|はい、/.test(s)||p.closest("rt,rp,.ja-lie,"+SANS_ESPACES)||/flex|grid/.test(getComputedStyle(p).display)) return;
  if(/[〜×]$/.test(s)&&mot&&mot.tagName==="RUBY"){ // le signe, puis un mot à furigana
    const span=document.createElement("span");span.className="ja-lie";mot.before(span);span.append(s.slice(-1),mot);
    s=t.nodeValue=s.slice(0,-1);
  }
  const morceaux=document.createDocumentFragment();let fin=0;
  for(const m of s.matchAll(LIES)){
    const span=document.createElement("span");span.className="ja-lie";span.textContent=m[0];
    morceaux.append(s.slice(fin,m.index));
    if(/、〜$/.test(s.slice(0,m.index+1))) morceaux.append(document.createElement("wbr")); // « いいえ、〜 » : coupure permise après la virgule
    morceaux.append(span);fin=m.index+m[0].length;
  }
  if(fin){morceaux.append(s.slice(fin));t.replaceWith(morceaux);}
}
function textes(racine){
  const marche=document.createTreeWalker(racine,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{acceptNode:n=>
    n.nodeType===3?NodeFilter.FILTER_ACCEPT:n.hasAttribute("data-brut")?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_SKIP}),L=[];
  while(marche.nextNode()) L.push(marche.currentNode);
  return L;
}

export function marquerJaponais(racine){
  if(racine.nodeType===3){
    const p=racine.parentElement;if(p?.closest("[data-brut]")) return;
    espacer(racine);marquerTexte(racine);
    if(racine.isConnected) lier(racine);else if(p) textes(p).forEach(lier);
    return;
  }
  if(racine.nodeType!==1||racine.closest("[data-brut]")) return;
  const elements=[...racine.querySelectorAll(".jp,.ctx,ruby")];
  if(racine.matches(".jp,.ctx,ruby")) elements.push(racine);
  elements.forEach(e=>{if(!e.closest("[lang|=ja]")) e.lang="ja";motEntier(e);if(e.tagName==="RUBY"&&suitUnRuby(e)) e.classList.add("suite");});
  textes(racine).forEach(t=>{espacer(t);marquerTexte(t);});
  textes(racine).forEach(lier);
}

// marque la racine, puis tout ce qui y est ajouté ensuite (cartes, verdicts, lignes d'état…)
export function suivreJaponais(racine){
  marquerJaponais(racine);
  new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.isConnected) marquerJaponais(n);})))
    .observe(racine,{childList:true,subtree:true});
}
