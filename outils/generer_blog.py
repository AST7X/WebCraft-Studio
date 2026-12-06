#!/usr/bin/env python3
"""Génère les pages d'articles du blog (blog/*.html) à partir d'un gabarit commun."""
import html, json, os, sys

ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
BASE = "https://ast7x.github.io/WebCraftStudio/"
DATE = "2026-12-06"
DATE_FR = "6 décembre 2026"
WA = "https://wa.me/22379303841?text="

from urllib.parse import quote

ARTICLES = [
{
"slug": "pourquoi-un-site-web",
"cat": "Visibilité",
"title": "Pourquoi votre entreprise a besoin d’un site web",
"desc": "Vos clients cherchent d’abord sur leur téléphone. Voici pourquoi un site web aide une entreprise malienne à être trouvée, à rassurer et à vendre.",
"excerpt": "Aujourd’hui, vos clients cherchent d’abord sur leur téléphone : un commerce, un restaurant, un artisan. Si vous n’apparaissez pas, ils choisissent quelqu’un d’autre.",
"read": 4,
"body": """
<p>Aujourd’hui, vos clients cherchent d’abord sur leur téléphone : un commerce, un restaurant, un artisan, une école. Si vous n’apparaissez pas, ils choisissent quelqu’un d’autre, souvent sans même savoir que vous existiez.</p>
<p>Un site web travaille pour vous jour et nuit. Il présente vos produits, vos prix, vos horaires et votre localisation, même quand votre boutique est fermée ou que vous êtes occupé avec un autre client.</p>

<h2>1. Être trouvé sur Google</h2>
<p>Quand quelqu’un tape « traiteur Bamako » ou « réparation téléphone Kalaban Coura », Google affiche des sites web et des fiches d’établissement. Une page Facebook ou un statut WhatsApp n’y apparaît presque jamais. Un site bien construit, avec les bons titres et une description claire de votre activité, vous donne une chance d’être dans ces résultats.</p>

<h2>2. Rassurer avant le premier contact</h2>
<p>Avant d’appeler ou d’envoyer de l’argent, un client veut savoir à qui il a affaire. Un site avec vos réalisations, vos prix ou une fourchette de prix, vos conditions et un numéro de contact paraît plus sérieux qu’un simple profil sur les réseaux sociaux. C’est souvent ce qui fait la différence face à un concurrent.</p>

<h2>3. Répondre aux mêmes questions une seule fois</h2>
<p>« Vous êtes où ? », « Vous livrez ? », « C’est combien ? » : si vous recevez ces questions tous les jours sur WhatsApp, une page claire y répond à votre place. Vous gagnez du temps et le client a l’information tout de suite.</p>

<h2>4. Un espace qui vous appartient</h2>
<p>Les réseaux sociaux sont utiles, mais vous ne contrôlez ni l’affichage ni les règles. Une publication peut ne toucher qu’une petite partie de vos abonnés, et un compte peut être bloqué du jour au lendemain. Votre site, lui, vous appartient. Vous y mettez ce que vous voulez : un bouton WhatsApp, un catalogue, des photos de vos réalisations, vos moyens de paiement.</p>

<div class="note"><b>Notre conseil :</b> utilisez les deux. Les réseaux sociaux pour attirer l’attention, le site pour présenter votre offre en entier et transformer l’intérêt en commande.</div>

<h2>Par où commencer ?</h2>
<p>Commencez simple : une page d’accueil claire, vos services avec leurs prix, et un moyen de vous contacter en un clic. Vous pourrez ajouter des pages ensuite, au rythme de votre activité. Notre formule <a href="../#tarifs">Vitrine</a> est pensée exactement pour ce premier pas.</p>
"""
},
{
"slug": "vendre-whatsapp-orange-money",
"cat": "Vente en ligne",
"title": "Vendre en ligne avec WhatsApp et Orange Money",
"desc": "Pas besoin de carte bancaire pour vendre en ligne au Mali. Comment une boutique web, WhatsApp et Orange Money fonctionnent ensemble, étape par étape.",
"excerpt": "Pas besoin d’une carte bancaire pour vendre en ligne. Beaucoup de clients préfèrent discuter sur WhatsApp et payer par Orange Money, avec les outils qu’ils utilisent déjà.",
"read": 5,
"body": """
<p>Pas besoin d’une carte bancaire pour vendre en ligne. Au Mali, beaucoup de clients préfèrent discuter sur WhatsApp et payer par Orange Money, avec les outils qu’ils utilisent déjà tous les jours. Une boutique en ligne bien pensée s’appuie sur ces habitudes au lieu de les combattre.</p>

<h2>Le parcours d’une commande</h2>
<ol>
<li><b>Le client choisit ses articles</b> sur votre site : photos, prix, tailles ou couleurs. Il les ajoute à son panier et voit le total.</li>
<li><b>Il appuie sur « Commander sur WhatsApp »</b>. Un message déjà rédigé s’ouvre avec la liste des articles, les quantités et le montant. Il n’a plus qu’à l’envoyer.</li>
<li><b>Vous confirmez</b> la disponibilité et le prix de livraison dans la conversation.</li>
<li><b>Le client paie par Orange Money</b> au numéro indiqué, puis envoie la capture de confirmation avec son adresse.</li>
<li><b>Vous livrez.</b></li>
</ol>

<h2>Pourquoi ça marche</h2>
<ul>
<li><b>Aucune barrière :</b> pas de carte bancaire, pas de compte à créer, pas d’application à installer.</li>
<li><b>La confiance :</b> le client parle à une vraie personne avant de payer. C’est rassurant, surtout pour un premier achat.</li>
<li><b>Moins d’erreurs :</b> la commande arrive écrite et complète, vous n’avez pas à tout redemander.</li>
<li><b>Simple pour vous :</b> pas de système de paiement compliqué à gérer, vous gardez votre façon de travailler.</li>
</ul>

<h2>Ce qu’il faut afficher clairement</h2>
<p>Pour que le client commande sans hésiter, votre boutique doit répondre à ses questions avant même qu’il les pose :</p>
<ul>
<li>le prix de chaque article, en FCFA ;</li>
<li>les zones et les frais de livraison, ou le montant à partir duquel elle est offerte ;</li>
<li>les délais de livraison ;</li>
<li>comment se passe le paiement, et à quel moment ;</li>
<li>votre numéro de contact.</li>
</ul>

<div class="note">C’est exactement le fonctionnement de la boutique <a href="../#ast-gaming">AST Gaming</a> que nous avons créée : catalogue, panier, codes promo, commande sur WhatsApp et paiement par Orange Money.</div>

<h2>Et quand les commandes augmentent ?</h2>
<p>Quand vous recevez beaucoup de commandes, quelques réflexes aident : des réponses rapides enregistrées dans WhatsApp Business pour les questions fréquentes, des étiquettes pour suivre chaque commande (« à payer », « payée », « livrée »), et des fiches produits à jour pour ne pas vendre un article en rupture.</p>
"""
},
{
"slug": "erreurs-premier-site",
"cat": "Conseils",
"title": "5 erreurs à éviter pour votre premier site",
"desc": "Trop de contenu, version mobile négligée, photos floues… Les 5 erreurs les plus courantes quand on lance son premier site web, et comment les éviter.",
"excerpt": "Vouloir tout mettre dès le début, négliger la version mobile, utiliser des photos floues… Les erreurs les plus fréquentes, et comment les éviter.",
"read": 4,
"body": """
<p>Un premier site web, c’est une étape importante. Voici les cinq erreurs que nous voyons le plus souvent, et comment les éviter facilement.</p>

<h2>1. Vouloir tout mettre dès le début</h2>
<p>Dix pages, un blog, une galerie, une boutique… et le site n’est jamais terminé. Mieux vaut un site simple en ligne qu’un site parfait qui reste un projet. Commencez par l’essentiel : qui vous êtes, ce que vous proposez, combien ça coûte et comment vous contacter. Le reste viendra ensuite.</p>

<h2>2. Négliger la version mobile</h2>
<p>La plupart de vos visiteurs arrivent depuis un téléphone. Si le texte est trop petit, si les boutons sont difficiles à toucher ou si la page met longtemps à s’afficher, ils partent. Testez toujours votre site sur un téléphone, de préférence un modèle d’entrée de gamme, avec une connexion mobile.</p>

<h2>3. Utiliser des photos floues ou trop lourdes</h2>
<p>Une photo floue donne une mauvaise image de votre travail. Une photo trop lourde ralentit le site et consomme le forfait internet de vos clients. Prenez vos photos à la lumière du jour, sur un fond propre, et faites-les réduire avant de les mettre en ligne.</p>

<h2>4. Oublier d’indiquer comment vous contacter</h2>
<p>Cela paraît évident, et pourtant : un numéro caché en bas de page, pas de bouton WhatsApp, pas d’adresse. Votre contact doit être visible partout, en un clic. Sur téléphone, un bouton WhatsApp toujours visible est souvent le plus efficace.</p>

<h2>5. Ne jamais mettre le site à jour</h2>
<p>Des prix d’il y a deux ans, des horaires qui ont changé, un produit qui n’existe plus : le client perd confiance. Mettez à jour vos informations dès qu’elles changent, et ajoutez de temps en temps une nouvelle réalisation ou une actualité.</p>

<div class="note"><b>Avant la mise en ligne :</b> relisez tous vos textes et faites tester le site par un proche qui ne le connaît pas. Demandez-lui de trouver votre prix et de vous contacter. S’il hésite, il faut simplifier.</div>
"""
},
{
"slug": "prix-site-web-mali",
"cat": "Budget",
"title": "Combien coûte un site web au Mali ?",
"desc": "Site vitrine, site business ou boutique en ligne : ce qui fait varier le prix d’un site web au Mali, nos tarifs en FCFA et les frais à prévoir après la mise en ligne.",
"excerpt": "Site vitrine, site business ou boutique : ce qui fait varier le prix d’un site web, ce que comprennent nos formules en FCFA et les frais à prévoir ensuite.",
"read": 5,
"body": """
<p>« C’est combien, un site ? » C’est la première question qu’on nous pose, et la réponse honnête est : ça dépend de ce dont vous avez besoin. Voici ce qui fait varier le prix, et ce que coûtent nos formules.</p>

<h2>Ce qui fait varier le prix</h2>
<ul>
<li><b>Le nombre de pages :</b> une page de présentation n’a pas le même coût qu’un site de huit pages avec services, réalisations et blog.</li>
<li><b>La vente en ligne :</b> une boutique demande un catalogue, un panier, la gestion des produits et un parcours de commande. C’est plus de travail qu’un site vitrine.</li>
<li><b>Les contenus :</b> si vous fournissez vos textes, votre logo et vos photos, le travail est plus rapide. Sinon, il faut les créer.</li>
<li><b>Le référencement :</b> apparaître sur Google demande un travail sur les titres, les descriptions et la structure du site.</li>
<li><b>Le nom de domaine et l’hébergement :</b> votre propre adresse web (par exemple <i>votre-entreprise.com</i>) et l’espace où le site est stocké.</li>
</ul>

<h2>Nos formules</h2>
<table>
<tr><th>Formule</th><th>Prix</th><th>Pour qui</th></tr>
<tr><td>Vitrine</td><td>75&nbsp;000&nbsp;FCFA</td><td>Présenter votre activité sur 3 pages maximum, livré en 7 jours.</td></tr>
<tr><td>Business</td><td>150&nbsp;000&nbsp;FCFA</td><td>Jusqu’à 8 pages, référencement Google de base et statistiques de visites, livré en 14 jours.</td></tr>
<tr><td>Boutique</td><td>300&nbsp;000&nbsp;FCFA</td><td>Vente en ligne complète avec commande sur WhatsApp, livrée en 21 jours.</td></tr>
</table>

<h2>Les options</h2>
<ul>
<li>Création de logo : 5 000 FCFA</li>
<li>Rédaction des textes : 5 000 FCFA</li>
<li>Référencement Google avancé : 40 000 FCFA</li>
<li>Nom de domaine et hébergement pour un an : 25 000 FCFA</li>
<li>Page supplémentaire : 10 000 FCFA par page</li>
</ul>
<p>Pour calculer le prix de votre projet, utilisez notre <a href="../#tarifs">simulateur de prix</a> : vous composez votre site et vous voyez le total tout de suite.</p>

<h2>Les frais après la mise en ligne</h2>
<p>Un site a quelques frais réguliers qu’il vaut mieux connaître dès le départ :</p>
<ul>
<li><b>Le renouvellement du nom de domaine et de l’hébergement</b>, chaque année.</li>
<li><b>La maintenance</b>, si vous voulez que nous fassions les mises à jour et les modifications pour vous : 15 000 FCFA par mois. Elle est facultative.</li>
</ul>

<div class="note"><b>Comment se passe le paiement ?</b> Le devis est gratuit. Un acompte de 50 % par Orange Money lance le projet, et le solde est réglé à la livraison. Tous les détails sont dans nos <a href="../#conditions">conditions</a>.</div>

<h2>Le bon choix pour commencer</h2>
<p>Si vous débutez, la formule Vitrine suffit souvent : elle vous rend visible et joignable. Vous pourrez passer à une formule plus complète quand votre activité le demandera. En cas de doute, écrivez-nous : nous vous conseillons la formule adaptée, sans vous pousser à prendre plus que nécessaire.</p>
"""
},
{
"slug": "apparaitre-google-maps",
"cat": "Référencement",
"title": "Apparaître sur Google Maps : le guide pour les commerces au Mali",
"desc": "Créez votre fiche d’établissement Google gratuite pour apparaître sur Google Maps et dans les recherches locales à Bamako et partout au Mali. Le guide étape par étape.",
"excerpt": "Quand on cherche « pharmacie près de moi », Google affiche une carte avec des commerces. Voici comment y faire apparaître le vôtre, gratuitement.",
"read": 5,
"body": """
<p>Quand quelqu’un cherche « restaurant près de moi » ou « quincaillerie Bamako », Google affiche souvent une carte avec quelques commerces, leurs horaires, leurs photos et leurs avis. Ces commerces ont une <b>fiche d’établissement Google</b> (anciennement Google My Business). Bonne nouvelle : elle est gratuite.</p>

<h2>Ce que contient une fiche d’établissement</h2>
<ul>
<li>le nom, la catégorie et la position de votre commerce sur la carte ;</li>
<li>vos horaires d’ouverture ;</li>
<li>votre numéro de téléphone et l’adresse de votre site web ;</li>
<li>des photos de votre boutique, de vos produits ou de vos réalisations ;</li>
<li>les avis de vos clients.</li>
</ul>

<h2>Créer votre fiche, étape par étape</h2>
<ol>
<li>Connectez-vous avec un compte Google (une adresse Gmail suffit) sur <b>business.google.com</b>.</li>
<li>Saisissez le nom exact de votre entreprise et choisissez la catégorie qui décrit le mieux votre activité.</li>
<li>Placez précisément votre commerce sur la carte. Au Mali, où les adresses sont souvent approximatives, ce repère est précieux pour vos clients. Si vous vous déplacez chez vos clients sans accueillir de public, indiquez plutôt votre zone d’intervention.</li>
<li>Ajoutez votre numéro de téléphone et votre site web.</li>
<li>Validez votre fiche en suivant la méthode de vérification que Google vous propose. Elle varie selon les cas.</li>
</ol>

<h2>Bien remplir sa fiche</h2>
<ul>
<li><b>Des photos réelles et nettes :</b> la devanture pour qu’on vous reconnaisse, l’intérieur, vos produits.</li>
<li><b>Des horaires exacts,</b> y compris les jours fériés et les horaires spéciaux pendant le Ramadan.</li>
<li><b>Une description simple</b> de ce que vous faites et des quartiers que vous servez.</li>
<li><b>Un lien vers votre site web :</b> la fiche attire le client, le site le convainc avec vos prix, vos réalisations et un bouton WhatsApp.</li>
</ul>

<h2>Les avis clients</h2>
<p>Les avis rassurent les nouveaux clients. Demandez à vos clients satisfaits de laisser un avis : vous pouvez leur envoyer le lien de votre fiche sur WhatsApp après une commande réussie. Répondez à tous les avis, y compris les critiques, poliment et rapidement : les futurs clients lisent aussi vos réponses.</p>

<div class="note"><b>Fiche Google et site web vont ensemble.</b> La fiche vous rend visible sur la carte, le site présente votre offre en détail. Notre formule <a href="../#tarifs">Business</a> comprend le référencement Google de base pour que les deux travaillent ensemble.</div>
"""
},
{
"slug": "site-web-ou-page-facebook",
"cat": "Visibilité",
"title": "Site web ou page Facebook : que choisir ?",
"desc": "Page Facebook, compte Instagram ou vrai site web : les avantages et les limites de chacun pour une entreprise au Mali, et comment les faire travailler ensemble.",
"excerpt": "Beaucoup d’entreprises commencent avec une page Facebook. C’est un bon début, mais ce n’est pas la même chose qu’un site. Avantages et limites de chacun.",
"read": 4,
"body": """
<p>Beaucoup d’entreprises au Mali commencent avec une page Facebook, un compte Instagram ou TikTok. C’est gratuit, rapide et vos clients y sont déjà. Alors, pourquoi payer pour un site web ? Voici une comparaison honnête.</p>

<h2>Ce que les réseaux sociaux font bien</h2>
<ul>
<li><b>Attirer l’attention :</b> une vidéo ou une photo peut être partagée et toucher de nouvelles personnes.</li>
<li><b>Créer une relation :</b> commentaires, messages, publications régulières.</li>
<li><b>Démarrer gratuitement</b> et en quelques minutes.</li>
</ul>

<h2>Leurs limites</h2>
<ul>
<li><b>Vous ne contrôlez pas l’affichage :</b> vos publications ne sont montrées qu’à une partie de vos abonnés, selon les choix de la plateforme.</li>
<li><b>Les informations se perdent :</b> vos prix ou votre catalogue disparaissent sous les nouvelles publications. Le client doit faire défiler ou vous écrire pour savoir.</li>
<li><b>Peu de visibilité sur Google :</b> une personne qui cherche votre activité sur Google trouvera plus facilement un site web.</li>
<li><b>Un risque :</b> un compte piraté ou suspendu, et vous perdez votre vitrine du jour au lendemain.</li>
</ul>

<h2>Ce qu’apporte un site web</h2>
<ul>
<li><b>Une adresse à vous,</b> que vous pouvez mettre sur vos cartes de visite, votre devanture et vos publications.</li>
<li><b>Une information toujours à jour et bien rangée :</b> services, prix, réalisations, horaires, conditions.</li>
<li><b>Un vrai catalogue</b> avec panier et commande sur WhatsApp, si vous vendez des produits.</li>
<li><b>Une image plus professionnelle,</b> qui rassure avant le premier contact.</li>
</ul>

<h2>La bonne réponse : les deux</h2>
<p>Les réseaux sociaux et le site web ne sont pas en concurrence. Utilisez les réseaux pour attirer et pour garder le contact. Dans chaque publication, renvoyez vers votre site, où le client trouve tout : vos prix, vos réalisations et un bouton pour vous écrire.</p>

<div class="note"><b>Par où commencer ?</b> Si vous avez déjà une page Facebook active, un site vitrine de quelques pages suffit pour compléter. Notre formule <a href="../#tarifs">Vitrine</a> est faite pour ça, et le simulateur de prix vous donne le total en quelques secondes.</div>
"""
},
]

NAV = """  <nav id="nv">
    <a href="../#accueil"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg>Accueil</a>
    <a href="../#services"><svg aria-hidden="true" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>Services</a>
    <a href="../#realisations"><svg aria-hidden="true" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>Projets</a>
    <a href="../#tarifs"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1"/></svg>Tarifs</a>
    <a class="on" href="../#blog" aria-current="page"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 3h14v18H5z"/><path d="M9 8h6M9 12h6M9 16h4"/></svg>Blog</a>
    <a href="../#contact"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>Contact</a>
  </nav>"""

FAVICON = None  # copied from index.html

def page(a, favicon):
    url = BASE + "blog/" + a["slug"] + ".html"
    t = a["title"]
    full_title = t + " | Blog WebCraftStudio"
    ld = [{
        "@context": "https://schema.org", "@type": "BlogPosting",
        "headline": t, "description": a["desc"], "inLanguage": "fr",
        "datePublished": DATE, "dateModified": DATE,
        "mainEntityOfPage": url, "image": BASE + "og-image.jpg",
        "author": {"@type": "Organization", "name": "WebCraftStudio", "url": BASE},
        "publisher": {"@type": "Organization", "name": "WebCraftStudio", "logo": {"@type": "ImageObject", "url": BASE + "apple-touch-icon.png"}},
    }, {
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Accueil", "item": BASE},
            {"@type": "ListItem", "position": 2, "name": "Blog", "item": BASE + "#blog"},
            {"@type": "ListItem", "position": 3, "name": t, "item": url},
        ]}]
    others = [o for o in ARTICLES if o["slug"] != a["slug"]][:4]
    more = "\n".join(f'    <a href="{o["slug"]}.html">{html.escape(o["title"])} →</a>' for o in others)
    wa_msg = quote(f"Bonjour WebCraftStudio, j’ai lu votre article « {t} » et je souhaite un devis pour mon site web", safe="")
    e = html.escape
    return f"""<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(full_title)}</title>
<meta name="description" content="{e(a['desc'])}">
<meta name="robots" content="index, follow">
<meta name="theme-color" content="#2f6b3a">
<link rel="icon" type="image/svg+xml" href="{favicon}">
<link rel="canonical" href="{url}">
<link rel="apple-touch-icon" href="../apple-touch-icon.png">
<meta property="og:type" content="article">
<meta property="og:url" content="{url}">
<meta property="og:site_name" content="WebCraftStudio">
<meta property="og:locale" content="fr_FR">
<meta property="og:title" content="{e(t)}">
<meta property="og:description" content="{e(a['desc'])}">
<meta property="og:image" content="{BASE}og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="article:published_time" content="{DATE}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{e(t)}">
<meta name="twitter:description" content="{e(a['desc'])}">
<meta name="twitter:image" content="{BASE}og-image.jpg">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False, separators=(',', ':'))}</script>
<link rel="preload" href="../fonts/barlow-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="../fonts/barlow-condensed-800.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../css/site.css">
</head>
<body>
<header class="top"><div class="wrap">
  <a class="logo" href="../" aria-label="WebCraftStudio – accueil"><img src="../logo.svg" alt="" width="190" height="36" style="display:block;height:36px;width:auto"></a>
  <a class="tl" href="../#blog">Tous les articles</a>
{NAV}
</div></header>

<main>
<article class="art">
  <div class="crumb"><a href="../">Accueil</a> › <a href="../#blog">Blog</a> › {e(a['cat'])}</div>
  <h1>{e(t)}</h1>
  <p class="meta">Publié le <time datetime="{DATE}">{DATE_FR}</time> · {a['read']} min de lecture · par l’équipe WebCraftStudio</p>
{a['body'].strip()}
</article>

<div class="wrap" style="margin-top:48px"><div class="cta"><h2>Un projet de site ?</h2><p>Racontez-nous votre activité sur WhatsApp. Le devis est gratuit, et une vraie personne vous répond.</p><div class="row" style="justify-content:center"><a class="btn" href="{WA}{wa_msg}" target="_blank" rel="noopener">Demander un devis</a><a class="btn ghost" href="../#tarifs">Voir les tarifs</a></div></div></div>

<div class="more-posts">
  <h2>À lire aussi</h2>
{more}
</div>
</main>

<footer><div class="wrap">
  <div><a href="../#accueil">Accueil</a><a href="../#services">Services</a><a href="../#realisations">Réalisations</a><a href="../#tarifs">Tarifs</a><a href="../#blog">Blog</a><a href="../#apropos">À propos</a><a href="../#conditions">Conditions</a><a href="../#contact">Contact</a></div>
  <div>Taillé pour la route · fait avec soin au Mali · © 2026 WebCraftStudio · WhatsApp +223 79 30 38 41 · WebCraftStudio112@gmail.com</div>
</div></footer>
<a class="wa" aria-label="Écrire sur WhatsApp" href="{WA}{wa_msg}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/></svg>WhatsApp</a>
<script src="../js/stats.js"></script>
<script>window.wcsWhere="blog/{a['slug']}";wcsPage(location.pathname);</script>
</body>
</html>
"""

def listing():
    """Cartes du blog insérées dans la vue #blog de l'accueil."""
    out = []
    for a in ARTICLES:
        out.append(f'''    <article class="card post"><small>{html.escape(a['cat'])} · {a['read']} min</small><h3><a href="blog/{a['slug']}.html">{html.escape(a['title'])}</a></h3>
      <p>{html.escape(a['excerpt'])}</p>
      <a class="more" href="blog/{a['slug']}.html">Lire l’article →</a></article>''')
    return "\n".join(out)

if __name__ == "__main__":
    import re
    idx = open(os.path.join(ROOT, "index.html")).read()
    favicon = re.search(r'<link rel="icon" type="image/svg\+xml" href="([^"]+)">', idx).group(1)
    os.makedirs(os.path.join(ROOT, "blog"), exist_ok=True)
    for a in ARTICLES:
        open(os.path.join(ROOT, "blog", a["slug"] + ".html"), "w").write(page(a, favicon))
    # Liste du blog dans index.html (entre les marqueurs)
    start, end = "<!-- BLOG:DEBUT -->", "<!-- BLOG:FIN -->"
    i, j = idx.index(start) + len(start), idx.index(end)
    idx = idx[:i] + "\n" + listing() + "\n    " + idx[j:]
    open(os.path.join(ROOT, "index.html"), "w").write(idx)
    # Sitemap
    urls = [(BASE, DATE)] + [(BASE + "blog/" + a["slug"] + ".html", DATE) for a in ARTICLES]
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + \
         "".join(f"  <url><loc>{u}</loc><lastmod>{d}</lastmod></url>\n" for u, d in urls) + "</urlset>\n"
    open(os.path.join(ROOT, "sitemap.xml"), "w").write(sm)
    print("ok", len(ARTICLES))
