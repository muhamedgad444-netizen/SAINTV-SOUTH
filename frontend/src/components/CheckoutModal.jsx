import React, { useState } from 'react';
import { createOrder } from '../api.js';
import { formatMoney } from '../utils/format.js';

export default function CheckoutModal({
  isOpen,
  cart,
  initialNote = '',
  governorates = [],
  currency,
  currencies,
  freeShippingEgp = 4500,
  onClose,
  onOrderCompleted,
  onTrackOrder
}) {
  const defaultGov = governorates[0]?.name || 'Cairo';
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('+20 ');
  const [customerEmail, setCustomerEmail] = useState('');
  const [governorate, setGovernorate] = useState(defaultGov);
  const [streetAddress, setStreetAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  if (!isOpen) return null;

  const selectedGovObj = governorates.find((g) => g.name === governorate) || governorates[0] || {
    name: defaultGov,
    shippingEgp: 85,
    eta: 'Same-day / 24h Cairo Atelier Courier'
  };

  const subtotalEgp = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const isIntl = selectedGovObj.name.toLowerCase().includes('international');
  const shippingEgp =
    !isIntl && subtotalEgp >= freeShippingEgp ? 0 : selectedGovObj.shippingEgp;
  const totalEgp = subtotalEgp + shippingEgp;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await createOrder({
        customerName,
        customerPhone,
        customerEmail,
        governorate: selectedGovObj.name,
        streetAddress,
        paymentMethod,
        orderNote: initialNote,
        items: cart.map((item) => ({
          id: item.id,
          size: item.size,
          qty: item.qty
        }))
      });
      if (res.payment?.checkoutUrl) {
        window.location.href = res.payment.checkoutUrl;
        return;
      }
      setConfirmedOrder(res.order);
      onOrderCompleted(res.order);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setConfirmedOrder(null);
    setError('');
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="SAINTV&SOUTH Cairo Checkout"
    >
      <div className="modal-panel checkout-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <p className="eyebrow">SAINTV&amp;SOUTH — CAIRO DISPATCH</p>
            <h2>{confirmedOrder ? 'Order Confirmed' : 'Courier & Payment Details'}</h2>
          </div>
          <button type="button" className="icon-btn" onClick={handleClose} aria-label="Close checkout">
            ✕
          </button>
        </div>

        {confirmedOrder ? (
          <div className="order-confirmation-box">
            <p className="order-ref-badge">ORDER REFERENCE: {confirmedOrder.orderNumber}</p>
            <p className="order-confirm-copy">
              Thank you, <strong>{confirmedOrder.customerName}</strong>. Your SAINTV&amp;SOUTH Cairo
              Archive pieces have been reserved for dispatch to{' '}
              <strong>{confirmedOrder.governorate}</strong> ({confirmedOrder.eta}).
            </p>

            <div className="order-summary-card">
              {confirmedOrder.items.map((item, i) => (
                <div key={i} className="order-summary-line">
                  <span>
                    {item.qty}× {item.title} ({item.size})
                  </span>
                  <span>{formatMoney(item.unitPriceEgp * item.qty, currency, currencies)}</span>
                </div>
              ))}
              <div className="order-summary-line is-muted">
                <span>Courier</span>
                <span>
                  {confirmedOrder.shippingEgp === 0
                    ? 'Complimentary'
                    : formatMoney(confirmedOrder.shippingEgp, currency, currencies)}
                </span>
              </div>
              <div className="order-summary-line is-total">
                <span>Total ({confirmedOrder.paymentMethod.toUpperCase()})</span>
                <span>{formatMoney(confirmedOrder.totalEgp, currency, currencies)}</span>
              </div>
            </div>

            <div className="checkout-actions-row">
              <button
                type="button"
                className="btn-solid"
                onClick={() => {
                  const code = confirmedOrder.orderNumber;
                  handleClose();
                  onTrackOrder(code);
                }}
              >
                Track Order {confirmedOrder.orderNumber}
              </button>
              <button type="button" className="btn-outline-dark" onClick={handleClose}>
                Continue Exploring
              </button>
            </div>
          </div>
        ) : (
          <form className="checkout-form" onSubmit={handleSubmit}>
            <div className="form-row-2">
              <label className="field-block">
                <span>Full Name *</span>
                <input
                  type="text"
                  required
                  placeholder="Youssef Mansour"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </label>

              <label className="field-block">
                <span>Mobile (+20 / WhatsApp) *</span>
                <input
                  type="tel"
                  required
                  placeholder="+20 100 123 4567"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                />
              </label>
            </div>

            <div className="form-row-2">
              <label className="field-block">
                <span>Email (Optional receipt)</span>
                <input
                  type="email"
                  placeholder="name@domain.com"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                />
              </label>

              <label className="field-block">
                <span>Governorate / Zone *</span>
                <select value={governorate} onChange={(e) => setGovernorate(e.target.value)}>
                  {governorates.map((g) => (
                    <option key={g.name} value={g.name}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="field-block">
              <span>Street, Building, Floor &amp; Apartment *</span>
              <input
                type="text"
                required
                placeholder="Street, Building, Floor & Apartment"
                value={streetAddress}
                onChange={(e) => setStreetAddress(e.target.value)}
              />
            </label>

            <div className="field-block">
              <span>Payment Method *</span>
              <div className="payment-methods-grid">
                {[
                  { id: 'cod', label: 'Cash on Delivery (COD)' },
                  { id: 'instapay', label: 'InstaPay Egypt' },
                  { id: 'card', label: 'Online Card (Paymob)' }
                ].map((pm) => (
                  <button
                    key={pm.id}
                    type="button"
                    className={`payment-pill${paymentMethod === pm.id ? ' is-selected' : ''}`}
                    onClick={() => setPaymentMethod(pm.id)}
                  >
                    {pm.label}
                  </button>
                ))}
              </div>
              {paymentMethod === 'card' && (
                <p className="footer-copy" style={{ margin: '8px 0 0', fontSize: '11px' }}>
                  Secure Visa, Mastercard &amp; Meeza checkout via Paymob Egypt.
                </p>
              )}
            </div>

            <div className="order-summary-card">
              <div className="order-summary-line is-muted">
                <span>Dispatch ETA</span>
                <span>{selectedGovObj.eta}</span>
              </div>
              <div className="order-summary-line is-muted">
                <span>Bag Subtotal</span>
                <span>{formatMoney(subtotalEgp, currency, currencies)}</span>
              </div>
              <div className="order-summary-line is-muted">
                <span>Courier Fee</span>
                <span>
                  {shippingEgp === 0
                    ? 'Complimentary'
                    : formatMoney(shippingEgp, currency, currencies)}
                </span>
              </div>
              <div className="order-summary-line is-total">
                <span>Total Due</span>
                <span>{formatMoney(totalEgp, currency, currencies)}</span>
              </div>
            </div>

            {error && <p className="form-feedback is-err">{error}</p>}

            <button type="submit" className="btn-solid btn-full" disabled={submitting}>
              {submitting
                ? paymentMethod === 'card'
                  ? 'Redirecting to Paymob...'
                  : 'Confirming Cairo Dispatch...'
                : paymentMethod === 'card'
                  ? `Proceed to Paymob — ${formatMoney(totalEgp, currency, currencies)}`
                  : `Place Order — ${formatMoney(totalEgp, currency, currencies)}`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
