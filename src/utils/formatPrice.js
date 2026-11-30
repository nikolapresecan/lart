const priceFormatter = new Intl.NumberFormat('hr-HR', {
  style: 'currency',
  currency: 'EUR',
});

export const formatPrice = (price) => {
  return priceFormatter.format(price);
};