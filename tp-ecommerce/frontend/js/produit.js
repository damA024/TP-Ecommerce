import { isProductId } from './validation.js';

const detail = document.querySelector('#product-detail');
const form = document.querySelector('#product-form');
const color = document.querySelector('#color');
const quantity = document.querySelector('#quantity');
const status = document.querySelector('#product-status');
const feedback = document.querySelector('#product-feedback');
const viewCart = document.querySelector('#view-cart');

const colorNames = {
  Tan: 'Fauve',
  Chocolate: 'Chocolat',
  Black: 'Noir',
  White: 'Blanc',
  'Pale brown': 'Brun clair',
  'Dark brown': 'Brun foncé',
  Brown: 'Brun',
  Blue: 'Bleu',
  Pink: 'Rose',
  Red: 'Rouge',
  Beige: 'Beige',
};

function addProduct(product) {
  const amount = quantity.valueAsNumber;
  const selectedColor = color.selectedOptions[0]?.textContent;
  if (!isQuantity(amount) || !product.colors.includes(color.value) || !selectedColor) {
    feedback.textContent = 'Choisissez une couleur et une quantité entre 1 et 99.';
    return;
  }

  const lines = readCart();
  const line = lines.find(({ id, color: previous }) => id === product._id && previous === selectedColor);
  const updatedQuantity = (line?.quantity ?? 0) + amount;
  if (!isQuantity(updatedQuantity)) {
    feedback.textContent = 'Le panier accepte jusqu’à 99 exemplaires par couleur.';
    return;
  }

  if (line) {
    line.quantity = updatedQuantity;
  } else {
    lines.push({
      id: product._id,
      name: product.name,
      color: selectedColor,
      quantity: amount,
      price: product.price,
      imageUrl: product.imageUrl,
    });
  }

  try {
    saveCart(lines);
    feedback.textContent = amount === 1 ? 'La peluche a été ajoutée au panier.' : 'Les peluches ont été ajoutées au panier.';
    viewCart.hidden = false;
  } catch {
    feedback.textContent = 'Le panier n’a pas pu être sauvegardé dans ce navigateur.';
  }
}

async function loadProduct() {
  const id = new URLSearchParams(window.location.search).get('id');
  if (!isProductId(id)) {
    status.textContent = 'Cette peluche est introuvable.';
    return;
  }

  try {
    const product = await apiRequest('/' + encodeURIComponent(id));
    document.title = `${product.name} — Orinoco`;
    document.querySelector('#product-name').textContent = product.name;
    document.querySelector('#product-price').textContent = formatPrice(product.price);
    document.querySelector('#product-description').textContent = product.description;
    const image = document.querySelector('#product-image');
    image.src = product.imageUrl;
    image.alt = `Peluche ${product.name}`;
    color.replaceChildren(...product.colors.map((name) => new Option(colorNames[name] ?? name, name)));
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      addProduct(product);
    });
    status.hidden = true;
    detail.hidden = false;
  } catch (error) {
    status.textContent = error.message;
  }
}

loadProduct();
