# WebCraftStudio : règles du projet

Ce fichier est lu au début de chaque session de travail. Il vaut pour le site **et** pour toutes les démos.
Réponses et textes en français simple. Les pages sont fabriquées par `python3 outils/construire_site.py`
(ne pas modifier les `.html` de la racine à la main : la source est dans `source/pages` et `source/blog`).

Avant de mettre en ligne : `construire_site.py`, puis `verifier_site.py`, puis `verifier_style.py`.

## Les 20 signes d'un site « fait par une IA » (à ne jamais remettre)

| N° | Le signe | Ce qu'on fait à la place |
|----|----------|--------------------------|
| 1 | Une flèche sur chaque bouton | Le texte du bouton dit ce qu'il fait, sans « → » |
| 2 | Le fond crème | Fond blanc, ou très clair dans la couleur du commerce |
| 3 | Un seul mot du titre en italique (ou en couleur) | Titre d'un seul style |
| 4 | Les petites étincelles ✨ | Rien. Pas d'émoji comme icône non plus |
| 5 | La tache lumineuse floue derrière le titre | Une vraie photo, ou une couleur unie |
| 6 | Une mini étiquette au-dessus de chaque titre | Le titre en premier, les précisions après |
| 7 | Le badge « Maintenant en bêta » | Rien |
| 8 | Trois icônes dans trois cartes | Une liste, un texte, ou une photo |
| 9 | La barre colorée à gauche d'un bloc | Un fond de couleur sur tout le bloc |
| 10 | Le petit point vert qui clignote | Du texte : « Ouvert jusqu'à 22 h » |
| 11 | Les sections numérotées 01, 02, 03 | Des chiffres seulement pour de vraies étapes (1, 2, 3, 4) |
| 12 | Les points entre les mots (·, •) | Une virgule ou une phrase |
| 13 | Tout apparaît en fondu au défilement | Tout est affiché tout de suite. Le mouvement répond à un geste |
| 14 | Une carte dans une carte | Un trait ou un espace pour séparer |
| 15 | La grosse police à empattements « chic » | Une police sans empattement, choisie pour chaque démo |
| 16 | L'effet machine à écrire sans raison | Le texte est là, c'est tout |
| 17 | Les lettres hyper serrées | `letter-spacing` à 0 ou plus, jamais en négatif |
| 18 | Les chiffres inventés | Seulement des chiffres vrais ; dans une démo, des prix et des horaires d'exemple, pas de notes ni de « 4 000 clients » |
| 19 | Les phrases de deux mots | Des phrases complètes, comme on parle |
| 20 | « Ship faster », « seamless » et leurs cousins | Dire ce que le client obtient, avec ses mots |

Source : vidéo TikTok de @matteocourquin envoyée par le propriétaire du site.

Exceptions voulues : le petit film du haut de l'accueil et les dessins animés (ils montrent comment le site marche),
les bulles WhatsApp dans ces dessins, le fil d'Ariane du blog (`›`).

## Espacements : la suite de Fibonacci

Marges, bords et écarts : **1, 2, 3, 5, 8, 13, 21, 34, 55, 89** pixels, rien d'autre.
Grandes colonnes inégales : 13 et 21 parts. Exceptions : petits dessins animés, téléphones dessinés, menu du bas.

## Couleurs et thèmes

- Site « Terre cuite » dans `css/site.css` : fond blanc, terre cuite `#a6431f`, brun `#2a1710`.
- Thème blanc et bleu : `css/theme-fleuve.css`, fabriqué par `outils/theme_fleuve.py`. Si une couleur du site change, changer aussi sa ligne dans `PALETTE`.
- Démos : 7 dossiers, 23 styles. Après une modification de `demo/vitrine.css`, `atelier.css`, `vitrine.js`, `perso.js` ou `photos.js`, augmenter le `?v=` dans les 7 `index.html`.
- Si l'allure d'une démo change, refaire son image `demo/<nom>/apercu.jpg` (585 × 1230) puis lancer `outils/alleger_images.py`.

## Contenu

- Ne jamais inventer d'avis, de note, de témoignage ou de « le plus choisi ».
- Photos libres de droits seulement, avec leur crédit. Pas de photos fabriquées par une IA.
- Jamais de mot de passe, de clé ou de jeton dans le dépôt.
