import React, { useState, useEffect, useRef } from 'react';
import BrandLogo from './BrandLogo.jsx';
import ProductCard from './ProductCard.jsx';
import LookbookStrip from './LookbookStrip.jsx';

const HOME_TABS = ['Featured', 'Knitwear', 'Tops & Tailoring', 'Bottoms & Sets'];

export default function HomeView({
  brand,
  atelierPillars,
  lookbookTiles,
  products,
  currency,
  currencies,
  wishlistIds,
  onToggleWishlist,
  onOpenProduct,
  onQuickAdd,
  onNavigate,
  onHeroOverlayChange
}) {
  const [activeTab, setActiveTab] = useState('Featured');
  const sheetRef = useRef(null);
  const wordmarkRef = useRef(null);
  const mediaRef = useRef(null);
  const footerBarRef = useRef(null);

  useEffect(() => {
    let rafId = null;

    const updateHero = () => {
      rafId = null;
      const vh = window.innerHeight || 800;
      const headerH = 52;
      const sheet = sheetRef.current;
      const wordmark = wordmarkRef.current;
      const media = mediaRef.current;
      const footerBar = footerBarRef.current;

      if (!sheet || !wordmark) return;

      const sheetTop = sheet.getBoundingClientRect().top;
      const morphDistance = Math.max(240, vh - headerH);
      const progress = Math.max(0, Math.min(1, 1 - (sheetTop - headerH) / morphDistance));

      const overHero = sheetTop > headerH + 2;
      onHeroOverlayChange(overHero);

      const minScale = (window.innerWidth || 1200) <= 680 ? 0.56 : (window.innerWidth || 1200) <= 1024 ? 0.42 : 0.31;
      const scale = 1 - (1 - minScale) * progress;
      const deltaY = -(vh * 0.5 - headerH * 0.5) * progress;

      wordmark.style.transform = `translate3d(0, ${deltaY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
      wordmark.style.opacity = overHero ? '1' : '0';

      if (media) {
        const mediaScale = 1.005 + progress * 0.045;
        media.style.transform = `scale(${mediaScale.toFixed(4)})`;
      }
      if (footerBar) {
        footerBar.style.opacity = String(Math.max(0, Math.min(1, 1 - progress * 2.4)));
      }
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(updateHero);
      }
    };

    updateHero();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [onHeroOverlayChange]);

  const filteredHomeProducts = products
    .filter((p) => {
      if (activeTab === 'Featured') return true;
      if (activeTab === 'Knitwear') return p.category === 'Knitwear';
      if (activeTab === 'Tops & Tailoring') return p.category === 'Tops' || p.category === 'Outerwear';
      if (activeTab === 'Bottoms & Sets') return p.category === 'Bottoms' || p.category === 'Sets';
      return true;
    })
    .slice(0, 8);

  return (
    <div id="home-view" className="view is-active">
      {/* Sticky Full-Bleed Editorial Campaign Hero */}
      <section className="hero-stage" aria-label="SAINTV&SOUTH Drop 04">
        <div className="hero-sticky">
          <div className="hero-media-canvas" ref={mediaRef}>
            <img
              src="/assets/hero-editorial.jpg"
              alt=""
              aria-hidden="true"
              className="hero-backdrop"
            />
            <img
              src="/assets/hero-editorial.jpg"
              alt="SAINTV&SOUTH street campaign editorial in black leather funnel bomber"
              className="hero-media"
            />
          </div>
          <div className="hero-scrim" />
          <div className="hero-overlay">
            <h1 className="hero-wordmark" ref={wordmarkRef}>
              <BrandLogo variant="hero" size="xl" />
            </h1>
          </div>
          <div className="hero-footer-bar" ref={footerBarRef}>
            <div className="hero-meta-group">
              <span className="hero-caption">{brand.season}</span>
              <span className="hero-subcaption">{brand.subseason}</span>
            </div>
            <button
              type="button"
              className="btn-outline-light"
              onClick={() => sheetRef.current?.scrollIntoView({ behavior: 'smooth' })}
            >
              Explore Drop 04 ↓
            </button>
          </div>
        </div>
      </section>

      {/* Elevated White Sheet that Curtains Up Over the Hero */}
      <div className="home-sheet" ref={sheetRef}>
        {/* Section Header + Category Tabs */}
        <div className="section-strip-bar">
          <div className="section-strip-left">
            <span className="strip-eyebrow">EGYPTIAN DESIGN HOUSE · ARCHIVE 04</span>
            <h2 className="strip-heading">New Arrivals — Studio Silhouettes ({products.length})</h2>
          </div>
          <div className="home-tab-bar" role="tablist" aria-label="Filter arrivals">
            {HOME_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                className={`filter-pill${activeTab === tab ? ' is-active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* 4-Column Edge-to-Edge Studio Product Grid */}
        <section className="collection-section" aria-label="Featured Egyptian streetwear pieces">
          <div className="product-grid-4">
            {filteredHomeProducts.map((product) => (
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

          <div className="grid-action-bar">
            <span className="grid-meta">
              24h domestic express courier · Complimentary shipping across Egypt over EGP 4,500 · Cash on Delivery &amp; InstaPay
            </span>
            <button
              type="button"
              className="btn-solid"
              onClick={() => onNavigate('catalog')}
            >
              Shop all {products.length} pieces
            </button>
          </div>
        </section>

        {/* Egyptian Textile & Studio Craft Pillars */}
        <section className="atelier-pillars-section" aria-label="Egyptian craft specifications">
          <div className="pillars-grid">
            {atelierPillars.map((pillar) => (
              <div key={pillar.index} className="pillar-card">
                <span className="pillar-index">{pillar.index}</span>
                <h3 className="pillar-title">{pillar.title}</h3>
                <p className="pillar-copy">{pillar.copy}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Editorial Split Feature Banner */}
        <section className="editorial-split" aria-label="Egyptian studio heritage">
          <div className="editorial-split-media">
            <img
              src="/assets/lookbook-spread.jpg"
              alt="SAINTV&SOUTH Drop 04 garment floor index"
              loading="lazy"
            />
          </div>
          <div className="editorial-split-content">
            <span className="eyebrow">SAINTV&amp;SOUTH — CAIRO STUDIO</span>
            <h2 className="editorial-split-title">Heavyweight Egyptian Cotton. Pure Architectural Form.</h2>
            <p className="editorial-split-copy">
              Egypt grows the world’s finest extra-long staple cotton. SAINTV&amp;SOUTH keeps the entire
              craft local — custom-milling 295–520 GSM fabrics and tailoring clean, minimal silhouettes
              in small numbered runs.
            </p>
            <div className="editorial-stats-row">
              <div>
                <strong>480–520</strong>
                <span>GSM Heavy Gauge</span>
              </div>
              <div>
                <strong>100%</strong>
                <span>Crafted in Egypt</span>
              </div>
              <div>
                <strong>24h</strong>
                <span>Express Courier</span>
              </div>
            </div>
            <div className="editorial-cta-row">
              <button type="button" className="btn-solid" onClick={() => onNavigate('archive')}>
                Explore Archive 04
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => onOpenProduct('funnel-zip-set-stone')}
              >
                Inspect Funnel Blouson →
              </button>
            </div>
          </div>
        </section>

        {/* Scroll-Linked Horizontal Parallax Lookbook Filmstrip */}
        <LookbookStrip tiles={lookbookTiles} onOpenProduct={onOpenProduct} />
      </div>
    </div>
  );
}
