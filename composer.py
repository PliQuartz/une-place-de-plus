"""Mesurer les douze brèves. Python 3.10 ou ultérieur, bibliothèque standard."""
from collections import Counter
from csv import writer
from pathlib import Path
import sys
from unicodedata import normalize

ICI = Path(__file__).resolve().parent
MODES = ("alterne", "libre", "entier", "minimum")


def verifier_texte(texte, largeur):
    mots = texte.split()
    if not mots or " ".join(mots) != texte or normalize("NFC", texte) != texte:
        raise ValueError("Un seul espace entre mots et texte précomposé requis.")
    for m in mots:
        if (m.count("|") > 1 or len(m.replace("|", "")) > largeur or
                any(not (c.isalpha() or c in ".,|") for c in m)):
            raise ValueError(m)
        if "|" in m and min(sum(c.isalpha() for c in p) for p in m.split("|")) < 2:
            raise ValueError(m)
    return mots


def composer(texte, largeur, mode="alterne", ignorer=()):
    """Renvoie les lignes et le numéro (dès 1) de chaque mot coupé, ou 0."""
    if mode not in MODES[:3]:
        raise ValueError(mode)
    lignes, coupes = [], []
    ligne = ""
    for no, mot in enumerate(verifier_texte(texte, largeur), 1):
        entier = mot.replace("|", "")
        essai = ligne + " " if ligne else ""
        if len(essai) + len(entier) <= largeur:
            ligne = essai + entier
            continue
        gauche, barre, droite = mot.partition("|")
        permis = mode == "libre" or (mode == "alterne" and not (coupes and coupes[-1]))
        if barre and permis and no not in ignorer and len(essai) + len(gauche) + 1 <= largeur:
            lignes.append(essai + gauche + "-")
            coupes.append(no)
            ligne = droite
        else:
            lignes.append(ligne)
            coupes.append(0)
            ligne = entier
    return lignes + [ligne], coupes + [0]


def chemins(texte, largeur, mode="minimum"):
    """Seconde lecture par toutes les fins autorisées. Le minimum privilégie
    les coupes les moins nombreuses, puis la fin la plus lointaine."""
    if mode not in MODES:
        raise ValueError(mode)
    verifier_texte(texte, largeur)
    brut = texte.replace("|", "")
    # Un arrêt est (début suivant, fin exclue sur la ligne, numéro de coupe).
    arrets = [(0, 0, 0)]
    pos = 0
    mot = 1
    for c in texte:
        if c == "|":
            if mode != "entier":
                arrets.append((pos, pos, mot))
            continue
        if c == " ":
            arrets.append((pos+1, pos, 0))
            mot += 1
        pos += 1
    arrets.append((len(brut), len(brut), 0))
    suite = {len(brut): (0, 0, -1, "", 0)}
    for i in range(len(arrets)-2, -1, -1):
        debut, _, avant = arrets[i]
        options = []
        for j in range(i+1, len(arrets)):
            suiv, fin, coupe = arrets[j]
            if fin-debut > largeur:
                break
            if coupe and (fin-debut == largeur or (avant and mode != "libre")):
                continue
            ligne = brut[debut:fin] + ("-" if coupe else "")
            n, h = suite[suiv][:2]
            options.append((1+n, int(bool(coupe))+h, -suiv, ligne, coupe))
        suite[debut] = min(options) if mode == "minimum" else options[-1]
    lignes, coupes, pos = [], [], 0
    while pos != len(brut):
        _, _, suivant, ligne, coupe = suite[pos]
        lignes.append(ligne)
        coupes.append(coupe)
        pos = -suivant
    return lignes, coupes


def controler(texte, largeur, mode, resultat):
    lignes, coupes = resultat
    assert len(lignes) == len(coupes)
    assert all(0 < len(l) <= largeur and l == l.strip() for l in lignes)
    assert [l.endswith("-") for l in lignes] == list(map(bool, coupes))
    assert not coupes[-1]
    assert " ".join(lignes).replace("- ", "") == texte.replace("|", "")
    for i, no in enumerate(coupes):
        if no:
            deb, fin = texte.split()[no-1].split("|")
            assert lignes[i].endswith(deb+"-") and lignes[i+1].startswith(fin)
    if mode != "libre":
        assert not any(a and b for a,b in zip(coupes, coupes[1:]))
    if mode == "entier":
        assert not any(coupes)


def serie():
    textes = (ICI/"breves.txt").read_text("utf8").splitlines()
    assert len(textes) == 12
    yield ("breve", "largeur", *MODES)
    for numero, texte in enumerate(textes, 1):
        for largeur in range(12, 41):
            nombres = []
            for mode in MODES:
                solution = chemins(texte, largeur, mode)
                if mode != "minimum":
                    assert solution == composer(texte, largeur, mode)
                controler(texte, largeur, mode, solution)
                nombres.append(len(solution[0]))
            assert nombres[3] <= nombres[0] and nombres[3] <= nombres[2]
            yield (numero, largeur, *nombres)


def bilan(table):
    assert len(table) == 349
    mesures = {(n,w): x for n,w,*x in table[1:]}
    for j, nom in enumerate(MODES):
        diffs = [(n,w,mesures[n,w+1][j]-mesures[n,w][j]) for n in range(1,13) for w in range(12,40)]
        hausses = [(n,w,d) for n,w,d in diffs if d>0]
        print(nom, "·", sorted(Counter(d for _,_,d in diffs).items()))
        print("Hausses", hausses)
        if nom != "alterne":
            assert not hausses


def retraits():
    """Question supplémentaire, posée après la comparaison de largeurs."""
    textes = (ICI/"breves.txt").read_text("utf8").splitlines()
    yield ("breve","largeur","mot","avant","apres")
    for numero, texte in enumerate(textes, 1):
        for largeur in range(12,41):
            avant,coupes = composer(texte, largeur)
            cible = next((m for m in coupes if m), 0)
            resultat = composer(texte, largeur, ignorer={cible})
            controler(texte, largeur, "alterne", resultat)
            mots = texte.split()
            if cible:
                mots[cible-1] = mots[cible-1].replace("|","")
            assert chemins(" ".join(mots),largeur,"alterne") == resultat
            yield numero,largeur,cible,len(avant),len(resultat[0])


def exemple():
    debut = "Chaque la|pin de|vient roi"
    reprise = " et chaque ro|bot de|vient fou"
    for texte in (debut, debut+reprise):
        print("\n" + texte)
        for mode in MODES:
            for w in (9,10):
                lignes,coupes = chemins(texte,w,mode)
                controler(texte,w,mode,(lignes,coupes))
                print(f"{mode:8} {w:2}  {len(lignes)}  " + " / ".join(lignes))
        for ignorer in ((2,), (7,)) if texte != debut else ((2,),):
            resultat = composer(texte,10,ignorer=ignorer)
            controler(texte,10,"alterne",resultat)
            print("Repère retiré au mot", ignorer[0], "· largeur 10 ·", " / ".join(resultat[0]))


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Exécuter sans -O.")
    table = list(serie())
    if sys.argv[1:] == ["--csv"]:
        writer(sys.stdout, lineterminator="\n").writerows(table)
    elif sys.argv[1:] == ["--retraits"]:
        writer(sys.stdout, lineterminator="\n").writerows(retraits())
    elif sys.argv[1:]:
        raise SystemExit("Utiliser --csv, --retraits ou lancer sans option.")
    else:
        bilan(table)
        exemple()
        r = list(retraits())[1:]
        print("\nExploration, premier repère utilisé retiré à même largeur.")
        print("Sans coupe",sum(m==0 for _,_,m,_,_ in r))
        print("Écarts",sorted(Counter(b-a for _,_,m,a,b in r if m).items()))
