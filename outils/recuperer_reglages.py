#!/usr/bin/env python3
"""
Copie dans donnees/ les réglages enregistrés depuis la page admin (dans Supabase) :
donnees/reglages.json (coordonnées, prix, délais…) et donnees/faq.json (questions de l'accueil).

    python3 outils/recuperer_reglages.py

Le robot GitHub le lance avant de construire le site. Si Supabase ne répond pas, les fichiers
actuels sont gardés tels quels : le site reste comme il est.
Les messages rapides, eux, restent privés dans Supabase : ils ne sont jamais copiés ici.
"""
import json, os, sys, urllib.request

# Adresse et clé publique du projet Supabase « WebCraftStudio » (la même que dans admin/index.html).
# Cette clé ne permet que de lire les réglages publics : les règles de la base bloquent le reste.
SUPABASE = "https://pkorsgxkgltncxknkbal.supabase.co"
CLE_PUBLIQUE = "sb_publishable__IZbCy0JsZ0toPQT8j_n5w_0GhSmQnP"

RACINE = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))


def main():
    req = urllib.request.Request(SUPABASE + "/rest/v1/contenu?select=cle,valeur&cle=in.(reglages,faq)",
                                 headers={"apikey": CLE_PUBLIQUE, "Accept": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            lignes = json.load(r)
    except Exception as err:  # Supabase en pause, coupure réseau… : on garde les fichiers actuels.
        print(f"Supabase ne répond pas ({err}) : les réglages actuels sont gardés.")
        return
    recus = {l["cle"]: l["valeur"] for l in lignes}
    for cle in ("reglages", "faq"):
        if cle not in recus:
            print(f"« {cle} » absent de Supabase : le fichier actuel est gardé.")
            continue
        chemin = os.path.join(RACINE, "donnees", cle + ".json")
        texte = json.dumps(recus[cle], ensure_ascii=False, indent=2) + "\n"
        avant = open(chemin, encoding="utf-8").read() if os.path.exists(chemin) else ""
        if texte != avant:
            open(chemin, "w", encoding="utf-8").write(texte)
            print(f"donnees/{cle}.json mis à jour depuis la page admin.")
        else:
            print(f"donnees/{cle}.json : rien de nouveau.")


if __name__ == "__main__":
    sys.exit(main())
