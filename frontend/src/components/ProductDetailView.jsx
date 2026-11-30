import React, { useState, useEffect, useRef } from 'react';
import { formatMoney } from '../utils/format.js';
import ProductCard from './ProductCard.jsx';
import LookbookStrip from './LookbookStrip.jsx';

const SIZES = ['XS', 'S', 'M', 'L', 'XL'];

export default function ProductDetailView({
  product,
  allProducts,
  lookbookTiles,
  currency,
  currencies,
  freeShippingEgp = 4500,
  isSaved,
  onToggleWishlist,
  onAddToCart,
  onQuickAdd,
  onOpenProduct,
  onNavigate,
  onOpenSizeGuide
}) {
  const [selectedSize, setSelectedSize] = useState('M');
  const [qty, setQty] = useState(1);
  const [activeAngleIdx, setActiveAngleIdx] = useState(0);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const [entered, setEntered] = useState(false);
  const [zoomSrc, setZoomSrc] = useState(null);

  const trackRef = useRef(null);

  useEffect(() => {
    setQty(1);
    setActiveAngleIdx(0);
    setShowStickyBar(false);
    setEntered(false);

    const id1 = requestAnimationFrame(() => {
      const id2 = requestAnimationFrame(() => setEntered(true));
      return () => cancelAnimationFrame(id2);
    });
    return () => cancelAnimationFrame(id1);
  }, [product.id]);

  useEffect(() => {
    let rafId = null;

    const updateScrub = () => {
      rafId = null;
      const track = trackRef.current;
      if (!track) return;

      const rect = track.getBoundingClientRect();
      const vh = window.innerHeight || 800;

      if (window.innerWidth > 1024) {
        const scrollable = Math.max(1, track.offsetHeight - vh);
        const scrolled = Math.max(0, Math.min(scrollable, -rect.top));
        const progress = scrolled / scrollable;
        const count = product.gallery.length;
        if (count > 1) {
          const idx = Math.min(count - 1, Math.floor(progress * count));
          setActiveAngleIdx(idx);
        }
      }

      setShowStickyBar(rect.bottom <= vh - 24);
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(updateScrub);
      }
    };

    updateScrub();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [product]);

  const jumpToAngle = (targetIdx) => {
    const count = product.gallery.length;
    const track = trackRef.current;
    if (window.innerWidth > 1024 && track && count > 1) {
      const trackTop = track.offsetTop;
      const scrollable = track.offsetHeight - window.innerHeight;
      const ratio = targetIdx / (count - 1);
      window.scrollTo({
        top: trackTop + scrollable * ratio + 4,
        behavior: 'smooth'
      });
    } else {
      setActiveAngleIdx(targetIdx);
    }
  };

  const pairedProduct = allProducts.find((p) => p.id === product.pairedWithId);
  const relatedProducts = allProducts.filter((p) => p.id !== product.id).slice(0, 3);

  return (
    <div id="pdp-view" className={`view${entered ? ' is-entered' : ''}`}>
      {/* Scroll-Scrubbed 3-Column Sticky Studio Stage */}
      <section className="pdp-scroll-track" ref={trackRef} aria-label="Product details">
        <div className="pdp-stage">
          {/* Left Pinned Info & Specs Column */}
          <aside className="pdp-left pdp-stagger">
            <button
              type="button"
              className="back-link"
              onClick={() => onNavigate('catalog')}
            >
              ← Back to Catalog
            </button>

            <div className="pdp-meta-line">
              <span className="pdp-category">{product.category}</span>
              <span className="pdp-sku">{product.sku}</span>
            </div>

            <h1 className="pdp-title">{product.title}</h1>
            <p className="pdp-description">{product.description}</p>

            {/* Egyptian Atelier Spec Matrix */}
            <div className="pdp-specs-grid">
              <div>
                <span className="spec-label">Fabric Weight</span>
                <span className="spec-val">{product.gsm}</span>
              </div>
              <div>
                <span className="spec-label">Silhouette</span>
                <span className="spec-val">{product.silhouette}</span>
              </div>
              <div>
                <span className="spec-label">Egyptian Atelier</span>
                <span className="spec-val">{product.origin}</span>
              </div>
              <div>
                <span className="spec-label">Model Reference</span>
                <span className="spec-val">{product.modelSpec}</span>
              </div>
            </div>

            <div className="pdp-accordions">
              <details open>
                <summary>Egyptian Cotton &amp; Construction</summary>
                <ul className="pdp-bullet-list">
                  {product.detailsList.map((line, idx) => (
                    <li key={idx}>{line}</li>
                  ))}
                </ul>
              </details>
              <details>
                <summary>Garment Care</summary>
                <p>{product.careCopy}</p>
              </details>
              <details>
                <summary>Cairo Courier &amp; Returns</summary>
                <p>
                  Same-day / 24h courier across Cairo &amp; Sheikh Zayed, 48h to Alexandria, El Gouna
                  &amp; Sahel. Free domestic courier over {formatMoney(freeShippingEgp, currency, currencies)}.
                  Cash on Delivery &amp; InstaPay supported.
                </p>
              </details>
            </div>
          </aside>

          {/* Center Scroll-Scrubbed Studio Frame */}
          <div className="pdp-center-frame pdp-stagger">
            <div className="pdp-scrub-viewport">
              {product.gallery.map((media, idx) => (
                <figure
                  key={media.src + idx}
                  className={`pdp-slide${idx === activeAngleIdx ? ' is-active' : ''}`}
                  style={{ zIndex: idx + 1 }}
                  onClick={() => setZoomSrc(media.src)}
                  title="Click to inspect full studio image"
                >
                  <img src={media.src} alt={media.alt} />
                </figure>
              ))}
              <span className="pdp-zoom-badge">Click image to zoom</span>
            </div>

            <div className="pdp-angle-switcher" aria-label="Product angle selector">
              {product.gallery.map((media, idx) => (
                <button
                  key={media.label}
                  type="button"
                  className={`angle-pill${idx === activeAngleIdx ? ' is-active' : ''}`}
                  onClick={() => jumpToAngle(idx)}
                >
                  <img src={media.src} alt="" className="angle-thumb" aria-hidden="true" />
                  <span>{media.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Right Pinned Purchase Controls Column */}
          <aside className="pdp-right pdp-stagger">
            <div className="pdp-price-row">
              <span className="pdp-price">{formatMoney(product.price, currency, currencies)}</span>
              <span className="pdp-stock">{product.stockStatus}</span>
            </div>

            {/* Sibling Colorway Swatches */}
            <div className="pdp-option-block">
              <div className="option-header">
                <span>Colorway</span>
                <span className="option-value">{product.color}</span>
              </div>
              {product.siblings && product.siblings.length > 1 && (
                <div className="swatch-row">
                  {product.siblings.map((sib) => (
                    <button
                      key={sib.id}
                      type="button"
                      className={`swatch-btn${sib.id === product.id ? ' is-selected' : ''}`}
                      onClick={() => {
                        if (sib.id !== product.id) onOpenProduct(sib.id);
                      }}
                      title={sib.label}
                      aria-label={`Select colorway ${sib.label}`}
                    >
                      <span style={{ backgroundColor: sib.hex }} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Size Selector + Size Guide Modal Trigger */}
            <div className="pdp-option-block">
              <div className="option-header">
                <span>
                  Size: <strong className="option-value">{selectedSize}</strong>
                </span>
                <button
                  type="button"
                  className="size-guide-trigger"
                  onClick={onOpenSizeGuide}
                >
                  Size Guide (cm / in)
                </button>
              </div>
              <div className="size-grid">
                {SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    className={`size-btn${selectedSize === sz ? ' is-selected' : ''}`}
                    onClick={() => setSelectedSize(sz)}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity + Actions */}
            <div className="pdp-option-block">
              <div className="option-header">
                <span>Quantity</span>
              </div>
              <div className="qty-stepper">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span>{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(10, q + 1))}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            </div>

            <div className="pdp-cta-stack">
              <button
                type="button"
                className="btn-solid btn-full"
                onClick={() => onAddToCart(product.id, selectedSize, qty)}
              >
                Add to bag — {formatMoney(product.price * qty, currency, currencies)}
              </button>

              <button
                type="button"
                className={`btn-outline-dark btn-full${isSaved ? ' is-saved' : ''}`}
                onClick={() => onToggleWishlist(product.id)}
              >
                {isSaved ? '♥ Saved in Archive List' : '♡ Save Piece'}
              </button>
            </div>

            <p className="pdp-scroll-hint">Scroll down to rotate studio views ↓</p>

            {/* Styled With / Complete the Look Mini-Card */}
            {pairedProduct && (
              <div className="paired-look-box">
                <span className="paired-eyebrow">STYLED IN CAIRO WITH</span>
                <button
                  type="button"
                  className="paired-card"
                  onClick={() => onOpenProduct(pairedProduct.id)}
                >
                  <img src={pairedProduct.primaryImg} alt={pairedProduct.title} />
                  <div className="paired-info">
                    <span className="paired-title">{pairedProduct.title}</span>
                    <span className="paired-price">
                      {formatMoney(pairedProduct.price, currency, currencies)} · View piece →
                    </span>
                  </div>
                </button>
              </div>
            )}
          </aside>
        </div>
      </section>

      {/* You May Also Like (3-Column Grid) */}
      <section className="related-section" aria-label="You may also like">
        <div className="related-header">
          <h2>You may also like</h2>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => onNavigate('catalog')}
          >
            View full Cairo catalog →
          </button>
        </div>
        <div className="product-grid-3">
          {relatedProducts.map((rel) => (
            <ProductCard
              key={rel.id}
              product={rel}
              currency={currency}
              currencies={currencies}
              isSaved={false}
              onToggleWishlist={onToggleWishlist}
              onOpenProduct={onOpenProduct}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>
      </section>

      {/* Horizontal Parallax Lookbook Gallery */}
      <LookbookStrip tiles={lookbookTiles} onOpenProduct={onOpenProduct} />

      {/* Sticky Bottom Quick-Add Bar */}
      <div
        className={`pdp-sticky-bar${showStickyBar ? ' is-visible' : ''}`}
        aria-hidden={!showStickyBar}
      >
        <div className="sticky-bar-card">
          <img
            src={product.primaryImg}
            alt={product.title}
            className="sticky-bar-thumb"
          />
          <div className="sticky-bar-info">
            <span className="sticky-bar-title">{product.title}</span>
            <span className="sticky-bar-meta">
              {formatMoney(product.price, currency, currencies)} · Size {selectedSize}
            </span>
          </div>
          <button
            type="button"
            className="btn-solid"
            onClick={() => onAddToCart(product.id, selectedSize, 1)}
          >
            Add to bag
          </button>
        </div>
        <button
          type="button"
          className="btn-solid sticky-shop-btn"
          onClick={() => onNavigate('catalog')}
        >
          Shop now
        </button>
      </div>

      {/* Studio Image Zoom Lightbox */}
      {zoomSrc && (
        <div
          className="lightbox-backdrop"
          onClick={() => setZoomSrc(null)}
          role="dialog"
          aria-label="Zoomed studio view"
        >
          <button
            type="button"
            className="lightbox-close"
            onClick={() => setZoomSrc(null)}
            aria-label="Close zoom"
          >
            ✕ Close
          </button>
          <img src={zoomSrc} alt={product.title} onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </div>
  );
}
