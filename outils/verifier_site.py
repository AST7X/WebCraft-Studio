#!/usr/bin/env python3
"""
Vérifie le site après sa construction. S'il trouve un problème, il l'affiche et s'arrête en erreur :
le robot GitHub n'enregistre alors rien, et le site en ligne garde sa version précédente.

    python3 outils/verifier_site.py

Vérifie que :
- aucun mot {{…}} n'est resté dans les pages ;
- chaque lien et chaque image d'une page vers une autre page du site existe ;
- les fichiers de donnees/ sont complets.
"""
import json, os, re, sys
from urllib.parse import urlparse, unquote

RACINE = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
problemes = []

# ---------- donnees/ ----------
r = json.load(open(os.path.join(RACINE, "donnees", "reglages.json"), encoding="utf-8"))
for k in ("vitrine", "business", "boutique"):
    f = r["formules"].get(k, {})
    if not (isinstance(f.get("prix"), int) and f["prix"] > 0 and isinstance(f.get("jours"), int) and f["jours"] > 0):
        problemes.append(f"donnees/reglages.json : prix ou délai de la formule {k} manquant ou incorrect")
for k in ("reservation", "photos", "maps", "logo", "textes", "referencement", "domaine", "page", "maintenance"):
    if not isinstance(r["options"].get(k), int) or r["options"][k] < 0:
        problemes.append(f"donnees/reglages.json : prix de l'option {k} manquant ou incorrect")
for q in json.load(open(os.path.join(RACINE, "donnees", "faq.json"), encoding="utf-8")):
    if not q.get("question", "").strip() or not q.get("reponse", "").strip():
        problemes.append("donnees/faq.json : une question ou une réponse est vide")
m = json.load(open(os.path.join(RACINE, "donnees", "messages.json"), encoding="utf-8"))
if not isinstance(m.get("groupes"), list):
    problemes.append("donnees/messages.json : liste « groupes » manquante")

# ---------- pages ----------
pages = []
for dossier in ("", "blog"):
    for nom in os.listdir(os.path.join(RACINE, dossier)):
        if nom.endswith(".html"):
            pages.append(os.path.join(dossier, nom))
pages += ["demo/restaurant/index.html", "admin/index.html"]

for page in pages:
    texte = open(os.path.join(RACINE, page), encoding="utf-8").read()
    if page != "admin/index.html":
        for reste in set(re.findall(r"\{\{[^}]*\}\}", texte)):
            problemes.append(f"{page} : {reste} n'a pas été remplacé")
    for lien in re.findall(r'(?:href|src)="([^"]+)"', texte):
        u = urlparse(lien)
        if u.scheme or lien.startswith(("#", "//", "data:", "mailto:", "tel:")) or "{" in lien or "'" in lien:
            continue
        cible = os.path.normpath(os.path.join(RACINE, os.path.dirname(page), unquote(u.path)))
        if lien.endswith("/") or os.path.isdir(cible):
            cible = os.path.join(cible, "index.html")
        if not os.path.exists(cible):
            problemes.append(f"{page} : lien cassé vers {lien}")

if problemes:
    print("Problèmes trouvés :\n- " + "\n- ".join(sorted(set(problemes))))
    sys.exit(1)
print(f"Site vérifié : {len(pages)} pages, aucun problème.")
