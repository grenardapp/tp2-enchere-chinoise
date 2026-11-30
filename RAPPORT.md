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
| Deploiement depuis le compte 0 et verification du beneficiaire | Reussi |
| Inscription des comptes 1 a 4 | Reussie |
| Encheres des quatre comptes sur les trois articles | Reussies |
| Refus d'une cinquieme inscription | Reussi |
| Refus d'une enchere depuis un compte non inscrit | Reussi |
| Refus d'un identifiant d'article hors de 0..2 | Reussi |
| Refus d'une enchere superieure au solde de tickets | Reussi |
| Refus de `revealWinners()` pour un encherisseur | Reussi |
| Refus d'une enchere apres epuisement des tickets | Reussi |
| Revelation par le beneficiaire | Reussie |
| Verification des trois gagnants comme encherisseurs inscrits | Reussie |

La sequence complete et les tests de rejet ont ete executes dans Remix VM. Le
script confirme que seul le beneficiaire peut reveler les gagnants et que les
trois adresses gagnantes correspondent a des encherisseurs inscrits. Une
tentative manuelle d'appeler `revealWinners()` depuis un compte non proprietaire
revertit avec `Only the owner can reveal winners` : ce refus est le comportement
attendu, et le script teste egalement ce controle avec succes.

## Limite connue

La selection du gagnant utilise le numero de bloc, comme dans le code fourni.
Ce mecanisme convient a l'exercice, mais ne fournit pas un hasard imprevisible
et securise pour une enchere de production.
