// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Fabriques d'exercices : à partir des données préparées (N), des objets « exercice » que l'interface affiche et que
   correction.js corrige. Un exercice :
     {render:"field"|"choice"|"order", cat:"ecrire"|"qcm"|"nuance"|"ordre", t thème, skill compétence, cell case de la carte,
      chips étiquettes, q énoncé (HTML), remake(déjà) → une variante}
     field : pre, post, answer, acc (expression régulière des réponses justes), why, why2, hint, diag(réponse) → rappel ciblé
     choice : opts [{h, ok, why}], e (rappel) ; order : r {ch, intrus, fr, consigne, e, indice, joint}
   S = état de la page (progression.js), lu à chaque fabrication ; poids(id) = poids de tirage d'une compétence. */
import {kana,kanji,clean,toRe,same,frTpl} from "./texte.js";
import {formes,first,fill,fillAll,regle as regleMoteur,fausses,famLong,TOK_NOM,REV} from "./conjugaison.js";

export function creerFabriques({N,TX,texte,alea,etat:S,poids}){
  const {rb,jp,matcher,latine}=texte,{rnd,shuffle,pickW}=alea;
  const regle=N.regle||regleMoteur; // règle de conjugaison d'un mot, dans les mots de la leçon si elle en donne une
  const regleTpl=(W,g)=>g.toks.filter(t=>t!=="DIC").map(t=>regle(W,t)).join(" ");
  function compat(g,W){
    const F=formes(W);if(fill(g.tpl,F)==null) return false;
    if(g.pour&&!g.pour.split(/[ ,]+/).includes(W.cl)) return false;
    if(g.exige&&![...g.exige].every(c=>W.tags.includes(c))) return false;
    return true;
  }
  const MOTS={};N.gabarits.forEach(g=>{MOTS[g.id]=N.lexique.filter(W=>compat(g,W));});
  function cellOf(g,W){
    const C=N.carte;if(!C) return null;
    if(g.cell) return g.cell;
    const v=k=>k==="fn"?g.fn:k==="reg"?(N.REGEQ[g.reg]||g.reg):k==="t"?g.t:k==="gabarit"?g.id:k==="famille"?W.fam:null;
    return v(C.lignes)+"|"+v(C.colonnes);
  }
  function pickWord(g,used,focus){
    let c=MOTS[g.id];
    if(focus) c=c.filter(W=>cellOf(g,W)===focus);
    if(!c.length) return null;
    const free=c.filter(W=>!used.has(W));if(free.length) c=free;
    const wf=W=>W.poids*(N.carte&&N.carte.lignes==="famille"?poids(N.competenceCase(cellOf(g,W)))/10+.3:1);
    const W=c[pickW(c,wf)];used.add(W);return W;
  }
  function accepted(g,F,strict){
    if(strict||g.strict) return fillAll(g.tpl,F).concat(...(g.variantes||[]).map(t=>fillAll(t,F)||[]));
    const out=[];
    N.gabarits.filter(x=>x.cls===g.cls).forEach(x=>{const l=fillAll(x.tpl,F);if(l) out.push(...l);(x.variantes||[]).forEach(t=>{const v=fillAll(t,F);if(v) out.push(...v);});});
    (N.variantes[g.cls]||[]).forEach(t=>{const l=fillAll(t,F);if(l) out.push(...l);});
    return out;
  }
  function fnDesc(fn){const f=N.fonctions[fn];return f?(f.desc||f.nom):fn;}
  function chipsFor(g,hinted){const c=[];if(g.reg&&N.REG[g.reg]) c.push(N.REG[g.reg]);if(hinted) c.push({jp:g.lab});return c;}
  function mkFill(g,used,focus){
    const W=pickWord(g,used,focus);if(!W) return null;
    const F=formes(W),hinted=!!S.set.hint||!!g.affichee,ctx=g.contexte!==false&&W.avant?W.avant:"";
    const gloss=frTpl(g.fr,W),R=regleTpl(W,g);
    const q=gloss?"« "+gloss+" »<br>"+jp(ctx+W.mot)+" →":(g.consigne&&g.consigne.replace("{mot}",jp(W.mot)).replace("{fr}",W.fr)||"Mets "+jp(W.mot)+' <span class="fr">('+W.fr+")</span> à la "+(hinted?g.lab:"forme qui convient")+".");
    return {render:"field",cat:"ecrire",t:g.t,skill:g.id,cell:cellOf(g,W),chips:chipsFor(g,hinted),q,pre:ctx,post:"",
      answer:fill(g.tpl,F),acc:matcher(accepted(g,F,hinted),ctx,""),why:g.how,hint:g.how+" "+R,why2:g.how+" "+R,
      diag:n=>diagGab(g,W,F,n,ctx,"",hinted),remake:u=>mkFill(g,u,focus)};
  }
  function diagGab(g,W,F,n,pre,post,hinted){
    const M=s=>matcher([s],pre,post).test(n);
    for(const o of N.gabarits){
      if(o===g) continue;const l=fillAll(o.tpl,F);if(!l||!l.some(M)) continue;
      if(o.cls===g.cls) return "Le sens et le registre sont bons, mais la forme demandée ici est "+g.lab+". "+g.how;
      if(o.fn===g.fn) return "Le sens est bon, pas le registre : tu as écrit une forme « "+(N.REG[o.reg]||o.reg)+" », on attend « "+(N.REG[g.reg]||g.reg)+" ».";
      return "Tu as écrit "+o.lab+", qui exprime "+fnDesc(o.fn)+". Ici on veut "+fnDesc(g.fn)+". "+g.how;
    }
    for(const p of (g.pieges||[]).map(a=>({re:new RegExp(a[0]),msg:a[1]})).concat(N.pieges)) if(p.re.test(n)) return p.msg;
    const cands=hinted?[g]:N.gabarits.filter(x=>x.cls===g.cls);
    if(!N.regle) for(const c of cands) for(const w of fausses(W,c.tpl)) if(M(w.txt)) return w.msg; // messages écrits pour la règle du moteur
    for(const c of cands){
      const suf=fill(c.tpl,{DIC:"",A:"",I:"",TE:"",TA:"",BA:"",POT:"",VOL:"",IMP:"",PASS:"",CAUS:"",CH:"",ATTR:"",ADV:""});
      if(suf&&new RegExp(toRe(clean(suf))+(post?"(?:"+toRe(clean(post))+")?":"")+"$").test(n)){const tk=c.toks.find(t=>t!=="DIC")||c.toks[0];return "La fin est bonne. C'est la "+TOK_NOM[tk]+" du mot qui cloche. "+regle(W,tk);}
    }
    return "Rappel : "+g.how+" "+regleTpl(W,g);
  }
  function mkForme(g,used,focus){
    const W=pickWord(g,used,focus);if(!W) return null;
    const F=formes(W),ctx=g.contexte!==false?W.avant:"",right=fill(g.tpl,F),wr=fausses(W,g.tpl);
    if(wr.length<2) return null;
    const pref=wr.slice(0,1).concat(shuffle(wr.slice(1))).slice(0,3);
    const opts=[{h:jp(ctx+right),ok:1}].concat(pref.map(w=>({h:jp(ctx+w.txt),why:w.msg})));
    return {render:"choice",cat:"qcm",t:g.t,skill:"f:"+g.id,cell:cellOf(g,W),chips:["forme correcte"],
      q:"Une seule de ces phrases est bien formée"+(g.lab?" ("+jp(g.lab)+")":"")+". Laquelle ?",opts:shuffle(opts),e:g.how+" "+regleTpl(W,g),remake:u=>mkForme(g,u,focus)};
  }
  function mkRetour(g,used,focus){
    const W=pickWord(g,used,focus);if(!W||!W.verbe) return null;
    const tk=g.toks.find(t=>REV[t]);if(!tk) return null;
    const F=formes(W),shown=(g.contexte!==false?W.avant:"")+fill(g.tpl,F);
    const why=REV[tk]+" Ici : "+W.mot+", "+famLong(W.fam)+".";
    return {render:"field",cat:"ecrire",t:g.t,skill:"r:"+g.id,cell:cellOf(g,W),chips:["forme du dictionnaire"],
      q:"Retrouve la forme du dictionnaire du verbe : "+jp(shown)+(W.fr?' <span class="fr">('+W.fr+")</span>":""),pre:"",post:"",
      answer:W.mot,acc:matcher([W.mot],"",""),why,hint:REV[tk],why2:why,
      diag:n=>{for(const X of N.lexique) if(X!==W&&X.verbe&&matcher([X.mot]).test(n)&&same(fill(g.tpl,formes(X))||"",fill(g.tpl,F))) return "Bonne lecture, mauvais verbe : ici c'est "+W.mot+" ("+W.fr+").";return REV[tk];},
      remake:u=>mkRetour(g,u,focus)};
  }
  function autres(g,W){ // une forme par autre fonction, de préférence au même registre
    const fns=shuffle([...new Set(N.gabarits.filter(x=>x.fn!==g.fn&&x.fr&&compat(x,W)).map(x=>x.fn))]).slice(0,3);
    return fns.map(fn=>{const c=N.gabarits.filter(x=>x.fn===fn&&x.fr&&compat(x,W));return c.find(x=>x.reg===g.reg)||c[rnd(c.length)];});
  }
  function mkSens(g,used,focus,kind){
    const W=pickWord(g,used,focus);if(!W||!g.fr) return null;
    const F=formes(W),ctx=W.avant||"",sent=ctx+fill(g.tpl,F)+"。",others=autres(g,W);
    if(others.length<2) return null;
    const e=g.lab+" exprime "+fnDesc(g.fn)+". "+g.how;let q,opts;
    if(kind==="sens"){
      q='Que veut dire cette phrase ?<br><span class="jp">'+rb(sent)+"</span>";
      opts=[{h:frTpl(g.fr,W),ok:1}].concat(others.map(o=>({h:frTpl(o.fr,W),why:o.lab+" exprime "+fnDesc(o.fn)+"."})));
    }else{
      q="Quelle phrase dit : « "+frTpl(g.fr,W)+" »";
      opts=[{h:jp(sent),ok:1}].concat(others.map(o=>({h:jp(ctx+fill(o.tpl,F)+"。"),why:o.lab+" exprime "+fnDesc(o.fn)+"."})));
    }
    const seen=new Set();opts=opts.filter(o=>!seen.has(o.h)&&seen.add(o.h));
    return {render:"choice",cat:"qcm",t:g.t,skill:"s:"+g.id,cell:cellOf(g,W),chips:[kind==="sens"?"sens":"expression"],q,opts:shuffle(opts),e,remake:u=>mkSens(g,u,focus,kind)};
  }
  // QCM de registre : compétence à part ("g:"+gabarit), tirés avec les nuances ; ou comptés et tirés avec ceux de sens
  const [prefixeRegistre,catRegistre]=N.page.registreAvecSens?["s:","qcm"]:["g:","nuance"];
  const BUCKET={f:"f",n:"n",e:"n",p:"p",pp:"p"};
  function mkRegistre(g,used,focus){
    const W=pickWord(g,used,focus);if(!W||!g.reg) return null;
    const sent=(W.avant||"")+fill(g.tpl,formes(W))+"。",mine=BUCKET[g.reg]||g.reg;
    const R=[["f","Familier (formes contractées ou tronquées)"],["n","Neutre ou écrit (forme simple, sans です／ます)"],["p","Poli (です／ます, ください)"]];
    return {render:"choice",cat:catRegistre,t:g.t,skill:prefixeRegistre+g.id,cell:cellOf(g,W),chips:["registre"],
      q:'Quel est le registre de cette phrase ?<br><span class="jp">'+rb(sent)+"</span>",opts:R.map(r=>({h:r[1],ok:r[0]===mine?1:0})),
      e:g.lab+" : registre "+(N.REG[g.reg]||g.reg)+". "+(g.usage||""),remake:u=>mkRegistre(g,u,focus)};
  }
  function mkSituation(s,used){
    const goods=N.gabarits.filter(g=>g.fn===s.fn&&s.ok.includes(g.reg));if(!goods.length) return null;
    const g=goods[rnd(goods.length)],W=pickWord(g,used);if(!W) return null;
    const F=formes(W),ctx=W.avant||"";
    const okRegs=new Set(s.ok.concat(s.tolere)); // registres justes ou tolérés : jamais proposés comme faux
    let bad=shuffle(N.gabarits.filter(x=>x.fn===s.fn&&!okRegs.has(x.reg)&&compat(x,W)));
    const byReg=[];bad.forEach(x=>{if(!byReg.some(y=>y.reg===x.reg)) byReg.push(x);});
    bad=byReg.concat(bad.filter(x=>!byReg.includes(x))).slice(0,3);
    if(bad.length<3) bad=bad.concat(shuffle(N.gabarits.filter(x=>x.fn!==s.fn&&compat(x,W)&&!bad.includes(x))).slice(0,3-bad.length));
    const opts=[{h:jp(ctx+fill(g.tpl,F)+"。"),ok:1}].concat(bad.map(x=>({h:jp(ctx+fill(x.tpl,F)+"。"),why:x.lab+" : "+(x.fn===s.fn?"registre "+(N.REG[x.reg]||x.reg):"exprime "+fnDesc(x.fn))+"."})));
    const gloss=frTpl(g.fr,W);
    return {render:"choice",cat:"nuance",t:s.t,skill:"sit:"+s.id,cell:cellOf(g,W),chips:["situation"],
      q:rb(s.texte)+(gloss?"<br>Tu veux dire : « "+gloss+" »":"")+"<br>Quelle phrase convient le mieux ?",opts:shuffle(opts),
      e:rb(s.e)+" "+g.lab+" : registre "+(N.REG[g.reg]||g.reg)+".",remake:u=>mkSituation(s,u)};
  }
  function mkFamille(used){
    const vs=N.lexique.filter(W=>W.verbe&&!used.has(W));if(!vs.length) return null;
    const W=vs[pickW(vs,X=>poids("fam:"+X.fam)*X.poids)];used.add(W);
    const F=formes(W),smp=first(F.A)+"ない, "+F.I+"ます, "+F.TE;
    const gi=W.fam==="ichi"?1:(W.fam==="suru"||W.fam==="kuru")?2:0;
    let e=W.fam==="g-r2"?W.mot+" finit en ‑iru/‑eru mais c'est un godan déguisé : "+smp+".":W.fam==="ichi"?"Vrai ichidan : on enlève る. "+smp+".":W.fam==="g-る"?"Finit en ‑aru, ‑uru ou ‑oru : toujours godan. "+smp+".":gi===2?"Irrégulier : "+smp+".":"Ne finit pas par る : toujours godan. "+smp+".";
    return {render:"choice",cat:"qcm",t:N.page.themeFamille||(N.themes[0]||{}).id,skill:"fam:"+W.fam,cell:null,chips:["famille"],
      q:"À quelle famille appartient "+jp(W.mot)+(W.fr?' <span class="fr">('+W.fr+")</span>":"")+" ?",
      opts:["Godan (groupe 1)","Ichidan (groupe 2)","Irrégulier (する, 来る)"].map((l,i)=>({h:l,ok:i===gi?1:0})),e:rb(e),remake:u=>mkFamille(u)};
  }
  function mkTransfo(k,used){
    const words=N.lexique.filter(W=>fill(k.de,formes(W))!=null&&fill(k.vers,formes(W))!=null&&(!k.exige||[...k.exige].every(c=>W.tags.includes(c))));
    if(!words.length) return null;
    let c=words.filter(W=>!used.has(W));if(!c.length) c=words;const W=c[rnd(c.length)];used.add(W);
    const F=formes(W),ctx=W.avant||"",how=k.how+(k.regle?" "+regle(W,k.regle):"");
    return {render:"field",cat:k.nuance?"nuance":"ecrire",t:k.t,skill:k.id,cell:k.cell||null,chips:[k.etiquette||"contraction"],
      q:k.consigne+"<br>"+jp(ctx+fill(k.de,F)),pre:ctx,post:"",answer:fill(k.vers,F),acc:matcher(fillAll(k.vers,F),ctx,""),
      why:k.how,hint:how,why2:how,diag:()=>"Rappel : "+k.how,remake:u=>mkTransfo(k,u)};
  }
  // exercices rédigés (et ceux que renvoient les générateurs personnalisés)
  function opt(o){return Array.isArray(o)?{txt:o[0],why:o[1]}:{txt:o};}
  function mkQcm(h){
    const opts=h.o.map(opt).map((x,i)=>({h:jp(x.txt),ok:i===(h.juste||0)?1:0,why:x.why&&rb(x.why)})); // juste : rang de la bonne réponse (0)
    return {render:"choice",cat:h.nuance?"nuance":"qcm",t:h.t,skill:h.id,cell:h.cell||null,chips:h.nuance?[TX.chipNuance]:[],q:rb(h.q),
      opts:h.ordreFixe?opts:shuffle(opts),e:rb(h.e||"")};
  }
  function mkChamp(c){
    const pieges=(c.pieges||[]).map(a=>({re:new RegExp(a[0]),msg:a[1]}));
    return {render:"field",cat:c.nuance?"nuance":"ecrire",t:c.t,skill:c.id,cell:c.cell||null,chips:(c.chips||[]).concat(c.forme&&S.set.hint?[{jp:c.forme}]:[],c.nuance?[TX.chipNuance]:[]),
      q:rb(c.q),pre:c.avant||"",post:c.apres||"",answer:c.rep[0],acc:matcher(c.rep,c.avant||"",c.apres||""),why:c.e||"",hint:c.indice||c.e||"",why2:c.e||"",
      diag:n=>{const d=c.diag&&c.diag(n);if(d) return d; // rappel ciblé calculé par la leçon
        for(const p of pieges.concat(N.pieges)) if(p.re.test(n)) return p.msg;
        if(latine){const sa=x=>String(x).normalize("NFD").replace(/[\u0300-\u036f]/g,"").normalize("NFC");
          if(matcher(c.rep.map(sa),sa(c.avant||""),sa(c.apres||"")).test(sa(n))) return TX.accents+" "+(c.indice||c.e||"");}
        return TX.rappel+(c.indice||c.e||"");}};
  }
  function mkOrdre(r){return {render:"order",cat:r.nuance?"nuance":"ordre",t:r.t,skill:r.id,cell:r.cell||null,chips:[TX.enOrdre].concat(r.chips||[]),r};}
  // outils donnés aux générateurs des leçons (l'objet O de fabrique(O,deja,focus)) ; O.masque() : réglage « forme masquée »
  const OUTILS={formes,fill,fillAll,rb,jp,kana,kanji,shuffle,rnd,regle,masque:()=>String(S.set.hint)==="0",
    mots:f=>N.lexique.filter(f||(()=>true)),
    pioche:(f,used)=>{let c=N.lexique.filter(f||(()=>true));const fr=c.filter(W=>!used||!used.has(W));if(fr.length) c=fr;const W=c[rnd(c.length)];if(used&&W) used.add(W);return W;}};
  function fromSpec(sp,gen,theme){ // theme : celui de la série qui tire l'exercice, s'il n'est pas celui du générateur (series)
    if(!sp) return null;
    const base=Object.assign({id:gen.id,t:theme||gen.t},sp);
    const it=sp.type==="qcm"?mkQcm(base):sp.type==="ordre"?mkOrdre(base):mkChamp(base);
    if(gen.cat) it.cat=gen.cat;
    if(!it.cell&&gen.cells&&gen.cells.length===1) it.cell=gen.cells[0];
    it.remake=u=>fromSpec(gen.fabrique(OUTILS,u),gen,theme); // une erreur ajoute une variante en fin de série
    return it;
  }

  // toutes les fabriques : {cat, t, skill, poids, gen, cells, make(used, focus, theme), series}
  function factories(){
    const out=[],G=N.genres;
    const add=(cat,t,skill,poids,gen,cells,make,series)=>{if(poids>0) out.push({cat,t,skill,poids,gen,cells,make,series});};
    const nfn=new Set(N.gabarits.filter(g=>g.fr).map(g=>g.fn)).size;
    N.gabarits.forEach(g=>{
      const ws=MOTS[g.id];if(!ws.length) return;
      const cells=new Set(ws.map(W=>cellOf(g,W)));
      add("ecrire",g.t,g.id,G.remplir*(g.poids||1),true,cells,(u,f)=>mkFill(g,u,f));
      if(ws.some(W=>W.verbe)&&g.toks.some(t=>t!=="DIC")) add("qcm",g.t,"f:"+g.id,G.forme,true,cells,(u,f)=>mkForme(g,u,f));
      if(ws.some(W=>W.verbe)&&g.toks.some(t=>REV[t])&&g.retour!==false) add("ecrire",g.t,"r:"+g.id,G.retour,true,cells,(u,f)=>mkRetour(g,u,f));
      if(g.fr&&nfn>=3&&g.sens!==false){add("qcm",g.t,"s:"+g.id,G.sens,true,cells,(u,f)=>mkSens(g,u,f,"sens"));add("qcm",g.t,"s:"+g.id,G.prod,true,cells,(u,f)=>mkSens(g,u,f,"prod"));}
      if(g.reg&&g.registre!==false) add(catRegistre,g.t,prefixeRegistre+g.id,G.registre,true,cells,(u,f)=>mkRegistre(g,u,f));
    });
    N.situations.forEach(s=>add("nuance",s.t,"sit:"+s.id,G.situation,true,null,u=>mkSituation(s,u)));
    N.transformations.forEach(k=>add(k.nuance?"nuance":"ecrire",k.t,k.id,G.transformation,true,k.cell?new Set([k.cell]):null,u=>mkTransfo(k,u),k.series));
    if(G.famille>0&&N.lexique.some(W=>W.verbe)) add("qcm",N.page.themeFamille||(N.themes[0]||{}).id,"fam",G.famille,true,null,u=>mkFamille(u));
    N.qcm.forEach(h=>add(h.nuance?"nuance":"qcm",h.t,h.id,G.qcm,false,h.cell?new Set([h.cell]):null,()=>mkQcm(h)));
    N.champs.forEach(c=>add(c.nuance?"nuance":"ecrire",c.t,c.id,G.champ,false,c.cell?new Set([c.cell]):null,()=>mkChamp(c)));
    N.ordre.forEach(r=>add(r.nuance?"nuance":"ordre",r.t,r.id,G.ordre,false,r.cell?new Set([r.cell]):null,()=>mkOrdre(r)));
    N.generateurs.forEach(gn=>add(gn.cat||"ecrire",gn.t,gn.id,gn.poids||1,true,gn.cells?new Set(gn.cells):null,(u,f,t)=>fromSpec(gn.fabrique(OUTILS,u,f),gn,t),gn.series));
    return out;
  }

  return {MOTS,OUTILS,compat,cellOf,accepted,diagGab,mkFill,mkForme,mkRetour,mkSens,mkRegistre,mkSituation,mkFamille,mkTransfo,mkQcm,mkChamp,mkOrdre,factories};
}
