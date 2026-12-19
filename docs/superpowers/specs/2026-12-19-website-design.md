# Site de présentation et recherche de projets — design

Date : 2026-12-19. Branches : `feature.website`, puis `feature.project-search`.

## Intention

Marc-Antoine veut le vrai site, avec des contenus provisoires qu'il remplacera lui-même, et un champ de recherche avec filtres « comme GitHub » pour retrouver les projets qui intéressent un visiteur. Le but du site reste celui du premier jour : que les visiteurs essaient de le contacter, et leur montrer ce qu'il connaît et ce qu'il sait faire.

Il a demandé de ne pas lui poser de questions : les choix ci-dessous sont les miens, à relire dans la PR.

## Ce qui existe déjà

Modèle de contenu (profil, compétences, projets, catégories), design system Papier/Encre et briques (`Container`, `Button`, `TextLink`, `Chip`, `Card`, …), thèmes, langues, curseur, notifications, blog. Les pages, elles, sont encore des squelettes : l'accueil est un « Bonjour », le blog n'a ni en-tête ni pied.

## Pages

| Route | Rôle |
| --- | --- |
| `/` | Accueil : présentation, projets à la une, compétences, à propos, contact |
| `/projects` | Tous les projets (étape 2 : recherche et filtres) |
| `/projects/:slug` | Fiche d'un projet |
| `/blog`, `/blog/:slug` | Blog existant, habillé par la mise en page commune |

Les routes gardent leurs noms anglais, comme `blog` et `styleguide`.

## Mise en page

- **En-tête** : nom en Fraunces à gauche, navigation en texte (Projets, Compétences, À propos, Blog, Contact), thème et langue à droite. Pas de menu burger : sur mobile la navigation passe sur une deuxième ligne.
- **Pied** : nom, année, canaux de contact, courriel.
- **Sections de l'accueil** : un filet horizontal les sépare ; le titre de section est dans un rail à gauche (à partir de `md`), le contenu à droite. Pas de surtitre en capitales ni de numérotation : les sections ne forment pas une suite, un numéro n'apprendrait rien.
- **Pas d'animation à l'arrivée** : aucun fondu ni glissement. Le seul mouvement est celui qui répond à un geste (survol, ouverture d'un panneau).
- Ce qu'on retient du site : le grand nom en Fraunces en haut, et la barre de recherche de projets. Le reste reste discret.

## Accueil

1. **Présentation** : nom (taille `display`), rôle, phrase d'accroche, disponibilité (pastille et texte), deux boutons : « Me contacter » (ancre vers le contact) et le CV en téléchargement.
2. **Projets** : trois projets à la une en cartes, lien vers tous les projets.
3. **Compétences** : groupées par catégorie, chaque compétence est une étiquette selon son niveau (maîtrisé plein, pratiqué à trait, en apprentissage en pointillé), avec une légende. Chaque étiquette renvoie vers `/projects?q=skill:<id>` quand elle a des projets.
4. **À propos** : paragraphes de la bio, citation si elle existe, chiffres (projets, années de pratique, compétences en cours d'apprentissage) affichés seulement s'ils sont supérieurs à zéro.
5. **Contact** : « Écrire un courriel » (`mailto:`), « Copier l'adresse » (avec notification), canaux en liens de texte, disponibilité. Pas de formulaire : le site est statique, sans serveur pour le recevoir.

## Contenu provisoire

- Quatre projets d'exemple visibles (web, API, mobile, jeu), au texte « à écrire », et qui n'utilisent que les six compétences déjà déclarées. Ils remplacent les deux brouillons `exemple-*` et sont à supprimer par Marc-Antoine.
- Profil, niveaux de compétence, courriel, début de carrière : inchangés, toujours provisoires.
- Le CV (`public/files/cv-fr.pdf`, `cv-en.pdf`) n'existe pas encore : le bouton est là, le fichier viendra de lui.

## Recherche de projets

### Approches considérées

1. **Facettes seules** (cases à cocher à gauche) : simple, mais ce n'est pas « comme GitHub » et on ne peut pas partager ou retoucher une recherche à la main.
2. **Champ unique avec qualificatifs** (`skill:solid category:web`), complété par des filtres cliquables qui modifient ce même texte. Retenue : c'est le modèle de GitHub, et chaque recherche est une URL partageable.
3. **Recherche floue** (bibliothèque type Fuse.js) : tolère les fautes, mais ajoute une dépendance pour une liste de quelques dizaines de projets, et ne sait pas filtrer.

### Syntaxe

Mots libres + qualificatifs, séparés par des espaces. `-` devant un qualificatif l'exclut. Les guillemets gardent une expression entière.

| Qualificatif | Sens | Combinaison |
| --- | --- | --- |
| `category:web` | catégorie du projet | virgule = ou (`category:web,api`) |
| `skill:solid` | compétence utilisée | plusieurs = et ; virgule = ou |
| `level:core` | le projet utilise une compétence de ce niveau (`core`, `practiced`, `learning`) | virgule = ou |
| `is:featured`, `is:ongoing` | à la une, en cours | plusieurs = et |
| `year:2025`, `year:2024..2026` | année ou plage couverte par la période du projet | — |

Les mots libres cherchent, sans tenir compte des accents ni de la casse, dans le titre, le résumé, le rôle, les noms de compétences et la catégorie. Un qualificatif inconnu (`truc:x`) est traité comme un mot libre. Une valeur inconnue (`category:nope`) ne trouve rien.

### Interface

- Un champ avec loupe, qui propose des **suggestions** pendant la frappe d'un qualificatif (clavier : flèches, Entrée ou Tab pour accepter, Échap pour fermer). Motif ARIA « combobox ».
- Un bouton **Filtres** qui ouvre un panneau : catégories (avec le nombre de projets), compétences, niveaux, statut. Chaque choix est un bouton à bascule qui ajoute ou retire le qualificatif dans le champ.
- Sous le champ, les filtres actifs en **pastilles retirables**, et « Tout effacer ».
- Le nombre de résultats est annoncé (`aria-live="polite"`). Sans résultat, la page dit pourquoi et propose d'effacer.
- La requête vit dans l'URL (`?q=`, remplacement de l'historique à chaque frappe) : un lien partage une recherche.

### Hors périmètre

Tri configurable, recherche floue, tri par pertinence, recherche dans les articles de blog, sauvegarde de recherches.

## Vérification

`make check`, `make build-pages` (sitemap avec les fiches de projet, `styleguide` toujours exclu), puis contrôle visuel dans le navigateur intégré, en trois thèmes, en français et en anglais, à largeur de bureau et de mobile. La logique de requête est pure et testée seule (`tests/services/`), l'interface testée au clavier.
