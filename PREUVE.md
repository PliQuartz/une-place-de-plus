# Pourquoi la colonne grandit

[Refaire les quatre mots](README.md) · [Exercice séparé](ESSAI.txt)

On mesure le **nombre de lignes** d’un paragraphe aligné à gauche. La différence vaut la hauteur à la plus grande largeur moins la hauteur à la plus petite. Une valeur positive correspond à une ligne ou plusieurs de plus.

## 1. Sur les textes écrits avant l’essai

Les [douze brèves](breves.txt) contiennent 385 mots et 111 repères choisis à la main. Une ligne du fichier forme un paragraphe. Les lettres accentuées précomposées, les signes de ponctuation attachés au mot et les espaces intérieurs comptent pour un caractère. Aucun mot ne dépasse douze caractères. Chaque mot porte au plus un repère. Dans la règle alternée, si le mot entier ne tient pas, la coupe est obligatoire quand son début suivi du trait tient et que la ligne précédente ne se termine pas déjà par un trait. Le repère disparaît, sauf si la coupe est retenue, auquel cas un trait termine la ligne. Les espaces entre deux lignes disparaissent.

Chaque brève passe par les 29 largeurs entières de 12 à 40. Les [348 dispositions par règle](mesures.csv) donnent 12 × 28 = 336 comparaisons de largeurs voisines. Chaque disposition intermédiaire participe à deux comparaisons.

| Règle | −3 lignes | −2 | −1 | Même hauteur | Hausse |
|---|---:|---:|---:|---:|---:|
| `alterne`, aller au plus loin sans deux fins coupées de suite | 0 | 22 | 107 | 207 | 0 |
| `libre`, aller au plus loin, coupes successives admises | 2 | 18 | 109 | 207 | 0 |
| `entier`, aller au plus loin entre mots entiers | 5 | 16 | 103 | 212 | 0 |
| `minimum`, chercher une hauteur minimale sans deux fins coupées de suite | 0 | 21 | 110 | 205 | 0 |

La première prévision, au moins une hausse en mode `alterne`, est réfutée sur ces textes. Sur la première brève, passer de 12 à 13 fait descendre le nombre de lignes de 18 à 17. Un conseil général de rétrécir la colonne pour gagner une ligne échouerait dès cet essai.

**Pourquoi ces témoins ?** Avec `minimum`, on autorise chaque arrêt à un espace ou à une coupe permise, même si une fin plus lointaine tient. Parmi les compositions les plus courtes, on préfère celles qui coupent le moins de mots, puis les premières lignes les plus remplies. Toute disposition étroite reste admissible quand la colonne s’élargit. Pour `libre` et `entier`, les fins autorisées ne dépendent pas de la ligne précédente. Après une ligne, la colonne plus large atteint au moins le même endroit dans le texte. Si elle a déjà atteint ce point après plusieurs lignes, elle peut encore atteindre la prochaine fin de la colonne étroite, ou l’a déjà dépassée. Le segment à composer est de longueur inférieure ou égale et le coût du trait à cette fin est identique. Par récurrence, elle termine au moins aussi tôt. Avec `alterne`, la fin visée peut devenir interdite.

## 2. Une autre épreuve sur des mots abstraits

Les largeurs **9 et 10** et les longueurs de 1 à 24 mots ont été fixées avant le calcul, séparément des brèves. Ici chaque mot a de 2 à 9 lettres. Il est entier ou porte une seule coupe possible avec au moins deux lettres de chaque côté. On distingue 8 longueurs sans repère et 1 + 2 + 3 + 4 + 5 + 6 = 21 formes avec repère. Ainsi `2|3` représente un mot de cinq lettres dont la coupe est permise après la deuxième. Les 29 formes ont chacune le même poids dans le décompte. Un repère inutilisé distingue encore deux entrées.

À quatre mots, 27 des 29⁴ = 707 281 suites donnent une hausse. Aucune suite plus courte n’en donne. Le paragraphe « Chaque lapin devient roi » traduit la suite `6 2|3 2|5 3`. Le choix des mots suit le calcul. Ce dénombrement ne permet pas d’estimer une fréquence dans les textes usuels.

| Nombre de mots | Hausse maximale en lignes |
|---|---:|
| 1 à 3 | 0 |
| 4 à 8 | 1 |
| 9 à 13 | 2 |
| 14 à 18 | 3 |
| 19 à 23 | 4 |
| 24 | 5 |

J’attendais au plus une ligne de plus sur cet ensemble. La deuxième prévision tombe dès neuf mots. [Tous les effectifs](repartition.csv) donnent pour chaque longueur et chaque différence présente le nombre entier de suites. Les lire comme texte pour conserver les grands entiers.

## 3. Une borne exacte, déduite après le relevé

Pour les mêmes 29 formes et les largeurs 9 et 10, le plus grand surcoût pour `n` mots vaut **la partie entière de (n + 1) / 5**. Voici une construction et un certificat fini pour la borne supérieure. La preuve porte sur la règle locale `alterne`.

### Atteindre la borne

À la phrase de quatre mots, ajoutons autant de fois que voulu les cinq mots `et chaque ro|bot de|vient fou`. Après le premier ajout, on lit

```text
123456789      1234567890
Chaque         Chaque la-
lapin de-      pin
vient roi      devient
et chaque      roi et
robot de-      chaque ro-
vient fou      bot
               devient
               fou
```

Après `roi` comme après `fou`, la dernière ligne étroite occupe 9 places et suit une ligne coupée. La dernière ligne large occupe 3 places et suit une ligne entière. À gauche, `et` commence une nouvelle ligne. À droite, il suit le dernier mot sur la même ligne après un espace. Chaque ajout ouvre donc trois lignes à gauche et quatre à droite, puis ramène exactement les mêmes conditions.

Avec `k` groupes, il y a `5k − 1` mots, `3k` lignes à gauche et `4k` à droite. Retirer le seul repère de `la|pin` à dix places suffit à retrouver la composition étroite, car la ligne `et chaque` occupe neuf places et laisse trop peu de place pour `ro-`. À deux groupes, retirer à la place le repère de `ro|bot` laisse sept lignes.

Pour obtenir les quatre longueurs suivantes sans changer le surcoût, ajouter de un à quatre mots entiers de neuf lettres. Chacun ouvre une ligne des deux côtés. Pour les longueurs de un à trois mots, autant de mots entiers de neuf lettres donnent l’égalité.

### Écarter toute hausse supérieure

Un état retient pour chaque largeur deux nombres, la place déjà utilisée sur la ligne ouverte et un bit qui vaut 1 si la ligne précédente finit par une coupe. Le départ a quatre zéros. Après chaque mot la ligne ouverte contient au moins deux lettres. Un seul espace précède le prochain mot s’il tient sur cette ligne. Aucun autre détail du passé ne modifie les choix possibles.

Pour ajouter un mot, chaque colonne applique l’une des trois opérations suivantes.

1. Le mot tient entier. Augmenter la place occupée, conserver le bit.
2. Le mot ne tient pas, mais le préfixe suivi d’un trait tient, avec un repère autorisé et le bit à zéro. Ouvrir une ligne contenant la fin du mot et passer le bit à 1.
3. Sinon ouvrir une ligne contenant le mot entier et remettre le bit à zéro.

Au premier mot, les deux colonnes commencent ensemble. Pour une transition de `s` à `t`, appelons `d` la variation de l’écart de hauteur. Elle vaut −1, 0 ou 1 selon les lignes ouvertes. Le fichier [potentiel.csv](potentiel.csv) propose un entier `P` pour chacun des 146 états, départ compris. Les trois conditions contrôlées sont

```text
P(départ) = 0
P(s) ≤ 1                                  pour tout état s
P(t) ≥ P(s) + 5d − 1                      pour chacun des 29 ajouts à s
```

Le contrôle exige aussi que chaque destination figure dans le fichier. En additionnant la dernière inégalité pour les `n` mots d’un texte, les valeurs intermédiaires s’annulent. Il reste `5 × différence − n ≤ P(final) ≤ 1`. La différence est entière, ce qui donne la borne annoncée. Cette vérification de fermeture permet de conclure au-delà des 24 longueurs mesurées sans supposer que la suite des maxima se prolonge.

**Comment vérifier les nombres ?** [portee.py](portee.py) propage les effectifs des préfixes par état et par différence. Pour proposer les valeurs de `P`, il conserve la plus grande valeur rencontrée de `5 × différence − longueur` par état jusqu’à stabilité. La colonne `temoin` fournit un préfixe réalisant chaque valeur. La ligne de départ a un témoin vide.

[verifier.py](verifier.py) n’importe aucun des deux programmes de calcul. Il traduit les préfixes en mots de lettres identiques, cherche les fins admissibles dans le texte, recompose chaque préfixe puis chacun de ses 29 prolongements et vérifie les 4 234 transitions. À rebours, il compte les suffixes de 1 à 24 mots à partir de chaque état. Au départ, les effectifs retrouvés doivent coïncider avec les 223 lignes de données du CSV et totaliser 29ⁿ à chaque longueur. Pour les brèves, il calcule le minimum en explorant toutes les suites possibles après une ligne, deux lignes, et ainsi de suite jusqu’à épuiser le texte.

## 4. Faut-il retirer la première coupure ?

Ce contrôle est **exploratoire**. Il a été décidé après avoir constaté quatre écarts au minimum dans les brèves et examiné le premier, la brève 2 à 23 places. On supprime seulement le premier repère effectivement utilisé, dans cette seule occurrence, puis on recompose à largeur constante. Cette règle de sélection peut viser une autre coupure que celle qui changerait en élargissant. Le [relevé des retraits](retraits.csv) numérote les mots depuis 1. Le numéro 0 signifie qu’aucun mot n’était coupé.

Sur 348 dispositions, 53 ne comportent aucune coupe. Parmi les 295 restantes, 4 gagnent une ligne, 266 gardent leur hauteur et 25 prennent une ligne de plus. Les quatre gains rejoignent le minimum. À largeur 23, renoncer à `mi-` dans `mi|nuscule` fait passer la brève 2 de dix à neuf lignes. À largeur 16, enlever la première coupe de la brève 1 fait passer de treize à quatorze.

**Un geste réversible.** Conserver l’original, essayer une coupure de moins et regarder la dernière ligne. La comparaison porte sur des textes fictifs, un choix manuel de repères et une chasse fixe. Elle ne mesure ni la pratique d’un lecteur, ni la fréquence d’un problème dans un corpus représentatif.

## Vérifier une autre phrase

Ouvrez Python depuis ce dossier avec `python -B -X utf8`. Remplacez la phrase et la largeur pour contrôler votre relevé sur papier. Utilisez des lettres précomposées, des points ou des virgules, un espace entre mots et au plus un `|` par mot, en laissant au moins deux lettres de chaque côté. Chaque mot entier doit tenir dans la largeur choisie.

```python
from composer import composer
lignes, coupes = composer("Chaque la|pin de|vient roi", 10)
print(*lignes, sep="\n")
```

La liste `coupes` indique pour chaque ligne le rang du mot coupé à sa fin, ou 0 si elle finit par un mot entier. Pour retirer seulement le repère du deuxième mot, ajoutez `ignorer={2}` aux arguments de `composer`.

## Refaire les fichiers

Depuis le dossier, les commandes suivantes écrivent chaque tableau sur la sortie standard. Le contrôle final compare les données fournies après normalisation des fins de ligne. Aucune installation supplémentaire avec Python 3.10 ou plus récent.

```text
python -B -X utf8 composer.py --csv
python -B -X utf8 composer.py --retraits
python -B -X utf8 portee.py --csv
python -B -X utf8 portee.py --certificat
python -B -X utf8 verifier.py --reproduire
```
