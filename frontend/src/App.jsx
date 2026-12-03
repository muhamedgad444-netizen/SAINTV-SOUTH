import React, { useState, useEffect, useRef, useCallback } from 'react';
import { fetchStorefront, verifyPaymobReturn } from './api.js';
import { DEFAULT_CURRENCIES } from './utils/format.js';
import PageCurtain from './components/PageCurtain.jsx';
import Header from './components/Header.jsx';
import HomeView from './components/HomeView.jsx';
import CatalogView from './components/CatalogView.jsx';
import ArchiveView from './components/ArchiveView.jsx';
import ProductDetailView from './components/ProductDetailView.jsx';
import SizeGuideModal from './components/SizeGuideModal.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import CheckoutModal from './components/CheckoutModal.jsx';
import OrderTrackerModal from './components/OrderTrackerModal.jsx';
import AdminModal from './components/AdminModal.jsx';
import Footer from './components/Footer.jsx';

function makeRandomDelays(maxMs) {
  return Array.from({ length: 60 }, () => Math.floor(Math.random() * maxMs));
}

const FALLBACK_BRAND = {
  name: 'SAINTV&SOUTH',
  season: 'ARCHIVE 04 — CAIRO STUDIO EDITION',
  subseason: '100% EXTRA-LONG STAPLE EGYPTIAN COTTON · CRAFTED IN EGYPT · LIMITED RUNS',
  tagline:
    'Contemporary Egyptian streetwear house crafting heavyweight 480–520 GSM Egyptian cotton knitwear, mineral-dyed jersey, and clean architectural tailoring.',
  freeShippingThresholdEgp: 4500
};

export default function App() {
  const [storeData, setStoreData] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [view, setView] = useState('home');
  const [activeProductId, setActiveProductId] = useState('');
  const [catalogSavedOnly, setCatalogSavedOnly] = useState(false);
  const [isHeroOverlay, setIsHeroOverlay] = useState(true);
  const [currency, setCurrency] = useState('EGP');
  const [wishlistIds, setWishlistIds] = useState(['atelier-knit-periwinkle']);
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutNote, setCheckoutNote] = useState('');
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [trackerOpen, setTrackerOpen] = useState(false);
  const [trackerCode, setTrackerCode] = useState('');
  const [adminOpen, setAdminOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [curtain, setCurtain] = useState({ phase: 'idle', delays: makeRandomDelays(280) });

  const transitioningRef = useRef(false);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setCartOpen(false);
        setCheckoutOpen(false);
        setSizeGuideOpen(false);
        setTrackerOpen(false);
        setAdminOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    let mounted = true;
    fetchStorefront()
      .then((data) => {
        if (!mounted) return;
        setStoreData(data);
        if (data.products?.length) {
          setActiveProductId(data.products[0].id);
        }
      })
      .catch((err) => {
        if (!mounted) return;
        setLoadError(err.message || 'Unable to connect to SAINTV&SOUTH Cairo API.');
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('payment') !== 'return') return;

    const search = window.location.search;
    window.history.replaceState({}, '', window.location.pathname);

    verifyPaymobReturn(search)
      .then((res) => {
        if (res.paid && res.order) {
          setCart([]);
          setTrackerCode(res.order.orderNumber);
          setTrackerOpen(true);
          showToast(`Payment confirmed via Paymob — Order ${res.order.orderNumber}`);
        } else {
          showToast('Paymob payment was not completed. Your bag is still saved.');
        }
      })
      .catch(() => {
        showToast('Unable to verify Paymob return signature.');
      });
  }, []);

  const products = storeData?.products || [];
  const brand = storeData?.brand || FALLBACK_BRAND;
  const currencies = storeData?.currencies || DEFAULT_CURRENCIES;
  const governorates = storeData?.governorates || [];
  const atelierPillars = storeData?.atelierPillars || [];
  const lookbookTiles = storeData?.lookbookTiles || [];
  const sizeGuide = storeData?.sizeGuide || null;

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMsg('');
    }, 2600);
  }, []);

  const runPageTransition = useCallback((mutateStateFn) => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      mutateStateFn();
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    if (transitioningRef.current) return;
    transitioningRef.current = true;

    const coverDelays = makeRandomDelays(270);
    setCurtain({ phase: 'reset', delays: coverDelays });

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setCurtain({ phase: 'covering', delays: coverDelays });

        setTimeout(() => {
          const revealDelays = makeRandomDelays(290);
          setCurtain({ phase: 'solid', delays: revealDelays });
          mutateStateFn();
          window.scrollTo({ top: 0, behavior: 'instant' });

          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              setCurtain({ phase: 'revealing', delays: revealDelays });

              setTimeout(() => {
                setCurtain((prev) => ({ ...prev, phase: 'idle' }));
                transitioningRef.current = false;
              }, 380);
            });
          });
        }, 350);
      });
    });
  }, []);

  const handleNavigate = useCallback(
    (target) => {
      if (target === 'contact') {
        document.getElementById('contact-section')?.scrollIntoView({ behavior: 'smooth' });
        return;
      }

      if (target === view && !(target === 'catalog' && catalogSavedOnly)) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      runPageTransition(() => {
        setCatalogSavedOnly(false);
        setView(target);
        setIsHeroOverlay(target === 'home');
      });
    },
    [view, catalogSavedOnly, runPageTransition]
  );

  const handleOpenWishlist = useCallback(() => {
    runPageTransition(() => {
      setCatalogSavedOnly(true);
      setView('catalog');
      setIsHeroOverlay(false);
    });
  }, [runPageTransition]);

  const handleOpenProduct = useCallback(
    (productId) => {
      runPageTransition(() => {
        setActiveProductId(productId);
        setView('pdp');
        setIsHeroOverlay(false);
      });
    },
    [runPageTransition]
  );

  const handleToggleWishlist = useCallback(
    (productId) => {
      const product = products.find((p) => p.id === productId);
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        if (product) {
          showToast(
            exists
              ? `Removed ${product.title} from saved list`
              : `Saved ${product.title} to Cairo archive list`
          );
        }
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [products, showToast]
  );

  const handleAddToCart = useCallback(
    (productId, size, qty) => {
      const product = products.find((p) => p.id === productId);
      if (!product) return;

      setCart((prev) => {
        const idx = prev.findIndex((item) => item.id === productId && item.size === size);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = { ...copy[idx], qty: copy[idx].qty + qty };
          return copy;
        }
        return [
          ...prev,
          {
            id: product.id,
            title: product.title,
            price: product.price,
            gsm: product.gsm,
            image: product.primaryImg,
            size,
            qty
          }
        ];
      });

      setCartOpen(true);
      showToast(`Added ${product.title} (${size}) to SAINTV&SOUTH bag`);
    },
    [products, showToast]
  );

  const handleUpdateCartQty = useCallback((index, delta) => {
    setCart((prev) => {
      const copy = [...prev];
      const target = copy[index];
      if (!target) return prev;
      if (target.qty + delta <= 0) {
        copy.splice(index, 1);
      } else {
        copy[index] = { ...target, qty: target.qty + delta };
      }
      return copy;
    });
  }, []);

  const handleRemoveCartItem = useCallback((index) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleProceedToCheckout = useCallback(
    (note) => {
      if (cart.length === 0) {
        showToast('Add a SAINTV&SOUTH piece to your bag first.');
        return;
      }
      setCheckoutNote(note || '');
      setCartOpen(false);
      setCheckoutOpen(true);
    },
    [cart.length, showToast]
  );

  const handleOrderCompleted = useCallback(
    (order) => {
      setCart([]);
      showToast(`Order ${order.orderNumber} confirmed for Cairo dispatch.`);
    },
    [showToast]
  );

  const handleQuickAdd = useCallback(
    (productId, size) => {
      handleAddToCart(productId, size, 1);
    },
    [handleAddToCart]
  );

  const activeProduct = products.find((p) => p.id === activeProductId) || products[0];
  const totalCartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  return (
    <>
      <PageCurtain phase={curtain.phase} delays={curtain.delays} />

      <Header
        brandName={brand.name}
        activeView={view}
        isHeroOverlay={view === 'home' && isHeroOverlay}
        currency={currency}
        currencies={currencies}
        onChangeCurrency={setCurrency}
        wishlistIds={wishlistIds}
        cartCount={totalCartCount}
        products={products}
        onNavigate={handleNavigate}
        onOpenProduct={handleOpenProduct}
        onOpenCart={() => setCartOpen(true)}
        onOpenWishlist={handleOpenWishlist}
        onOpenOrderTracker={() => {
          setTrackerCode('');
          setTrackerOpen(true);
        }}
      />

      <main id="app-main">
        {loadError && (
          <div className="api-error-banner" role="alert">
            <span>{loadError}</span>
          </div>
        )}

        {view === 'home' && (
          <HomeView
            brand={brand}
            atelierPillars={atelierPillars}
            lookbookTiles={lookbookTiles}
            products={products}
            currency={currency}
            currencies={currencies}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onOpenProduct={handleOpenProduct}
            onQuickAdd={handleQuickAdd}
            onNavigate={handleNavigate}
            onHeroOverlayChange={setIsHeroOverlay}
          />
        )}

        {view === 'catalog' && (
          <CatalogView
            key={catalogSavedOnly ? 'saved' : 'all'}
            products={products}
            currency={currency}
            currencies={currencies}
            wishlistIds={wishlistIds}
            initialSavedOnly={catalogSavedOnly}
            onToggleWishlist={handleToggleWishlist}
            onOpenProduct={handleOpenProduct}
            onQuickAdd={handleQuickAdd}
          />
        )}

        {view === 'archive' && (
          <ArchiveView
            brand={brand}
            lookbookTiles={lookbookTiles}
            products={products}
            currency={currency}
            currencies={currencies}
            onOpenProduct={handleOpenProduct}
            onNavigate={handleNavigate}
          />
        )}

        {view === 'pdp' && activeProduct && (
          <ProductDetailView
            product={activeProduct}
            allProducts={products}
            lookbookTiles={lookbookTiles}
            currency={currency}
            currencies={currencies}
            freeShippingEgp={brand.freeShippingThresholdEgp}
            isSaved={wishlistIds.includes(activeProduct.id)}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={handleAddToCart}
            onQuickAdd={handleQuickAdd}
            onOpenProduct={handleOpenProduct}
            onNavigate={handleNavigate}
            onOpenSizeGuide={() => setSizeGuideOpen(true)}
          />
        )}
      </main>

      <Footer
        brand={brand}
        onNavigate={handleNavigate}
        onOpenProduct={handleOpenProduct}
        onOpenSizeGuide={() => setSizeGuideOpen(true)}
        onOpenOrderTracker={() => {
          setTrackerCode('');
          setTrackerOpen(true);
        }}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      <SizeGuideModal
        brandName={brand.name}
        sizeGuide={sizeGuide}
        isOpen={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
      />

      <CartDrawer
        isOpen={cartOpen}
        cart={cart}
        currency={currency}
        currencies={currencies}
        freeShippingEgp={brand.freeShippingThresholdEgp}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onOpenProduct={handleOpenProduct}
        onProceedToCheckout={handleProceedToCheckout}
      />

      <CheckoutModal
        isOpen={checkoutOpen}
        cart={cart}
        initialNote={checkoutNote}
        governorates={governorates}
        currency={currency}
        currencies={currencies}
        freeShippingEgp={brand.freeShippingThresholdEgp}
        onClose={() => setCheckoutOpen(false)}
        onOrderCompleted={handleOrderCompleted}
        onTrackOrder={(code) => {
          setTrackerCode(code);
          setTrackerOpen(true);
        }}
      />

      <OrderTrackerModal
        isOpen={trackerOpen}
        initialCode={trackerCode}
        currency={currency}
        currencies={currencies}
        onClose={() => setTrackerOpen(false)}
      />

      <AdminModal
        isOpen={adminOpen}
        currency={currency}
        currencies={currencies}
        onClose={() => setAdminOpen(false)}
        onShowToast={showToast}
      />

      {toastMsg && (
        <div className="toast" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </>
  );
}
