# Rapport — TP enchere chinoise

**Date :** 30 novembre 2026  
**Technologie :** Solidity, Remix VM et ethers.js (script Remix)

## Travail realise

- Complete les six taches de la partie 1 dans `Auction.sol` : initialisation du
  beneficiaire et des trois articles, inscription, validation et consommation
  des tickets, puis attribution des gagnants.
- Ajoute le modificateur `onlyOwner` pour reserver `revealWinners()` au
  beneficiaire, conformement a la partie 2.
- Ajoute `scripts/test_auction.ts`, qui deploie le contrat, execute les appels
  avec plusieurs comptes Remix et verifie les resultats.
- Conserve les emplacements et le comportement demandes par le modele du TP.

## Tests

| Test | Resultat |
|---|---|
| Compilation avec Solidity 0.8.30 | Reussie |
| Deploiement depuis le compte 0 et verification du beneficiaire | Reussie |
| Inscription des comptes 1 a 4 | Reussie dans la sortie Remix communiquee |
| Encheres des quatre comptes sur les trois articles | Reussies dans la sortie Remix communiquee |
| Refus de `revealWinners()` pour un enchérisseur | Reussi dans la sortie Remix communiquee |
| Revelation par le beneficiaire et validation des trois gagnants | Reussies dans la sortie Remix communiquee |
| Refus d'une cinquieme inscription, d'un compte non inscrit, d'un article invalide et d'encheres excessives | Ajoutes au script ; a executer avec la version etendue |
| Refus d'une enchere lorsque les tickets sont epuises | Ajoute au script ; a executer avec la version etendue |

La sortie Remix deja partagee confirme que le scenario principal fonctionne :
le contrat a ete deploye, quatre encherisseurs se sont inscrits et ont enchéri,
le controle d'acces a bloque un enchérisseur, puis chaque gagnant revele etait
un encherisseur inscrit. Les tests de rejet supplementaires ont ete ajoutes
ensuite au script ; ils doivent etre relances dans Remix pour confirmer leur
execution et completer les resultats.

## Limite connue

La selection du gagnant utilise le numero de bloc, comme dans le code fourni.
Ce mecanisme convient a l'exercice, mais ne fournit pas un hasard imprevisible
et securise pour une enchere de production.
