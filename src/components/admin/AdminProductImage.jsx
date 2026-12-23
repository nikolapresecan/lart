import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { getProductImageBlob } from '../../services/productImageService';

function AdminProductImage({ path, alt = '', className = '' }) {
  const { t } = useTranslation('admin');
  const elementRef = useRef(null);

  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!path) return;

    let active = true;
    let started = false;
    let objectUrl = null;
    let observer = null;

    const loadImage = async () => {
      if (!active || started) return;

      started = true;

      try {
        const blob = await getProductImageBlob(path);

        if (!active) return;

        objectUrl = URL.createObjectURL(blob);

        setResult({ path, url: objectUrl, failed: false });
      } catch {
        if (active) {
          setResult({ path, url: null, failed: true });
        }
      }
    };

    if (typeof IntersectionObserver !== 'undefined' && elementRef.current) {
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          loadImage();
        }
      }, { rootMargin: '200px' });

      observer.observe(elementRef.current);
    } else {
      loadImage();
    }

    return () => {
      active = false;
      observer?.disconnect();

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [path]);

  const current = result?.path === path ? result : null;

  return (
    <div
      ref={elementRef}
      className={className}
      title={current?.failed ? t('products.images.errors.preview') : undefined}
    >
      {current?.url ? (
        <img src={current.url} alt={alt} />
      ) : (
        <i className={`bi ${current?.failed ? 'bi-image-alt' : 'bi-image'}`} aria-hidden="true" />
      )}
    </div>
  );
}

export default AdminProductImage;