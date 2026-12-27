// SPDX-FileCopyrightText: 2026 FredericCJ
// SPDX-License-Identifier: MPL-2.0

/* Vue « S'entraîner » (l'ancien mur) : exercices mélangés, filtrés par thème, type et nombre ; série ciblée depuis la carte
   de maîtrise ; révision des erreurs. Chaque choix de filtres garde sa série : en changer, réviser ou cibler ne perd rien. */
import {$,bouton} from "../dom.js";
import {creerSerie} from "../../moteur/serie.js";

const NOMBRES=[10,20,40,60];

/* racine : #vue-entrainement ; nombre : {lire(), choisir(n)}, mémorisé par la page ; creerVue : comme dans panneau.js ;
   suitesDe(vue, sorte) : actions du bilan, sorte = "libre", "cible" ou "revision". */
export function creerEntrainement({moteur,textes,racine,titre,nombre,nomCase,creerVue,suitesDe}){
  const {N,TX,tx,rb}=moteur,{T}=textes;
  const hote=racine.querySelector(".serie-tout"),[sTheme,sType,sNombre]=racine.querySelectorAll(".filtres select");
  const option=(s,v,nom)=>{const o=$("option");o.value=v;o.textContent=nom;s.append(o);};
  option(sTheme,"all",TX.tous);N.themes.filter(t=>t.mur!==false).forEach(t=>option(sTheme,t.id,t.nom));
  ["all","ecrire","qcm","nuance"].forEach((m,i)=>option(sType,m,TX.modes[i]));
  [...new Set(NOMBRES.concat(+N.page.mur||40))].sort((a,b)=>a-b).forEach(n=>option(sNombre,n,String(n)));
  sNombre.value=String(nombre.lire());
  if(!sNombre.value) sNombre.value=String(N.page.mur||40);

  const gardees=new Map(); // clé → {vue, sorte}
  let cle="",libre="";
  const cleLibre=()=>[sTheme.value,sType.value,sNombre.value].join("|");

  function fabriquer(k,sorte,reglerSerie,annonce){
    const serie=creerSerie(moteur,{theme:sorte==="libre"?sTheme.value:"all",n:+sNombre.value,mode:sorte==="libre"?sType.value:"all"});
    reglerSerie(serie);
    const g={sorte,vue:null};
    g.vue=creerVue(serie,{titre:sorte==="cible"?T.titreCible:sorte==="revision"?T.titreRevision:titre,annonce,suites:()=>suitesDe(g.vue,sorte)});
    if(sorte!=="libre"){const r=bouton("b quiet",T.revenir);r.addEventListener("click",()=>revenir({focus:true}));g.vue.bandeau.append(r);}
    gardees.set(k,g);
    return g;
  }
  function montrer(k,{focus=false}={}){
    cle=k;const g=gardees.get(k);
    racine.dataset.sorte=g.sorte;
    if(hote.firstElementChild!==g.vue.el) hote.replaceChildren(g.vue.el);
    if(focus) g.vue.aller(g.vue.auBilan?g.vue.total:g.vue.index);else g.vue.rendre();
  }
  function revenir({focus=false}={}){
    libre=cleLibre();
    if(!gardees.has(libre)) fabriquer(libre,"libre",()=>{});
    montrer(libre,{focus});
  }
  [sTheme,sType,sNombre].forEach(s=>s.addEventListener("change",()=>{if(s===sNombre) nombre.choisir(+s.value);revenir();}));

  return {
    revenir,
    // première ouverture : la série des filtres ; ensuite : celle qu'on avait laissée
    entrer(){if(!cle||!gardees.has(cle)) revenir();else montrer(cle);},
    cibler(c,{focus=true}={}){ // case « ligne|colonne » de la carte de maîtrise
      const k="cible:"+c,[a,b]=c.split("|"),g=gardees.get(k);
      if(!g||g.vue.finie) fabriquer(k,"cible",s=>{s.cible=c;},"<b>"+rb(nomCase(N.carte.lignes,a))+"</b>, "+rb(nomCase(N.carte.colonnes,b)));
      montrer(k,{focus});
    },
    // erreurs à revoir : reprend la révision commencée si elle contient tout ce qui est à revoir, sinon la refait
    reviser(sk,{focus=true}={}){
      const g=gardees.get("revision");
      if(!g||g.vue.finie||!g.vue.commencee||sk.some(k=>!g.vue.serie.exercices.some(e=>e.skill===k)))
        fabriquer("revision","revision",s=>{s.revision=true;},tx("revision",{n:sk.length,s:sk.length>1?"s":""}));
      montrer("revision",{focus});
      return gardees.get("revision").vue.total;
    },
    // filtre de thème suivant ou précédent (]s, [s) ; renvoie son nom, ou null au bout
    filtrer(dir){
      const i=sTheme.selectedIndex+dir;if(i<0||i>=sTheme.options.length) return null;
      sTheme.selectedIndex=i;revenir({focus:true});return sTheme.options[i].textContent;
    },
    get vueActive(){const g=gardees.get(cle);return g?g.vue:null;},
    get sorte(){return cle?gardees.get(cle).sorte:"";},
    vues:()=>[...gardees.values()].map(g=>g.vue),
    vider(){gardees.clear();cle="";hote.replaceChildren();}
  };
}
