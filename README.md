# WebCraftStudio

Site de WebCraftStudio : https://ast7x.github.io/WebCraftStudio/

## Organisation des fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Le site principal (accueil, services, tarifs, contact…, chaque section s'affiche via `#nom`) |
| `css/site.css` | La feuille de style unique, partagée par l'accueil et les articles |
| `js/stats.js` | Statistiques de visite (GoatCounter), désactivées tant qu'aucun code n'est renseigné |
| `blog/*.html` | Une page par article de blog (générées, voir plus bas) |
| `fonts/` | Les polices Barlow et Barlow Condensed, hébergées sur le site (licence `fonts/OFL.txt`) |
| `logo.svg` | Le logo, utilisé dans l'en-tête des articles |
| `outils/generer_blog.py` | Génère les articles, la liste du blog dans `index.html` et `sitemap.xml` |

## Activer les statistiques de visite

1. Créez un compte gratuit sur https://www.goatcounter.com/signup et choisissez un code (par exemple `webcraftstudio`).
2. Dans `js/stats.js`, écrivez ce code : `var WCS_GOATCOUNTER = "webcraftstudio";`
3. Publiez. Les visites s'affichent sur `https://webcraftstudio.goatcounter.com`.

Sont mesurés : les pages vues (y compris `#tarifs`, `#contact`…) et les clics vers WhatsApp, le téléphone et l'e-mail,
sous forme d'événements comme `whatsapp/tarifs` (la partie après `/` indique la page d'où vient le clic).
GoatCounter n'utilise pas de cookie.

## Ajouter un article de blog

1. Dans `outils/generer_blog.py`, ajoutez un bloc à la liste `ARTICLES` (en copiant un article existant).
2. Lancez `python3 outils/generer_blog.py`.

Le script crée la page `blog/<slug>.html`, met à jour la liste des articles dans `index.html`
(entre les marqueurs `BLOG:DEBUT` et `BLOG:FIN`) et le `sitemap.xml`.
