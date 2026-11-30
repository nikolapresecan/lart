import { getProductById } from '../data/products';

export const CART_STORAGE_KEY = 'lart-demo-cart';

export const readCart = () => {
  try {
    const stored = JSON.parse(
      localStorage.getItem(CART_STORAGE_KEY) || '[]'
    );

    if (!Array.isArray(stored)) return [];

    return stored
      .filter(
        (item) =>
          item &&
          (typeof item.productId === 'string' ||
            typeof item.productId === 'number') &&
          Number.isInteger(item.quantity) &&
          item.quantity > 0 &&
          getProductById(item.productId)
      )
      .map((item) => ({
        productId: item.productId,
        quantity: Math.min(99, item.quantity),
        customization:
          typeof item.customization === 'string'
            ? item.customization
            : '',
      }));
  } catch {
    return [];
  }
};