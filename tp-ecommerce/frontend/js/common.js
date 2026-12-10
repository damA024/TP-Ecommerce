'use strict';

const API_TEDDIES = '/api/teddies';
const CART_KEY = 'orinoco.cart';
const CONFIRMATION_KEY = 'orinoco.confirmation';
const MAX_QUANTITY = 99;
const euro = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });

// Fonctions globales utilisées sur plusieurs pages.
async function apiRequest(path = '', options) {
  let response;
  try {
    response = await fetch(API_TEDDIES + path, options);
  } catch {
    throw new Error('Impossible de joindre la boutique. Réessayez dans un instant.');
  }

  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.message || 'La demande a échoué. Réessayez dans un instant.');
    error.fields = data.errors;
    throw error;
  }
  return data;
}

function formatPrice(cents) {
  return euro.format(cents / 100);
}

function totalPrice(lines) {
  return lines.reduce((sum, { price, quantity }) => sum + price * quantity, 0);
}

function isQuantity(quantity) {
  return Number.isInteger(quantity) && quantity >= 1 && quantity <= MAX_QUANTITY;
}

function isCartLine(line) {
  return line && typeof line.id === 'string' && typeof line.name === 'string'
    && typeof line.color === 'string' && typeof line.imageUrl === 'string'
    && Number.isSafeInteger(line.price) && line.price >= 0 && isQuantity(line.quantity);
}

function readCart() {
  try {
    const data = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(data) ? data.filter(isCartLine) : [];
  } catch {
    return [];
  }
}

function saveCart(lines) {
  localStorage.setItem(CART_KEY, JSON.stringify(lines));
  updateCartCount(lines);
}

function updateCartCount(lines = readCart()) {
  const count = lines.reduce((sum, { quantity }) => sum + quantity, 0);
  document.querySelectorAll('[data-cart-count]').forEach((badge) => {
    badge.textContent = count;
    badge.setAttribute('aria-label', `${count} article${count === 1 ? '' : 's'}`);
  });
}

function productLink(id) {
  return '/produit.html?id=' + encodeURIComponent(id);
}

function element(tag, className = '', content = '') {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = content;
  return node;
}

function lineImage(line, className) {
  const image = element('img', className);
  image.src = line.imageUrl;
  image.alt = '';
  image.width = 120;
  image.height = 90;
  return image;
}

updateCartCount();
window.addEventListener('storage', (event) => {
  if (event.key === CART_KEY || event.key === null) updateCartCount();
});
window.addEventListener('pageshow', () => updateCartCount());
