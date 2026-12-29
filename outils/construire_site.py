#!/usr/bin/env python3
"""
Construit le site WebCraftStudio à partir du dossier source/.

    python3 outils/construire_site.py

- source/pages/*.html  -> une page par fichier à la racine (accueil.html -> index.html, blog.html -> blog/index.html)
- source/blog/*.html   -> un article par fichier dans blog/
- sitemap.xml

Chaque fichier source commence par un bloc d'informations :

    <!--
    titre: Le titre affiché dans l'onglet et sur Google
    description: Le résumé affiché sous le titre dans Google
    -->

Les articles ont en plus : categorie, lecture (minutes), date (AAAA-MM-JJ) et resume.
Dans les fichiers source, les {{mots}} entre doubles accolades sont remplacés par les réglages de
donnees/reglages.json : {{prix_vitrine}}, {{jours_boutique}}, {{email}}, {{whatsapp: message}}… (liste dans le README).

En-tête, menu, pied de page et bouton WhatsApp sont communs : ils se modifient ici, une seule fois.
"""
import hashlib, datetime, html, json, os, re
from urllib.parse import quote


def version_de(chemin):
    """Petite empreinte du fichier : quand il change, les navigateurs rechargent la nouvelle version au lieu de garder l'ancienne en mémoire."""
    import hashlib
    from pathlib import Path
    return hashlib.md5((Path(__file__).resolve().parent.parent / chemin).read_bytes()).hexdigest()[:8]

RACINE = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
AUJOURDHUI = datetime.date.today().isoformat()
# Date de dernière modification de chaque page (pour le plan du site) : elle ne change que si le contenu change.
# Google ignore les dates qui bougent tous les jours ; une date juste l'aide à revenir sur les pages modifiées.
_DATES_F = os.path.join(RACINE, "donnees", "dates.json")
DATES = json.load(open(_DATES_F, encoding="utf-8")) if os.path.exists(_DATES_F) else {}


def date_contenu(url, page):
    h = hashlib.sha1(page.encode("utf-8")).hexdigest()[:16]
    if DATES.get(url, {}).get("h") != h:
        DATES[url] = {"h": h, "d": AUJOURDHUI}
    return DATES[url]["d"]

# ---------------------------------------------------------------------------
# RÉGLAGES : tout se trouve dans donnees/reglages.json (modifiable depuis la page admin).
# ---------------------------------------------------------------------------
REGLAGES = json.load(open(os.path.join(RACINE, "donnees", "reglages.json"), encoding="utf-8"))
_c = REGLAGES["coordonnees"]
ADRESSE_SITE = _c["adresse_site"].rstrip("/") + "/"
EMAIL = _c["email"]
TELEPHONE = "+" + re.sub(r"\D", "", _c["telephone"])
GOOGLE_VERIFICATION = REGLAGES["codes"].get("google", "").strip()


def nombre(n):
    """75000 -> « 75 000 »"""
    return f"{int(n):,}".replace(",", " ")


def telephone_lisible(t):
    """+22379303841 -> « +223 79 30 38 41 »"""
    c = t.lstrip("+")
    if c.startswith("223") and len(c) == 11:
        return "+223 " + " ".join(c[i:i + 2] for i in range(3, 11, 2))
    return t


TELEPHONE_AFFICHE = telephone_lisible(TELEPHONE)

# Les {{mots}} qu'on peut écrire dans les fichiers de source/ et donnees/faq.json.
VALEURS = {
    "email": EMAIL, "site": ADRESSE_SITE, "telephone": TELEPHONE, "telephone_affiche": TELEPHONE_AFFICHE,
    "telephone_wa": TELEPHONE.lstrip("+"), "telephone_local": TELEPHONE_AFFICHE.replace("+223 ", ""),
}
for _k, _f in REGLAGES["formules"].items():
    VALEURS.update({f"prix_{_k}": nombre(_f["prix"]), f"p_{_k}": str(int(_f["prix"])),
                    f"acompte_{_k}": nombre(round(_f["prix"] / 2)), f"jours_{_k}": str(int(_f["jours"]))})
_jours = [int(f["jours"]) for f in REGLAGES["formules"].values()]
VALEURS.update({"jours_min": str(min(_jours)), "jours_max": str(max(_jours)),
                "prix_min": nombre(min(f["prix"] for f in REGLAGES["formules"].values())),
                "prix_max": nombre(max(f["prix"] for f in REGLAGES["formules"].values()))})
for _k, _v in REGLAGES["options"].items():
    VALEURS.update({f"prix_{_k}": nombre(_v), f"p_{_k}": str(int(_v))})
# Site avec rendez-vous ou réservation : formule Business + option (même calcul dans js/site.js).
VALEURS["prix_rdv"] = nombre(REGLAGES["formules"]["business"]["prix"] + REGLAGES["options"]["reservation"])
# Numéros de paiement de l'acompte (admin, onglet Réglages) : vides tant qu'ils ne sont pas remplis.
_pay = REGLAGES.get("paiement") or {}
VALEURS.update({"orange_money": str(_pay.get("orange", "")).strip(), "wave": str(_pay.get("wave", "")).strip(),
                "wave_lien": str(_pay.get("wave_lien", "")).strip() if str(_pay.get("wave_lien", "")).strip().startswith("https://") else ""})


# Les prix et délais se mettent aussi à jour en direct dans le navigateur (js/site.js lit Supabase) :
# dans le texte des pages, ils sont entourés d'un <span data-v="prix_vitrine">, et les cases du simulateur
# reçoivent data-vp / data-vj. Le reste (titres, liens, commentaires) reste du texte simple.
EN_DIRECT = re.compile(r"(?:prix|p|acompte|jours)_[a-z]+$")
_BLOCS = re.compile(r"(<!--.*?-->|<(script|style|title|textarea)\b.*?</\2>|<[^>]*>)", re.S | re.I)


def _marquer(texte):
    morceaux, fin = [], 0
    for m in _BLOCS.finditer(texte):
        morceaux.append(re.sub(r"\{\{([a-z_]+)\}\}", lambda x: f'<span data-v="{x.group(1)}">{{{{{x.group(1)}}}}}</span>'
                               if EN_DIRECT.match(x.group(1)) else x.group(0), texte[fin:m.start()]))
        bloc = m.group(0)
        if not bloc.startswith("<!--"):
            bloc = re.sub(r'data-(p|j)="\{\{([a-z_]+)\}\}"', r'data-\1="{{\2}}" data-v\1="\2"', bloc)
            bloc = re.sub(r'data-l="([^"]*\{\{[^"]*)"', r'data-l="\1" data-vl="\1"', bloc)
        morceaux.append(bloc)
        fin = m.end()
    morceaux.append(re.sub(r"\{\{([a-z_]+)\}\}", lambda x: f'<span data-v="{x.group(1)}">{{{{{x.group(1)}}}}}</span>'
                           if EN_DIRECT.match(x.group(1)) else x.group(0), texte[fin:]))
    return "".join(morceaux)


def remplir(texte, source="?", marquer=False):
    """Remplace {{prix_vitrine}}, {{email}}… et {{whatsapp: message}} (lien WhatsApp avec ce message)."""
    def simple(m):
        if m.group(1) not in VALEURS:
            raise SystemExit(f"{source} : {{{{{m.group(1)}}}}} inconnu. Mots possibles : {', '.join(sorted(VALEURS))}")
        return VALEURS[m.group(1)]
    if marquer:
        texte = _marquer(texte)
        texte = re.sub(r'data-vl="([^"]*)"', lambda m: 'data-vl="' + m.group(1).replace("{{", "[").replace("}}", "]") + '"', texte)
    texte = re.sub(r"\{\{([a-z_]+)\}\}", simple, texte)
    return re.sub(r"\{\{whatsapp:\s*(.*?)\}\}", lambda m: WA + quote(html.unescape(m.group(1)), safe=""), texte, flags=re.S)


WA = "https://wa.me/" + TELEPHONE.lstrip("+") + "?text="
MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"]
e = html.escape

# Pages du menu : clé, fichier produit, libellé, icône (mobile uniquement)
MENU = [
    ("accueil", "", "Accueil", '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>'),
    ("services", "services.html", "Services", '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
    ("realisations", "realisations.html", "Projets", '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>'),
    ("demos", "demos.html", "Démos", '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M10 9l5 3-5 3z"/>'),
    ("tarifs", "tarifs.html", "Tarifs", '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1"/>'),
    ("blog", "blog/", "Blog", '<path d="M5 3h14v18H5z"/><path d="M9 8h6M9 12h6M9 16h4"/>'),
    ("apropos", "a-propos.html", "À propos", ""),
    ("contact", "contact.html", "Contact", '<path d="M4 5h16v11H9l-5 4z"/>'),
]
FICHIERS = {"accueil": "index.html", "blog": "blog/index.html"}  # les autres : source/pages/<nom>.html -> <nom>.html


def typographie(page):
    """Espaces insécables : jamais de « ? », « ! », « : » ou « » » seuls au début d'une ligne. Ne touche ni aux balises, ni aux scripts."""
    def t(x):
        x = x.replace(" →", "\u00a0→")
        return re.sub(r"« ", "«\u00a0", re.sub(r"(?<=\S) (?=[?!:;»](?:\s|$))", "\u00a0", x))
    morceaux, fin = [], 0
    for m in _BLOCS.finditer(page):
        morceaux += [t(page[fin:m.start()]), m.group(0)]
        fin = m.end()
    return "".join(morceaux + [t(page[fin:])])


def mots_animes(texte):
    """<h1 class="split">… : chaque mot dans son propre <span>, pour qu'il arrive l'un après l'autre (css/site.css)."""
    def h1(m):
        n = [0]
        def mot(t):
            def un(w):
                n[0] += 1
                return f'<span class="w"><span style="--i:{n[0] - 1}">{w}</span></span>'
            return re.sub(r"[^\s]+", lambda x: un(x.group(0)), t)
        corps = re.sub(r"(<[^>]+>)|([^<]+)", lambda x: x.group(1) or mot(x.group(2)), m.group(2))
        return m.group(1) + corps + "</h1>"
    return re.sub(r'(<h1 class="split">)(.*?)</h1>', h1, texte, flags=re.S)


def lire_source(chemin):
    texte = remplir(open(chemin, encoding="utf-8").read(), os.path.relpath(chemin, RACINE), marquer=True)
    m = re.match(r"<!--\n(.*?)\n-->\n", texte, re.S)
    if not m:
        raise SystemExit(f"{chemin} : bloc d'informations <!-- ... --> manquant au début du fichier")
    infos = {}
    for ligne in m.group(1).splitlines():
        if ":" in ligne:
            cle, val = ligne.split(":", 1)
            infos[cle.strip()] = val.strip()
    corps = mots_animes(texte[m.end():])
    return infos, corps


def date_fr(iso):
    a, m, j = iso.split("-")
    return f"{int(j)} {MOIS[int(m) - 1]} {a}"


def entete_menu(pre, actif):
    liens = []
    for cle, cible, libelle, icone in MENU:
        if cle == "apropos":  # écrit une seule fois, à part (en haut sur téléphone, dans le menu sur ordinateur)
            continue
        attrs = ' class="on" aria-current="page"' if cle == actif else ""
        if cle == "contact":
            attrs = attrs.replace('class="on"', 'class="on k"') if attrs else ' class="k"'
        svg = f'<svg aria-hidden="true" viewBox="0 0 24 24">{icone}</svg>' if icone else ""
        liens.append(f'    <a href="{pre}{cible or "./"}"{attrs}>{svg}{libelle}</a>')
    tl = f'  <a class="tl{" on" if actif == "apropos" else ""}" href="{pre}a-propos.html"{' aria-current="page"' if actif == "apropos" else ""}>À propos</a>\n'
    return f"""<header class="top"><div class="wrap">
  <a class="logo" href="{pre or "./"}" aria-label="WebCraftStudio – accueil"><img src="{pre}logo.svg?v={version_de("logo.svg")}" alt="" width="190" height="36"></a>
  <nav id="nv" aria-label="Menu principal">
{chr(10).join(liens)}
  </nav>
{tl}  <button class="thsw" type="button" aria-label="Changer les couleurs du site (Terre cuite ou Fleuve)" title="Changer les couleurs"><i></i></button>
</div></header>"""


def annonce():
    a = REGLAGES.get("annonce", {})
    if not a.get("active") or not a.get("texte", "").strip():
        return ""
    return f'<div class="annonce" role="note">{e(a["texte"].strip())}</div>\n'


def pied(pre, msg_wa):
    site = "".join(f'<a href="{pre}{c or "./"}">{l}</a>' for k, c, l, _ in MENU if k not in ("contact", "demos"))
    site += f'<a href="{pre}comment-ca-marche.html">Comment ça marche</a><a href="{pre}conditions.html">Conditions</a>'
    demos = "".join(f'<a href="{pre}demo/{d}/">{n}</a>' for d, n in
                    [("restaurant", "Restaurant"), ("boutique", "Boutique"), ("salon", "Salon de coiffure"), ("hotel", "Hôtel et résidence"), ("ecole", "École et formation"), ("pharmacie", "Pharmacie"), ("immobilier", "Agence immobilière")])
    wa = f"{WA}{quote(msg_wa, safe='')}"
    return f"""<footer class="ft"><div class="wrap">
  <div class="ft-g">
    <div class="ft-b"><a class="logo" href="{pre or "./"}" aria-label="WebCraftStudio – accueil"><img src="{pre}logo.svg?v={version_de("logo.svg")}" alt="" width="190" height="36" loading="lazy"></a>
      <p>Des sites web rapides et solides pour les commerces et entreprises du Mali. Devis gratuit, paiement Orange Money ou Wave.</p>
      <a class="btn" href="{wa}" target="_blank" rel="noopener">Écrire sur WhatsApp</a></div>
    <nav class="ft-c ft-s" aria-label="Pages du site"><b>Le site</b>{site}</nav>
    <nav class="ft-c ft-d" aria-label="Démos"><b>Démos à essayer</b>{demos}<a href="{pre}demos.html">Toutes les démos</a></nav>
    <div class="ft-c"><b>Contact</b><a href="{pre}contact.html">Nous écrire</a><a href="tel:{TELEPHONE}">{TELEPHONE_AFFICHE}</a><a href="mailto:{EMAIL}">{EMAIL}</a><span>Bamako, Mali</span></div>
  </div>
  <div class="ft-bot"><span>© 2026 WebCraftStudio · fait avec soin au Mali</span><span>Taillé pour la route</span></div>
</div></footer>
<a class="wa" aria-label="Écrire sur WhatsApp" href="{wa}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/></svg>WhatsApp</a>"""


def tete(pre, titre, desc, url, og_type="website", og_titre=None, extra="", indexer=True):
    og_titre = og_titre or titre
    verif = f'<meta name="google-site-verification" content="{e(GOOGLE_VERIFICATION)}">\n' if GOOGLE_VERIFICATION else ""
    return f"""<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(titre)}</title>
<meta name="description" content="{e(desc)}">
<meta name="robots" content="{"index, follow" if indexer else "noindex, follow"}">
<meta name="theme-color" content="#a6431f">
{verif}<link rel="icon" type="image/svg+xml" href="{pre}favicon.svg?v={version_de("favicon.svg")}">
<link rel="canonical" href="{url}">
<link rel="apple-touch-icon" href="{pre}apple-touch-icon.png?v={version_de("apple-touch-icon.png")}">
<meta property="og:type" content="{og_type}">
<meta property="og:url" content="{url}">
<meta property="og:site_name" content="WebCraftStudio">
<meta property="og:locale" content="fr_FR">
<meta property="og:title" content="{e(og_titre)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:image" content="{ADRESSE_SITE}og-image.jpg">
<meta property="og:image:secure_url" content="{ADRESSE_SITE}og-image.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="WebCraftStudio, création de sites web au Mali">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{e(og_titre)}">
<meta name="twitter:description" content="{e(desc)}">
<meta name="twitter:image" content="{ADRESSE_SITE}og-image.jpg">
{extra}<link rel="preload" href="{pre}fonts/barlow-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{pre}fonts/barlow-condensed-800.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{pre}css/site.css?v={version_de("css/site.css")}">
<script>window.WCS_THF="{pre}css/theme-fleuve.css?v={version_de("css/theme-fleuve.css")}";try{{if(localStorage.getItem("wcs-theme")==="fleuve")document.write('<link id="thf" rel="stylesheet" href="'+WCS_THF+'">')}}catch(e){{}}</script>
<script>try{{if(sessionStorage.getItem("wcs-vu"))document.documentElement.classList.add("deja");sessionStorage.setItem("wcs-vu","1")}}catch(e){{}}</script>
<script type="speculationrules">{{"prerender":[{{"where":{{"and":[{{"href_matches":"/*/demo/*"}},{{"not":{{"selector_matches":"[target=_blank],[download]"}}}}]}},"eagerness":"moderate"}}]}}</script>
</head>"""


def jsonld(obj):
    return '<script type="application/ld+json">' + json.dumps(obj, ensure_ascii=False, separators=(",", ":")) + "</script>\n"


def scripts(pre):
    return f'<script src="{pre}js/stats.js?v={version_de("js/stats.js")}"></script>\n<script src="{pre}js/site.js?v={version_de("js/site.js")}"></script>\n</body>\n</html>\n'


# Anciennes adresses en « #section » (avant le passage à une page par section) : redirection.
REDIRECTION_ANCIENNES_ADRESSES = """<script>(function(){var m={services:"services.html",realisations:"realisations.html",tarifs:"tarifs.html",blog:"blog/",apropos:"a-propos.html",conditions:"conditions.html","ast-gaming":"etude-de-cas-ast-gaming.html",contact:"contact.html"};var h=location.hash.slice(1);if(m[h])location.replace(m[h])})()</script>
<script>try{if(localStorage.getItem("wcs-intro"))document.documentElement.classList.add("no-intro");else localStorage.setItem("wcs-intro","1")}catch(e){}</script>
"""


def construire():
    articles = []
    for nom in sorted(os.listdir(os.path.join(RACINE, "source", "blog"))):
        if nom.endswith(".html"):
            infos, corps = lire_source(os.path.join(RACINE, "source", "blog", nom))
            infos["slug"] = nom[:-5]
            infos["corps"] = corps
            articles.append(infos)
    articles.sort(key=lambda a: a["date"], reverse=True)

    plan = []  # (url, date)

    # ---------- Pages ----------
    for nom in sorted(os.listdir(os.path.join(RACINE, "source", "pages"))):
        if not nom.endswith(".html"):
            continue
        cle = nom[:-5]
        infos, corps = lire_source(os.path.join(RACINE, "source", "pages", nom))
        menu = infos.get("menu", cle)
        sortie = FICHIERS.get(menu, cle + ".html")
        pre = "../" if "/" in sortie else ""
        chemin_url = sortie.replace("index.html", "")
        url = ADRESSE_SITE + chemin_url
        extra, debut = "", ""
        if menu == "accueil":
            faq = [(remplir(x["question"], "faq.json"), remplir(x["reponse"], "faq.json"))
                   for x in json.load(open(os.path.join(RACINE, "donnees", "faq.json"), encoding="utf-8"))]
            extra = jsonld([
                {"@context": "https://schema.org", "@type": "WebSite", "name": "WebCraftStudio", "alternateName": ["Web Craft Studio", "WebCraft Studio"],
                 "url": ADRESSE_SITE, "inLanguage": "fr"},
                {"@context": "https://schema.org", "@type": "ProfessionalService", "@id": ADRESSE_SITE + "#entreprise",
                 "name": "WebCraftStudio", "alternateName": "Web Craft Studio", "url": ADRESSE_SITE,
                 "logo": ADRESSE_SITE + "apple-touch-icon.png", "image": ADRESSE_SITE + "og-image.jpg",
                 "description": "Agence de création et de vente de sites web au Mali : sites vitrines, boutiques en ligne, sites de restaurant, référencement Google.",
                 "telephone": TELEPHONE, "email": EMAIL, "priceRange": f"{VALEURS['prix_min']} – {VALEURS['prix_max']} FCFA", "currenciesAccepted": "XOF",
                 "paymentAccepted": "Orange Money, Wave", "areaServed": {"@type": "Country", "name": "Mali"},
                 "address": {"@type": "PostalAddress", "addressLocality": "Bamako", "addressCountry": "ML"},
                 "knowsAbout": ["Création de site web", "Site vitrine", "Boutique en ligne", "Référencement Google", "Site de restaurant"],
                 "hasOfferCatalog": {"@type": "OfferCatalog", "name": "Sites web", "itemListElement": [
                     {"@type": "Offer", "name": n, "price": p, "priceCurrency": "XOF", "url": ADRESSE_SITE + "tarifs.html",
                      "itemOffered": {"@type": "Service", "name": n}} for n, p in
                     [("Site vitrine", int(VALEURS["p_vitrine"])), ("Site business", int(VALEURS["p_business"])),
                      ("Boutique en ligne", int(VALEURS["p_boutique"]))]]}},
                {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
                    {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]}]) + REDIRECTION_ANCIENNES_ADRESSES
            debut = open(os.path.join(RACINE, "source", "intro-accueil.html"), encoding="utf-8").read()
            corps = corps.replace("<!-- FAQ -->", '<div id="faq-l">\n' + "\n".join(f"      <details><summary>{e(q)}</summary><p>{e(r)}</p></details>" for q, r in faq) + "\n</div>")
        if "<!-- LISTE_ARTICLES -->" in corps:
            cartes = []
            for a in articles:
                cartes.append(f'''    <article class="card post"><small>{e(a["categorie"])} · {a["lecture"]} min</small><h3><a href="{a["slug"]}.html">{e(a["titre"])}</a></h3>
      <p>{e(a["resume"])}</p>
      <a class="more" href="{a["slug"]}.html">Lire l’article →</a></article>''')
            corps = corps.replace("<!-- LISTE_ARTICLES -->", '<h2 class="vh">Tous les articles</h2>\n' + "\n".join(cartes).lstrip())
        actif = menu if any(menu == m[0] for m in MENU) else ""
        if menu != "accueil" and infos.get("index", "oui") != "non":
            nom_court = next((m[2] for m in MENU if m[0] == menu), infos["titre"].split("|")[0].strip())
            extra += jsonld({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Accueil", "item": ADRESSE_SITE},
                {"@type": "ListItem", "position": 2, "name": nom_court, "item": url}]})
        indexer = infos.get("index", "oui") != "non"
        page = (tete(pre, infos["titre"], infos["description"], url, extra=extra, og_titre=infos.get("partage"), indexer=indexer)
                + f'\n<body class="p-{cle}" data-page="{cle}">\n' + debut
                + entete_menu(pre, actif) + "\n" + annonce() + "\n<main>\n" + corps.rstrip() + "\n</main>\n\n"
                + pied(pre, "Bonjour WebCraftStudio, je souhaite un devis pour mon site web") + "\n" + scripts(pre))
        cible = os.path.join(RACINE, sortie)
        os.makedirs(os.path.dirname(cible), exist_ok=True)
        open(cible, "w", encoding="utf-8").write(typographie(page))
        if indexer:
            plan.append((url, date_contenu(url, page)))

    # ---------- Articles ----------
    for a in articles:
        url = ADRESSE_SITE + "blog/" + a["slug"] + ".html"
        t = a["titre"]
        ld = jsonld([{
            "@context": "https://schema.org", "@type": "BlogPosting", "headline": t, "description": a["description"], "inLanguage": "fr",
            "datePublished": a["date"], "dateModified": a.get("modifie", a["date"]), "mainEntityOfPage": url, "image": ADRESSE_SITE + "og-image.jpg",
            "author": {"@type": "Organization", "name": "WebCraftStudio", "url": ADRESSE_SITE},
            "publisher": {"@type": "Organization", "name": "WebCraftStudio", "logo": {"@type": "ImageObject", "url": ADRESSE_SITE + "apple-touch-icon.png"}},
        }, {
            "@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Accueil", "item": ADRESSE_SITE},
                {"@type": "ListItem", "position": 2, "name": "Blog", "item": ADRESSE_SITE + "blog/"},
                {"@type": "ListItem", "position": 3, "name": t, "item": url}]}])
        ld += f'<meta property="article:published_time" content="{a["date"]}">\n'
        autres = "\n".join(f'    <a href="{o["slug"]}.html">{e(o["titre"])} →</a>' for o in [x for x in articles if x is not a][:4])
        msg = f"Bonjour WebCraftStudio, j’ai lu votre article « {t} » et je souhaite un devis pour mon site web"
        page = (tete("../", t + " | WebCraftStudio", a["description"], url, og_type="article", og_titre=t, extra=ld)
                + f'\n<body class="p-article" data-page="blog/{a["slug"]}">\n' + entete_menu("../", "blog") + annonce() + f"""

<main>
<article class="art">
  <div class="crumb"><a href="../">Accueil</a> › <a href="./">Blog</a> › {e(a["categorie"])}</div>
  <h1>{e(t)}</h1>
  <p class="meta">Publié le <time datetime="{a["date"]}">{date_fr(a["date"])}</time> · {a["lecture"]} min de lecture · par l’équipe WebCraftStudio</p>
{a["corps"].strip()}
</article>

<div class="wrap" style="margin-top:48px"><div class="cta"><h2>Un projet de site ?</h2><p>Racontez-nous votre activité sur WhatsApp. Le devis est gratuit, et une vraie personne vous répond.</p><div class="row" style="justify-content:center"><a class="btn" href="{WA}{quote(msg, safe="")}" target="_blank" rel="noopener">Demander un devis</a><a class="btn ghost" href="../tarifs.html">Voir les tarifs</a></div></div></div>

<div class="more-posts">
  <h2>À lire aussi</h2>
{autres}
</div>
</main>

""" + pied("../", msg) + "\n" + scripts("../"))
        open(os.path.join(RACINE, "blog", a["slug"] + ".html"), "w", encoding="utf-8").write(typographie(page))
        plan.append((url, a.get("modifie", a["date"])))

    # ---------- Plan du site ----------
    plan.sort(key=lambda p: (p[0] != ADRESSE_SITE, p[1] is not None, p[0]))
    lignes = []
    for url, date in plan:
        lignes.append(f"  <url><loc>{url}</loc>" + (f"<lastmod>{date}</lastmod>" if date else "") + "</url>")
    json.dump(DATES, open(_DATES_F, "w", encoding="utf-8"), ensure_ascii=False, indent=1, sort_keys=True)
    open(os.path.join(RACINE, "sitemap.xml"), "w", encoding="utf-8").write(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "\n".join(lignes) + "\n</urlset>\n")
    stats = os.path.join(RACINE, "js", "stats.js")
    code = re.sub(r"[^a-z0-9-]", "", REGLAGES["codes"].get("statistiques", "").lower())
    texte = open(stats, encoding="utf-8").read()
    open(stats, "w", encoding="utf-8").write(re.sub(r'var WCS_GOATCOUNTER = ".*?";', f'var WCS_GOATCOUNTER = "{code}";', texte))
    open(os.path.join(RACINE, "robots.txt"), "w", encoding="utf-8").write(f"User-agent: *\nAllow: /\nSitemap: {ADRESSE_SITE}sitemap.xml\n")
    print(f"Site construit : {len(plan) - len(articles)} pages, {len(articles)} articles.")


def prix_des_demos():
    """Met à jour les prix écrits dans les démos (<b data-prix="vitrine">, "business+reservation"…)."""
    tous = {k: f["prix"] for k, f in REGLAGES["formules"].items()}
    tous.update(REGLAGES["options"])
    dossier = os.path.join(RACINE, "demo")
    for nom in sorted(os.listdir(dossier)):
        chemin = os.path.join(dossier, nom, "index.html")
        if not os.path.isfile(chemin):
            continue
        with open(chemin, encoding="utf-8") as f:
            texte = f.read()
        def prix(m):
            total = sum(tous.get(k.strip(), 0) for k in m.group(2).split("+"))
            return f'{m.group(1)}{nombre(total)} FCFA</b>'
        nouveau = re.sub(r'(<b data-prix="([a-z+]+)">)[^<]*</b>', prix, texte)
        if nouveau != texte:
            with open(chemin, "w", encoding="utf-8") as f:
                f.write(nouveau)


if __name__ == "__main__":
    import theme_fleuve
    theme_fleuve.generer()  # le thème Fleuve suit toujours site.css
    construire()
    prix_des_demos()
