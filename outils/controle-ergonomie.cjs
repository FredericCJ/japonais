// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

// Contrôle de la directive visuelle : texte < 7:1, reflow à 320 px, texte à 200 %, espacements WCAG 1.4.12,
// états juste/faux (captures /tmp/captures/<prefixe>-etats.png et -gris.png), erreurs JavaScript,
// et aux dix affichages (plein écran et demi-écran des 14", 27" et 24", plus 14", 27" et leurs moitiés avec Windows
// à 150 %) : taille de base, débordement horizontal, hauteur de la barre de thèmes et du plus haut exercice
// face à la zone utile, et aide clavier « ? » qui doit tenir sans défiler.
// Usage : node outils/controle-ergonomie.cjs <chemin absolu de dist/<page>/index.html> <prefixe>
const { chromium } = require('playwright');
const deverrouiller = require('./deverrouiller.cjs'); // barrière d'accès : page ouverte comme avec la clé
const file=process.argv[2], pre=process.argv[3];
const SCAN=()=>{
  const parse=c=>{const m=c.match(/[\d.]+/g).map(Number);return m;};
  const lum=([r,g,b])=>{const f=x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
  const bgOf=e=>{for(;e;e=e.parentElement){const c=getComputedStyle(e).backgroundColor;const p=parse(c);if(p.length<4||p[3]>0.5) return p.slice(0,3);}return [255,255,255];};
  const bad={};
  const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  while(tw.nextNode()){const t=tw.currentNode;if(!t.nodeValue.trim()) continue;const e=t.parentElement;const cs=getComputedStyle(e);
    if(cs.display==="none"||cs.visibility==="hidden"||e.closest('[hidden]')||!e.getClientRects().length) continue;
    const fg=parse(cs.color).slice(0,3),bg=bgOf(e);const a=lum(fg),b=lum(bg);const r=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    if(r<7){const k=cs.color+" / rgb("+bg.join(",")+") "+r.toFixed(2);bad[k]=(bad[k]||[]);if(bad[k].length<3) bad[k].push(e.tagName+"."+e.className+": "+t.nodeValue.trim().slice(0,30));}}
  return bad;
};
(async()=>{
  const b=await chromium.launch();
  let p=await b.newPage({viewport:{width:1920,height:1080},screen:{width:1920,height:1080}});
  const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await deverrouiller(p);
  await p.goto('file://'+file,{waitUntil:'networkidle'});
  // répondre à quelques exercices : un QCM juste, un faux, un champ faux deux fois
  // (page sans exercices, comme une ressource : contraste seulement, pas d'états juste/faux)
  const exercices=!!(await p.$('.card .opts'));
  if(exercices) await p.evaluate(()=>{
    const cards=[...document.querySelectorAll('.card')];
    let qcm=cards.filter(c=>c.querySelector('.opts'));
    qcm[0].querySelector('.opts button').click();
    qcm[1].querySelectorAll('.opts button')[1].click();
    qcm[2].querySelectorAll('.opts button')[2].click();
    const f=cards.filter(c=>c.querySelector('input.ans'));
    for(const c of f.slice(0,2)){const i=c.querySelector('input.ans');i.value='あ';c.querySelector('button.b').click();}
    const i=f[0].querySelector('input.ans');i.value='あ';f[0].querySelector('button.b').click();
  });
  await p.waitForTimeout(300);
  console.log('Contraste < 7:1 :',JSON.stringify(await p.evaluate(SCAN),null,1));
  if(exercices) await p.evaluate(()=>{const c=document.querySelector('.card.bad')||document.querySelector('.card.ok');c.closest('.drill').scrollIntoView();scrollBy(0,-80)});
  await p.screenshot({path:`/tmp/captures/${pre}-etats.png`});
  await p.addStyleTag({content:'html{filter:grayscale(1)}'});
  await p.screenshot({path:`/tmp/captures/${pre}-gris.png`});
  await p.close();
  // reflow 320 px, texte 200 %, espacement WCAG
  for(const [nom,vw,css] of [["320px",320,""],["texte200",1920,"html{font-size:237.5% !important}"],["espacement",1920,"*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}"]]){
    p=await b.newPage({viewport:{width:vw,height:1000},screen:{width:1920,height:1080}});
    await deverrouiller(p);
    await p.goto('file://'+file,{waitUntil:'networkidle'});
    if(css) await p.addStyleTag({content:css});
    await p.waitForTimeout(300);
    const r=await p.evaluate(()=>{const W=document.documentElement.clientWidth;const over=[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.right>W+1&&!e.closest('.tw,.heatwrap')&&getComputedStyle(e).position!=='fixed';}).slice(0,6).map(e=>e.tagName+'.'+e.className);
      const clip=[...document.querySelectorAll('button,.chip,.seg,nav a,.cell')].filter(e=>e.scrollHeight>e.clientHeight+2||e.scrollWidth>e.clientWidth+2).slice(0,6).map(e=>e.tagName+'.'+e.className+':'+e.textContent.slice(0,15));
      return {sw:document.documentElement.scrollWidth,W,over,clip};});
    console.log(nom,JSON.stringify(r));
    await p.screenshot({path:`/tmp/captures/${pre}-${nom}.png`});
    await p.close();
  }
  // dix affichages : [nom, fenêtre utile (largeur, hauteur), écran (px CSS), échelle, base]. Demi = moitié de la largeur de l'écran.
  const DIX=require('./affichages.cjs').AFFICHAGES;
  for(const [nom,w,h,sw,sh,echelle,base] of DIX){
    p=await b.newPage({viewport:{width:w,height:h},screen:{width:sw,height:sh},deviceScaleFactor:echelle,reducedMotion:'reduce'});
    p.on('pageerror',e=>errs.push(nom+' : '+e.message));
    await deverrouiller(p);
    // raccourcis clavier activés (désactivés par défaut, interrupteur du pied d'état) : la touche ? doit ouvrir l'aide
    await p.addInitScript(()=>{try{localStorage.setItem('japonais-clavier','oui');}catch(e){}});
    await p.goto('file://'+file,{waitUntil:'networkidle'});
    // zone utile = fenêtre moins la barre de thèmes collante et le pied d'état ; le plus haut exercice doit y tenir entier
    const r=await p.evaluate(()=>{const W=document.documentElement.clientWidth;const nav=document.querySelector('nav.bar');const pied=document.querySelector('.pied-etat');
      const barre=nav?nav.offsetHeight:0,utile=innerHeight-barre-(pied?pied.offsetHeight:0);
      const carte=Math.max(0,...[...document.querySelectorAll('.card')].map(c=>c.offsetHeight));
      return {base:getComputedStyle(document.documentElement).fontSize,debord:document.documentElement.scrollWidth-W,barre,utile,carteMax:carte,carte:carte<=utile?'tient':'TROP HAUTE'};});
    if(Math.abs(parseFloat(r.base)-base)>0.1) r.base+=' (ATTENDU '+(+base.toFixed(2))+'px)';
    // la touche ? n'agit pas dans un champ : on part du corps de la page, puis on attend que l'aide soit ouverte
    await p.evaluate(()=>{if(document.activeElement&&document.activeElement!==document.body) document.activeElement.blur();});
    await p.keyboard.press('Shift+Slash');
    await p.waitForFunction(()=>{const d=document.querySelector('dialog.aide-clavier');return d&&d.open;},null,{timeout:2000}).catch(async()=>{
      r.focus=await p.evaluate(()=>{const a=document.activeElement;return a?a.tagName+'.'+a.className:'';});});
    r.aide=await p.evaluate(()=>{const d=document.querySelector('dialog.aide-clavier');if(!d||!d.open) return 'absente';
      return d.scrollHeight>d.clientHeight+1?'DÉFILE ('+d.scrollHeight+' > '+d.clientHeight+' px)':'tient sans défiler';});
    console.log('Affichage '+nom,JSON.stringify(r));
    await p.close();
  }
  console.log('Erreurs :',errs);
  await b.close();
})();
