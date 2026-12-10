import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { isProductList, validateContact } from '../../frontend/js/validation.js';

const teddies = JSON.parse(readFileSync(new URL('../data/teddies.json', import.meta.url), 'utf8'))
  .map((teddy) => ({ ...teddy, imageUrl: `/images/${teddy.imageUrl}` }));

const catalog = new Map(teddies.map((teddy) => [teddy._id, teddy]));

export function getAllTeddies() {
  return { status: 200, body: teddies };
}

export function getOneTeddy(id) {
  const teddy = catalog.get(id);
  return teddy
    ? { status: 200, body: teddy }
    : { status: 404, body: { message: 'Cette peluche est introuvable.' } };
}

export function orderTeddies(payload) {
  const { contact, errors } = validateContact(payload?.contact);
  if (Object.keys(errors).length > 0) {
    return { status: 400, body: { message: 'Vérifiez les coordonnées.', errors } };
  }

  if (!isProductList(payload?.products)) {
    return { status: 400, body: { message: 'La commande doit contenir des identifiants de produits valides.' } };
  }

  // Un identifiant répété représente plusieurs exemplaires de la même peluche.
  const products = payload.products.map((id) => catalog.get(id));
  if (products.some((product) => !product)) {
    return { status: 404, body: { message: 'Une des peluches commandées est introuvable.' } };
  }

  return { status: 201, body: { contact, products, orderId: randomUUID() } };
}
