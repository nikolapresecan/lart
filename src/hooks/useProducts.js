import { useEffect, useState } from 'react';

import { getProduct, getProducts } from '../services/productService';

export function useProducts(categoryId) {
  const [result, setResult] = useState(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!categoryId) return;

    let active = true;

    getProducts(categoryId)
      .then((items) => {
        if (active) {
          setResult({ categoryId, version, items, error: null });
        }
      })
      .catch((error) => {
        if (active) {
          setResult({ categoryId, version, items: [], error });
        }
      });

    return () => {
      active = false;
    };
  }, [categoryId, version]);

  const current = result?.categoryId === categoryId && result?.version === version ? result : null;

  return {
    products: current?.items || [],
    loading: Boolean(categoryId) && !current,
    error: current?.error || null,
    refresh: () => setVersion((previous) => previous + 1),
  };
}

export function useProduct(productId) {
  const [result, setResult] = useState(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!productId) return;

    let active = true;

    getProduct(productId)
      .then((product) => {
        if (active) {
          setResult({ productId, version, product, error: null });
        }
      })
      .catch((error) => {
        if (active) {
          setResult({ productId, version, product: null, error });
        }
      });

    return () => {
      active = false;
    };
  }, [productId, version]);

  const current = result?.productId === productId && result?.version === version ? result : null;

  return {
    product: current?.product || null,
    loading: Boolean(productId) && !current,
    error: current?.error || null,
    refresh: () => setVersion((previous) => previous + 1),
  };
}