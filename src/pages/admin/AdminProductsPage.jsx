import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';

import { useCategories } from '../../hooks/useCategories';
import { useProducts } from '../../hooks/useProducts';
import { deleteProduct, reorderProducts, getProductErrorMessage } from '../../services/productService';
import { getCategoryOptions, normalizeProductSearch, formatProductPrice, PRODUCTS_PAGE_SIZE } from '../../utils/adminProductUtils';

import '../../styles/AdminCategories.css';
import '../../styles/AdminProducts.css';

import AdminProductImage from '../../components/admin/AdminProductImage';

function ProductRow({ product, category, index, siblingCount, disabled, filtered, onMove, onEdit, onDelete, t }) {
  const visible = product.active && category.visible;
  const imageCount = product.images?.length || 0;
  const colorCount = product.colors?.length || 0;
  const canReorder = siblingCount > 1;

  const statusKey = !product.active
    ? 'products.status.hidden'
    : !category.visible
      ? 'products.status.hiddenByCategory'
      : 'products.status.visible';

  return (
    <article className={`lart-admin-product-row ${canReorder ? 'has-order' : ''}`}>
      {canReorder && (
        <div className="lart-admin-product-order">
          <button
            type="button"
            className="lart-admin-category-button is-icon"
            disabled={disabled || filtered || index === 0}
            onClick={() => onMove(product, -1)}
            aria-label={t('products.actions.moveUp')}
            title={t('products.actions.moveUp')}
          >
            <i className="bi bi-chevron-up" aria-hidden="true" />
          </button>

          <button
            type="button"
            className="lart-admin-category-button is-icon"
            disabled={disabled || filtered || index === siblingCount - 1}
            onClick={() => onMove(product, 1)}
            aria-label={t('products.actions.moveDown')}
            title={t('products.actions.moveDown')}
          >
            <i className="bi bi-chevron-down" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="lart-admin-product-main">
        <AdminProductImage
            path={product.images?.[0]}
            alt={product.name}
            className="lart-admin-product-thumbnail"
        />

        <div className="lart-admin-product-info">
          <h2>{product.name}</h2>

          <strong className="lart-admin-product-price">
            {formatProductPrice(product.priceCents)}
          </strong>

          <div className="lart-admin-product-statuses">
            <span className={`lart-admin-category-status ${visible ? 'is-visible' : 'is-hidden'}`}>
              {t(statusKey)}
            </span>

            <span className={`lart-admin-category-status ${product.available ? 'is-visible' : 'is-hidden'}`}>
              {t(product.available ? 'products.status.available' : 'products.status.unavailable')}
            </span>
          </div>

          <div className="lart-admin-product-meta">
            <span>{t('products.photoCount', { count: imageCount })}</span>
            <span>{t('products.colorCount', { count: colorCount })}</span>

            {product.customizable && (
              <span>{t('products.status.customizable')}</span>
            )}
          </div>
        </div>
      </div>

      <div className="lart-admin-product-actions">
        <button type="button" className="lart-admin-category-button" disabled={disabled} onClick={() => onEdit(product.id)}>
          <i className="bi bi-pencil" aria-hidden="true" />
          {t('products.actions.edit')}
        </button>

        <button
          type="button"
          className="lart-admin-category-button is-danger"
          disabled={disabled || imageCount > 0}
          title={imageCount > 0 ? t('products.errors.hasImages') : t('products.actions.delete')}
          onClick={() => onDelete(product)}
        >
          <i className="bi bi-trash" aria-hidden="true" />
          {t('products.actions.delete')}
        </button>
      </div>
    </article>
  );
}

function DeleteDialog({ product, busy, error, onCancel, onConfirm, t }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog.showModal();

    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="lart-admin-category-dialog"
      aria-labelledby="product-delete-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!busy) onCancel();
      }}
    >
      <h2 id="product-delete-title">{t('products.deleteDialog.title')}</h2>

      <p>{t('products.deleteDialog.description', { name: product.name })}</p>

      {error && <p className="lart-admin-error" role="alert">{error}</p>}

      <div className="lart-admin-category-dialog-actions">
        <button type="button" className="lart-admin-category-button" onClick={onCancel} disabled={busy}>
          {t('products.actions.cancel')}
        </button>

        <button type="button" className="lart-admin-category-button is-danger-solid" onClick={onConfirm} disabled={busy}>
          {t(busy ? 'products.actions.deleting' : 'products.actions.delete')}
        </button>
      </div>
    </dialog>
  );
}

function ProductCatalog({ category, categoryOptions, onCategoryChange, initialNotice }) {
  const { t } = useTranslation('admin');
  const navigate = useNavigate();

  const { products, loading, error: loadError, refresh } = useProducts(category.id);

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(initialNotice);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  const disabled = busy || loading;
  const searchTerm = normalizeProductSearch(search);

  const filteredProducts = products.filter((product) => {
    const searchableText = [
      product.name,
      product.description || '',
      ...(product.colors || []),
    ].join(' ');

    return normalizeProductSearch(searchableText).includes(searchTerm);
  });

  const pageCount = Math.max(1, Math.ceil(filteredProducts.length / PRODUCTS_PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const firstIndex = (currentPage - 1) * PRODUCTS_PAGE_SIZE;
  const visibleProducts = filteredProducts.slice(firstIndex, firstIndex + PRODUCTS_PAGE_SIZE);

  const handleSearch = (event) => {
    setSearch(event.target.value);
    setPage(1);
  };

  const handleMove = async (product, direction) => {
    if (disabled || searchTerm) return;

    const productIds = products.map((item) => item.id);
    const currentIndex = productIds.indexOf(product.id);
    const nextIndex = currentIndex + direction;

    if (currentIndex === -1 || nextIndex < 0 || nextIndex >= productIds.length) return;

    [productIds[currentIndex], productIds[nextIndex]] = [productIds[nextIndex], productIds[currentIndex]];

    setBusy(true);
    setError('');
    setNotice('');

    try {
      await reorderProducts(category.id, productIds);

      setPage(Math.floor(nextIndex / PRODUCTS_PAGE_SIZE) + 1);
      setNotice('products.messages.reordered');
      refresh();
    } catch (error) {
      setError(getProductErrorMessage(error, t('products.errors.reorder')));
    } finally {
      setBusy(false);
    }
  };

  const handleOpenDelete = (product) => {
    setDeleteError('');
    setSelectedProduct(product);
  };

  const handleDelete = async () => {
    if (!selectedProduct || busy) return;

    setBusy(true);
    setDeleteError('');
    setError('');
    setNotice('');

    try {
      await deleteProduct(selectedProduct.id);

      setSelectedProduct(null);
      setNotice('products.messages.deleted');
      refresh();
    } catch (error) {
      setDeleteError(getProductErrorMessage(error, t('products.errors.delete')));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section>
      <div className="lart-admin-category-toolbar">
        <h1 className="lart-admin-page-title">{t('navigation.products')}</h1>

        <button
          type="button"
          className="lart-admin-category-button is-primary"
          disabled={disabled || Boolean(loadError)}
          onClick={() => navigate(`/admin/products/new?categoryId=${encodeURIComponent(category.id)}`)}
        >
          <i className="bi bi-plus-lg" aria-hidden="true" />
          {t('products.actions.add')}
        </button>
      </div>

      <div className="lart-admin-product-filters">
        <div className="lart-admin-field">
          <label htmlFor="products-category">{t('products.form.category')}</label>

          <select
            id="products-category"
            value={category.id}
            onChange={(event) => onCategoryChange(event.target.value)}
            disabled={busy}
          >
            {categoryOptions.map((option) => (
              <option key={option.id} value={option.id}>{option.label}</option>
            ))}
          </select>
        </div>

        <div className="lart-admin-field">
          <label htmlFor="products-search">{t('products.search')}</label>

          <div className="lart-admin-product-search">
            <i className="bi bi-search" aria-hidden="true" />

            <input
              id="products-search"
              type="search"
              value={search}
              onChange={handleSearch}
              placeholder={t('products.searchPlaceholder')}
              disabled={busy}
            />
          </div>
        </div>
      </div>

      {notice && <p className="lart-admin-notice" role="status">{t(notice)}</p>}

      {error && <p className="lart-admin-error" role="alert">{error}</p>}

      {loading ? (
        <div className="lart-admin-placeholder">{t('loading')}</div>
      ) : loadError ? (
        <div className="lart-admin-placeholder">
          <p className="lart-admin-error" role="alert">{t('products.errors.load')}</p>

          <button type="button" className="lart-admin-category-button" onClick={refresh}>
            {t('products.actions.retry')}
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="lart-admin-category-empty">
          <i className="bi bi-box-seam" aria-hidden="true" />
          <h2>{t('products.emptyTitle')}</h2>
          <p>{t('products.emptyDescription')}</p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="lart-admin-category-empty">
          <i className="bi bi-search" aria-hidden="true" />
          <h2>{t('products.noResults')}</h2>
          <p>{t('products.noResultsDescription')}</p>
        </div>
      ) : (
        <>
          <div className="lart-admin-product-summary">
            <span>
              {t('products.pagination.summary', {
                from: firstIndex + 1,
                to: firstIndex + visibleProducts.length,
                total: filteredProducts.length,
              })}
            </span>

            {searchTerm && (
              <span>{t('products.reorderSearchNotice')}</span>
            )}
          </div>

          <div className="lart-admin-product-list">
            {visibleProducts.map((product) => (
              <ProductRow
                key={product.id}
                product={product}
                category={category}
                index={products.findIndex((item) => item.id === product.id)}
                siblingCount={products.length}
                disabled={disabled}
                filtered={Boolean(searchTerm)}
                onMove={handleMove}
                onEdit={(id) => navigate(`/admin/products/${id}/edit`)}
                onDelete={handleOpenDelete}
                t={t}
              />
            ))}
          </div>

          {pageCount > 1 && (
            <nav className="lart-admin-product-pagination" aria-label={t('products.pagination.navigation')}>
              <button
                type="button"
                className="lart-admin-category-button is-icon"
                onClick={() => setPage(currentPage - 1)}
                disabled={disabled || currentPage === 1}
                aria-label={t('products.pagination.previous')}
              >
                <i className="bi bi-chevron-left" aria-hidden="true" />
              </button>

              <span>{t('products.pagination.page', { current: currentPage, total: pageCount })}</span>

              <button
                type="button"
                className="lart-admin-category-button is-icon"
                onClick={() => setPage(currentPage + 1)}
                disabled={disabled || currentPage === pageCount}
                aria-label={t('products.pagination.next')}
              >
                <i className="bi bi-chevron-right" aria-hidden="true" />
              </button>
            </nav>
          )}
        </>
      )}

      {selectedProduct && (
        <DeleteDialog
          key={selectedProduct.id}
          product={selectedProduct}
          busy={busy}
          error={deleteError}
          onCancel={() => setSelectedProduct(null)}
          onConfirm={handleDelete}
          t={t}
        />
      )}
    </section>
  );
}

function AdminProductsPage() {
  const { t } = useTranslation('admin');
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const { categories, loading, error, refresh } = useCategories();

  if (loading) {
    return <div className="lart-admin-placeholder">{t('loading')}</div>;
  }

  if (error) {
    return (
      <div className="lart-admin-placeholder">
        <p className="lart-admin-error" role="alert">{t('categories.errors.load')}</p>

        <button type="button" className="lart-admin-category-button" onClick={refresh}>
          {t('products.actions.retry')}
        </button>
      </div>
    );
  }

  const categoryOptions = getCategoryOptions(categories);

  if (categoryOptions.length === 0) {
    return (
      <section>
        <h1 className="lart-admin-page-title">{t('navigation.products')}</h1>

        <div className="lart-admin-category-empty">
          <i className="bi bi-folder" aria-hidden="true" />
          <h2>{t('products.noCategoriesTitle')}</h2>
          <p>{t('products.noCategoriesDescription')}</p>

          <button
            type="button"
            className="lart-admin-category-button is-primary lart-admin-product-empty-button"
            onClick={() => navigate('/admin/categories/new')}
          >
            {t('categories.actions.addCategory')}
          </button>
        </div>
      </section>
    );
  }

  const selectedCategory = categoryOptions.find((category) => category.id === searchParams.get('categoryId')) || categoryOptions[0];

  return (
    <ProductCatalog
      key={selectedCategory.id}
      category={selectedCategory}
      categoryOptions={categoryOptions}
      onCategoryChange={(id) => setSearchParams({ categoryId: id })}
      initialNotice={location.state?.noticeKey || ''}
    />
  );
}

export default AdminProductsPage;