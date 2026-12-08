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
Dans les fichiers source, {{email}} est remplacé par l'adresse e-mail ci-dessous.

En-tête, menu, pied de page et bouton WhatsApp sont communs : ils se modifient ici, une seule fois.
"""
import html, json, os, re
from urllib.parse import quote

# ---------------------------------------------------------------------------
# RÉGLAGES DU SITE : à changer ici si l'adresse du site ou l'e-mail change.
# ---------------------------------------------------------------------------
import datetime
AUJOURDHUI = datetime.date.today().isoformat()
GOOGLE_VERIFICATION = ""   # code donné par Google Search Console (balise HTML), à coller ici
ADRESSE_SITE = "https://ast7x.github.io/WebCraft-Studio/"   # avec un « / » à la fin
EMAIL = "WebCraftStudio112@gmail.com"
TELEPHONE = "+22379303841"
TELEPHONE_AFFICHE = "+223 79 30 38 41"
# ---------------------------------------------------------------------------

RACINE = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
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


def lire_source(chemin):
    texte = open(chemin, encoding="utf-8").read()
    m = re.match(r"<!--\n(.*?)\n-->\n", texte, re.S)
    if not m:
        raise SystemExit(f"{chemin} : bloc d'informations <!-- ... --> manquant au début du fichier")
    infos = {}
    for ligne in m.group(1).splitlines():
        if ":" in ligne:
            cle, val = ligne.split(":", 1)
            infos[cle.strip()] = val.strip()
    corps = texte[m.end():].replace("{{email}}", EMAIL)
    return infos, corps


def date_fr(iso):
    a, m, j = iso.split("-")
    return f"{int(j)} {MOIS[int(m) - 1]} {a}"


def entete_menu(pre, actif):
    liens = []
    for cle, cible, libelle, icone in MENU:
        attrs = ' class="on" aria-current="page"' if cle == actif else ""
        if cle == "apropos":
            attrs = attrs.replace('class="on"', 'class="on d"') if attrs else ' class="d"'
        if cle == "contact":
            attrs = attrs.replace('class="on"', 'class="on k"') if attrs else ' class="k"'
        svg = f'<svg aria-hidden="true" viewBox="0 0 24 24">{icone}</svg>' if icone else ""
        liens.append(f'    <a href="{pre}{cible or "./"}"{attrs}>{svg}{libelle}</a>')
    tl = "" if actif == "apropos" else f'  <a class="tl" href="{pre}a-propos.html">À propos</a>\n'
    return f"""<header class="top"><div class="wrap">
  <a class="logo" href="{pre or "./"}" aria-label="WebCraftStudio – accueil"><img src="{pre}logo.svg" alt="" width="190" height="36"></a>
{tl}  <nav id="nv" aria-label="Menu principal">
{chr(10).join(liens)}
  </nav>
</div></header>"""


def pied(pre, msg_wa):
    liens = "".join(f'<a href="{pre}{c or "./"}">{"Réalisations" if k == "realisations" else l}</a>' for k, c, l, _ in MENU if k != "contact")
    liens += f'<a href="{pre}comment-ca-marche.html">Comment ça marche</a><a href="{pre}conditions.html">Conditions</a><a href="{pre}contact.html">Contact</a>'
    return f"""<footer><div class="wrap">
  <div>{liens}</div>
  <div>Taillé pour la route · fait avec soin au Mali · © 2026 WebCraftStudio · WhatsApp {TELEPHONE_AFFICHE} · {EMAIL}</div>
</div></footer>
<a class="wa" aria-label="Écrire sur WhatsApp" href="{WA}{quote(msg_wa, safe="")}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/></svg>WhatsApp</a>"""


def tete(pre, titre, desc, url, og_type="website", og_titre=None, extra=""):
    og_titre = og_titre or titre
    verif = f'<meta name="google-site-verification" content="{e(GOOGLE_VERIFICATION)}">\n' if GOOGLE_VERIFICATION else ""
    return f"""<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(titre)}</title>
<meta name="description" content="{e(desc)}">
<meta name="robots" content="index, follow">
<meta name="theme-color" content="#2f6b3a">
{verif}<link rel="icon" type="image/svg+xml" href="{pre}favicon.svg">
<link rel="canonical" href="{url}">
<link rel="apple-touch-icon" href="{pre}apple-touch-icon.png">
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
<link rel="stylesheet" href="{pre}css/site.css">
</head>"""


def jsonld(obj):
    return '<script type="application/ld+json">' + json.dumps(obj, ensure_ascii=False, separators=(",", ":")) + "</script>\n"


def scripts(pre):
    return f'<script src="{pre}js/stats.js"></script>\n<script src="{pre}js/site.js"></script>\n</body>\n</html>\n'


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
            faq = json.load(open(os.path.join(RACINE, "source", "faq-accueil.json"), encoding="utf-8"))
            extra = jsonld([
                {"@context": "https://schema.org", "@type": "WebSite", "name": "WebCraftStudio", "alternateName": ["Web Craft Studio", "WebCraft Studio"],
                 "url": ADRESSE_SITE, "inLanguage": "fr"},
                {"@context": "https://schema.org", "@type": "ProfessionalService", "@id": ADRESSE_SITE + "#entreprise",
                 "name": "WebCraftStudio", "alternateName": "Web Craft Studio", "url": ADRESSE_SITE,
                 "logo": ADRESSE_SITE + "apple-touch-icon.png", "image": ADRESSE_SITE + "og-image.jpg",
                 "description": "Agence de création et de vente de sites web au Mali : sites vitrines, boutiques en ligne, sites de restaurant, référencement Google.",
                 "telephone": TELEPHONE, "email": EMAIL, "priceRange": "75 000 – 300 000 FCFA", "currenciesAccepted": "XOF",
                 "paymentAccepted": "Orange Money", "areaServed": {"@type": "Country", "name": "Mali"},
                 "address": {"@type": "PostalAddress", "addressLocality": "Bamako", "addressCountry": "ML"},
                 "knowsAbout": ["Création de site web", "Site vitrine", "Boutique en ligne", "Référencement Google", "Site de restaurant"],
                 "hasOfferCatalog": {"@type": "OfferCatalog", "name": "Sites web", "itemListElement": [
                     {"@type": "Offer", "name": n, "price": p, "priceCurrency": "XOF", "url": ADRESSE_SITE + "tarifs.html",
                      "itemOffered": {"@type": "Service", "name": n}} for n, p in
                     [("Site vitrine", 75000), ("Site business", 150000), ("Boutique en ligne", 300000)]]}},
                {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
                    {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]}]) + REDIRECTION_ANCIENNES_ADRESSES
            debut = open(os.path.join(RACINE, "source", "intro-accueil.html"), encoding="utf-8").read()
            corps = corps.replace("<!-- FAQ -->", "\n".join(f"      <details><summary>{e(q)}</summary><p>{e(r)}</p></details>" for q, r in faq))
        if "<!-- LISTE_ARTICLES -->" in corps:
            cartes = []
            for a in articles:
                cartes.append(f'''    <article class="card post"><small>{e(a["categorie"])} · {a["lecture"]} min</small><h3><a href="{a["slug"]}.html">{e(a["titre"])}</a></h3>
      <p>{e(a["resume"])}</p>
      <a class="more" href="{a["slug"]}.html">Lire l’article →</a></article>''')
            corps = corps.replace("<!-- LISTE_ARTICLES -->", "\n".join(cartes).lstrip())
        actif = menu if any(menu == m[0] for m in MENU) else ""
        page = (tete(pre, infos["titre"], infos["description"], url, extra=extra, og_titre=infos.get("partage"))
                + f'\n<body class="p-{cle}" data-page="{cle}">\n' + debut
                + entete_menu(pre, actif) + "\n\n<main>\n" + corps.rstrip() + "\n</main>\n\n"
                + pied(pre, "Bonjour WebCraftStudio, je souhaite un devis pour mon site web") + "\n" + scripts(pre))
        cible = os.path.join(RACINE, sortie)
        os.makedirs(os.path.dirname(cible), exist_ok=True)
        open(cible, "w", encoding="utf-8").write(page)
        plan.append((url, AUJOURDHUI))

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
        page = (tete("../", t + " | Blog WebCraftStudio", a["description"], url, og_type="article", og_titre=t, extra=ld)
                + f'\n<body class="p-article" data-page="blog/{a["slug"]}">\n' + entete_menu("../", "blog") + f"""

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
        open(os.path.join(RACINE, "blog", a["slug"] + ".html"), "w", encoding="utf-8").write(page)
        plan.append((url, a.get("modifie", a["date"])))

    # ---------- Plan du site ----------
    plan.sort(key=lambda p: (p[0] != ADRESSE_SITE, p[1] is not None, p[0]))
    lignes = []
    for url, date in plan:
        lignes.append(f"  <url><loc>{url}</loc>" + (f"<lastmod>{date}</lastmod>" if date else "") + "</url>")
    open(os.path.join(RACINE, "sitemap.xml"), "w", encoding="utf-8").write(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "\n".join(lignes) + "\n</urlset>\n")
    open(os.path.join(RACINE, "robots.txt"), "w", encoding="utf-8").write(f"User-agent: *\nAllow: /\nSitemap: {ADRESSE_SITE}sitemap.xml\n")
    print(f"Site construit : {len(plan) - len(articles)} pages, {len(articles)} articles.")


if __name__ == "__main__":
    construire()
