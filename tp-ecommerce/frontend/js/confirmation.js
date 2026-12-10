function readConfirmation() {
  try {
    const receipt = JSON.parse(sessionStorage.getItem(CONFIRMATION_KEY));
    if (typeof receipt?.orderId === 'string' && Array.isArray(receipt.lines)
        && receipt.lines.length > 0 && receipt.lines.every(isCartLine)) {
      return receipt;
    }
  } catch {
    return null;
  }
  return null;
}

function receiptRow(line) {
  const item = element('li', 'line-item');
  const details = element('div', 'line-details');
  details.append(
    element('h3', 'line-name', line.name),
    element('p', 'line-meta', line.color),
    element('p', 'line-meta', `${line.quantity} × ${formatPrice(line.price)}`),
  );
  item.append(
    lineImage(line, 'line-photo'),
    details,
    element('strong', 'line-subtotal', formatPrice(line.price * line.quantity)),
  );
  return item;
}

const receipt = readConfirmation();
if (receipt) {
  document.querySelector('#order-id').textContent = receipt.orderId;
  document.querySelector('#confirmation-list').replaceChildren(...receipt.lines.map(receiptRow));
  document.querySelector('#confirmation-total').textContent = formatPrice(totalPrice(receipt.lines));
  document.querySelector('#confirmation').hidden = false;
} else {
  document.querySelector('#no-confirmation').hidden = false;
}
