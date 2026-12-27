// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Carte d'un exercice : affichage d'un objet « exercice » du moteur (fabriques.js) et de sa correction (correction.js).
   Aucune règle ici : le score et les essais viennent de creerCorrection.
   DOM dont dépendent le clavier (site/clavier.js) et la mémoire des erreurs (site/memoire.js) : .card, .q, .fb, input.ans,
   .opts, .tiles, .tiles.line, .row .ctx, .chip.t, button.b (Vérifier), .b.ghost (Indice), .b.quiet (Voir la réponse),
   [data-reponse], .right, .wrong, et ok ou bad sur une carte finie. */
import {$,bouton,tcol} from "../dom.js";
import {creerCorrection} from "../../moteur/correction.js";
import {kanji} from "../../moteur/texte.js";

/* it : exercice ; numero : rang dans la série ; id : identifiant unique du champ ;
   finir(score,carte) : appelé une fois, quand l'exercice est fini ; renvoie vrai si une variante a été ajoutée */
export function creerCarte(it,{moteur,numero,id,finir}){
  const {N,TX,rb,jp,latine}=moteur;
  const correction=creerCorrection(it,moteur);
  const card=$("div","card");card.style.setProperty("--c",tcol(it.t));
  const meta=$("div","meta");meta.append($("span","",TX.numero+numero),$("span","chip t",(N.THEME[it.t]||{}).nom||TX.melange));
  (it.chips||[]).forEach(c=>meta.append(typeof c==="string"?$("span","chip",c):$("span","chip jp",rb(c.jp))));
  card.append(meta);
  const q=$("div","q");card.append(q);
  const fb=$("div","fb");
  const pourquoi=t=>'<div class="why">'+t+"</div>";
  const fini=(score,verdict,corps)=>{
    card.classList.add(score===1?"ok":"bad");
    fb.innerHTML='<div class="verdict">'+verdict+"</div>"+corps;
    if(finir(score,card)) fb.append($("div","why",TX.variante));
  };
  const encore=(verdict,rappel)=>{fb.innerHTML='<div class="verdict" style="color:var(--bad)">'+verdict+"</div>"+pourquoi(rappel);};

  if(it.render==="field"){
    q.innerHTML=rb(it.q);
    const row=$("div","row");
    const inp=$("input","ans");inp.type="text";inp.id=id;inp.setAttribute("aria-label",TX.taReponse);
    inp.autocomplete="off";inp.autocapitalize="off";inp.spellcheck=false;inp.lang=latine?"fr":"ja";inp.placeholder=TX.placeholder;
    const ok=bouton("b",TX.verifier),hint=bouton("b ghost",TX.indice),giveup=bouton("b quiet",TX.voir);
    if(it.pre) row.append($("span","ctx",rb(it.pre)));
    row.append(inp);
    if(it.post) row.append($("span","ctx",rb(it.post)));
    const btns=$("div","row");btns.append(ok,hint,giveup);
    card.append(row,btns,fb);
    const full=it.pre||it.post?'<div class="fr">'+TX.phrase+" "+jp(it.pre+it.answer+it.post)+"</div>":"";
    const ansHtml='<div data-reponse="">'+TX.reponse+" "+jp(it.answer)+"</div>"+full;
    const clore=(score,verdict,why)=>{inp.disabled=ok.disabled=hint.disabled=giveup.disabled=true;fini(score,verdict,ansHtml+pourquoi(rb(why)));};
    const check=()=>{
      if(correction.fini) return;
      const r=correction.ecrire(inp.value);
      switch(r.etat){
        case "vide":fb.innerHTML=pourquoi(TX.vide);return;
        case "latin":fb.innerHTML=pourquoi(TX.latin);return;
        case "juste":clore(r.score,TX.juste,it.why);return;
        case "aide":clore(r.score,TX.justeAide,it.why);return;
        case "faux":clore(r.score,TX.pasEncore,it.why2||it.why);return;
      }
      encore(TX.unEssai,rb(r.rappel));
      inp.focus();inp.select();
    };
    ok.addEventListener("click",check);
    inp.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.isComposing&&e.keyCode!==229){e.preventDefault();check();}});
    hint.addEventListener("click",()=>{if(correction.fini) return;correction.aider();fb.innerHTML=pourquoi("<b>"+TX.indiceTitre+"</b> "+rb(it.hint||it.why));inp.focus();});
    giveup.addEventListener("click",()=>{if(correction.fini) return;clore(correction.abandonner().score,TX.affichee,it.why);});
  }else if(it.render==="choice"){
    q.innerHTML=rb(it.q);
    const opts=$("div","opts");
    it.opts.forEach(o=>{
      const b=bouton("",o.h);
      b.addEventListener("click",()=>{
        if(correction.fini) return;
        const {score}=correction.choisir(o);
        opts.querySelectorAll("button").forEach((x,i)=>{x.disabled=true;if(it.opts[i].ok) x.classList.add("right");});
        if(!o.ok) b.classList.add("wrong");
        fini(score,o.ok?TX.juste:TX.pasCa,pourquoi((o.ok?"":(o.why?TX.taReponseQcm+rb(o.why)+"<br>":"")+TX.rappel)+rb(it.e)));
      });
      opts.append(b);
    });
    card.append(opts,fb);
  }else{
    const r=it.r,intrus=!!(r.intrus&&r.intrus.length);
    q.innerHTML=r.consigne?rb(r.consigne):TX.ordreConsigne+" « "+rb(r.fr)+" »";
    const line=$("div","tiles line"),pool=$("div","tiles");
    const ok=bouton("b",TX.verifier);ok.disabled=true;
    moteur.alea.shuffle(r.ch.concat(r.intrus||[]).map((c,i)=>[c,i])).forEach(([c])=>{
      const b=bouton("",rb(c));b.dataset.k=kanji(c);
      b.addEventListener("click",()=>{if(correction.fini) return;(b.parentNode===pool?line:pool).append(b);ok.disabled=intrus?line.children.length===0:pool.children.length>0;});
      pool.append(b);
    });
    const row=$("div","row");row.append(ok);
    card.append(line,pool,row,fb);
    if(intrus) meta.append($("span","chip",TX.avecIntrus));
    const ans='<div data-reponse="">'+TX.reponse+" "+jp(r.ch.join(r.joint||""))+"</div>"+(r.e?pourquoi(rb(r.e)):"");
    ok.addEventListener("click",()=>{
      if(correction.fini) return;
      const {etat,score}=correction.ordonner([...line.children].map(b=>b.dataset.k));
      if(etat==="encore"){encore(TX.ordreEssai,(r.indice?rb(r.indice):TX.ordreRappel)+(intrus?TX.intrus:""));return;}
      ok.disabled=true;
      fini(score,{juste:TX.juste,deuxieme:TX.justeDeux,faux:TX.pasEncore}[etat],ans);
    });
  }
  return card;
}
