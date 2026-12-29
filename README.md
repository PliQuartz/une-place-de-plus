# Une place de plus

[**Composer le titre**](https://pliquartz.github.io/une-place-de-plus/) · [Try it in English](https://pliquartz.github.io/une-place-de-plus/#en) · [Télécharger le ZIP](https://github.com/PliQuartz/une-place-de-plus/releases/download/v1.0.0/une-place-de-plus-1.0.0.zip)

Il reste trois lignes pour un titre dans votre fanzine à chasse fixe. Vous pouvez élargir la colonne d’un caractère. **Le titre tiendra-t-il mieux ?** Pour essayer sans voir le résultat, commencez par [la feuille au crayon](ESSAI.txt).

[Try it without answers](TRY.txt) · [English guide](README.en.md) · [Proof and checks](PROOF.md)

Dans l’atelier, choisissez le nombre de lignes ou touchez le **?** pour voir le résultat. Décochez un seul repère, puis observez les deux colonnes. Pour travailler sans connexion, décompressez le dossier entier et ouvrez [index.html](index.html). Le navigateur fait les calculs sur place.

## Quatre mots à composer

```text
Chaque la|pin de|vient roi
```

Les lettres, les espaces entre mots et le trait de coupure coûtent chacun une place. Le signe `|` n’en coûte aucune. Gardez un mot entier s’il tient. Sinon, comptez le début du mot jusqu’au repère, l’espace qui le précède et le trait de coupure. Si le tout tient, coupez à cet endroit, même sur la première ligne. Une seule exception, la ligne précédente finit déjà par un trait. Après une coupe, placez la fin du mot au début de la ligne suivante. Si le mot ne tient pas et ne peut pas être coupé, reportez-le entier. Aucun blanc en début ou en fin de ligne.

Prédisez la hauteur, puis comparez votre composition à ces deux colonnes. Les chiffres servent de règle.

```text
123456789      1234567890
Chaque         Chaque la-
lapin de-      pin
vient roi      devient
               roi
```

**La place supplémentaire permet de couper « lapin ».** Ce choix interdit de finir la ligne suivante par `pin de-`, bien que ces sept caractères tiennent. `pin devient` en demande onze. Le mot « devient » descend donc tout entier. `devient roi` en demande onze aussi. « roi » reste seul.

À dix places, effacez seulement le repère de `la|pin`. Vous retrouvez les trois lignes de gauche. Effacer les deux repères donne quatre lignes. Si une ligne déborde après une retouche, revenez à la première coupure qui a changé. Essayez de la retirer, puis comparez les deux fins de paragraphe.

## Jusqu’où va le résultat ?

Notre hypothèse était d’observer au moins une hausse sur [douze brèves](breves.txt) écrites avant les mesures. **Aucune sur 336 élargissements** de 12 à 40 places. La hauteur baisse 129 fois et reste identique 207 fois. Les quatre mots ci-dessus ont été construits après cette mesure, à partir d’une seconde expérience sur des longueurs de mots.

L’exemple peut se répéter. Ajoutez ` et chaque ro|bot de|vient fou` à la phrase. Vous obtenez six lignes à neuf places et huit à dix. La [preuve](PREUVE.md) donne la limite exacte dans ce modèle et les résultats des témoins. Sur les brèves, retirer la première coupure utilisée à largeur constante gagne une ligne 4 fois et en coûte une 25 fois. C’est un essai à comparer avec l’original.

Ce modèle utilise des caractères de même largeur et des repères manuels. Il ne décrit aucun logiciel particulier. La hauteur ne mesure ni le confort de lecture ni la qualité typographique.

## Vérifier hors ligne

Depuis ce dossier, avec Python 3.10 ou ultérieur et sa bibliothèque standard. Les commandes lisent les fichiers sans les modifier. L’option `-X utf8` conserve les accents quand le terminal attend de l’UTF-8.

Si vous recopiez les phrases, enregistrez-les en UTF-8 et gardez les accents précomposés. Si votre éditeur sépare le `e` de son accent dans `é`, utilisez `import unicodedata` puis `unicodedata.normalize("NFC", texte)` en Python avant la composition.

```text
python -B -X utf8 composer.py
python -B -X utf8 portee.py
python -B -X utf8 verifier.py --reproduire
```

[Composer les textes](composer.py) · [Compter les suites](portee.py) · [Vérifier indépendamment](verifier.py) · [Lire les mesures](mesures.csv)

**English result.** The first break prevents the next one. Four words take three lines at width 9 and four at width 10. Removing just the first break opportunity restores three lines. The fixed set of twelve short texts produced zero increases in 336 comparisons. The four-word example was constructed afterwards. Results apply to this fixed-width rule only.

Le [moteur du navigateur](composition.js) est aussi utilisable avec Node.js 20 ou ultérieur, sans dépendance. La commande `node --test composition.test.cjs` vérifie les quatre titres, les douze brèves et leurs mesures. Ni Python ni Node.js ne sont nécessaires pour essayer la page.

[Signaler un écart](https://github.com/PliQuartz/une-place-de-plus/issues) en indiquant le texte choisi, les deux largeurs, les options cochées et les lignes attendues. Pour un problème d’affichage, précisez le navigateur et la taille de la fenêtre.

PliQuartz · Textes fictifs, données, dessins et programmes créés pour cette expérience · [Licence MIT](LICENSE)
