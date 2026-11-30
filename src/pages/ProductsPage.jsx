import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import ProductCard from '../components/ProductCard';
import SortDropdown from '../components/SortDropdown';
import { products } from '../data/products';

import '../styles/ProductsPage.css';

function ProductsPage() {
  const { t } = useTranslation('products');

  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('default');

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('hr');

    const result = products.filter((product) => {
      const text = `${product.name} ${product.description || ''}`;

      return text.toLocaleLowerCase('hr').includes(term);
    });

    if (sort === 'price-asc') {
      result.sort((a, b) => a.price - b.price);
    }

    if (sort === 'price-desc') {
      result.sort((a, b) => b.price - a.price);
    }

    if (sort === 'name') {
      result.sort((a, b) =>
        a.name.localeCompare(b.name, 'hr')
      );
    }

    return result;
  }, [search, sort]);

  const resetFilters = () => {
    setSearch('');
    setSort('default');
  };

  const productCount = filteredProducts.length;

  return (
    <main className="lart-products-page">
      <section className="lart-products-intro">
        <div className="lart-container text-center">
          <span className="lart-products-eyebrow">
            {t('collection.eyebrow')}
          </span>

          <h1 className="lart-products-heading">
            {t('collection.title')}
          </h1>

          <p className="lart-products-description">
            {t('collection.description')}
          </p>
        </div>
      </section>

      <section className="lart-products-content">
        <div className="lart-container">
          <div className="lart-products-toolbar">
            <label className="lart-products-search">
              <i
                className="bi bi-search"
                aria-hidden="true"
              />

              <input
                type="search"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder={t('collection.searchPlaceholder')}
                aria-label={t('collection.searchAria')}
              />
            </label>

            <div className="lart-products-controls">
              <span
                className="lart-products-count"
                role="status"
                aria-live="polite"
                aria-atomic="true"
              >
                {t('collection.count', {
                  count: productCount,
                })}
              </span>

              <div className="lart-products-sort">
                <SortDropdown
                  value={sort}
                  onChange={setSort}
                />
              </div>
            </div>
          </div>

          {productCount > 0 ? (
            <div className="row row-cols-2 row-cols-md-3 row-cols-xl-4 g-3 g-lg-4">
              {filteredProducts.map((product) => (
                <div className="col" key={product.id}>
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          ) : (
            <div className="lart-products-empty">
              <div className="lart-products-empty-icon">
                <i
                  className="bi bi-search"
                  aria-hidden="true"
                />
              </div>

              <h2>{t('collection.emptyTitle')}</h2>

              <p>{t('collection.emptyDescription')}</p>

              <button
                type="button"
                className="lart-btn lart-btn-outline"
                onClick={resetFilters}
              >
                {t('collection.showAll')}
              </button>
            </div>
          )}

          <p className="lart-products-demo-note">
            {t('collection.demoNote')}
          </p>
        </div>
      </section>
    </main>
  );
}

export default ProductsPage;