# Pied de page : design

## Pourquoi

Le pied de page ne contient qu'une ligne : le copyright, la liste des canaux et le courriel. Marc-Antoine le trouve « très vide ». Une page longue comme l'accueil gagne à finir sur de quoi repartir : naviguer, joindre, savoir comment le site est fait.

## Objectifs

- Un pied de page utile, qui reprend ce que le visiteur cherche en bas de page : les sections du site, les moyens de contact, le CV.
- Rien d'inventé : chaque information vient du profil, des téléchargements, des routes ou de la pile réelle du site.
- Même langage visuel que le reste (Papier, filets fins, Fraunces pour les titres, texte courant en gris), sans cartes ni icônes de décoration.

## Hors périmètre

Réseaux sociaux que le profil ne liste pas, formulaire d'abonnement, sélecteurs de thème ou de langue (déjà dans l'en-tête), date de dernière mise à jour (elle changerait entre le rendu du serveur et celui du navigateur).

## Approches

1. **Quatre colonnes sur un filet, puis une ligne de bas de page.** Nom et rôle, parcours, contact, le site lui-même. Choisie : elle donne de la matière sans mettre en scène.
2. Un grand pied de page « sitemap » avec toutes les routes et les articles : trop lourd pour un site de cette taille, et il vieillirait à chaque article.
3. Un bandeau d'appel à l'action (« Travaillons ensemble ») : ressemble à un gabarit et répète la section Contact.

## Contenu

| Colonne | Contenu | Source |
| --- | --- | --- |
| Nom | nom, rôles | profil |
| Parcourir | les cinq liens de l'en-tête | liste partagée avec l'en-tête |
| Me joindre | courriel, canaux du profil, CV dans la langue courante | profil, téléchargements |
| Ce site | pile et polices, lien vers le code source | texte des locales, dépôt public |
| Bas de page | copyright, « Haut de page » | profil |

## Choix faits sans demander

- Les liens de navigation sont partagés avec l'en-tête (une seule liste) pour qu'ils ne divergent pas.
- Le CV est lié depuis le pied de page comme depuis le héros ; il pointe vers le même fichier, qui reste à fournir.
- « Haut de page » est un bouton qui remonte sans animation, ce qui respecte `prefers-reduced-motion` sans code de plus.
- La phrase sur la pile ne dit pas « par moi » : elle décrit les outils, pas l'auteur.
