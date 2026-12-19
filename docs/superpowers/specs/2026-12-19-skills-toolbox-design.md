# Boîte à outils des compétences et icônes : design

## Pourquoi

La section Compétences est une liste de pastilles par catégorie. Marc-Antoine veut une vraie « boîte à outils » : montrer tout ce qu'il connaît, avec un niveau, en mettant en avant le socle de ce qu'il utilise souvent, comme sur elverovski.com. Il demande aussi si l'on peut mettre des icônes dans l'application : oui, et les logos de technologies sont ce qui rend une boîte à outils lisible d'un coup d'œil.

## Objectifs

- Trois temps dans la section : **le socle** (ce qu'il utilise le plus), **en ce moment** (ce qu'il apprend), puis **toute la boîte à outils** par catégorie.
- Chaque outil porte son vrai logo (en couleur de marque) et son niveau, lisible à l'œil (pastille pleine, contour, pointillé) et au lecteur d'écran.
- Les logos sont aussi dans les pastilles des cartes de projet et des fiches, pour que le même outil se reconnaisse partout.
- Ajouter un outil reste une ligne dans `src/content/skills.tsx` : nom, catégorie, niveau, logo.

## Hors périmètre

Page dédiée aux compétences, recherche dans la boîte à outils, animations d'apparition, descriptions par outil, logos qui changent selon le thème.

## Contraintes

- Rien d'inventé : seuls les six outils déjà présents ; leurs niveaux restent provisoires (voir plus bas).
- Même langage visuel que le reste : Papier, filets fins, Fraunces pour les titres, pas de numérotation, pas de surtitres en capitales.
- Le niveau ne passe jamais par la seule apparence : un texte masqué visuellement le dit aux lecteurs d'écran.

## Approches

**Icônes**

1. **Un fichier `.svg` par logo dans `src/content/logos/`, importé par `skills.tsx` et affiché avec une balise `<img>`.** Choisie : ce sont les vrais logos en couleur (jeu « SVG Logos », CC0, les marques restent à leurs propriétaires) ; un outil de plus, c'est un fichier déposé et une ligne (`icon: vitest`) ; seuls les logos importés partent dans le build, et ceux de moins de 4 Ko sont intégrés à la page, sans requête en plus. Une image est isolée : pas de HTML injecté, pas de collision entre les identifiants de dégradés quand un logo apparaît plusieurs fois.
2. `simple-icons` : essayé en premier. Chaque logo y est un seul tracé monochrome : Vitest devient une simple coche, GitHub Actions est illisible à 16 px, Vite perd sa forme. Abandonné (la dépendance est retirée).
3. Une police d'icônes ou un service d'icônes en ligne : charge tout ou dépend du réseau, pour un site statique.

Contrepartie de la couleur : un logo noir (GitHub, par exemple) disparaît en thème sombre ; pour ceux-là, déposer la variante claire ou une version en couleur. Les six logos actuels ont été vus en Papier et en Encre.

`@lucide/solid` reste pour les icônes d'interface (il ne contient pas de logos de marques).

**Mise en page**

1. **Le socle en grandes tuiles, le reste en pastilles à logo groupées par catégorie, sans cadre.** Choisie : la hiérarchie se lit par la taille, et les tuiles reprennent la `Card` des projets.
2. Tout en tuiles : chaque catégorie devient une carte de plus ; c'est le gabarit « cartes identiques » que le design veut éviter.
3. Un tableau outil / niveau : précis, mais froid et sans les logos qui font reconnaître un outil.

## Contenu de la section

| Bloc | Contenu | Visible quand |
| --- | --- | --- |
| Le socle | tuiles : logo, nom, catégorie, nombre de projets (lien vers la recherche) | au moins un outil de niveau « maîtrisé » |
| En ce moment | cadre en pointillé, pastilles des outils « en apprentissage » | au moins un outil en apprentissage |
| Toute la boîte à outils | légende des niveaux, puis une liste par catégorie, pastilles avec logo | toujours |

## Choix faits sans demander

- Les outils du socle apparaissent aussi dans la boîte à outils complète : celle-ci est la référence exhaustive.
- **Niveaux provisoires visibles** : TypeScript et Solid passent de « pratiqué » à « maîtrisé » pour que le socle existe à l'écran ; c'est à Marc-Antoine de dire ce qui lui appartient vraiment.
- Les tuiles ne montrent ni description ni barre de progression : une phrase par outil serait du contenu à inventer.
- Un outil sans logo s'affiche sans logo, sans icône de remplacement.
