# Rapport de TP — Mise en œuvre d'une enchère chinoise

**Formation :** M1 CDSI FA — S07U03EXFA
**Matière :** Exploitation des failles des systèmes distribués : Blockchain
**Année universitaire :** 2026–2027
**Environnement de test :** Remix VM

## Objectif

J'ai réalisé et testé dans Remix un smart contract Solidity pour gérer une
enchère chinoise. Le contrat suit les hypothèses du sujet : trois articles,
quatre enchérisseurs et cinq tickets par enchérisseur. Le compte qui déploie le
contrat est le bénéficiaire et ne participe pas aux enchères.

## Partie 1 — Fonctionnalités de l'enchère (80 %)

Dans `Auction.sol`, j'ai :

- défini les structures `Item` et `Person`, ainsi que les tableaux et le mapping
  nécessaires ;
- initialisé le bénéficiaire avec l'adresse du déployeur et créé les trois
  articles, indexés de 0 à 2 ;
- implémenté l'inscription des enchérisseurs avec un identifiant, une adresse et
  cinq tickets ;
- implémenté `bid()` pour vérifier le solde de tickets et l'identifiant de
  l'article, déduire les tickets utilisés et ajouter l'identifiant de
  l'enchérisseur à l'article choisi ;
- implémenté `revealWinners()` pour sélectionner un ticket par article et
  enregistrer l'adresse de l'enchérisseur correspondant ;

J'ai initialisé explicitement le tableau de tickets vide dans le constructeur
afin que les trois articles soient créés avec une liste vide valide. Les
transferts d'argent ne sont pas gérés, conformément aux hypothèses du sujet.

## Partie 2 — Modificateur `onlyOwner` (20 %)

J'ai ajouté le modificateur `onlyOwner`, qui vérifie que `msg.sender` est égal à
`beneficiary`. Je l'ai appliqué à `revealWinners()` : seul le compte qui a
déployé le contrat peut donc révéler les gagnants. Un appel depuis un compte
enchérisseur est rejeté.

## Vérification des consignes et essais

J'ai compilé le contrat avec Solidity 0.8.30, puis exécuté les essais dans
Remix VM. La séquence principale demandée dans le sujet a été suivie :

1. J'ai déployé le contrat depuis le compte 0 et vérifié qu'il est le
   bénéficiaire.
2. J'ai inscrit les comptes 1 à 4.
3. Depuis chacun de ces comptes, j'ai placé une enchère d'un ticket sur chacun
   des trois articles : `(0, 1)`, `(1, 1)` et `(2, 1)`.
4. J'ai vérifié qu'un enchérisseur ne peut pas appeler `revealWinners()`, puis
   j'ai révélé les gagnants depuis le compte 0.
5. J'ai consulté et vérifié les gagnants des articles 0, 1 et 2 : chacun est
   une adresse inscrite. Lors du dernier essai, l'article 0 a été attribué au
   compte 3 et les articles 1 et 2 au compte 4.

J'ai également vérifié les cas de rejet suivants :

| Vérification                                                        | Résultat |
| ------------------------------------------------------------------- | -------- |
| Une cinquième adresse ne peut pas s'inscrire                        | Réussie  |
| Une adresse non inscrite ne peut pas enchérir                       | Réussie  |
| Un identifiant d'article hors de l'intervalle 0–2 est refusé        | Réussie  |
| Une enchère supérieure au nombre de tickets disponibles est refusée | Réussie  |
| Un enchérisseur ne peut pas révéler les gagnants                    | Réussie  |
| Un enchérisseur ayant épuisé ses tickets ne peut plus enchérir      | Réussie  |
| Le bénéficiaire peut révéler les gagnants                           | Réussie  |

## Conclusion

Les exigences fonctionnelles des parties 1 et 2, ainsi que la séquence de test
indiquée dans le sujet, sont vérifiées. Le choix du gagnant utilise le numéro
de bloc comme dans le modèle fourni ; cette méthode est adaptée à l'exercice,
mais ne constitue pas un générateur de hasard sécurisé pour un usage réel.
