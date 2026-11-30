import React, { useState, useEffect } from 'react';
import { lookupOrder } from '../api.js';
import { formatMoney } from '../utils/format.js';

export default function OrderTrackerModal({
  isOpen,
  initialCode = '',
  currency,
  currencies,
  onClose
}) {
  const [code, setCode] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState(null);

  useEffect(() => {
    if (isOpen && initialCode) {
      setCode(initialCode);
      runLookup(initialCode);
    }
  }, [isOpen, initialCode]);

  if (!isOpen) return null;

  async function runLookup(targetCode) {
    const trimmed = String(targetCode || '').trim();
    if (!trimmed) return;
    setLoading(true);
    setError('');
    setOrder(null);
    try {
      const res = await lookupOrder(trimmed);
      setOrder(res.order);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Track Cairo Courier Order"
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <p className="eyebrow">SAINTV&amp;SOUTH — CAIRO COURIER TRACKING</p>
            <h2>Track Your Order</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close tracker">
            ✕
          </button>
        </div>

        <form
          className="newsletter-form"
          style={{ marginBottom: '16px' }}
          onSubmit={(e) => {
            e.preventDefault();
            runLookup(code);
          }}
        >
          <input
            type="text"
            placeholder="Enter reference (e.g. SVS-CAI-...)"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
          />
          <button type="submit" className="btn-solid" disabled={loading}>
            {loading ? 'Checking...' : 'Track'}
          </button>
        </form>

        {error && <p className="form-feedback is-err">{error}</p>}

        {order && (
          <div className="order-summary-card">
            <div className="order-summary-line is-total" style={{ borderTop: 0, paddingTop: 0 }}>
              <span>{order.orderNumber}</span>
              <span style={{ textTransform: 'uppercase' }}>{order.status}</span>
            </div>

            {order.status === 'cancelled' ? (
              <div className="order-cancelled-pill">DISPATCH CANCELLED</div>
            ) : (
              <div className="order-stepper" aria-label="Order progress">
                {['confirmed', 'packed', 'shipped', 'delivered'].map((step, idx) => {
                  const steps = ['confirmed', 'packed', 'shipped', 'delivered'];
                  const currentIdx = Math.max(0, steps.indexOf(String(order.status || 'confirmed').toLowerCase()));
                  const reached = idx <= currentIdx;
                  return (
                    <div key={step} className={`order-step${reached ? ' is-reached' : ''}`}>
                      <span className="order-step-dot" />
                      <span className="order-step-label">{step}</span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="order-summary-line is-muted">
              <span>Recipient</span>
              <span>{order.customerName}</span>
            </div>
            <div className="order-summary-line is-muted">
              <span>Destination</span>
              <span>{order.governorate}</span>
            </div>
            <div className="order-summary-line is-muted">
              <span>Courier ETA</span>
              <span>{order.eta}</span>
            </div>
            <hr style={{ border: 0, borderTop: '1px solid var(--border)', margin: '8px 0' }} />
            {order.items.map((it, idx) => (
              <div key={idx} className="order-summary-line">
                <span>
                  {it.qty}× {it.title} ({it.size})
                </span>
                <span>{formatMoney(it.unitPriceEgp * it.qty, currency, currencies)}</span>
              </div>
            ))}
            <div className="order-summary-line is-total" style={{ marginTop: '8px' }}>
              <span>Total ({order.paymentMethod.toUpperCase()})</span>
              <span>{formatMoney(order.totalEgp, currency, currencies)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
