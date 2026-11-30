# Enchere chinoise

Smart contract Solidity pour le TP de gestion d'une enchere caritative, avec un
script de tests a lancer dans Remix.

## Fichiers

- `Auction.sol` : contrat de l'enchere.
- `scripts/test_auction.ts` : deploie un contrat neuf et teste le scenario complet
  ainsi que plusieurs cas de rejet.
- `RAPPORT.md` : resume du travail et des tests.

## Executer les tests dans Remix

1. Ouvrir le projet dans Remix et choisir **Remix VM** dans Deploy & Run.
2. Ouvrir `Auction.sol` et le compiler avec Solidity 0.8.x.
3. Dans l'explorateur de fichiers, faire un clic droit sur
   `scripts/test_auction.ts`, puis choisir **Run**.
4. Lire le resultat dans le terminal Remix. Le script deploie lui-meme un
   contrat neuf et utilise les comptes 0 a 5 : compte 0 comme responsable,
   comptes 1 a 4 comme encherisseurs et compte 5 pour tester les refus.

Le compte 0 doit rester le deployeeur. Chaque execution du script cree une
nouvelle instance du contrat.

## Compilation en ligne de commande

```sh
npx --yes solc@0.8.30 --bin Auction.sol -o /tmp/auction-solc-check
```

Le tirage fourni par le sujet se base sur `block.number` et n'est pas un
generateur de hasard securise pour un usage en production.
