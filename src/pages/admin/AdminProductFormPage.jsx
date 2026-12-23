import { useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';

import { useCategories } from '../../hooks/useCategories';
import { useProduct } from '../../hooks/useProducts';
import { createProduct, updateProduct, getProductErrorMessage } from '../../services/productService';
import { getCategoryOptions, normalizeProductText, parseProductPrice, formatPriceInput, MAX_PRODUCT_COLORS } from '../../utils/adminProductUtils';

import AdminProductImages from '../../components/admin/AdminProductImages';

import '../../styles/AdminCategories.css';
import '../../styles/AdminProducts.css';

function getColorErrorKey(color, colors) {
  if (!color || color.length > 40) return 'products.errors.invalidColor';

  if (colors.length >= MAX_PRODUCT_COLORS) return 'products.errors.tooManyColors';

  if (colors.some((item) => item.toLocaleLowerCase('hr-HR') === color.toLocaleLowerCase('hr-HR'))) {
    return 'products.errors.duplicateColor';
  }

  return '';
}

function getValidImageColors(imageColors, images, colors) {
  if (!Array.isArray(imageColors)) return [];

  const usedImages = new Set();

  return imageColors.filter((assignment) => {
    if (
      !assignment ||
      !images.includes(assignment.imagePath) ||
      !colors.includes(assignment.color) ||
      usedImages.has(assignment.imagePath)
    ) {
      return false;
    }

    usedImages.add(assignment.imagePath);

    return true;
  });
}

function ProductEditor({ product, categoryOptions, initialCategoryId, initialNotice }) {
  const { t } = useTranslation('admin');
  const navigate = useNavigate();

  const originalCategoryId = product?.categoryId || initialCategoryId || '';

  const [form, setForm] = useState(() => ({
    name: product?.name || '',
    description: product?.description || '',
    categoryId: originalCategoryId,
    price: formatPriceInput(product?.priceCents),
    colors: product?.colors || [],
    imageColors: getValidImageColors(product?.imageColors, product?.images || [], product?.colors || []),
    customizable: product?.customizable ?? false,
    available: product?.available ?? true,
    active: product?.active ?? false,
  }));

  const [images, setImages] = useState(product?.images || []);
  const [imageBusy, setImageBusy] = useState(false);
  const [colorInput, setColorInput] = useState('');
  const [colorError, setColorError] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const isEditing = Boolean(product);
  const hasImages = images.length > 0;
  const disabled = saving || imageBusy;
  const selectedCategory = categoryOptions.find((category) => category.id === form.categoryId);

  const changeField = (field, value) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    setError('');
  };

  const handleImagesChange = (result) => {
    setImages(result.images);

    setForm((previous) => ({
      ...previous,
      imageColors: getValidImageColors(previous.imageColors, result.images, previous.colors),
      active: result.images.length > 0 ? previous.active : false,
    }));

    setError('');
  };

  const handleImageColorChange = (imagePath, color) => {
    if (disabled || !images.includes(imagePath)) return;

    setForm((previous) => {
      if (color && !previous.colors.includes(color)) return previous;

      const imageColors = previous.imageColors.filter((item) => item.imagePath !== imagePath);

      if (color) {
        imageColors.push({ imagePath, color });
      }

      return { ...previous, imageColors };
    });

    setError('');
  };

  const addColor = () => {
    if (disabled) return;

    const color = normalizeProductText(colorInput);
    const errorKey = getColorErrorKey(color, form.colors);

    if (errorKey) {
      setColorError(t(errorKey));
      return;
    }

    changeField('colors', [...form.colors, color]);

    setColorInput('');
    setColorError('');
  };

  const removeColor = (color) => {
    if (disabled) return;

    setForm((previous) => ({
      ...previous,
      colors: previous.colors.filter((item) => item !== color),
      imageColors: previous.imageColors.filter((item) => item.color !== color),
    }));

    setColorError('');
    setError('');
  };

  const goBack = () => {
    const target = originalCategoryId
      ? `/admin/products?categoryId=${encodeURIComponent(originalCategoryId)}`
      : '/admin/products';

    navigate(target);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (disabled) return;

    const name = normalizeProductText(form.name);
    const priceCents = parseProductPrice(form.price);

    if (!name) {
      setError(t('products.errors.nameRequired'));
      return;
    }

    if (!selectedCategory) {
      setError(t('products.errors.categoryRequired'));
      return;
    }

    if (priceCents === null) {
      setError(t('products.errors.invalidPrice'));
      return;
    }

    if (form.active && !hasImages) {
      setError(t('products.errors.imageRequired'));
      return;
    }

    const pendingColor = normalizeProductText(colorInput);
    let colors = form.colors;

    if (pendingColor) {
      const errorKey = getColorErrorKey(pendingColor, colors);

      if (errorKey) {
        setColorError(t(errorKey));
        return;
      }

      colors = [...colors, pendingColor];
    }

    if (colors.length > MAX_PRODUCT_COLORS) {
      setColorError(t('products.errors.tooManyColors'));
      return;
    }

    const input = {
      name,
      description: form.description.trim(),
      categoryId: form.categoryId,
      priceCents,
      colors,
      imageColors: getValidImageColors(form.imageColors, images, colors),
      customizable: form.customizable,
      available: form.available,
      active: form.active,
    };

    setSaving(true);
    setError('');
    setColorError('');

    try {
      if (isEditing) {
        await updateProduct(product.id, input);

        navigate(`/admin/products?categoryId=${encodeURIComponent(input.categoryId)}`, {
          replace: true,
          state: { noticeKey: 'products.messages.updated' },
        });
      } else {
        const result = await createProduct(input);

        navigate(`/admin/products/${result.id}/edit`, {
          replace: true,
          state: { noticeKey: 'products.messages.created' },
        });
      }
    } catch (error) {
      setError(getProductErrorMessage(error, t('products.errors.save')));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section>
      <h1 className="lart-admin-page-title">
        {t(isEditing ? 'products.editTitle' : 'products.newTitle')}
      </h1>

      {initialNotice && (
        <p className="lart-admin-notice" role="status">{t(initialNotice)}</p>
      )}

      <form className="lart-admin-category-form lart-admin-product-form" onSubmit={handleSubmit}>
        {error && <p className="lart-admin-error" role="alert">{error}</p>}

        <div className="lart-admin-product-editor-grid">
          <fieldset className="lart-admin-product-panel lart-admin-product-details" disabled={disabled}>
            <h2 className="lart-admin-product-panel-title">{t('products.form.details')}</h2>

            <div className="lart-admin-field">
              <label htmlFor="product-name">{t('products.form.name')}</label>

              <input
                id="product-name"
                type="text"
                value={form.name}
                onChange={(event) => changeField('name', event.target.value)}
                maxLength={100}
                required
              />
            </div>

            <div className="lart-admin-product-form-grid">
              <div className="lart-admin-field">
                <label htmlFor="product-category">{t('products.form.category')}</label>

                <select
                  id="product-category"
                  value={form.categoryId}
                  onChange={(event) => changeField('categoryId', event.target.value)}
                  required
                >
                  <option value="">{t('products.form.selectCategory')}</option>

                  {categoryOptions.map((category) => (
                    <option key={category.id} value={category.id}>{category.label}</option>
                  ))}
                </select>
              </div>

              <div className="lart-admin-field">
                <label htmlFor="product-price">{t('products.form.price')}</label>

                <div className="lart-admin-product-price-input">
                  <input
                    id="product-price"
                    type="text"
                    inputMode="decimal"
                    value={form.price}
                    onChange={(event) => changeField('price', event.target.value)}
                    placeholder="0,00"
                    maxLength={7}
                    required
                  />

                  <span>€</span>
                </div>
              </div>
            </div>

            <div className="lart-admin-field">
              <label htmlFor="product-description">{t('products.form.description')}</label>

              <textarea
                id="product-description"
                value={form.description}
                onChange={(event) => changeField('description', event.target.value)}
                rows={5}
                maxLength={2000}
              />
            </div>
          </fieldset>

          <div className="lart-admin-product-panel lart-admin-product-media">
            {isEditing ? (
              <AdminProductImages
                productId={product.id}
                images={images}
                colors={form.colors}
                imageColors={form.imageColors}
                busy={imageBusy}
                disabled={saving}
                onChange={handleImagesChange}
                onColorChange={handleImageColorChange}
                onBusyChange={setImageBusy}
              />
            ) : (
              <section className="lart-admin-product-images">
                <h2>{t('products.images.heading')}</h2>

                <div className="lart-admin-product-images-empty">
                  <i className="bi bi-images" aria-hidden="true" />
                  <p>{t('products.images.saveFirst')}</p>
                </div>
              </section>
            )}

            <fieldset className="lart-admin-product-colors" disabled={disabled}>
              <h2 className="lart-admin-product-panel-title">{t('products.form.colors')}</h2>

              <p className="lart-admin-category-help lart-admin-product-colors-help">
                {t('products.form.colorsHelp')}
              </p>

              <div className="lart-admin-field">
                <label htmlFor="product-color" className="visually-hidden">
                  {t('products.form.colorPlaceholder')}
                </label>

                <div className="lart-admin-product-color-entry">
                  <input
                    id="product-color"
                    type="text"
                    value={colorInput}
                    placeholder={t('products.form.colorPlaceholder')}
                    maxLength={40}
                    disabled={form.colors.length >= MAX_PRODUCT_COLORS}
                    onChange={(event) => {
                      setColorInput(event.target.value);
                      setColorError('');
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        addColor();
                      }
                    }}
                  />

                  <button
                    type="button"
                    className="lart-admin-category-button is-add-child"
                    onClick={addColor}
                    disabled={!colorInput.trim() || form.colors.length >= MAX_PRODUCT_COLORS}
                  >
                    <i className="bi bi-plus-lg" aria-hidden="true" />
                    {t('products.actions.addColor')}
                  </button>
                </div>

                {colorError && <p className="lart-admin-error" role="alert">{colorError}</p>}

                {form.colors.length > 0 && (
                  <div className="lart-admin-product-color-list">
                    {form.colors.map((color) => (
                      <span key={color} className="lart-admin-product-color-chip">
                        {color}

                        <button
                          type="button"
                          onClick={() => removeColor(color)}
                          aria-label={t('products.actions.removeColor', { color })}
                        >
                          <i className="bi bi-x" aria-hidden="true" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <span className="lart-admin-product-color-count">
                  {form.colors.length} / {MAX_PRODUCT_COLORS}
                </span>
              </div>
            </fieldset>
          </div>

          <fieldset className="lart-admin-product-panel lart-admin-product-settings" disabled={disabled}>
            <h2 className="lart-admin-product-panel-title">{t('products.form.settings')}</h2>

            <label className="lart-admin-category-checkbox">
              <input
                type="checkbox"
                checked={form.customizable}
                onChange={(event) => changeField('customizable', event.target.checked)}
              />
              <span>{t('products.form.customizable')}</span>
            </label>

            <label className="lart-admin-category-checkbox">
              <input
                type="checkbox"
                checked={form.available}
                onChange={(event) => changeField('available', event.target.checked)}
              />
              <span>{t('products.form.available')}</span>
            </label>

            <label className="lart-admin-category-checkbox">
              <input
                type="checkbox"
                checked={form.active}
                disabled={!hasImages && !form.active}
                onChange={(event) => changeField('active', event.target.checked)}
              />
              <span>{t('products.form.active')}</span>
            </label>

            {!hasImages && (
              <p className="lart-admin-category-help">{t('products.form.imageRequiredNotice')}</p>
            )}

            {form.active && selectedCategory && !selectedCategory.visible && (
              <p className="lart-admin-category-help">{t('products.form.hiddenCategoryNotice')}</p>
            )}
          </fieldset>

          <div className="lart-admin-category-form-actions lart-admin-product-form-actions">
            <button type="button" className="lart-admin-category-button" onClick={goBack} disabled={disabled}>
              {t('products.actions.cancel')}
            </button>

            <button type="submit" className="lart-admin-category-button is-primary" disabled={disabled}>
              {t(saving ? 'products.actions.saving' : isEditing ? 'products.actions.save' : 'products.actions.saveAndAddImages')}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}

function AdminProductFormPage() {
  const { t } = useTranslation('admin');
  const navigate = useNavigate();
  const location = useLocation();
  const { productId } = useParams();
  const [searchParams] = useSearchParams();

  const {
    categories,
    loading: loadingCategories,
    error: categoriesError,
    refresh: refreshCategories,
  } = useCategories();

  const {
    product,
    loading: loadingProduct,
    error: productError,
    refresh: refreshProduct,
  } = useProduct(productId);

  if (loadingCategories || loadingProduct) {
    return <div className="lart-admin-placeholder">{t('loading')}</div>;
  }

  if (categoriesError || productError) {
    return (
      <div className="lart-admin-placeholder">
        <p className="lart-admin-error" role="alert">
          {t(categoriesError ? 'categories.errors.load' : 'products.errors.load')}
        </p>

        <button
          type="button"
          className="lart-admin-category-button"
          onClick={() => {
            if (categoriesError) refreshCategories();
            if (productError) refreshProduct();
          }}
        >
          {t('products.actions.retry')}
        </button>
      </div>
    );
  }

  if (productId && !product) {
    return (
      <div className="lart-admin-placeholder">
        <p className="lart-admin-error" role="alert">{t('products.errors.notFound')}</p>

        <button type="button" className="lart-admin-category-button" onClick={() => navigate('/admin/products')}>
          {t('products.actions.back')}
        </button>
      </div>
    );
  }

  const categoryOptions = getCategoryOptions(categories);
  const requestedCategoryId = searchParams.get('categoryId');
  const initialCategoryId = categoryOptions.find((category) => category.id === requestedCategoryId)?.id || '';

  if (categoryOptions.length === 0) {
    return (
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
    );
  }

  return (
    <ProductEditor
      key={productId || `new-${initialCategoryId}`}
      product={product}
      categoryOptions={categoryOptions}
      initialCategoryId={initialCategoryId}
      initialNotice={location.state?.noticeKey || ''}
    />
  );
}

export default AdminProductFormPage;