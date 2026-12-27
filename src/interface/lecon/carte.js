// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Carte d'un exercice de la page de leçon. Ordre fixe, de haut en bas : l'énoncé, la réponse (champ, choix ou phrase à
   construire), les actions, puis la correction (et les morceaux d'une phrase à remettre en ordre). La correction s'ajoute
   SOUS les actions : « Vérifier » devient « Suivant » sans bouger.
   Aucune règle ici : le score et les essais viennent de moteur/correction.js, l'écart de moteur/ecart.js.
   La mémoire des erreurs (erreur() de site/memoire.js) lit dans la carte finie : .q, .row .ctx, input.ans, .opts .wrong et
   .right, .tiles.line, [data-reponse] .jp, .chip.t et la couleur du thème (style --c). */
import {$,bouton,tcol} from "../dom.js";
import {creerCorrection} from "../../moteur/correction.js";
import {ecart,nouveautes,ecartOrdre} from "../../moteur/ecart.js";
import {kanji} from "../../moteur/texte.js";

const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");

/* it : exercice ; numero : rang dans la série ; id : identifiant unique du champ ; libre : essai non compté (« Refaire ») ;
   finir(score,element) : appelé une fois, à la fin ; renvoie vrai si une variante a été ajoutée ;
   suite() : action « Suivant » ; refaire() : recommencer cet exercice sans le compter.
   Renvoie {el, champ, principal, finie, entamee, choisir(n), retirer(), valider(), indice(), voir(), nommerSuite(texte), ajuster()} */
export function creerCarte(it,{moteur,textes,numero,id,libre=false,finir,suite,refaire}){
  const {N,TX,rb,jp,latine}=moteur,{T,t}=textes;
  const correction=creerCorrection(it,moteur);
  const nomTheme=(N.THEME[it.t]||{}).nom||TX.melange;
  const el=$("div","card");el.style.setProperty("--c",tcol(it.t));el.tabIndex=-1;
  el.setAttribute("role","group");el.setAttribute("aria-label",t("exercice",{n:numero})+", "+nomTheme);
  let finie=false,entamee=false,finLe=0;

  const meta=$("div","meta");meta.append($("span","num-ex",TX.numero+numero),$("span","chip t",nomTheme));
  (it.chips||[]).forEach(c=>meta.append(typeof c==="string"?$("span","chip",c):$("span","chip jp",rb(c.jp))));
  if(libre) meta.append($("span","chip",T.libre));
  const q=$("div","q"),actions=$("div","actions"),fb=$("div","fb");
  q.id=id+"-q";el.setAttribute("aria-describedby",q.id);
  fb.setAttribute("role","status");
  const principal=bouton("b",TX.verifier);principal.setAttribute("aria-keyshortcuts","Enter");
  actions.append(principal);

  const pourquoi=(texte,classe="")=>'<div class="why'+classe+'">'+texte+"</div>";
  const verdict=(texte,faux)=>'<div class="verdict'+(faux?" faux":"")+'">'+texte+"</div>";
  const mot=m=>m.manque?'<span class="manque" aria-hidden="true"></span>':m.faux?"<s>"+esc(m.texte)+"</s>":esc(m.texte);
  // la réponse donnée, ce qui est faux barré ; dit aussi en mots, pour qui ne voit pas la barre
  function donnee(avant,morceaux,apres,cle){
    const faux=morceaux.filter(m=>m.faux).map(m=>"« "+esc(m.texte)+" »").join(", ");
    return '<div class="donnee"><span class="sr-only">'+T.donnee+' </span><span class="phrase" lang="'+(latine?"fr":"ja")+'">'+avant+morceaux.map(mot).join("")+apres+"</span>"+
      '<span class="sr-only"> '+(faux?t(cle,{x:faux}):"")+(morceaux.some(m=>m.manque)?" "+T.manque:"")+"</span></div>";
  }

  // l'exercice est fini : la correction s'affiche, « Vérifier » devient « Suivant » au même endroit
  function clore(score,texteVerdict,corps){
    finie=true;finLe=performance.now();
    el.classList.add(score===1?"ok":"bad");if(score===.5) el.classList.add("aide");
    fb.innerHTML=verdict(texteVerdict)+corps;
    const ici=el.contains(document.activeElement);
    const variante=finir(score,el);
    if(variante) fb.querySelector(".verdict").append(" ",$("small","",T.variante));
    actions.querySelectorAll(".avant").forEach(x=>x.remove());
    principal.disabled=false;principal.hidden=false;
    if(score<1&&refaire){const r=bouton("b ghost",T.refaire);r.addEventListener("click",refaire);actions.append(r);}
    if(ici) principal.focus({preventScroll:true});
    el.dispatchEvent(new CustomEvent("cartefinie",{bubbles:true}));
  }
  principal.addEventListener("click",e=>{
    if(!finie){verifier();return;}
    if(e.detail>1&&performance.now()-finLe<500) return; // second clic d'un double clic sur « Vérifier »
    suite();
  });
  // Entrée gardée enfoncée : ne pas sauter la correction
  principal.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.repeat) e.preventDefault();});

  let champ=null,verifier=()=>{},choisir=()=>{},retirer=()=>{},indice=()=>{},voir=()=>{},ajuster=()=>{};

  if(it.render==="field"){
    q.innerHTML=rb(it.q);
    const row=$("div","row");
    champ=$("input","ans");champ.type="text";champ.id=id;champ.setAttribute("aria-label",TX.taReponse);champ.setAttribute("aria-describedby",q.id);
    champ.autocomplete="off";champ.autocapitalize="off";champ.spellcheck=false;champ.lang=latine?"fr":"ja";champ.placeholder=TX.placeholder;
    if(it.pre) row.append($("span","ctx",rb(it.pre)));
    row.append(champ);
    if(it.post) row.append($("span","ctx",rb(it.post)));
    const bIndice=bouton("b ghost avant",TX.indice),bVoir=bouton("b quiet avant",TX.voir);
    bIndice.setAttribute("aria-keyshortcuts","Shift+K");bVoir.setAttribute("aria-keyshortcuts","Shift+R");
    actions.append(bIndice,bVoir);
    el.append(meta,q,row,actions,fb);
    const contexte=x=>x?'<span class="amorce">'+rb(x)+"</span>":"";
    // sans rapport avec la réponse juste : la saisie telle quelle, nommée, sans rien barrer
    const saisie=()=>{const e=ecart(champ.value,it.acc,moteur);
      return e.entiere?'<div class="donnee entiere">'+T.donnee+' <span class="phrase" lang="'+(latine?"fr":"ja")+'">'+esc(e.morceaux[0].texte)+"</span></div>"
        :donnee(e.amorce?"":contexte(it.pre),e.morceaux,contexte(it.post),"ecart");};
    const juste=(montrer)=>'<div data-reponse=""><span class="sr-only">'+TX.reponse+" </span>"+contexte(it.pre)+'<span class="jp">'+
      (montrer?nouveautes(champ.value,it.answer,moteur).map(x=>x.neuf?"<b>"+rb(x.texte)+"</b>":rb(x.texte)).join(""):rb(it.answer))+"</span>"+contexte(it.post)+"</div>";
    const terminer=(score,texte,avant,regle)=>{champ.disabled=true;clore(score,texte,avant+juste(!!avant)+pourquoi(rb(regle)));};
    verifier=()=>{
      if(finie) return;
      const r=correction.ecrire(champ.value);
      switch(r.etat){
        case "vide":fb.innerHTML=pourquoi(TX.vide);champ.focus({preventScroll:true});return;
        case "latin":fb.innerHTML=pourquoi(TX.latin);champ.focus({preventScroll:true});return;
        case "juste":terminer(r.score,TX.juste,"",it.why);return;
        case "aide":terminer(r.score,TX.justeAide,"",it.why);return;
        case "faux":terminer(r.score,TX.pasEncore,saisie(),it.why2||it.why);return;
      }
      entamee=true;
      fb.innerHTML=verdict(TX.unEssai,true)+saisie()+pourquoi(rb(r.rappel));
      champ.focus({preventScroll:true});champ.select();
      el.dispatchEvent(new CustomEvent("cartechange",{bubbles:true}));
    };
    champ.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.isComposing&&e.keyCode!==229){e.preventDefault();if(!e.repeat) verifier();}});
    indice=()=>{if(finie) return;correction.aider();entamee=true;fb.innerHTML=pourquoi("<b>"+TX.indiceTitre+"</b> "+rb(it.hint||it.why));champ.focus({preventScroll:true});
      el.dispatchEvent(new CustomEvent("cartechange",{bubbles:true}));};
    voir=()=>{if(finie) return;const s=correction.abandonner().score;terminer(s,TX.affichee,"",it.why);};
    bIndice.addEventListener("click",()=>indice());bVoir.addEventListener("click",()=>voir());
  }else if(it.render==="choice"){
    q.innerHTML=rb(it.q);
    const opts=$("div","opts");opts.setAttribute("role","group");opts.setAttribute("aria-label",TX.taReponse);
    principal.hidden=true;actions.append($("span","attente avant",T.choisis));
    it.opts.forEach((o,i)=>{
      const b=bouton("",o.h);if(i<9){b.dataset.touche=i+1;b.setAttribute("aria-keyshortcuts",String(i+1));}
      b.addEventListener("click",()=>{
        if(finie) return;
        const {score}=correction.choisir(o);
        [...opts.children].forEach((x,j)=>{x.setAttribute("aria-disabled","true");if(it.opts[j].ok) x.classList.add("right");});
        if(!o.ok) b.classList.add("wrong");
        clore(score,o.ok?TX.juste:TX.pasCa,pourquoi((o.ok?"":(o.why?TX.taReponseQcm+rb(o.why)+"<br>":"")+TX.rappel)+rb(it.e)));
        [...opts.children].forEach(x=>{x.disabled=true;}); // après le déplacement du focus : un bouton éteint le perd
      });
      opts.append(b);
    });
    choisir=n=>{const b=opts.children[n-1];if(b&&!b.disabled) b.click();};
    el.append(meta,q,opts,actions,fb);
  }else{
    const r=it.r,intrus=!!(r.intrus&&r.intrus.length);
    q.innerHTML=r.consigne?rb(r.consigne):TX.ordreConsigne+" « "+rb(r.fr)+" »";
    const line=$("div","tiles line"),pool=$("div","tiles");
    [[line,T.taPhrase],[pool,T.morceaux]].forEach(([x,nom])=>{x.setAttribute("role","group");x.setAttribute("aria-label",nom);});
    const attente=$("span","attente avant",T.poser);actions.append(attente);
    const complet=()=>intrus?line.children.length>0:pool.children.length===0;
    // numéros des touches 1 à 9, et « Vérifier » dès que la phrase est posée
    const suivre=()=>{
      const ok=complet();principal.hidden=!ok;attente.hidden=ok;
      [...pool.children].forEach((b,i)=>{if(i<9){b.dataset.touche=i+1;b.setAttribute("aria-keyshortcuts",String(i+1));}else{delete b.dataset.touche;b.removeAttribute("aria-keyshortcuts");}});
      [...line.children].forEach(b=>{delete b.dataset.touche;b.removeAttribute("aria-keyshortcuts");});
    };
    const deplacer=b=>{
      if(finie) return;
      const pose=b.parentNode===pool,actif=document.activeElement===b;
      b.classList.remove("ecart");(pose?line:pool).append(b);
      entamee=true;suivre();
      // le morceau déplacé perdrait le focus : il passe au prochain morceau à poser, puis à « Vérifier »
      if(actif) (pose?(!principal.hidden&&!pool.children.length?principal:pool.firstElementChild||principal):b).focus({preventScroll:true});
    };
    moteur.alea.shuffle(r.ch.concat(r.intrus||[]).map((c,i)=>[c,i])).forEach(([c])=>{
      const b=bouton("",rb(c));b.dataset.k=kanji(c);b.addEventListener("click",()=>deplacer(b));pool.append(b);
    });
    suivre();
    el.append(meta,q,line,actions,fb,pool);
    if(intrus) meta.append($("span","chip",TX.avecIntrus));
    // place réservée à la phrase entière : poser un morceau, puis la correction, ne déplacent pas « Vérifier »
    ajuster=()=>{
      if(!line.clientWidth) return;
      const m=$("div","tiles mesure");m.style.width=line.clientWidth+"px";
      m.append(...[...line.children,...pool.children].map(b=>b.cloneNode(true)));
      el.append(m);const h=m.offsetHeight;m.remove();
      line.style.minHeight="calc("+h+"px + var(--e2) + 2px)";
    };
    // l'écart se voit sur les morceaux eux-mêmes : barrés = pas à leur place
    const marquer=()=>{
      const L=ecartOrdre([...line.children].map(b=>b.dataset.k),r.ch.map(kanji)),faux=L.filter(x=>x.faux);
      [...line.children].forEach((b,i)=>b.classList.toggle("ecart",L[i].faux));
      return faux.length?'<div class="sr-only">'+t("place",{x:faux.map(x=>"« "+esc(x.texte)+" »").join(", ")})+"</div>":"";
    };
    const ans='<div data-reponse=""><span class="sr-only">'+TX.reponse+" </span>"+jp(r.ch.join(r.joint||""))+"</div>"+(r.e?pourquoi(rb(r.e)):"");
    verifier=()=>{
      if(finie||principal.hidden) return;
      const {etat,score}=correction.ordonner([...line.children].map(b=>b.dataset.k));
      if(etat==="encore"){
        fb.innerHTML=verdict(TX.ordreEssai,true)+marquer()+pourquoi((r.indice?rb(r.indice):TX.ordreRappel)+(intrus?TX.intrus:""));
        el.dispatchEvent(new CustomEvent("cartechange",{bubbles:true}));return;
      }
      pool.hidden=true;
      clore(score,{juste:TX.juste,deuxieme:TX.justeDeux,faux:TX.pasEncore}[etat],(etat==="faux"?marquer():"")+ans);
      line.querySelectorAll("button").forEach(b=>{b.disabled=true;});
    };
    choisir=n=>{const b=pool.children[n-1];if(b&&!finie) deplacer(b);};
    retirer=()=>{const b=line.lastElementChild;if(b&&!finie) deplacer(b);};
  }

  return {el,it,champ,principal,render:it.render,
    get finie(){return finie;},
    get entamee(){return !finie&&(entamee||!!(champ&&champ.value));},
    get choix(){return el.querySelectorAll(".opts button").length;},
    choisir:n=>choisir(n),retirer:()=>retirer(),valider:()=>verifier(),indice:()=>indice(),voir:()=>voir(),ajuster:()=>ajuster(),
    nommerSuite(texte){if(finie) principal.textContent=texte;}};
}
