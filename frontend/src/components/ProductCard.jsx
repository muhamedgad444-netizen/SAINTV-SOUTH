import React from 'react';
import { formatMoney } from '../utils/format.js';

const QUICK_SIZES = ['XS', 'S', 'M', 'L', 'XL'];

export default function ProductCard({
  product,
  currency,
  currencies,
  isSaved,
  onToggleWishlist,
  onOpenProduct,
  onQuickAdd
}) {
  return (
    <div className="product-card-wrap">
      <button
        type="button"
        className="product-card"
        onClick={() => onOpenProduct(product.id)}
        aria-label={`${product.title} — ${formatMoney(product.price, currency, currencies)}`}
      >
        <div className="card-media">
          <img
            className="img-primary"
            src={product.primaryImg}
            alt={product.title}
            loading="lazy"
          />
          <img
            className="img-hover"
            src={product.hoverImg}
            alt={`${product.title} garment flat-lay`}
            loading="lazy"
          />
        </div>

        <div className="card-info">
          <div className="card-title-row">
            <span className="card-title">{product.title}</span>
            <span
              className="card-swatch-dot"
              style={{ backgroundColor: product.colorHex }}
              title={product.color}
            />
          </div>
          <div className="card-meta-row">
            <span className="card-price">
              {formatMoney(product.price, currency, currencies)}
            </span>
            <span className="card-submeta">
              {product.gsm} · {product.category}
            </span>
          </div>
        </div>
      </button>

      {/* Hover Quick-Add Size Bar */}
      {onQuickAdd && (
        <div className="card-quick-add" aria-label="Quick add size">
          <span className="quick-add-label">Quick Add</span>
          <div className="quick-add-sizes">
            {QUICK_SIZES.map((sz) => (
              <button
                key={sz}
                type="button"
                className="quick-size-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onQuickAdd(product.id, sz);
                }}
                title={`Quick add size ${sz}`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        className={`card-wishlist-btn${isSaved ? ' is-saved' : ''}`}
        onClick={(e) => {
          e.stopPropagation();
          onToggleWishlist(product.id);
        }}
        aria-label={isSaved ? 'Remove from saved pieces' : 'Save piece'}
        title={isSaved ? 'Saved' : 'Save piece'}
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill={isSaved ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="1.7"
        >
          <path d="M12 20.4l-1.3-1.2C5.6 14.6 2.5 11.7 2.5 8.1 2.5 5.2 4.8 3 7.7 3c1.7 0 3.3.8 4.3 2.1C13 3.8 14.6 3 16.3 3c2.9 0 5.2 2.2 5.2 5.1 0 3.6-3.1 6.5-8.2 11.1L12 20.4z" />
        </svg>
      </button>
    </div>
  );
}
