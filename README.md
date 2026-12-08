# WebCraftStudio

Site de WebCraftStudio : https://ast7x.github.io/WebCraft-Studio/

## Comment le site est organisé

Le contenu se modifie dans `source/`, puis on reconstruit le site avec une commande.
En-tête, menu, pied de page et bouton WhatsApp sont communs à toutes les pages : ils se changent une seule fois,
dans `outils/construire_site.py`.

| Dossier / fichier | Rôle |
|---|---|
| `source/pages/*.html` | Le contenu de chaque page (`accueil.html` devient `index.html`, `blog.html` devient `blog/index.html`, les autres gardent leur nom) |
| `source/blog/*.html` | Un fichier par article de blog |
| `source/intro-accueil.html` | L'intro animée affichée à la première visite de l'accueil |
| `outils/construire_site.py` | Construit toutes les pages, le `sitemap.xml` et le `robots.txt`. Contient aussi les **réglages** : adresse du site, e-mail, téléphone |
| `css/site.css` | La feuille de style unique |
| `js/site.js` | Le script commun (simulateur de prix, formulaire, animations) |
| `js/stats.js` | Statistiques de visite (GoatCounter) |
| `fonts/`, `logo.svg`, `favicon.svg` | Polices (licence `fonts/OFL.txt`) et logos |

Les fichiers `.html` à la racine et dans `blog/` sont **produits par le script** : ne les modifiez pas à la main,
vos changements seraient effacés à la prochaine construction.

### Reconstruire le site après une modification

```
python3 outils/construire_site.py
```

### Ajouter un article de blog

1. Copiez un fichier de `source/blog/`, par exemple `prix-site-web-mali.html`, sous un nouveau nom
   (ce nom devient l'adresse de l'article : `blog/mon-article.html`).
2. Changez le bloc d'informations en haut (titre, description, catégorie, durée de lecture, date, résumé) et le texte.
3. Lancez `python3 outils/construire_site.py`. L'article apparaît dans la liste du blog et dans le sitemap.

## Activer les statistiques de visite

1. Créez un compte gratuit sur https://www.goatcounter.com/signup et choisissez un code (par exemple `webcraftstudio`).
2. Dans `js/stats.js`, écrivez ce code : `var WCS_GOATCOUNTER = "webcraftstudio";`
3. Publiez. Les visites s'affichent sur `https://webcraftstudio.goatcounter.com`.

Sont mesurés : les pages vues et les clics vers WhatsApp, le téléphone et l'e-mail, sous forme d'événements
comme `whatsapp/tarifs` (la partie après `/` indique la page d'où vient le clic). GoatCounter n'utilise pas de cookie.

## Passer à un vrai nom de domaine (ex. `webcraftstudio.com`)

### 1. Acheter le domaine
Chez un bureau d'enregistrement (registrar) : Cloudflare, Namecheap, OVH, Porkbun… Un `.com` coûte en général
autour de 10 à 15 € par an. Vérifiez le prix du **renouvellement**, pas seulement celui de la première année.
Si possible, payez la carte ou le compte au nom de l'entreprise et gardez précieusement l'accès : le domaine, c'est votre adresse.

### 2. Faire pointer le domaine vers GitHub Pages
Dans la zone DNS du domaine, chez le registrar, créez :

| Type | Nom | Valeur |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `ast7x.github.io` |

(Valeurs officielles de GitHub, à revérifier sur https://docs.github.com/pages, rubrique « custom domain ».)

### 3. Déclarer le domaine sur GitHub
Dans le dépôt qui publie le site : **Settings → Pages → Custom domain**, saisissez `webcraftstudio.com`,
enregistrez, attendez la vérification (de quelques minutes à 24 h), puis cochez **Enforce HTTPS**.
GitHub ajoute alors un fichier `CNAME` au dépôt : gardez-le.

### 4. Mettre à jour le site
Dans `outils/construire_site.py`, changez `ADRESSE_SITE = "https://webcraftstudio.com/"`, puis reconstruisez.
Toutes les adresses (canonical, aperçus de partage, sitemap, robots.txt) sont mises à jour d'un coup.
Pensez ensuite à déclarer le nouveau site dans Google Search Console et à y envoyer le `sitemap.xml`.

## Avoir un e-mail pro (ex. `contact@webcraftstudio.com`)

Deux solutions simples (les offres changent souvent, vérifiez les conditions du moment) :

- **Recevoir seulement, gratuit** : la redirection d'e-mails de votre registrar (Cloudflare Email Routing, Namecheap, Porkbun…
  la proposent souvent). Les messages envoyés à `contact@…` arrivent dans votre Gmail actuel.
  Pour répondre depuis cette adresse, il faut en plus un service d'envoi (SMTP) configuré dans Gmail (« Envoyer des e-mails en tant que »).
- **Une vraie boîte mail** : Zoho Mail (offre gratuite limitée selon les pays), Google Workspace ou Microsoft 365 (payants, quelques euros
  par mois et par adresse). Le service vous donne des enregistrements DNS (MX, SPF, DKIM) à ajouter chez le registrar.

Une fois l'adresse prête, changez `EMAIL = "contact@webcraftstudio.com"` dans `outils/construire_site.py` et reconstruisez :
l'e-mail est mis à jour sur toutes les pages.

## Démo restaurant (`demo/restaurant/`)

Site d'exemple à montrer aux prospects. Chaque thème a son propre restaurant imaginaire (nom, textes, carte et dessins des plats) : Chez Mariam, Le Grin de Badala, La Terrasse du Fleuve, Maison Kanaga et Bamako Burger. Le panier est gardé séparément pour chacun. Il n'est pas référencé par Google (`noindex`).

Cinq thèmes, choisis par l'adresse :

| Thème | Pour qui | Lien |
|---|---|---|
| Bogolan | cuisine traditionnelle, maquis familial | `demo/restaurant/?theme=bogolan` |
| Maquis | grillades, ambiance | `demo/restaurant/?theme=maquis` |
| Fleuve | poisson, terrasse, lounge | `demo/restaurant/?theme=fleuve` |
| Prestige | restaurant chic, hôtel, traiteur haut de gamme | `demo/restaurant/?theme=prestige` |
| Express | fast-food, dibiterie, burgers, pizzas | `demo/restaurant/?theme=express` |

Pour livrer un vrai client : copier le dossier, mettre son thème par défaut (bloc `:root` en haut du CSS), retirer le bandeau « exemple », le sélecteur de thème et la partie « Vous avez un restaurant ? », puis remplacer le numéro WhatsApp (`WA`), le restaurant (`SHOPS` : nom, textes, carte), les quartiers (`ZONES`) et les horaires (`HOURS`).

## Simulateur de prix (`source/pages/tarifs.html`)

Les prix du simulateur sont dans les attributs `data-p` des cases (en FCFA). Ceux des nouvelles options (réservation 25 000, séance photo 20 000, fiche Google Maps 15 000) sont des propositions : à ajuster dans `source/pages/tarifs.html`, puis relancer `python3 outils/construire_site.py`. Les options conseillées par activité sont dans `data-rec` (boutons « Votre activité »).

## Référencement Google

- Adresse du site : `ADRESSE_SITE` dans `outils/construire_site.py` (`https://ast7x.github.io/WebCraft-Studio/`). Elle sert pour Google, le plan du site et l'aperçu de partage : si elle change (nom de domaine), la modifier ici puis reconstruire.
- Questions fréquentes de l'accueil : `source/faq-accueil.json`. Elles s'affichent sur la page et sont envoyées à Google sous forme de données structurées.
- Google Search Console : ajouter le site (préfixe d'URL), choisir la vérification par « balise HTML », copier le code `content="…"` dans `GOOGLE_VERIFICATION`, reconstruire et publier, puis valider. Ensuite, dans « Sitemaps », envoyer `sitemap.xml`.
- Aperçu de partage (WhatsApp, Facebook) : image `og-image.jpg` (1200 × 630). WhatsApp garde les anciens aperçus en mémoire quelque temps : pour vérifier, utiliser l'outil de débogage du partage de Facebook.
