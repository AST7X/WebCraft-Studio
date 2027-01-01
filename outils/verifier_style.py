#!/usr/bin/env python3
"""Cherche les signes d'un site « fait par une IA » (liste complète dans CLAUDE.md).

    python3 outils/verifier_style.py

Regarde le site, les articles et les 7 démos. Affiche le fichier, la ligne et le signe trouvé.
Ce contrôle est à lancer à la main : il ne bloque jamais la mise en ligne automatique.
"""
import colorsys
import glob
import re
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
FICHIERS = ["css/site.css", "js/site.js", "demo/*.css", "demo/*.js", "demo/*/index.html",
            "source/pages/*.html", "source/blog/*", "source/intro-accueil.html", "outils/construire_site.py"]
SERIFS = r"\b(?:Fraunces|Playfair|Cormorant|DM Serif|Instrument Serif|Lora|Georgia|EB Garamond|Libre Baskerville)\b"
SIGNES = [
    (1, "flèche dans un texte ou un bouton", r"→|➜|➔"),
    (3, "italique", r"font-style:\s*italic|--em:\s*italic"),
    (4, "étincelles", r"✨|✦|✧"),
    (7, "badge bêta", r"en bêta|now in beta"),
    (9, "barre colorée à gauche", r"border-left:\s*[2-9]px solid(?!.*rotate\(-45deg\))"),
    (12, "point entre deux mots", r"[^\s\"][ \u00a0][·•][ \u00a0][^\s\"]"),
    (15, "police à empattements", SERIFS),
    (17, "lettres serrées", r"letter-spacing:\s*-"),
    (20, "phrase toute faite", r"ship faster|seamless|sans couture|boostez|propulsez|révolutionn"),
]
FOND = re.compile(r"--(?:bg|surface|card|cream|soft)\s*:\s*(?:light-dark\()?#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b")


def creme(h):
    """Un fond clair, tirant sur le jaune : c'est du crème."""
    h = "".join(c * 2 for c in h) if len(h) == 3 else h
    r, v, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    teinte, clair, _ = colorsys.rgb_to_hls(r / 255, v / 255, b / 255)
    return clair > .85 and max(r, v, b) - min(r, v, b) >= 5 and 22 <= teinte * 360 <= 65


def main():
    trouves = 0
    for motif in FICHIERS:
        for f in sorted(glob.glob(str(RACINE / motif))):
            nom = Path(f).relative_to(RACINE)
            for n, ligne in enumerate(Path(f).read_text(encoding="utf-8").splitlines(), 1):
                if re.match(r"\s*(#|//|/\*|\*|<!--)", ligne) or ".replace(" in ligne and nom.suffix == ".py":
                    continue
                pb = [(num, quoi, m.group(0)) for num, quoi, r in SIGNES for m in re.finditer(r, ligne, re.I)]
                pb += [(2, "fond crème", "#" + m.group(1)) for m in FOND.finditer(ligne) if creme(m.group(1))]
                for num, quoi, extrait in pb:
                    trouves += 1
                    print(f"{nom}:{n}  signe {num}, {quoi} : {extrait.strip()}")
    print("Style vérifié : aucun signe trouvé." if not trouves else f"{trouves} signe(s) à corriger. Voir CLAUDE.md.")
    return 1 if trouves else 0


if __name__ == "__main__":
    sys.exit(main())
