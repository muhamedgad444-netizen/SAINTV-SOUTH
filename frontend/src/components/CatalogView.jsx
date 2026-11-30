import React, { useState } from 'react';
import { CATEGORIES } from '../utils/format.js';
import ProductCard from './ProductCard.jsx';

export default function CatalogView({
  products,
  currency,
  currencies,
  wishlistIds,
  initialSavedOnly = false,
  onToggleWishlist,
  onOpenProduct,
  onQuickAdd
}) {
  const [category, setCategory] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const [cols, setCols] = useState(4);
  const [savedOnly, setSavedOnly] = useState(initialSavedOnly);

  const filtered = products
    .filter((item) => (category === 'All' ? true : item.category === category))
    .filter((item) => (savedOnly ? wishlistIds.includes(item.id) : true));

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    if (sortBy === 'gsm-desc') return parseInt(b.gsm, 10) - parseInt(a.gsm, 10);
    return 0;
  });

  return (
    <div id="catalog-view" className="view">
      <section className="catalog-header">
        <div className="catalog-header-inner">
          <div>
            <p className="eyebrow">SAINTV&amp;SOUTH — CAIRO ARCHIVE 04</p>
            <h1 className="catalog-title">
              {savedOnly ? `Saved Pieces (${sorted.length})` : `All Cairo Pieces (${sorted.length})`}
            </h1>
          </div>

          <div className="catalog-controls-wrap">
            <div className="filter-pills" role="tablist" aria-label="Category filter">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`filter-pill${category === cat && !savedOnly ? ' is-active' : ''}`}
                  onClick={() => {
                    setSavedOnly(false);
                    setCategory(cat);
                  }}
                >
                  {cat}
                </button>
              ))}
              <button
                type="button"
                className={`filter-pill${savedOnly ? ' is-active' : ''}`}
                onClick={() => setSavedOnly((prev) => !prev)}
              >
                Saved ({wishlistIds.length})
              </button>
            </div>

            <div className="catalog-secondary-controls">
              <label className="sort-select-wrap">
                <span>Sort:</span>
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="gsm-desc">Heaviest GSM</option>
                </select>
              </label>

              <div className="density-toggle" aria-label="Grid column toggle">
                <button
                  type="button"
                  className={`density-btn${cols === 4 ? ' is-active' : ''}`}
                  onClick={() => setCols(4)}
                >
                  4 Col
                </button>
                <button
                  type="button"
                  className={`density-btn${cols === 2 ? ' is-active' : ''}`}
                  onClick={() => setCols(2)}
                >
                  2 Col
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="collection-section">
        {sorted.length === 0 ? (
          <div className="empty-catalog-state">
            <p>No pieces match your current filter.</p>
            <button
              type="button"
              className="btn-solid"
              onClick={() => {
                setSavedOnly(false);
                setCategory('All');
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className={cols === 2 ? 'product-grid-2' : 'product-grid-4'}>
            {sorted.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                currency={currency}
                currencies={currencies}
                isSaved={wishlistIds.includes(product.id)}
                onToggleWishlist={onToggleWishlist}
                onOpenProduct={onOpenProduct}
                onQuickAdd={onQuickAdd}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
