import React, { useState, useRef, useEffect } from 'react';
import { formatMoney } from '../utils/format.js';
import BrandLogo from './BrandLogo.jsx';

export default function Header({
  brandName,
  activeView,
  isHeroOverlay,
  currency,
  currencies,
  onChangeCurrency,
  wishlistIds,
  cartCount,
  products,
  onNavigate,
  onOpenProduct,
  onOpenCart,
  onOpenWishlist,
  onOpenOrderTracker
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [scrollPct, setScrollPct] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (searchOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 820) setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    let rafId = null;
    const updateProgress = () => {
      rafId = null;
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      if (docH <= 0) {
        setScrollPct(0);
        return;
      }
      setScrollPct(Math.max(0, Math.min(100, (window.scrollY / docH) * 100)));
    };
    const onScroll = () => {
      if (rafId === null) rafId = requestAnimationFrame(updateProgress);
    };
    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [activeView]);

  const effectiveOverlay = isHeroOverlay && !searchOpen && !mobileMenuOpen;

  const handleNav = (view) => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
    onNavigate(view);
  };

  const handleTrackOrder = () => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
    onOpenOrderTracker();
  };
  const q = query.trim().toLowerCase();
  const matches = q
    ? products.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.color.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.origin.toLowerCase().includes(q)
      )
    : [];

  return (
    <header
      className={`site-header${effectiveOverlay ? ' is-hero-overlay' : ''}`}
      id="site-header"
    >
      <div className="header-inner">
        <div className="header-left">
          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            onClick={() => {
              setMobileMenuOpen((prev) => !prev);
              setSearchOpen(false);
            }}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                <path d="M5 5l14 14M19 5L5 19" strokeLinecap="round" />
              </svg>
            ) : (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                <path d="M4 7h16M4 12h16M4 17h12" strokeLinecap="round" />
              </svg>
            )}
          </button>

          <nav className="nav-left" aria-label="Main navigation">
            <button
              type="button"
              className={`nav-link${activeView === 'home' ? ' is-active' : ''}`}
              onClick={() => handleNav('home')}
            >
              Home
            </button>
            <button
              type="button"
              className={`nav-link${activeView === 'catalog' || activeView === 'pdp' ? ' is-active' : ''}`}
              onClick={() => handleNav('catalog')}
            >
              Catalog
            </button>
            <button
              type="button"
              className={`nav-link${activeView === 'archive' ? ' is-active' : ''}`}
              onClick={() => handleNav('archive')}
            >
              Archive
            </button>
            <button
              type="button"
              className="nav-link"
              onClick={handleTrackOrder}
            >
              Track Order
            </button>
            <button
              type="button"
              className="nav-link"
              onClick={() => handleNav('contact')}
            >
              Showrooms
            </button>
          </nav>
        </div>

        <a
          href="#home"
          className="brand-wordmark"
          onClick={(e) => {
            e.preventDefault();
            handleNav('home');
          }}
          aria-label={`${brandName} Home`}
        >
          <BrandLogo variant="dark" size="sm" />
        </a>

        <div className="nav-right">
          <div className="currency-switcher" aria-label="Currency selector">
            {Object.keys(currencies).map((code) => (
              <button
                key={code}
                type="button"
                className={`currency-pill${currency === code ? ' is-active' : ''}`}
                onClick={() => onChangeCurrency(code)}
              >
                {code}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={() => {
              setSearchOpen((prev) => !prev);
              setMobileMenuOpen(false);
            }}
            aria-label="Search products"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="11" cy="11" r="7.5" />
              <path d="M16.5 16.5L21 21" strokeLinecap="round" />
            </svg>
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={onOpenWishlist}
            aria-label="Saved wishlist pieces"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path
                d="M12 20.4l-1.3-1.2C5.6 14.6 2.5 11.7 2.5 8.1 2.5 5.2 4.8 3 7.7 3c1.7 0 3.3.8 4.3 2.1C13 3.8 14.6 3 16.3 3c2.9 0 5.2 2.2 5.2 5.1 0 3.6-3.1 6.5-8.2 11.1L12 20.4z"
                strokeLinejoin="round"
              />
            </svg>
            {wishlistIds.length > 0 && (
              <span className="cart-count">{wishlistIds.length}</span>
            )}
          </button>

          <button
            type="button"
            className="icon-btn cart-trigger"
            onClick={onOpenCart}
            aria-label="Shopping bag"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M6 7h12l1 13H5L6 7z" />
              <path d="M9 7V5a3 3 0 0 1 6 0v2" />
            </svg>
            {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
          </button>
        </div>
      </div>

      {!effectiveOverlay && scrollPct > 1 && (
        <div className="header-scroll-bar" style={{ width: `${scrollPct}%` }} aria-hidden="true" />
      )}

      {searchOpen && (
        <div className="search-bar">
          <div className="search-bar-inner">
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search heavyweight knitwear, blazers, pleated trousers, SKUs..."
              autoComplete="off"
            />
            <button
              type="button"
              className="search-close"
              onClick={() => {
                setSearchOpen(false);
                setQuery('');
              }}
              aria-label="Close search"
            >
              ✕
            </button>
          </div>

          {q && (
            <div className="search-results">
              {matches.length === 0 ? (
                <p className="grid-meta">No matching pieces found for "{query}".</p>
              ) : (
                matches.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    className="search-result-card"
                    onClick={() => {
                      setSearchOpen(false);
                      setQuery('');
                      onOpenProduct(product.id);
                    }}
                  >
                    <img src={product.primaryImg} alt={product.title} />
                    <div>
                      <span className="search-result-title">{product.title}</span>
                      <span className="search-result-price">
                        {formatMoney(product.price, currency, currencies)} · {product.gsm}
                      </span>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {mobileMenuOpen && (
        <nav className="mobile-nav-drawer" aria-label="Mobile navigation">
          <div className="mobile-nav-list">
            <button
              type="button"
              className={`mobile-nav-link${activeView === 'home' ? ' is-active' : ''}`}
              onClick={() => handleNav('home')}
            >
              <span>Home</span>
              <span>01</span>
            </button>
            <button
              type="button"
              className={`mobile-nav-link${activeView === 'catalog' || activeView === 'pdp' ? ' is-active' : ''}`}
              onClick={() => handleNav('catalog')}
            >
              <span>Catalog</span>
              <span>02</span>
            </button>
            <button
              type="button"
              className={`mobile-nav-link${activeView === 'archive' ? ' is-active' : ''}`}
              onClick={() => handleNav('archive')}
            >
              <span>Archive</span>
              <span>03</span>
            </button>
            <button
              type="button"
              className="mobile-nav-link"
              onClick={handleTrackOrder}
            >
              <span>Track Order</span>
              <span>04</span>
            </button>
            <button
              type="button"
              className="mobile-nav-link"
              onClick={() => handleNav('contact')}
            >
              <span>Showrooms</span>
              <span>05</span>
            </button>
          </div>
          <div className="mobile-currency-row">
            <span className="mobile-currency-label">Currency</span>
            <div className="currency-switcher mobile-currency-switcher" aria-label="Mobile currency selector">
              {Object.keys(currencies).map((code) => (
                <button
                  key={code}
                  type="button"
                  className={`currency-pill${currency === code ? ' is-active' : ''}`}
                  onClick={() => onChangeCurrency(code)}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
