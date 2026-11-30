import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';

import '../styles/ProductCard.css';
import { formatPrice } from '../utils/formatPrice';

function ProductCard({ product }) {
  const { t } = useTranslation('products');
  const image = product.images?.[0];

  return (
    <article className="lart-product-card">
      <Link
        to={`/collection/${product.id}`}
        className="lart-product-image-link"
        aria-label={t('card.view', {
          name: product.name,
        })}
      >
        <div className="lart-product-image-wrapper">
          {image && (
            <img
              src={image}
              alt={product.name}
              className="lart-product-image"
              loading="lazy"
              decoding="async"
            />
          )}
        </div>
      </Link>

      <div className="lart-product-info">
        <Link
          to={`/collection/${product.id}`}
          className="lart-product-name-link"
        >
          <h3 className="lart-product-title">
            {product.name}
          </h3>
        </Link>

        <p className="lart-product-price">
          {formatPrice(product.price)}
        </p>

        {!product.available && (
          <span className="lart-product-unavailable">
            {t('card.unavailable')}
          </span>
        )}
      </div>
    </article>
  );
}

export default ProductCard;