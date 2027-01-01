# WebCraftStudio

Le site : https://ast7x.github.io/WebCraft-Studio/
Votre espace admin : https://ast7x.github.io/WebCraft-Studio/admin/

## En bref : qui fait quoi

| Je veux… | Où | Comment |
|---|---|---|
| Changer un prix, un délai | **Page admin**, onglet Prix | Modifier puis « Enregistrer ». Le site se met à jour seul en 2 à 3 minutes (mise en ligne rapide activée) ou 10 à 15 minutes. |
| Changer mon numéro WhatsApp, mon e-mail | **Page admin**, onglet Réglages | Pareil. |
| Afficher une promotion en haut du site | **Page admin**, Réglages → Bandeau d’annonce | Pareil. |
| Modifier les questions de l’accueil | **Page admin**, onglet Questions | Pareil. |
| Démarcher sur WhatsApp | **Page admin**, onglet Messages | Copier ou envoyer, modifier, ajouter des messages. |
| Ajouter le code Google Search Console ou les statistiques | **Page admin**, onglet Réglages | Coller le code. |
| Recevoir les acomptes par Orange Money ou Wave | **Page admin**, Réglages → Paiement de l’acompte | Mettre vos numéros. Ils s’affichent sur la page `payer.html` du site, sur les devis et dans les relances. Les clients y déclarent leur paiement : il arrive dans l’onglet Demandes (« Acomptes déclarés »). |
| Relancer automatiquement les devis sans réponse | **Page admin**, Réglages → Relances automatiques par e-mail | Coller un mot de passe d’application Gmail (les étapes sont expliquées). Puis, dans Demandes, toucher « Devis envoyé » : relance par e-mail 3 jours après, puis 4 jours après (2 au plus). Sans e-mail, l’Accueil rappelle de relancer sur WhatsApp. |
| Être trouvé sur Google Maps | **Page admin**, Réglages → Être trouvé sur Google | Suivre le guide (fiche Google, plan du site, avis). |
| Changer un texte, ajouter une page, une démo, un article | Demander à Claude | Ça touche aux fichiers de `source/`. |

La page admin demande seulement un **mot de passe**. Il est vérifié par **Supabase** (projet « WebCraftStudio »),
qui garde aussi les réglages : prix, coordonnées, questions et messages rapides. Les messages rapides sont privés ;
les prix et les questions sont publics, puisqu’ils sont affichés sur le site.

## Comment ça marche

```
Page admin ──► Supabase (réglages) ──► robot GitHub, toutes les 10 minutes :
                                         1. outils/recuperer_reglages.py  copie les réglages dans donnees/
                                         2. outils/construire_site.py     fabrique les pages à partir de donnees/ et source/
                                         3. outils/verifier_site.py       contrôle le résultat
                                         4. enregistre les pages ; GitHub Pages les met en ligne
```

Avec la **mise en ligne rapide** (admin, onglet Réglages : une clé GitHub « Actions : Read and write » rangée dans le coffre-fort de Supabase), Supabase prévient GitHub à chaque enregistrement et le changement est en ligne en 2 à 3 minutes. Sans elle, il apparaît en 10 à 15 minutes. Si le contrôle trouve un problème
(lien cassé, prix non remplacé, réglage incomplet), rien n’est mis en ligne : le site garde sa version précédente.
Le robot est décrit dans `.github/workflows/construire-le-site.yml` ; il tourne aussi à chaque modification de la branche `main`.

Les fichiers `.html` à la racine et dans `blog/` sont **fabriqués par le robot** : ne pas les modifier à la main,
ils seraient remplacés à la prochaine construction.

## Les dossiers

| Dossier / fichier | Ce qu’il contient |
|---|---|
| `donnees/reglages.json` | Copie (faite par le robot depuis Supabase) des coordonnées, prix des formules et des options, délais, bandeau d’annonce, codes Google et statistiques |
| `donnees/faq.json` | Copie des questions fréquentes de l’accueil |
| `donnees/dates.json` | Date de dernière modification de chaque page, pour le plan du site (mise à jour seulement quand la page change) |
| `supabase/functions/notifier/` | Fonction serveur : notifications de l’admin, relances par e-mail des devis, alerte des acomptes déclarés |
| `admin/` | La page admin |
| `source/pages/*.html` | Le texte de chaque page (`accueil.html` devient `index.html`, `blog.html` devient `blog/index.html`) |
| `source/blog/*.html` | Un fichier par article de blog |
| `source/intro-accueil.html` | L’intro animée de la première visite |
| `demo/restaurant/` | La démo de site de restaurant (5 styles) |
| `demo/boutique/`, `demo/salon/`, `demo/hotel/` | Les démos boutique, salon et hôtel (3 styles chacune) |
| `outils/recuperer_reglages.py` | Copie les réglages de Supabase dans `donnees/` |
| `outils/plaquette.py` | Refait `plaquette.pdf` (à envoyer) et `plaquette-a4.pdf` (à imprimer) à partir de `source/plaquette/`, seulement si un prix, un texte ou une image a changé |
| `outils/alleger_images.py` | Crée les versions `.webp` (légères) des photos `.jpg`. À relancer sur son ordinateur après avoir ajouté ou changé une photo, sinon le site garde l’ancienne |
| `outils/construire_site.py` | Le programme qui fabrique le site. Contient aussi le menu, l’en-tête et le pied de page communs |
| `css/site.css`, `js/site.js`, `js/stats.js` | Apparence, simulateur et animations, statistiques de visite |
| `fonts/`, `logo.svg`, `favicon.svg`, `og-image.jpg` | Polices, logos, image d’aperçu de partage |

## Les mots spéciaux `{{…}}`

Dans `source/` et dans les questions fréquentes, on écrit `{{prix_vitrine}}` plutôt que « 75 000 » :
le chiffre est pris dans `donnees/reglages.json` à chaque construction. Changer un prix dans l’admin change donc tous les endroits où il apparaît.

- Formules (`vitrine`, `business`, `boutique`) : `{{prix_vitrine}}` (« 75 000 »), `{{p_vitrine}}` (« 75000 », pour le simulateur), `{{acompte_vitrine}}`, `{{jours_vitrine}}`.
- Options (`reservation`, `photos`, `maps`, `logo`, `textes`, `referencement`, `domaine`, `page`, `maintenance`) : `{{prix_logo}}`, `{{p_logo}}`…
- Paiement : `{{orange_money}}`, `{{wave}}`, `{{wave_lien}}` (vides tant qu’ils ne sont pas remplis dans l’admin).
- Autres : `{{jours_min}}`, `{{jours_max}}`, `{{prix_min}}`, `{{prix_max}}`, `{{email}}`, `{{telephone}}`, `{{telephone_affiche}}`, `{{telephone_local}}`, `{{site}}`.
- Lien WhatsApp avec un message : `{{whatsapp: Bonjour, je veux un site}}`.

Un mot mal écrit arrête la construction avec un message qui donne la liste des mots possibles : le site en ligne garde alors sa version précédente.

Dans les messages rapides, les mots sont `{site}` et `{prix_vitrine}` (une seule accolade), et `[Prénom]`, `[Nom du commerce]`, `[Votre prénom]` se remplissent avec les cases de la page admin.

## Pour les développeurs

Reconstruire le site sur son ordinateur : `python3 outils/construire_site.py`, puis le contrôler : `python3 outils/verifier_site.py`.

Les règles de style du site et des démos (les 20 signes d’un site « fait par une IA » à éviter, les espacements, les couleurs) sont dans `CLAUDE.md`. Le contrôle : `python3 outils/verifier_style.py`.

Ajouter un article de blog : copier un fichier de `source/blog/` sous un nouveau nom (qui devient l’adresse),
changer le bloc d’informations en haut (titre, description, catégorie, durée de lecture, date, résumé) et le texte, puis reconstruire.

## Activer les statistiques de visite

1. Créez un compte gratuit sur https://www.goatcounter.com/signup et choisissez un code (par exemple `webcraftstudio`).
2. Dans la page admin, onglet Réglages, collez ce code dans « Code GoatCounter » et enregistrez.
3. Les visites s'affichent sur `https://webcraftstudio.goatcounter.com`.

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
Dans la page admin, onglet Réglages, changez l’adresse du site en `https://webcraftstudio.com/` et enregistrez.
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

## Démos boutique, salon et hôtel

Même principe que le restaurant : un établissement imaginaire par style, tout fonctionne, les messages partent sur WhatsApp marqués « exemple ». Pas référencées par Google (`noindex`).

| Démo | Styles (`?theme=…`) | Ce qu'on teste |
|---|---|---|
| `demo/boutique/` | `wax` (mode), `beaute` (cosmétiques), `tech` (téléphones) | catalogue, tailles et couleurs, panier, livraison par quartier |
| `demo/salon/` | `tresses` (coiffure), `barbier`, `ongles` (ongles et spa) | prestations, choix de la personne, du jour et de l'heure |
| `demo/hotel/` | `residence` (meublé), `affaires` (hôtel), `lodge` (écolodge) | dates, prix total, remises long séjour, options |

Les prix « Ce site peut être le vôtre » (`<b data-prix="…">`) sont mis à jour tout seuls à chaque construction du site, d'après la page admin. L'image `apercu.jpg` de chaque dossier sert sur la page Démos.

Pour livrer un vrai client : copier le dossier, garder un seul style, retirer le bandeau « exemple », le sélecteur de style et la partie « Ce site peut être le vôtre », puis remplacer le numéro WhatsApp (`WA`), supprimer `TAG`, et mettre ses textes et ses prix dans `SITES`.

## Simulateur de prix (`source/pages/tarifs.html`)

Les prix se changent dans la page admin (onglet Prix). Les options conseillées pour chaque activité sont dans `data-rec`, et la formule proposée dans `data-base` (boutons « Votre activité » de `source/pages/tarifs.html`).

## Référencement Google

- Adresse du site : page admin, Réglages (`donnees/reglages.json`). Elle sert pour Google, le plan du site et l'aperçu de partage.
- Questions fréquentes de l'accueil : page admin, Questions (`donnees/faq.json`). Elles s'affichent sur la page et sont envoyées à Google sous forme de données structurées.
- Google Search Console : ajouter le site (préfixe d'URL), choisir la vérification par « balise HTML », coller le code `content="…"` dans la page admin (Réglages, « Code Google Search Console »), enregistrer, attendre 3 minutes, puis valider dans Search Console. Ensuite, dans « Sitemaps », envoyer `sitemap.xml`.
- Aperçu de partage (WhatsApp, Facebook) : image `og-image.jpg` (1200 × 630). WhatsApp garde les anciens aperçus en mémoire quelque temps : pour vérifier, utiliser l'outil de débogage du partage de Facebook.
