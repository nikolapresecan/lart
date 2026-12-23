import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import AdminProductImage from './AdminProductImage';

import { getProduct } from '../../services/productService';
import {
  uploadProductImage,
  removeProductImage,
  reorderProductImages,
  getProductImageErrorMessage,
} from '../../services/productImageService';

import { MAX_PRODUCT_IMAGES, prepareProductImage } from '../../utils/productImageUtils';

import '../../styles/AdminProductImages.css';

function DeleteImageDialog({ last, busy, onCancel, onConfirm, t }) {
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
      aria-labelledby="product-image-delete-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!busy) onCancel();
      }}
    >
      <h2 id="product-image-delete-title">{t('products.images.deleteTitle')}</h2>

      <p>{t(last ? 'products.images.deleteLastDescription' : 'products.images.deleteDescription')}</p>

      <div className="lart-admin-category-dialog-actions">
        <button type="button" className="lart-admin-category-button" disabled={busy} onClick={onCancel}>
          {t('products.actions.cancel')}
        </button>

        <button type="button" className="lart-admin-category-button is-danger-solid" disabled={busy} onClick={onConfirm}>
          {t(busy ? 'products.actions.deleting' : 'products.actions.delete')}
        </button>
      </div>
    </dialog>
  );
}

function AdminProductImages({
  productId, images, colors, imageColors, busy, disabled,
  onChange, onColorChange, onBusyChange,
}) {
  const { t } = useTranslation('admin');

  const fileInputRef = useRef(null);
  const mountedRef = useRef(false);
  const lockedRef = useRef(false);

  const [progress, setProgress] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  const blocked = busy || disabled;
  const remaining = MAX_PRODUCT_IMAGES - images.length;

  const imageColorMap = new Map(
    imageColors.map((assignment) => [assignment.imagePath, assignment.color])
  );

  const begin = () => {
    if (blocked || lockedRef.current) return false;

    lockedRef.current = true;

    onBusyChange(true);
    setError('');
    setNotice('');

    return true;
  };

  const finish = () => {
    lockedRef.current = false;

    if (mountedRef.current) {
      setProgress(null);
      onBusyChange(false);
    }
  };

  const recoverImages = async () => {
    try {
      const product = await getProduct(productId);

      if (!product || !mountedRef.current) return false;

      onChange({ images: product.images || [], active: product.active });

      return true;
    } catch {
      return false;
    }
  };

  const handleFiles = async (event) => {
    const files = Array.from(event.target.files || []);

    event.target.value = '';

    if (files.length === 0 || blocked) return;

    if (files.length > remaining) {
      setNotice('');
      setError(t('products.images.errors.limit', { count: remaining }));
      return;
    }

    if (!begin()) return;

    let completed = 0;

    try {
      for (const file of files) {
        if (!mountedRef.current) return;

        setProgress({
          completed,
          total: files.length,
          fileName: file.name,
        });

        const imageData = await prepareProductImage(file);

        if (!mountedRef.current) return;

        const result = await uploadProductImage(productId, imageData);

        completed += 1;

        if (!mountedRef.current) return;

        onChange(result);

        setProgress({
          completed,
          total: files.length,
          fileName: file.name,
        });
      }

      setNotice(t('products.images.uploadComplete', { count: completed }));
    } catch (error) {
      if (mountedRef.current) {
        const message = getProductImageErrorMessage(error, t, 'products.images.errors.upload');

        setError(t('products.images.errors.uploadFailed', {
          completed,
          total: files.length,
          message,
        }));

        await recoverImages();
      }
    } finally {
      finish();
    }
  };

  const saveOrder = async (nextImages) => {
    if (!begin()) return;

    try {
      const result = await reorderProductImages(productId, nextImages);

      if (mountedRef.current) {
        onChange(result);
        setNotice(t('products.images.reordered'));
      }
    } catch (error) {
      if (mountedRef.current) {
        setError(getProductImageErrorMessage(error, t, 'products.images.errors.reorder'));
        await recoverImages();
      }
    } finally {
      finish();
    }
  };

  const handleMove = (index, direction) => {
    const nextIndex = index + direction;

    if (blocked || nextIndex < 0 || nextIndex >= images.length) return;

    const nextImages = [...images];

    [nextImages[index], nextImages[nextIndex]] = [nextImages[nextIndex], nextImages[index]];

    saveOrder(nextImages);
  };

  const handleCover = (path) => {
    if (blocked || images[0] === path) return;

    saveOrder([path, ...images.filter((image) => image !== path)]);
  };

  const handleRemove = async () => {
    if (!selectedImage || !begin()) return;

    try {
      const result = await removeProductImage(productId, selectedImage);

      if (mountedRef.current) {
        onChange(result);
        setSelectedImage(null);
        setNotice(t(result.images.length ? 'products.images.removed' : 'products.images.removedLast'));
      }
    } catch (error) {
      if (mountedRef.current) {
        setSelectedImage(null);
        setError(getProductImageErrorMessage(error, t, 'products.images.errors.remove'));
        await recoverImages();
      }
    } finally {
      finish();
    }
  };

  return (
    <section className="lart-admin-product-images">
      <div className="lart-admin-product-images-header">
        <div>
          <h2>{t('products.images.heading')}</h2>
          <span>{images.length} / {MAX_PRODUCT_IMAGES}</span>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          multiple
          hidden
          disabled={blocked || remaining <= 0}
          onChange={handleFiles}
        />

        <button
          type="button"
          className="lart-admin-category-button is-add-child"
          disabled={blocked || remaining <= 0}
          onClick={() => fileInputRef.current?.click()}
        >
          <i className="bi bi-plus-lg" aria-hidden="true" />
          {t('products.images.add')}
        </button>
      </div>

      <p className="lart-admin-category-help">{t('products.images.savedImmediately')}</p>

      {images.length > 0 && (
        <p className="lart-admin-category-help">{t('products.images.colorHelp')}</p>
      )}

      {error && <p className="lart-admin-error" role="alert">{error}</p>}

      {notice && <p className="lart-admin-notice" role="status">{notice}</p>}

      {progress && (
        <div className="lart-admin-image-progress" role="status" aria-live="polite">
          <div className="lart-admin-image-progress-info">
            <strong>{t('products.images.progress', { completed: progress.completed, total: progress.total })}</strong>
            <span>{progress.fileName}</span>
          </div>

          <progress value={progress.completed} max={progress.total} />
        </div>
      )}

      {images.length === 0 ? (
        <div className="lart-admin-product-images-empty">
          <i className="bi bi-images" aria-hidden="true" />
          <p>{t('products.images.empty')}</p>
        </div>
      ) : (
        <div className="lart-admin-product-image-grid">
          {images.map((path, index) => (
            <article key={path} className="lart-admin-product-image-card">
              <div className="lart-admin-product-image-preview-wrapper">
                <AdminProductImage
                  path={path}
                  alt={t('products.images.alt', { index: index + 1 })}
                  className="lart-admin-product-image-preview"
                />

                {index === 0 && (
                  <span className="lart-admin-product-image-cover">
                    <i className="bi bi-star-fill" aria-hidden="true" />
                    {t('products.images.cover')}
                  </span>
                )}
              </div>

              <div className="lart-admin-product-image-actions">
                <button
                  type="button"
                  className="lart-admin-category-button is-icon"
                  disabled={blocked || index === 0}
                  onClick={() => handleMove(index, -1)}
                  aria-label={t('products.images.moveEarlier')}
                  title={t('products.images.moveEarlier')}
                >
                  <i className="bi bi-chevron-left" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  className="lart-admin-category-button is-icon"
                  disabled={blocked || index === images.length - 1}
                  onClick={() => handleMove(index, 1)}
                  aria-label={t('products.images.moveLater')}
                  title={t('products.images.moveLater')}
                >
                  <i className="bi bi-chevron-right" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  className="lart-admin-category-button is-icon is-add-child"
                  disabled={blocked || index === 0}
                  onClick={() => handleCover(path)}
                  aria-label={t('products.images.makeCover')}
                  title={t('products.images.makeCover')}
                >
                  <i className={`bi ${index === 0 ? 'bi-star-fill' : 'bi-star'}`} aria-hidden="true" />
                </button>

                <button
                  type="button"
                  className="lart-admin-category-button is-icon is-danger"
                  disabled={blocked}
                  onClick={() => setSelectedImage(path)}
                  aria-label={t('products.images.remove')}
                  title={t('products.images.remove')}
                >
                  <i className="bi bi-trash" aria-hidden="true" />
                </button>
              </div>

              <label className="lart-admin-product-image-color">
                <span>{t('products.images.colorLabel')}</span>

                <select
                  className={imageColorMap.has(path) ? 'has-color' : ''}
                  value={imageColorMap.get(path) || ''}
                  disabled={blocked || colors.length === 0}
                  onChange={(event) => onColorChange(path, event.target.value)}
                  aria-label={t('products.images.colorAria', { index: index + 1 })}
                >
                  <option value="">{t('products.images.noColor')}</option>

                  {colors.map((color) => (
                    <option key={color} value={color}>{color}</option>
                  ))}
                </select>
              </label>
            </article>
          ))}
        </div>
      )}

      {selectedImage && (
        <DeleteImageDialog
          key={selectedImage}
          last={images.length === 1}
          busy={busy}
          onCancel={() => setSelectedImage(null)}
          onConfirm={handleRemove}
          t={t}
        />
      )}
    </section>
  );
}

export default AdminProductImages;