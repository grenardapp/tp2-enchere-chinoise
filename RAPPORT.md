# Rapport de TP — Mise en œuvre d'une enchère chinoise

**Étudiante :** Roussel Gwenaëlle
**Formation :** M1 CDSI FI — S07U03EXFA
**Matière :** Exploitation des failles des systèmes distribués : Blockchain
**Année universitaire :** 2026–2027
**Environnement de test :** Remix VM

## Objectif

J'ai réalisé et testé dans Remix un smart contract Solidity pour gérer une
enchère chinoise. Le contrat suit les hypothèses du sujet : trois articles,
quatre enchérisseurs et cinq tickets par enchérisseur. Le compte qui déploie le
contrat est le bénéficiaire et ne participe pas aux enchères.

## Partie 1 — Fonctionnalités de l'enchère (80 %)

### Données du contrat

```solidity
struct Item {
    uint itemId;
    uint[] itemTokens;
}

struct Person {
    uint remainingTokens;
    uint personId;
    address addr;
}
```

`Item` représente un article et contient la liste des tickets placés sur celui-ci.
`Person` représente un enchérisseur, son identifiant, son adresse et son solde
de tickets.

### Initialisation du bénéficiaire et des articles

```solidity
beneficiary = msg.sender;
uint[] memory emptyArray = new uint[](0);
items[0] = Item({itemId: 0, itemTokens: emptyArray});
items[1] = Item({itemId: 1, itemTokens: emptyArray});
items[2] = Item({itemId: 2, itemTokens: emptyArray});
```

Le déployeur (`msg.sender`) devient le bénéficiaire. Le constructeur crée les
trois articles avec des identifiants de 0 à 2 et une liste de tickets initialement
vide.

### Inscription

```solidity
bidders[bidderCount].personId = bidderCount;
bidders[bidderCount].addr = msg.sender;
bidders[bidderCount].remainingTokens = 5;
tokenDetails[msg.sender] = bidders[bidderCount];
bidderCount++;
```

Chaque inscription attribue un identifiant, associe l'adresse de l'appelant à
l'enchérisseur, lui donne cinq tickets et mémorise ses informations dans le
mapping `tokenDetails`.

### Enchères et tickets

```solidity
require(tokenDetails[msg.sender].remainingTokens >= _count, "Not enough tokens");
require(tokenDetails[msg.sender].remainingTokens > 0, "No tokens remaining");
require(_itemId <= 2, "Invalid item ID");

uint balance = tokenDetails[msg.sender].remainingTokens - _count;
tokenDetails[msg.sender].remainingTokens = balance;
bidders[tokenDetails[msg.sender].personId].remainingTokens = balance;

Item storage bidItem = items[_itemId];
for (uint i = 0; i < _count; i++) {
    bidItem.itemTokens.push(tokenDetails[msg.sender].personId);
}
```

La fonction vérifie que l'enchérisseur dispose d'assez de tickets et que
l'identifiant de l'article est valide. Elle déduit ensuite les tickets utilisés
et ajoute l'identifiant de l'enchérisseur dans la liste de l'article autant de
fois que de tickets misés. Chaque entrée de cette liste représente ainsi une
chance de gagner.

### Révélation des gagnants

```solidity
for (uint id = 0; id < 3; id++) {
    Item storage currentItem = items[id];
    if (currentItem.itemTokens.length != 0) {
        uint randomIndex =
            (block.number / currentItem.itemTokens.length) %
            currentItem.itemTokens.length;
        uint winnerId = currentItem.itemTokens[randomIndex];
        winners[id] = bidders[winnerId].addr;
    }
}
```

La fonction parcourt les trois articles. Si un article a reçu des tickets,
elle sélectionne une entrée de sa liste et associe l'enchérisseur correspondant
à `winners[id]`.

J'ai initialisé explicitement le tableau de tickets vide dans le constructeur
afin que les trois articles soient créés avec une liste vide valide. Les
transferts d'argent ne sont pas gérés, conformément aux hypothèses du sujet.

## Partie 2 — Modificateur `onlyOwner` (20 %)

```solidity
modifier onlyOwner {
    require(msg.sender == beneficiary, "Only the owner can reveal winners");
    _;
}

function revealWinners() public onlyOwner {
    // Révélation des gagnants
}
```

Le modificateur vérifie que l'appelant (`msg.sender`) est le bénéficiaire.
L'instruction `_` exécute ensuite le corps de la fonction. En appliquant
`onlyOwner` à `revealWinners()`, seul le déployeur peut révéler les gagnants ;
un appel depuis un compte enchérisseur est rejeté.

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
   compte 1 et les articles 1 et 2 au compte 4.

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

### Extrait des résultats Remix

Voici une transcription des lignes pertinentes du terminal Remix lors du
dernier essai complet (ce bloc est une transcription, pas une capture d'écran) :

```text
Auction deployed at 0xd2a5bC10698FD955D1Fe6cb468a17809A08fd005
PASS: account 0 is the auction beneficiary.
Registered bidder 1 ... Registered bidder 4
PASS: a fifth bidder cannot register reverted as expected.
PASS: an unregistered account cannot place a positive bid reverted as expected.
PASS: an item index outside 0..2 is rejected reverted as expected.
PASS: a bid exceeding the five-token allowance is rejected reverted as expected.
Bidder 1 placed one token on each item.
Bidder 2 placed one token on each item.
Bidder 3 placed one token on each item.
Bidder 4 placed one token on each item.
PASS: a bidder cannot reveal the winners reverted as expected.
PASS: a bidder cannot spend more tokens than remain reverted as expected.
PASS: a bidder with no tokens cannot bid, even with a zero count reverted as expected.
PASS: the owner revealed the winners.
PASS: item 0 winner is a registered bidder (0xAb8483F64d9C6d1EcF9b849Ae677dD3315835cb2).
PASS: item 1 winner is a registered bidder (0x617F2E2fD72FD9D5503197092aC168c91465E7f2).
PASS: item 2 winner is a registered bidder (0x617F2E2fD72FD9D5503197092aC168c91465E7f2).
Auction test completed successfully.
```

## Conclusion

Les exigences fonctionnelles des parties 1 et 2, ainsi que la séquence de test
indiquée dans le sujet, sont vérifiées. Le choix du gagnant utilise le numéro
de bloc comme dans le modèle fourni ; cette méthode est adaptée à l'exercice,
mais ne constitue pas un générateur de hasard sécurisé pour un usage réel.
