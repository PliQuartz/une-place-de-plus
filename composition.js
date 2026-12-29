"use strict";

/* Une case par lettre précomposée, espace ou trait imprimé.
   Les textes de cet atelier ont au plus un repère par mot. */
const Composteur = (() => {
  const lapin = "Chaque la|pin de|vient roi";
  const magie = "Le gentil ma|gicien ré|conforte Jo";
  const epreuves = [
    [lapin, 9, "Le lapin", "The rabbit"],
    [magie, 12, "Le magicien", "The magician"],
    [magie + ".", 12, "Avec le point", "With a full stop"],
    [lapin + " et chaque ro|bot de|vient fou", 9, "Le robot", "The robot"]
  ];
  // Copie de breves.txt pour que l’épreuve fonctionne aussi hors ligne.
  const breves = [
    "Au pe|tit matin, la grande pen|dule de la gare a rendu trois mi|nutes au vil|lage. Le premier train les a aus|sitôt em|portées. Depuis, les voya|geurs at|tendent en si|lence une se|conde li|vraison.",
    "La nuit, le kiosque du port de|vient une cabane de lec|ture. Un mi|nuscule phare élec|trique ba|laie les pages ou|vertes. Tous les ro|mans re|partent au pe|tit jour avec du sable entre les cha|pitres.",
    "La der|nière bou|tique de la rue ne vend que des boutons dé|pareillés. Pour for|mer une paire, les clients feuil|lettent le ca|talogue des man|teaux per|dus. Deux manches ont re|trouvé leur fa|mille sa|medi.",
    "Deux pa|rapluies aban|donnés se sont re|trouvés sur le banc des objets trou|vés. Le grand noir abrite le pe|tit jaune. La di|rection re|commande de les re|prendre en|semble avant les pro|chaines averses.",
    "Le toit de la halle se couvre de lettres en car|ton. Chaque soir, le vent re|compose une an|nonce dif|férente. Hier la bou|langerie of|frait trois tartes contre un pe|tit nuage en par|fait état.",
    "Un fac|teur en re|traite a confié sa bi|cyclette au mu|sée des voyages im|mobiles. La roue avant tourne sur place. Chaque tour dé|clenche une son|nette et fait avan|cer le pay|sage peint sur le mur.",
    "Dans la cour du ci|néma, le pe|tit or|chestre ré|pète à voix basse. Les spec|tateurs en re|tard en|tendent le film à tra|vers la porte. Une chaise vide reçoit chaque soir les bravos de la foule.",
    "Les voi|liers de pa|pier re|viennent ce di|manche sur le bassin de la place. Une en|veloppe de la poste vient de fran|chir la ligne en tête. Son capi|taine de|mandait une ré|ponse par re|tour du cour|rier.",
    "La bi|bliothèque a rou|vert son rayon des fins heu|reuses. Les lec|teurs peuvent y em|prunter un der|nier cha|pitre pour ter|miner le livre de leur choix. Le rè|glement pré|voit un re|tour sous quinzaine.",
    "Un mar|chand de cou|leurs dé|balle ses pots à la lu|mière des vi|trines. Faute de so|leil, il échange le bleu du matin contre un peu de jaune. Les deux éti|quettes passent la nuit dans sa poche.",
    "La vieille im|primerie du quai prête ses ca|ractères pour le bal du port. Les vir|gules dansent par deux, les pa|renthèses restent en couple et les points de sus|pension ne veulent plus ren|trer.",
    "Au fond du jar|din, une mi|nuscule ca|ravane ac|cueille les bagages sans des|tination. On y trouve un pan|talon à poches, trois va|lises pleines de billets et le dé|part du pro|chain voyage."
  ];

  function composer(texte, largeur, ignorer = [], suite = false) {
    const lignes = [], coupes = [], decisions = [];
    let ligne = "";
    const mots = texte.split(" ");
    for (let index = 0; index < mots.length; index++) {
      const numero = index + 1;
      const [debut, fin] = mots[index].split("|");
      const mot = debut + (fin || "");
      const prefixe = ligne ? ligne + " " : "";
      if (mot.length > largeur) throw new RangeError(mot);
      if (prefixe.length + mot.length <= largeur) {
        ligne = prefixe + mot;
        continue;
      }
      const possible = fin && !ignorer.includes(numero);
      const tient = possible && prefixe.length + debut.length + 1 <= largeur;
      const bloque = !suite && lignes.length && coupes[lignes.length - 1] !== 0;
      const couper = tient && !bloque;
      if (tient) decisions.push({numero, ligne: lignes.length + 1,
        essai: prefixe + debut + "-", coupe: !!couper});
      lignes.push(couper ? prefixe + debut + "-" : ligne);
      coupes.push(couper ? numero : 0);
      ligne = couper ? fin : mot;
    }
    return {lignes: [...lignes, ligne], coupes: [...coupes, 0], decisions};
  }

  function mesures() {
    const bilan = [];
    for (const texte of breves) {
      const compte = [];
      for (let largeur = 12; largeur <= 40; largeur++) {
        compte.push(composer(texte, largeur).lignes.length);
      }
      bilan.push(compte);
    }
    return bilan;
  }

  return {composer, epreuves, breves, mesures};
})();

if (typeof module !== "undefined" && module.exports) module.exports = Composteur;
