import { contactFields, isProductList, validateContact } from './validation.js';

const checkout = document.querySelector('#checkout');
const form = document.querySelector('#checkout-form');
const submit = form.querySelector('button[type="submit"]');
const list = document.querySelector('#cart-list');
const feedback = document.querySelector('#cart-feedback');
const checkoutFeedback = document.querySelector('#checkout-feedback');
let submitting = false;
let orderComplete = false;

function sameLine(first, second) {
  return first.id === second.id && first.color === second.color;
}

function updateLine(target, quantity) {
  const lines = readCart();
  const index = lines.findIndex((line) => sameLine(line, target));
  if (index < 0) return renderCart();

  if (quantity === 0) {
    lines.splice(index, 1);
  } else {
    lines[index].quantity = quantity;
  }

  try {
    saveCart(lines);
    feedback.textContent = quantity === 0 ? 'L’article a été retiré du panier.' : 'La quantité a été mise à jour.';
  } catch {
    feedback.textContent = 'Le panier n’a pas pu être sauvegardé.';
  }
  renderCart();
}

function cartRow(line) {
  const item = element('li', 'line-item');
  const label = `${line.name}, ${line.color}`;
  const image = lineImage(line, 'line-photo');

  const details = element('div', 'line-details');
  const name = element('a', 'line-name', line.name);
  name.href = productLink(line.id);
  details.append(name, element('p', 'line-meta', line.color), element('p', 'line-meta', `${formatPrice(line.price)} / unité`));

  const controls = element('div', 'line-controls');
  const quantity = element('input', 'line-quantity');
  quantity.type = 'number';
  quantity.min = '1';
  quantity.max = String(MAX_QUANTITY);
  quantity.value = line.quantity;
  quantity.required = true;
  quantity.disabled = submitting;
  quantity.setAttribute('aria-label', `Quantité de ${label}`);

  const subtotal = element('strong', 'line-subtotal', formatPrice(line.price * line.quantity));
  quantity.addEventListener('change', () => {
    const next = quantity.valueAsNumber;
    if (!isQuantity(next)) {
      quantity.value = line.quantity;
      feedback.textContent = 'Saisissez une quantité entière entre 1 et 99.';
      return;
    }
    updateLine(line, next);
  });

  const remove = element('button', 'remove-button', 'Retirer');
  remove.type = 'button';
  remove.disabled = submitting;
  remove.setAttribute('aria-label', `Retirer ${label} du panier`);
  remove.addEventListener('click', () => updateLine(line, 0));
  controls.append(quantity, subtotal, remove);
  item.append(image, details, controls);
  return item;
}

function renderCart() {
  const lines = readCart();
  checkout.hidden = lines.length === 0;
  document.querySelector('#cart-empty').hidden = lines.length > 0;
  list.replaceChildren(...lines.map(cartRow));
  document.querySelector('#cart-total').textContent = formatPrice(totalPrice(lines));
}

function showErrors(errors = {}) {
  for (const field of Object.keys(contactFields)) {
    const input = form.elements.namedItem(field);
    if (errors[field]) {
      input.setAttribute('aria-invalid', 'true');
    } else {
      input.removeAttribute('aria-invalid');
    }
    document.querySelector('#' + field + '-error').textContent = errors[field] ?? '';
  }
  const firstError = Object.keys(errors)[0];
  if (firstError) form.elements.namedItem(firstError)?.focus();
}

function setBusy(busy) {
  submitting = busy;
  submit.disabled = busy || orderComplete;
  submit.textContent = busy ? 'Envoi de la commande…' : 'Valider la commande';
  for (const control of list.querySelectorAll('input, button')) control.disabled = busy;
}

function createReceipt(response, lines, requestedIds) {
  const { orderId, products } = response;
  if (typeof orderId !== 'string' || !orderId || !Array.isArray(products)
      || products.length !== requestedIds.length
      || products.some((product, index) => product?._id !== requestedIds[index]
        || !Number.isSafeInteger(product.price) || product.price < 0)) {
    throw new Error('La réponse de la boutique est incomplète.');
  }

  // L’API renvoie chaque exemplaire. Les prix proviennent de sa réponse.
  const orderedProducts = new Map(products.map((product) => [product._id, product]));
  return {
    orderId,
    lines: lines.map((line) => {
      const confirmed = orderedProducts.get(line.id);
      return { ...line, name: confirmed.name, price: confirmed.price, imageUrl: confirmed.imageUrl };
    }),
  };
}

function removeOrderedItems(ordered) {
  const remaining = readCart().map((line) => {
    const submitted = ordered.find((item) => sameLine(line, item));
    return { ...line, quantity: line.quantity - (submitted?.quantity ?? 0) };
  });
  saveCart(remaining.filter(({ quantity }) => quantity > 0));
}

async function submitOrder(event) {
  event.preventDefault();
  if (submitting || orderComplete) return;

  const { contact, errors } = validateContact(Object.fromEntries(new FormData(form)));
  showErrors(errors);
  if (Object.keys(errors).length > 0) {
    checkoutFeedback.textContent = 'Vérifiez les coordonnées indiquées.';
    return;
  }

  const lines = readCart();
  const products = lines.flatMap(({ id, quantity }) => Array(quantity).fill(id));
  if (!isProductList(products)) {
    checkoutFeedback.textContent = 'Le panier doit contenir au moins une peluche valide.';
    return;
  }

  checkoutFeedback.textContent = '';
  setBusy(true);
  try {
    const response = await apiRequest('/order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contact, products }),
    });
    const receipt = createReceipt(response, lines, products);
    orderComplete = true;
    try {
      sessionStorage.setItem(CONFIRMATION_KEY, JSON.stringify(receipt));
      removeOrderedItems(lines);
      window.location.assign('/confirmation.html');
    } catch {
      checkoutFeedback.textContent =
        `Commande confirmée. Notez le numéro ${receipt.orderId} : le navigateur n’a pas pu sauvegarder le récapitulatif ou vider le panier.`;
    }
  } catch (error) {
    checkoutFeedback.textContent = error.message;
    if (error.fields) showErrors(error.fields);
  } finally {
    setBusy(false);
  }
}

form.addEventListener('submit', submitOrder);
window.addEventListener('storage', (event) => {
  if (event.key === CART_KEY || event.key === null) renderCart();
});
window.addEventListener('pageshow', renderCart);
renderCart();
