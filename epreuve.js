"use strict";

(() => {
  const {epreuves, breves, composer, mesures} = Composteur;
  const id = nom => document.getElementById(nom);
  const textes = Array.from(document.querySelectorAll("[data-en]"), e => [e,e.textContent]);
  const traductions = [
    "Every rabbit becomes king",
    "The kind magician comforts Jo",
    "The kind magician comforts Jo.",
    "Every rabbit becomes king and every robot goes mad"
  ];
  let en = false, choix = 0, montre = false, pari = null;
  let exclus = new Set();
  const tr = (fr,anglais) => en ? anglais : fr;
  const deux = i => String(i).padStart(2,"0");
  const cases = n => n + tr(" places"," slots");
  const hauteur = n => n + tr(n===1?" ligne":" lignes",n===1?" line":" lines");
  const affiche = (nom,s) => {id(nom).textContent=s};
  const visible = (nom,oui) => {id(nom).hidden=!oui};
  const vider = () => {exclus.clear(); id("suite").checked = false; pari = null; montre = false;};

  function phrase(s) {
    const debut=id("original");
    debut.replaceChildren();
    s.split(" ").forEach((mot,i) => {
      if(i) debut.append(" ");
      const m=document.createElement("span");
      const [a,b]=mot.split("|");
      m.append(a);
      if(b) {
        if(!exclus.has(i+1)) {
          const barre=document.createElement("span");
          barre.className="barre";
          barre.textContent="|";
          m.append(barre);
        }
        m.append(b);
      }
      debut.append(m);
    });
    affiche("traduction","The French text means “"+traductions[choix]+"”");
    visible("traduction",en);
  }

  function tirer(nom,w,plomb,ecart=-1) {
    const bloc=id(nom), regle=bloc.querySelector(".regle"), cadre=bloc.querySelector("pre");
    bloc.querySelector("h2").textContent=cases(w);
    regle.replaceChildren(...Array.from({length:w+1},()=>document.createElement("i")));
    cadre.replaceChildren();
    cadre.classList.toggle("attente",!plomb);
    if(plomb) {
      cadre.removeAttribute("aria-hidden");
      plomb.lignes.forEach((ligne,i)=>{
        if(i)cadre.append("\n");
        if(i!==ecart)cadre.append(ligne);
        else {
          const signe=document.createElement("span");
          signe.className="preuve";
          signe.textContent=ligne;
          cadre.append(signe);
        }
      });
    } else cadre.setAttribute("aria-hidden","true");
    bloc.querySelector("figcaption").textContent=plomb?hauteur(plomb.lignes.length):tr("À prédire","Your guess");
  }

  function retoucher(caseModifiee) {
    const haut=caseModifiee.getBoundingClientRect().top;
    pari=null;
    composerPage(true);
    // Un second appui au même endroit doit remettre la première coupure.
    const ecart=caseModifiee.getBoundingClientRect().top-haut;
    if(Math.abs(ecart)>.5)window.scrollBy(0,ecart);
    // Sur un grand écran, on peut déjà être au sommet de la page.
    const reste=haut-caseModifiee.getBoundingClientRect().top;
    if(reste>.5)id("cause").style.paddingBottom=reste+"px";
  }
  function marques() {
    const cible=id("marques");
    cible.replaceChildren();
    epreuves[choix][0].split(" ").forEach((mot,i)=>{
      if(!mot.includes("|")) return;
      const etiquette=document.createElement("label");
      const entree=document.createElement("input");
      entree.type="checkbox";
      entree.autocomplete="off";
      entree.checked=!exclus.has(i+1);
      const nom=document.createElement("span");
      nom.lang="fr";nom.textContent=mot;
      const voix=tr("Garder le repère du mot ","Keep the split mark in word ")+(i+1)+" · "+mot.replace("|","");
      entree.setAttribute("aria-label",voix);
      entree.onchange=()=>{
        if(entree.checked)exclus.delete(i+1);
        else exclus.add(i+1);
        retoucher(entree);
      };
      etiquette.append(entree,nom);
      cible.append(etiquette);
    });
  }

  function commentaire(a,b,w) {
    const dif=b.lignes.length-a.lignes.length;
    const justesse=pari===null?"":pari===Math.sign(dif)?tr("Bien vu. ","Right. "):tr("Regardez la coupe. ","Check the split. ");
    let cause="";
    if(!id("suite").checked && !exclus.size) {
      cause=[
        tr("« Chaque la- » tient tout juste. Le trait interdit alors « pin de- » à la ligne suivante. « pin devient » et « devient roi » demandent chacun onze places. « roi » descend seul.",
           "“Chaque la-” fits exactly. The hyphen rules out “pin de-” on the next line. Both “pin devient” and “devient roi” take eleven slots. That leaves “roi” on its own."),
        tr("À treize places, la nouvelle coupure de « magicien » change les trois lignes. « réconforte Jo » tient tout juste. Essayez maintenant avec un point final.",
           "At thirteen slots, splitting “magicien” changes all three lines. “réconforte Jo” just fits. Try adding a full stop next."),
        tr("À treize places, « réconforte Jo. » en demande quatorze. Le point repousse « Jo. » à la ligne suivante. Décochez seulement « ma|gicien ».",
           "At thirteen slots, “réconforte Jo.” takes fourteen. The full stop pushes “Jo.” to the next line. Untick only “ma|gicien”."),
        tr("Le même décalage se produit deux fois. Enlevez seulement la première barre. La retouche agit jusqu’au dernier mot.",
           "The same shift happens twice. Remove only the first mark. The change reaches the very last word.")
      ][choix];
    } else if(a.lignes.join("\n")===b.lignes.join("\n")) {
      cause=tr("La composition est maintenant identique des deux côtés, jusqu’à la dernière ligne.",
               "The two settings now match all the way to the last line.");
    } else {
      const stop=b.decisions.find(x=>!x.coupe);
      const paire=b.coupes.findIndex((n,i)=>n && i && b.coupes[i-1]);
      if(stop) cause=tr("À "+(w+1)+" places, « "+stop.essai+" » tiendrait à la ligne "+stop.ligne+". Le trait précédent interdit cette coupure.",
                         "At "+(w+1)+" slots, “"+stop.essai+"” would fit on line "+stop.ligne+". The previous hyphen rules it out.");
      else if(paire>0) cause=tr("À "+(w+1)+" places, les lignes "+paire+" et "+(paire+1)+" peuvent maintenant finir toutes deux par un trait.",
                                "At "+(w+1)+" slots, lines "+paire+" and "+(paire+1)+" can now both end in a hyphen.");
      else if(!b.coupes.some(Boolean)) cause=tr("À droite, tous les mots sont reportés entiers dès qu’ils ne tiennent plus.",
                                               "On the right, every word that does not fit moves intact to the next line.");
      else cause=tr("La première coupure utilisée à droite se trouve à la ligne ","The first split on the right is on line ")+(b.coupes.findIndex(Boolean)+1)+".";
    }
    const titre=justesse+hauteur(a.lignes.length)+" → "+hauteur(b.lignes.length);
    affiche("bilan",titre);
    affiche("cause",cause);
    return titre+". "+cause;
  }

  function composerPage(annoncer=false) {
    id("cause").style.removeProperty("padding-bottom");
    const [texte,w] = epreuves[choix];
    const suite=id("suite").checked;
    const a=composer(texte,w,[...exclus],suite);
    const b=montre?composer(texte,w+1,[...exclus],suite):null;
    id("presse").dataset.mesure=w;
    phrase(texte);
    affiche("indicatif", suite ?
      tr("Si un mot déborde, coupez au | dès que le début et le trait tiennent. Deux traits de suite sont permis.","If a word spills over, split at | whenever the first part and the hyphen fit. Consecutive hyphens are allowed."):
      tr("Si un mot déborde, coupez au | dès que le début et le trait tiennent. Pas deux traits de suite.","If a word spills over, split at | whenever the first part and the hyphen fit. No consecutive hyphens."));
    const diff=b?a.lignes.findIndex((l,i)=>l!==b.lignes[i]):-1;
    tirer("avant",w,a,diff);
    tirer("apres",w+1,b,diff);
    visible("pari",!montre);visible("voir",!montre);visible("decouvrir",!montre);visible("resultat",montre);
    affiche("exception",suite?
      tr("Avec la retouche choisie, deux lignes consécutives peuvent finir par un trait. Reportez le mot entier si la coupe ne tient pas.",
         "With this change, two consecutive lines may end in hyphens. If the split does not fit, move the whole word."):
      tr("Exception. Si la ligne précédente finit déjà par un trait, la coupure est interdite. Quand la coupe est impossible, reportez le mot entier.",
         "One exception. If the line above already ends in a hyphen, a split is forbidden. When no split is possible, move the whole word."));
    if(!montre){
      affiche("intro",tr("Ce titre fait "+hauteur(a.lignes.length)+". Ajoutons une place à chaque ligne.",
                         "This headline takes "+hauteur(a.lignes.length)+". Add one more slot per line."));
      affiche("annonce",annoncer?id("intro").textContent:"");
    } else {
      affiche("intro",diff<0?
        tr("On a ajouté une place par ligne. Les deux textes se composent de la même manière.",
           "One extra slot per line. The two layouts are identical."):
        tr("Repérez le premier changement à la ligne "+(diff+1)+", puis suivez les mots jusqu’au bout.",
           "Find the first change on line "+(diff+1)+", then follow the words to the end."));
      const resume=commentaire(a,b,w);
      affiche("annonce",annoncer?resume:"");
    }
    const autre=(choix+1)%epreuves.length;
    affiche("suivant",tr("Essayer · ","Try · ")+epreuves[autre][en?3:2]+" →");
  }

  function recommencer(focus=false) {
    vider();id("cas").value=String(choix);
    marques();composerPage(true);
    if(focus){
      id("cas").focus({preventScroll:true});
      id("cas").scrollIntoView({block:"start"});
    }
  }
  function ouvrir(pronostic) {
    pari=pronostic;montre=true;composerPage();
    id("bilan").focus({preventScroll:true});
    id("presse").scrollIntoView({block:"nearest"});
    if(id("bilan").getBoundingClientRect().bottom>innerHeight) id("bilan").scrollIntoView({block:"nearest"});
  }

  function lireBreve(){
    const n=Number(id("breve").value),w=Number(id("largeur").value);
    const a=composer(breves[n],w),b=composer(breves[n],w+1);
    const phrase=cases(w)+" · "+hauteur(a.lignes.length)+" → "+cases(w+1)+" · "+hauteur(b.lignes.length);
    affiche("difference",phrase);
    affiche("a",a.lignes.join("\n"));affiche("b",b.lignes.join("\n"));
    id("a").scrollLeft=id("b").scrollLeft=0;
    affiche("depart",cases(w)+" · "+hauteur(a.lignes.length));
    affiche("arrivee",cases(w+1)+" · "+hauteur(b.lignes.length));
    cadrer();
  }

  function cadrer(){
    if(!id("mesures").open)return;
    for(const cadre of [id("a"),id("b")]) {
      if(cadre.scrollWidth>cadre.clientWidth)cadre.tabIndex=0;
      else cadre.removeAttribute("tabindex");
    }
  }
  const bilan=mesures();
  function mesuresPage(){
    const compte=[0,0,0];
    for(const resultat of bilan) for(let i=1;i<resultat.length;i++) compte[1+Math.sign(resultat[i]-resultat[i-1])]++;
    affiche("totaux",tr("Sur 336 élargissements, "+compte[0]+" ont donné moins de lignes, "+compte[1]+" autant et "+compte[2]+" davantage.",
                       "Of 336 increases in width, "+compte[0]+" took fewer lines, "+compte[1]+" as many and "+compte[2]+" more."));
    lireBreve();
  }
  function langue() {
    en=location.hash==="#en";
    document.documentElement.lang=en?"en":"fr";
    document.title=tr("Une place de plus","One character wider")+" · PliQuartz";
    for(const [e,fr] of textes)e.textContent=tr(fr,e.dataset.en);
    affiche("locale",tr("English","Français"));
    const lien=id("locale");
    lien.lang=lien.hreflang=en?"fr":"en";lien.href=en?"#fr":"#en";
    id("paper").href=tr("ESSAI.txt","TRY.txt");
    id("preuve").href="https://github.com/PliQuartz/une-place-de-plus/blob/main/"+tr("PREUVE.md","PROOF.md");
    id("presse").setAttribute("aria-label",tr("Composition du titre","Headline layout"));
    id("cas").setAttribute("aria-label",tr("Texte à composer","Headline"));
    id("cas").replaceChildren(...epreuves.map((e,i)=>new Option(deux(i+1)+"  "+e[en?3:2],String(i))));
    id("cas").value=String(choix);
    marques();composerPage();mesuresPage();
  }
  id("cas").onchange=()=>{choix=Number(id("cas").value);recommencer()};
  id("suivant").onclick=()=>{choix=(choix+1)%epreuves.length;recommencer(true)};
  id("reset").onclick=()=>recommencer();
  for(const b of document.querySelectorAll("[data-bet]"))b.onclick=()=>ouvrir(Number(b.dataset.bet));
  id("voir").onclick=id("decouvrir").onclick=()=>ouvrir(null);
  id("suite").onchange=()=>retoucher(id("suite"));
  id("breve").replaceChildren(...breves.map((s,i)=>new Option(deux(i+1)+"  "+s.replaceAll("|","").split(" ").slice(0,3).join(" ")+"…",String(i))));
  id("largeur").replaceChildren(...Array.from({length:28},(_,i)=>new Option((i+12)+" → "+(i+13),String(i+12))));
  id("breve").onchange=lireBreve;
  id("largeur").onchange=lireBreve;
  id("mesures").addEventListener("toggle",cadrer);
  window.addEventListener("resize",()=>{
    id("cause").style.removeProperty("padding-bottom");
    cadrer();
  });
  window.addEventListener("hashchange",langue);
  window.addEventListener("pageshow",()=>{id("cas").value=String(choix);lireBreve()});
  langue();
  visible("atelier",true);visible("mesures",true);
})();
