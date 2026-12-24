# Zitounia

Boutique de démonstration en français pour une marque marocaine d’huile d’olive. Les prix sont exprimés en dirhams marocains (DH). La commande reste locale, sans paiement ni transmission à un vendeur.

## Démarrage

Ouvrez `index.html` dans un navigateur récent ou lancez la boutique avec Node.js 18 ou supérieur. Aucune dépendance à installer.

```sh
npm start
```

Ouvrez [la boutique locale](http://127.0.0.1:4173). Pour changer de port, définissez la variable d’environnement `PORT` avant le démarrage.

## Catalogue et livraison

| Produit | Prix |
|---|---:|
| La Douce, 500 ml | 85 DH |
| L’Intense, 500 ml | 110 DH |
| Coffret Duo, 2 × 500 ml | 180 DH |
| Cuillère en bois d’olivier | 45 DH |

La livraison au Maroc coûte 30 DH. Elle est offerte dès 300 DH. Modifiez les prix dans `products` et les frais dans `deliveryFee` et `freeFrom` au début de `app.js`.

Le panier et les favoris sont enregistrés dans le navigateur lorsque le stockage local est disponible. Utilisez des coordonnées fictives pour tester la commande. L’application efface les champs à la fermeture ou à la validation du formulaire.

## Mise en vente

Avant la mise en vente, confirmez les caractéristiques des produits, les tarifs, les modalités de livraison et les conditions de retour. Ajoutez vos coordonnées, puis connectez la gestion des stocks, les commandes et le paiement. La simulation actuelle ne transmet aucune commande et ne prélève aucun paiement.

## Vérifications

```sh
npm run check
npm test
```

La première commande vérifie la syntaxe. La seconde démarre un serveur temporaire sur un port libre et contrôle les réponses HTTP.

Pour vérifier le parcours d’achat dans un navigateur, partez d’un panier vide.

1. Recherchez « poivree intense » et vérifiez que seule L’Intense apparaît.
2. Enregistrez La Douce avec le cœur, puis ouvrez le filtre Favoris.
3. Ajoutez trois bouteilles de La Douce. Le total doit être de 285 DH, livraison comprise.
4. Ajoutez la cuillère. Le total atteint 300 DH et la livraison devient gratuite.
5. Vérifiez les lignes du récapitulatif, simulez une commande avec des coordonnées fictives et contrôlez que le panier est vide.
