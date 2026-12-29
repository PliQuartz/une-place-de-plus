"""Contrôle autonome de la note. Aucun import des deux programmes de calcul.
Lecture des caractères, fins de lignes, parcours en largeur et comptage à rebours.
Python 3.10 ou ultérieur, sans dépendance.
"""
from collections import Counter
import csv
from pathlib import Path
from hashlib import sha256
import subprocess
import sys

ICI = Path(__file__).resolve().parent
VIDE = (0,0,0,0)


def lire(nom, entete):
    with (ICI/nom).open(encoding="utf8", newline="") as f:
        lignes = list(csv.reader(f))
    assert lignes[0] == entete.split(), nom
    assert all(len(row) == len(lignes[0]) for row in lignes)
    return lignes[1:]


def fins(reste, largeur, ouverte):
    """Tous les retours légaux de la première ligne, dans l'ordre de lecture."""
    ligne = ""
    for i, c in enumerate(reste):
        if c == "|":
            if ouverte and len(ligne) < largeur:
                yield ligne+"-", reste[i+1:]
            continue
        if c == " ":
            yield ligne, reste[i+1:]
        ligne += c
        if len(ligne) > largeur:
            return
    yield ligne, ""


def papier(texte, largeur, regle="alterne"):
    reste = texte
    lignes = []
    while reste:
        ouverte = regle == "libre" or (regle == "alterne" and
                                      (not lignes or not lignes[-1].endswith("-")))
        ligne, reste = list(fins(reste, largeur, ouverte))[-1]
        lignes.append(ligne)
    assert all(0<len(l)<=largeur and l.strip()==l for l in lignes)
    assert " ".join(lignes).replace("- ","") == texte.replace("|","")
    return lignes


def minimum(texte, largeur):
    # Chaque couche atteint toutes les suites possibles après une ligne de plus.
    couche = {(texte, True)}
    for hauteur in range(1, len(texte.split())+1):
        suivante = set()
        for reste, ouvert in couche:
            for ligne, apres in fins(reste, largeur, ouvert):
                if not apres:
                    return hauteur
                suivante.add((apres, not ligne.endswith("-")))
        couche = suivante
    raise AssertionError("Composition impossible")


def breves():
    source = (ICI/"breves.txt").read_bytes().replace(b"\r\n", b"\n")
    assert sha256(source).hexdigest() == "10ae742a6cf15252a1424f357d0b563cd676a2b025207d829dc298e71df1ae8f"
    textes = source.decode("utf8").splitlines()
    assert len(textes) == 12
    donnees = lire("mesures.csv","breve largeur alterne libre entier minimum")
    assert len(donnees)==348
    lignes = iter(donnees)
    retrait = lire("retraits.csv","breve largeur mot avant apres")
    assert len(retrait)==348
    retraits = iter(retrait)
    bilan = Counter()
    gagnes = []
    surcouts = []
    ecarts = [Counter() for _ in range(4)]
    for i, texte in enumerate(textes,1):
        assert texte and " ".join(texte.split()) == texte
        for m in texte.split():
            assert len(m.replace("|","")) <= 12 and m.count("|") <= 1
            if "|" in m:
                assert min(len(s.strip(".,")) for s in m.split("|")) >= 2
        avant = None
        for w in range(12,41):
            calcul = [len(papier(texte,w,m)) for m in ("alterne","libre","entier")]
            calcul.append(minimum(texte,w))
            assert [i,w,*calcul] == list(map(int,next(lignes))), (i,w)
            disposition = papier(texte,w)
            cible = 0
            mots = texte.split()
            for j,l in enumerate(disposition):
                if l.endswith("-"):
                    cible = len(" ".join(disposition[:j+1]).split())
                    assert "|" in mots[cible-1]
                    mots[cible-1] = mots[cible-1].replace("|","")
                    break
            nouveau = papier(" ".join(mots),w)
            assert [i,w,cible,len(disposition),len(nouveau)] == list(map(int,next(retraits)))
            bilan[len(nouveau)-len(disposition) if cible else None] += 1
            if calcul[0]>calcul[3]:
                surcouts.append((i,w,cible))
            if len(nouveau)<len(disposition):
                assert len(nouveau)==calcul[3]
                gagnes.append((i,w,cible))
            if avant:
                for h,n,v in zip(ecarts,calcul,avant):
                    h[n-v]+=1
            avant = calcul
    assert ecarts == [{-2:22,-1:107,0:207}, {-3:2,-2:18,-1:109,0:207},
                      {-3:5,-2:16,-1:103,0:212}, {-2:21,-1:110,0:205}]
    print("Douze brèves · 348 lignes de données · 336 comparaisons par règle, aucune hausse.")
    assert bilan == {None:53,-1:4,0:266,1:25}
    assert surcouts==gagnes==[(2,23,13),(4,19,18),(7,22,5),(7,40,8)]
    print("Retrait exploratoire · 53 sans coupe, 4 gains, 266 égalités et 25 pertes.")


def alphabet():
    formes = {str(i):"a"*i for i in range(2,10)}
    for debut in range(2,8):
        for fin in range(2,8):
            if debut+fin<=9:
                formes[f"{debut}|{fin}"]="a"*debut+"|"+"a"*fin
    assert len(formes)==29
    return formes


def observer(texte):
    if not texte:
        return VIDE,0
    a,b = (papier(texte,w) for w in (9,10))
    def fin(lignes):
        return len(lignes[-1]), int(len(lignes)>1 and lignes[-2].endswith("-"))
    return (*fin(a),*fin(b)), len(b)-len(a)


def verifier_certificat():
    lettres = alphabet()
    etats = {}
    for a,h,b,k,valeur,chemin in lire("potentiel.csv","place9 coupe9 place10 coupe10 P temoin"):
        s = tuple(map(int,(a,h,b,k)))
        assert s not in etats
        mots = [lettres[c] for c in chemin.split()]
        texte = " ".join(mots)
        observe, ecart = observer(texte)
        assert s==observe and 5*ecart-len(mots)==int(valeur)<=1
        etats[s] = (int(valeur),texte,ecart)
    assert len(etats)==146 and etats[VIDE]==(0,"",0)
    arcs = {}
    for s,(valeur,prefixe,avant) in etats.items():
        arcs[s] = []
        for mot in lettres.values():
            t,ecart = observer((prefixe+" "+mot).strip())
            variation = ecart-avant
            assert t in etats and variation in (-1,0,1)
            assert valeur+5*variation-1 <= etats[t][0], (s,mot,t)
            arcs[s].append((t,variation))
    print("Certificat · 146 états atteints · 4 234 transitions recomposées depuis les textes.")
    return arcs


def distributions(arcs):
    # À chaque état, compter tous les suffixes de taille n selon leur coût futur.
    suffixes = {s: Counter({0:1}) for s in arcs}
    donnees = []
    for n in range(1,25):
        nouveaux = {}
        for s, sorties in arcs.items():
            compte = Counter()
            for t, variation in sorties:
                for delta, effectif in suffixes[t].items():
                    compte[delta+variation] += effectif
            assert sum(compte.values()) == 29**n
            nouveaux[s] = compte
        suffixes = nouveaux
        dist = suffixes[VIDE]
        assert max(dist)==(n+1)//5
        if n==4:
            assert dist[1]==27
        donnees.extend((n,d,dist[d]) for d in sorted(dist))
    brut = lire("repartition.csv","mots difference nombre")
    assert donnees==[tuple(map(int,r)) for r in brut]
    print(f"Décompte inverse · {len(donnees)} effectifs exacts sur 24 longueurs · 27 hausses à quatre mots.")


def temoins():
    debut = "Chaque la|pin de|vient roi"
    refrain = " et chaque ro|bot de|vient fou"
    assert papier(debut,9)==["Chaque","lapin de-","vient roi"]
    assert papier(debut,10)==["Chaque la-","pin","devient","roi"]
    assert papier(debut,10,"libre")==["Chaque la-","pin de-","vient roi"]
    for n in range(1,25):
        k, r = divmod(n+1,5)
        if k==0:
            texte = " ".join(["aaaaaaaaa"]*n)
        else:
            texte = debut + refrain*(k-1)
            assert observer(texte) == ((9,1,3,0),k)
            assert len(papier(texte,9))==3*k and len(papier(texte,10))==4*k
            corrige = texte.replace("la|pin","lapin")
            assert papier(corrige,10) == papier(texte,9)
            if k==2:
                assert len(papier(texte.replace("ro|bot","robot"),10))==7
            texte += " aaaaaaaaa"*r
        assert len(texte.split())==n and observer(texte)[1]==k
    print("Phrase, reprise, retrait du repère et exemples atteignant la borne contrôlés.")


def reproduire():
    essais = (("composer.py","--csv","mesures.csv"),("composer.py","--retraits","retraits.csv"),
              ("portee.py","--csv","repartition.csv"),
              ("portee.py","--certificat","potentiel.csv"))
    for script,option,nom in essais:
        rep = subprocess.run([sys.executable,"-B","-I","-S","-X","utf8",str(ICI/script),option],
                             capture_output=True, timeout=45, check=True)
        assert rep.stdout.replace(b"\r\n",b"\n")== (ICI/nom).read_bytes().replace(b"\r\n",b"\n"),nom
    print("Les quatre CSV sont reproduits, fins de ligne normalisées.")


if __name__=="__main__":
    if not __debug__:
        raise SystemExit("Exécuter sans -O.")
    breves()
    temoins()
    distributions(verifier_certificat())
    if sys.argv[1:]==["--reproduire"]:
        reproduire()
    elif sys.argv[1:]:
        raise SystemExit("Utiliser --reproduire ou lancer sans option.")
