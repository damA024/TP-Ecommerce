# Orinoco · TP e-commerce

Boutique de peluches en HTML, CSS et JavaScript avec une API Node.js. Le projet reprend les photos du backend fourni et le parcours de l’exemple, du catalogue à la confirmation.

## Lancement

1. Décompresser l’archive.
2. Ouvrir un terminal dans le dossier `tp-ecommerce`. Node.js 20 ou plus récent doit être installé.
3. Démarrer le serveur.

   ```sh
   npm start
   ```

4. Ouvrir [http://127.0.0.1:3000](http://127.0.0.1:3000).

Le projet démarre sans installation de paquets ni connexion Internet. Si le port 3000 est occupé, utiliser `PORT=3001 npm start` sur macOS ou Linux et ouvrir le port 3001.

## Parcours de démonstration

1. Depuis le catalogue, ouvrir **Norbert**, choisir **Chocolat** et ajouter deux exemplaires.
2. Ouvrir le panier et actualiser la page. La couleur, la quantité et le total de **58,00 €** restent affichés.
3. Cliquer sur **Valider la commande** avec le formulaire vide pour voir les erreurs de saisie.
4. Renseigner les cinq champs avec des coordonnées fictives et valider. La confirmation affiche le numéro renvoyé par le serveur, les articles, les quantités, les couleurs et le total. Le panier est vidé après confirmation.

## API

| Méthode | Route | Réponse |
| --- | --- | --- |
| GET | `/api/teddies` | Catalogue des peluches |
| GET | `/api/teddies/:id` | Fiche de la peluche identifiée par son `_id` |
| POST | `/api/teddies/order` | Réponse 201 avec `orderId`, `contact` et les produits commandés |

Corps JSON d’une commande de deux Norbert

```json
{
  "contact": {
    "firstName": "Camille",
    "lastName": "Le Goff",
    "address": "14 rue des Lilas",
    "city": "Saint-Malo",
    "email": "camille@example.fr"
  },
  "products": ["5be9c8541c9d440000665243", "5be9c8541c9d440000665243"]
}
```

Le navigateur vérifie la présence, le type et le format des coordonnées avant l’envoi. Le serveur applique les mêmes règles et vérifie que le tableau contient des identifiants présents dans le catalogue. Chaque exemplaire ajoute un identifiant au tableau. Les couleurs restent associées aux articles côté navigateur, conformément au format de commande fourni. Les prix de l’API sont en centimes et le total du récapitulatif utilise les prix confirmés par le serveur.

## Organisation

- `backend/server.js` sert les pages, les fichiers statiques et les routes de l’API.
- `backend/controllers/teddy.js` traite les demandes de catalogue, de fiche produit et de commande.
- `backend/data/teddies.json` contient les données de démonstration. Elles remplacent le catalogue MongoDB distant pour que le TP soit autonome.
- `frontend/` contient les quatre pages et leurs scripts. Les appels à l’API utilisent `fetch` et `async/await`. `common.js` fournit les fonctions globales communes et `validation.js` partage les règles de validation entre le navigateur et le serveur.

Le panier utilise `localStorage`. La confirmation reste disponible lors d’une actualisation dans le même onglet via `sessionStorage`, sans y stocker les coordonnées. L’API simule la commande et génère son identifiant à chaque demande valide.
