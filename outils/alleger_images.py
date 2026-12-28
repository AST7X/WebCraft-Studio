#!/usr/bin/env python3
"""
Prépare les images légères du site. À lancer sur son ordinateur après avoir ajouté ou changé une photo :

    python3 outils/alleger_images.py          (il faut le module Python Pillow)

Pour chaque photo .jpg des démos et de img/, il crée à côté une version .webp (même image, environ deux fois plus légère).
Les grandes photos d'accueil des démos (photo*.jpg) ont en plus une version téléphone, photo*-m.webp :
- restaurant et immobilier : la photo remplit l'écran en hauteur, on garde la partie visible sur un téléphone ;
- les autres : la photo entière, en 1080 points de large.
Les .jpg restent là : ce sont les originaux. Rien n'est refait si la photo n'a pas changé.
"""
import glob, os, re, sys
from PIL import Image

RACINE = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
VITRINE = open(os.path.join(RACINE, "demo", "vitrine.js"), encoding="utf-8").read()


def position(demo, fichier):
    """Le point de la photo gardé au centre (« pos » dans demo/vitrine.js), de 0 à 1 en largeur."""
    m = re.search(re.escape(fichier) + r'",\s*"?pos"?:\s*"(\d+)%', VITRINE) or re.search(demo + r':\{pos:"(\d+)%', VITRINE)
    return int(m.group(1)) / 100 if m else 0.5


def ecrire(im, cible, source, qualite):
    if os.path.exists(cible) and os.path.getmtime(cible) >= os.path.getmtime(source) and "--tout" not in sys.argv:
        return
    im.save(cible, "WEBP", quality=qualite, method=6)
    print(f"{os.path.relpath(cible, RACINE)} : {os.path.getsize(source) // 1024} Ko -> {os.path.getsize(cible) // 1024} Ko")


for f in sorted(glob.glob(os.path.join(RACINE, "img", "*.jpg")) + glob.glob(os.path.join(RACINE, "demo", "**", "*.jpg"), recursive=True)):
    base, nom = f[:-4], os.path.basename(f)
    demo = os.path.relpath(f, os.path.join(RACINE, "demo")).split(os.sep)[0]
    im = Image.open(f).convert("RGB")
    if not re.match(r"photo(-[a-z]+)?\.jpg$", nom):
        ecrire(im, base + ".webp", f, 78)
        continue
    grand = im if im.width <= 1600 else im.resize((1600, round(im.height * 1600 / im.width)), Image.LANCZOS)
    ecrire(grand, base + ".webp", f, 74)
    if demo in ("restaurant", "immobilier"):
        l = min(im.width, round(im.height * 0.78))
        x = round(position(demo, nom) * (im.width - l))
        petit = im.crop((x, 0, x + l, im.height))
    else:
        petit = im
    if petit.width > 1080:
        petit = petit.resize((1080, round(petit.height * 1080 / petit.width)), Image.LANCZOS)
    ecrire(petit, base + "-m.webp", f, 70)
