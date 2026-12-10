const list = document.querySelector('#catalog-list');
const status = document.querySelector('#catalog-status');

function productCard(product) {
  const item = element('li');
  const link = element('a', 'product-card');
  link.href = productLink(product._id);

  const image = element('img', 'card-image');
  image.src = product.imageUrl;
  image.alt = '';
  image.width = 360;
  image.height = 270;
  image.loading = 'lazy';

  const details = element('div', 'card-details');
  details.append(
    element('h3', '', product.name),
    element('span', 'card-price', formatPrice(product.price)),
  );
  link.append(image, details);
  item.append(link);
  return item;
}

async function loadCatalog() {
  try {
    const products = await apiRequest();
    list.replaceChildren(...products.map(productCard));
    document.querySelector('#catalog-count').textContent =
      `${products.length} peluche${products.length === 1 ? '' : 's'}`;
    status.hidden = products.length > 0;
    status.textContent = 'Aucune peluche disponible pour le moment.';
  } catch (error) {
    status.textContent = error.message;
  }
}

loadCatalog();
