"use strict";
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {composer, epreuves, breves, mesures} = require("./composition.js");

const lire = nom => fs.readFileSync(path.join(__dirname, nom), "utf8").trimEnd().split(/\r?\n/);
const texte = epreuves[0][0];

test("Le lapin, deux traits possibles et une seule place de plus", () => {
  const court = ["Chaque", "lapin de-", "vient roi"];
  assert.deepEqual(composer(texte, 9).lignes, court);
  assert.deepEqual(composer(texte, 10).lignes, ["Chaque la-", "pin", "devient", "roi"]);
  assert.deepEqual(composer(texte, 10).decisions, [
    {numero: 2, ligne: 1, essai: "Chaque la-", coupe: true},
    {numero: 3, ligne: 2, essai: "pin de-", coupe: false}
  ]);
  assert.deepEqual(composer(texte, 10, [2]).lignes, court);
  assert.deepEqual(composer(texte, 10, [2,3]).lignes, ["Chaque", "lapin", "devient", "roi"]);
  assert.deepEqual(composer(texte, 10, [], true).lignes, ["Chaque la-", "pin de-", "vient roi"]);
});

test("Le point et les deux suppressions de l’exercice papier", () => {
  const a = epreuves[1][0], b = epreuves[2][0];
  assert.deepEqual(composer(a, 12).lignes, ["Le gentil","magicien ré-","conforte Jo"]);
  assert.deepEqual(composer(a, 13).lignes, ["Le gentil ma-","gicien","réconforte Jo"]);
  assert.deepEqual(composer(b, 12).lignes, ["Le gentil","magicien ré-","conforte Jo."]);
  assert.deepEqual(composer(b, 13).lignes, ["Le gentil ma-","gicien","réconforte","Jo."]);
  assert.deepEqual(composer(b, 13, [3]).lignes, composer(b, 12).lignes);
  assert.deepEqual(composer(b, 13, [4]).lignes, composer(b, 13).lignes);
});

test("La seconde coupure du robot dépend de la première", () => {
  const s = epreuves[3][0];
  assert.equal(composer(s, 9).lignes.length, 6);
  assert.equal(composer(s, 10).lignes.length, 8);
  assert.deepEqual(composer(s, 10, [2]).lignes, composer(s, 9).lignes);
});

test("Les douze brèves et leurs 348 hauteurs concordent avec les mesures", () => {
  assert.deepEqual(breves, lire("breves.txt"));
  const lignes = lire("mesures.csv").slice(1);
  assert.equal(lignes.length, 348);
  const bilan = mesures();
  for (const ligne of lignes) {
    const [numero, largeur, hauteur] = ligne.split(",").map(Number);
    assert.equal(bilan[numero-1][largeur-12], hauteur);
  }
  const compte = [0,0,0];
  for (const hauteurs of bilan) {
    for (let i = 1; i < hauteurs.length; i++) compte[1+Math.sign(hauteurs[i]-hauteurs[i-1])]++;
  }
  assert.deepEqual(compte, [129,207,0]);
});

test("Conservation du texte sous tous les réglages des quatre exemples", () => {
  let essais = 0;
  for (const [original, depart] of epreuves) {
    const reperes = original.split(" ").flatMap((m,i) => m.includes("|") ? [i+1] : []);
    for (let choix=0; choix<2**reperes.length; choix++) {
      const omis = reperes.filter((n,i) => choix & (1<<i));
      for (const suite of [false,true]) for (const w of [depart,depart+1]) {
        const {lignes,coupes} = composer(original,w,omis,suite);
        assert.equal(lignes.join(" ").replaceAll("- ", ""), original.replaceAll("|", ""));
        for (let i=0; i<lignes.length; i++) {
          assert.ok(lignes[i].length>0 && lignes[i].length<=w);
          assert.equal(lignes[i],lignes[i].trim());
          assert.equal(lignes[i].endsWith("-"), !!coupes[i]);
          assert.ok(!omis.includes(coupes[i]));
          if (!suite && i) assert.ok(!coupes[i] || !coupes[i-1]);
        }
        essais++;
      }
    }
  }
  assert.equal(essais,112);
});
