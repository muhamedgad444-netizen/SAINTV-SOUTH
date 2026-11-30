import React, { useState } from 'react';
import { formatMoney } from '../utils/format.js';
import { submitInquiry } from '../api.js';

export default function ArchiveView({
  brand,
  lookbookTiles,
  products,
  currency,
  currencies,
  onOpenProduct,
  onNavigate
}) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    showroom: 'New Cairo Flagship Studio',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await submitInquiry(form);
      setFeedback({ ok: true, text: res.message });
      setForm({
        name: '',
        email: '',
        showroom: 'New Cairo Flagship Studio',
        message: ''
      });
    } catch (err) {
      setFeedback({ ok: false, text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="archive-view" className="view">
      <section className="archive-hero">
        <div className="archive-hero-inner">
          <p className="eyebrow">{brand.name} — EDITORIAL DOSSIER</p>
          <h1 className="archive-title">Archive 04: Tactile Minimalism &amp; Heavyweight Form</h1>
          <p className="archive-lead">
            Designed and produced in Egypt, Drop 04 pairs extra-long staple Egyptian cotton density
            with small-batch mineral pigment dyeing and clean, unbranded architectural proportion.
          </p>
        </div>
      </section>

      <section className="archive-gallery-grid" aria-label="Archive lookbook plates">
        {lookbookTiles.map((tile, idx) => {
          const linked = products.find((p) => p.id === tile.productId);
          return (
            <article key={tile.id || idx} className="archive-plate">
              <div className="archive-plate-media" onClick={() => onOpenProduct(tile.productId)}>
                <img src={tile.src} alt={tile.alt} loading="lazy" />
                <span className="card-badge">PLATE 0{idx + 1}</span>
              </div>
              <div className="archive-plate-caption">
                <div>
                  <h3>{tile.label}</h3>
                  {linked && (
                    <p>
                      {linked.title} · {linked.gsm} ({formatMoney(linked.price, currency, currencies)})
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => onOpenProduct(tile.productId)}
                >
                  Inspect →
                </button>
              </div>
            </article>
          );
        })}
      </section>

      <section className="archive-index-section" aria-label="Technical garment index">
        <div className="archive-index-header">
          <div>
            <p className="eyebrow">STUDIO SPECIFICATION TABLE</p>
            <h2>Full Seasonal Index ({products.length} Pieces)</h2>
          </div>
          <button type="button" className="btn-solid" onClick={() => onNavigate('catalog')}>
            Open Grid Catalog
          </button>
        </div>

        <div className="spec-table-wrap">
          <table className="spec-table">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Piece</th>
                <th>Category</th>
                <th>Weight</th>
                <th>Origin</th>
                <th>Price</th>
              </tr>
            </thead>
            <tbody>
              {products.map((item) => (
                <tr key={item.id} onClick={() => onOpenProduct(item.id)}>
                  <td className="mono-cell">{item.sku}</td>
                  <td className="strong-cell">{item.title}</td>
                  <td>{item.category}</td>
                  <td>{item.gsm}</td>
                  <td>{item.origin}</td>
                  <td>{formatMoney(item.price, currency, currencies)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Private Studio Showroom Appointment Form */}
      <section className="showroom-inquiry-section" aria-label="Showroom appointment">
        <div className="showroom-grid">
          <div>
            <p className="eyebrow">PRIVATE STYLING &amp; STUDIO VISITS</p>
            <h2 className="strip-heading" style={{ fontSize: '18px', marginBottom: '10px' }}>
              Book a Showroom Appointment
            </h2>
            <p className="pillar-copy" style={{ maxWidth: '420px', marginBottom: '16px' }}>
              Experience our 480–520 GSM heavyweight knitwear gauges and unstructured tailoring in
              person at our Cairo spaces.
            </p>
            <ul className="footer-links">
              <li>
                <strong>New Cairo Flagship:</strong> Daily 12:00–22:00 EET
              </li>
              <li>
                <strong>Sheikh Zayed Concept Space:</strong> By private appointment
              </li>
            </ul>
          </div>

          <form className="inquiry-form" onSubmit={handleInquirySubmit}>
            <div className="form-row-2">
              <input
                type="text"
                placeholder="Full name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <input
                type="email"
                placeholder="Email address"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <select
              value={form.showroom}
              onChange={(e) => setForm({ ...form, showroom: e.target.value })}
            >
              <option value="New Cairo Flagship Studio">New Cairo Flagship Studio</option>
              <option value="Sheikh Zayed Concept Space">Sheikh Zayed Concept Space</option>
            </select>
            <textarea
              rows="3"
              placeholder="Preferred date/time or pieces you wish to try..."
              required
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
            />
            <button type="submit" className="btn-solid" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Request Showroom Slot'}
            </button>
            {feedback && (
              <p className={`form-feedback${feedback.ok ? ' is-ok' : ' is-err'}`}>
                {feedback.text}
              </p>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}
