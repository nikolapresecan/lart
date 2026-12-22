import { useEffect, useState } from 'react';

import { getCategories } from '../services/categoryService';

export function useCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;

    getCategories()
      .then((items) => {
        if (active) {
          setCategories(items);
          setLoading(false);
        }
      })
      .catch((error) => {
        if (active) {
          setError(error);
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [version]);

  const refresh = () => {
    setLoading(true);
    setError(null);
    setVersion((previous) => previous + 1);
  };

  return { categories, loading, error, refresh };
}