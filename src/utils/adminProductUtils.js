export const MAX_PRODUCT_COLORS = 20;
export const PRODUCTS_PAGE_SIZE = 50;

const priceFormatter = new Intl.NumberFormat('hr-HR', {
  style: 'currency',
  currency: 'EUR',
});

export function getCategoryOptions(categories) {
  return categories
    .filter((category) => category.parentId === null)
    .flatMap((category) => [
      {
        ...category,
        label: category.name,
        visible: category.active,
      },
      ...categories
        .filter((child) => child.parentId === category.id)
        .map((child) => ({
          ...child,
          label: `${category.name} / ${child.name}`,
          visible: category.active && child.active,
        })),
    ]);
}

export function normalizeProductText(value) {
  return value.normalize('NFC').trim().replace(/\s+/g, ' ');
}

export function normalizeProductSearch(value) {
  return normalizeProductText(value)
    .toLocaleLowerCase('hr-HR')
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function formatProductPrice(priceCents) {
  return priceFormatter.format(priceCents / 100);
}

export function parseProductPrice(value) {
  const normalized = value.trim().replace(',', '.');

  if (!/^\d{1,4}(\.\d{1,2})?$/.test(normalized)) return null;

  const [euros, cents = ''] = normalized.split('.');
  const priceCents = Number(euros) * 100 + Number(cents.padEnd(2, '0'));

  return priceCents >= 1 && priceCents <= 999999 ? priceCents : null;
}

export function formatPriceInput(priceCents) {
  return Number.isInteger(priceCents) ? (priceCents / 100).toFixed(2).replace('.', ',') : '';
}