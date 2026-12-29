"""Mots abstraits de 2 à 9 lettres, largeurs 9 et 10. Python 3.10+."""
from collections import defaultdict
from csv import writer
import sys

MOTS = tuple((n, p) for n in range(2, 10) for p in [0, *range(2, n-1)])
DEPART = (0, False, 0, False)


def avancer(n, coupe, longueur, prefixe, largeur):
    place = n + int(n>0)
    if place + longueur <= largeur:
        return place+longueur, coupe, 0
    if prefixe and not coupe and place+prefixe+1 <= largeur:
        return longueur-prefixe, True, 1
    return longueur, False, 1


def transition(etat, mot):
    a, h, b, k = etat
    x, i, ajout9 = avancer(a, h, *mot, 9)
    y, j, ajout10 = avancer(b, k, *mot, 10)
    return (x,i,y,j), ajout10-ajout9


def resumer():
    assert len(MOTS)==len(set(MOTS))==29
    # Par état, garder les multiplicités de chaque différence et un chemin
    # maximal. À égalité, préférer peu de lettres, puis peu de repères.
    chemins = {DEPART:(0,0,0,())}
    poids = {DEPART:{0:1}}
    for taille in range(1,25):
        nouveaux = {}
        totaux = defaultdict(lambda:defaultdict(int))
        for etat,(oppose,lettres,traits,temoin) in chemins.items():
            for mot in MOTS:
                apres, cout = transition(etat, mot)
                option = (oppose-cout, lettres+mot[0], traits+int(mot[1]>0), temoin+(mot,))
                if apres not in nouveaux or option < nouveaux[apres]:
                    nouveaux[apres] = option
                dest = totaux[apres]
                for ecart,nombre in poids[etat].items():
                    dest[ecart+cout] += nombre
        chemins, poids = nouveaux, totaux
        distribution = defaultdict(int)
        for etat in poids:
            assert max(poids[etat]) == -chemins[etat][0]
            for d,n in poids[etat].items():
                distribution[d] += n
        assert sum(distribution.values()) == 29**taille
        temoin = min(chemins.values())[-1]
        yield taille, distribution, temoin, len(chemins)


def forme(m):
    n,p = m
    return str(n) if not p else str(p)+"|"+str(n-p)


def potentiel():
    """Prolongement après le relevé. Étiquette proposée pour chaque état.
    On garde un mot témoin pour chaque pas du chemin qui donne l'étiquette."""
    p = {DEPART:(0,())}
    for _ in range(24):
        avant = p.copy()
        for etat, (v, exemple) in sorted(avant.items()):
            for m in MOTS:
                suivant, cout = transition(etat, m)
                candidat = v + 5*cout - 1
                if suivant not in p or candidat > p[suivant][0]:
                    p[suivant] = (candidat, exemple+(m,))
        if p == avant:
            return p
    raise AssertionError("Pas de certificat stable dans la borne fixée")


def certificat():
    yield ("place9","coupe9","place10","coupe10","P","temoin")
    for (a, h, b, k), (v, exemple) in sorted(potentiel().items()):
        yield a, int(h), b, int(k), v, " ".join(map(forme, exemple))


def repartition():
    yield ("mots","difference","nombre")
    for n,dist,_,_ in resumer():
        for d in sorted(dist):
            yield n,d,dist[d]


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Exécuter sans -O.")
    if sys.argv[1:] in (["--csv"], ["--certificat"]):
        donnees = repartition() if sys.argv[1]=="--csv" else certificat()
        writer(sys.stdout, lineterminator="\n").writerows(donnees)
    elif sys.argv[1:]:
        raise SystemExit("Utiliser --csv, --certificat ou lancer sans option.")
    else:
        record = 0
        for n,dist,t,etats in resumer():
            print(f"{n:2} mots, {etats:3} états, écart {min(dist)} à {max(dist)}, hausses {sum(dist[k] for k in dist if k>0)}/{29**n}")
            if max(dist)>record:
                record = max(dist)
                print("Premier maximum",record," ".join(map(forme,t)))
        print(len(potentiel()),"états, départ compris")
