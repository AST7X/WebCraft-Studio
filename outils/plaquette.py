#!/usr/bin/env python3
"""
Fabrique la plaquette à envoyer aux commerçants, à partir de source/plaquette/plaquette.html :

    python3 outils/plaquette.py

- plaquette.pdf     : 4 pages A5, à envoyer sur WhatsApp
- plaquette-a4.pdf  : la même sur une feuille A4 recto verso, à imprimer puis à plier en deux
                      (imprimer en « recto verso, retourner sur le bord court »)

Les prix, le numéro et l'adresse viennent de donnees/reglages.json. Rien n'est refait si rien n'a changé
(empreinte gardée dans donnees/plaquette.json). Il faut Chrome, et le module Python segno pour les QR codes.
"""
import glob, hashlib, json, os, re, shutil, subprocess, sys, tempfile
import construire_site as site

RACINE = site.RACINE
DOSSIER = os.path.join(RACINE, "source", "plaquette")
EMPREINTE = os.path.join(RACINE, "donnees", "plaquette.json")
FORMATS = {
    "plaquette.pdf": "@page{size:148mm 210mm;margin:0}.p{break-after:page}.p:last-child{break-after:auto}",
    "plaquette-a4.pdf": "@page{size:297mm 210mm;margin:0}.f2{display:flex;width:297mm;height:210mm;break-after:page}.f2:last-child{break-after:auto}.f2 .p{width:148.6mm}",
}


def qr(adresse):
    try:
        import segno
    except ImportError:
        # Rangé dans un dossier à part, ajouté tout de suite au chemin de Python (l'installation normale n'est pas vue avant un redémarrage).
        dossier = os.path.join(tempfile.gettempdir(), "plaquette-modules")
        subprocess.run([sys.executable, "-m", "pip", "install", "-q", "--target", dossier, "segno"], check=True)
        sys.path.insert(0, dossier)
        import segno
    return segno.make(adresse, error="m", micro=False).svg_inline(border=0, dark="#2a1b14", omitsize=True)


def chrome():
    for c in ("google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "/opt/pw-browsers/chromium"):
        c = shutil.which(c)
        if c:
            return c
    raise SystemExit("Chrome est introuvable : la plaquette n'est pas refaite.")


def empreinte(modele):
    h = hashlib.sha1(modele.encode("utf-8"))
    for f in sorted(glob.glob(os.path.join(DOSSIER, "*.jpg"))) + [os.path.join(RACINE, "img", "ast-store-ordinateur.jpg"), os.path.abspath(__file__)]:
        h.update(open(f, "rb").read())
    return h.hexdigest()


def fabriquer():
    modele = site.remplir(open(os.path.join(DOSSIER, "plaquette.html"), encoding="utf-8").read(), "plaquette.html")
    modele = modele.replace("{SITE}", re.sub(r"^https?://|/$", "", site.ADRESSE_SITE))
    e = empreinte(modele)
    sorties = {n: os.path.join(RACINE, n) for n in FORMATS}
    if os.path.exists(EMPREINTE) and json.load(open(EMPREINTE)).get("h") == e and all(map(os.path.exists, sorties.values())):
        print("Plaquette déjà à jour.")
        return
    modele = re.sub(r"\{QR:(.*?)\}", lambda m: qr(m.group(1)), modele)
    tete, p1, p2, p3, p4, fin = re.split(r"<!--(?:P\d|FIN)-->", modele)
    corps = {"plaquette.pdf": p1 + p2 + p3 + p4,
             "plaquette-a4.pdf": f'<div class="f2">{p4}{p1}</div><div class="f2">{p2}{p3}</div>'}
    navigateur = chrome()
    with tempfile.TemporaryDirectory() as tmp:
        faits = {}
        for nom, css in FORMATS.items():
            # La page est écrite à côté du modèle : ses images et ses polices ont des adresses relatives.
            page = os.path.join(DOSSIER, "_" + nom + ".html")
            try:
                with open(page, "w", encoding="utf-8") as f:
                    f.write(tete.replace("/*FORMAT*/", css) + corps[nom] + fin)
                faits[nom] = os.path.join(tmp, nom)
                subprocess.run([navigateur, "--headless", "--no-sandbox", "--disable-gpu", "--allow-file-access-from-files", "--no-pdf-header-footer",
                                f"--user-data-dir={tmp}/profil", "--virtual-time-budget=4000", f"--print-to-pdf={faits[nom]}", "file://" + page],
                               check=True, timeout=60, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            finally:
                if os.path.exists(page):
                    os.remove(page)
            if os.path.getsize(faits[nom]) < 50_000:
                raise SystemExit(f"{nom} semble vide : l'ancienne version est gardée.")
        for nom, f in faits.items():
            shutil.copyfile(f, sorties[nom])
    json.dump({"h": e}, open(EMPREINTE, "w"))
    print("Plaquette refaite.")


if __name__ == "__main__":
    fabriquer()
