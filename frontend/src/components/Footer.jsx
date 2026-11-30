import React, { useState } from 'react';
import { subscribeNewsletter } from '../api.js';
import BrandLogo from './BrandLogo.jsx';

export default function Footer({
  brand,
  onNavigate,
  onOpenProduct,
  onOpenSizeGuide,
  onOpenOrderTracker,
  onOpenAdmin
}) {
  const [feedback, setFeedback] = useState(null);
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await subscribeNewsletter(email);
      setFeedback({ ok: true, text: res.message });
      setEmail('');
    } catch (err) {
      setFeedback({ ok: false, text: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <footer className="site-footer" id="contact-section">
      <div className="footer-grid">
        <div>
          <div className="footer-brand">
            <BrandLogo variant="dark" size="sm" />
          </div>
          <p className="footer-copy">{brand.tagline}</p>
          <p className="footer-micro">
            © 2026 {brand.name} STUDIO · CRAFTED IN EGYPT.
          </p>
        </div>

        <div>
          <p className="footer-heading">Collection</p>
          <ul className="footer-links">
            <li>
              <button type="button" onClick={() => onNavigate('home')}>
                Home
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('catalog')}>
                All 12 Silhouettes
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('archive')}>
                Archive 04 &amp; Showrooms
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onOpenProduct('atelier-knit-periwinkle')}>
                480 GSM Heavy Knit
              </button>
            </li>
            <li>
              <button type="button" onClick={onOpenSizeGuide}>
                Garment Size Matrix
              </button>
            </li>
            <li>
              <button type="button" onClick={onOpenOrderTracker}>
                Track Order
              </button>
            </li>
          </ul>
        </div>

        <div>
          <p className="footer-heading">Cairo Studios</p>
          <ul className="footer-links">
            <li>
              <span>New Cairo Flagship Studio</span>
            </li>
            <li>
              <span>Sheikh Zayed Concept Space</span>
            </li>
            <li>
              <span>Daily · 12:00–22:00 EET</span>
            </li>
            <li>
              <span>studio@saintvsouth.eg · Cash on Delivery &amp; InstaPay</span>
            </li>
          </ul>
        </div>

        <div>
          <p className="footer-heading">Private Drop List</p>
          <p className="footer-copy" style={{ marginBottom: '10px' }}>
            Priority access to numbered heavyweight knitwear runs and seasonal pop-ups.
          </p>
          <form className="newsletter-form" onSubmit={handleSubmit}>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email address"
              required
              aria-label="Email address"
            />
            <button type="submit" className="btn-solid" disabled={busy}>
              {busy ? '...' : 'Join'}
            </button>
          </form>
          {feedback && (
            <p className={`newsletter-msg${feedback.ok ? '' : ' is-err'}`}>{feedback.text}</p>
          )}
        </div>
      </div>

      <div className="footer-bottom-bar">
        <div className="payment-badges" aria-label="Accepted payment methods">
          <span className="pay-tag">CASH ON DELIVERY</span>
          <span className="pay-tag">INSTAPAY EGYPT</span>
          <span className="pay-tag">VISA / MASTERCARD</span>
          <span className="pay-tag">24H EXPRESS COURIER</span>
        </div>
        <div className="footer-bottom-actions">
          <button type="button" className="back-to-top-btn" onClick={onOpenAdmin}>
            Studio Admin
          </button>
          <button
            type="button"
            className="back-to-top-btn"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
