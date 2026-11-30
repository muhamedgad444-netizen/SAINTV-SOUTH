import React, { useState } from 'react';
import { formatMoney } from '../utils/format.js';

export default function CartDrawer({
  isOpen,
  cart,
  currency,
  currencies,
  freeShippingEgp = 4500,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onOpenProduct,
  onProceedToCheckout
}) {
  const [noteOpen, setNoteOpen] = useState(false);
  const [orderNote, setOrderNote] = useState('');

  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotalEgp = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const remainingEgp = Math.max(0, freeShippingEgp - subtotalEgp);
  const shippingProgress = Math.min(100, (subtotalEgp / freeShippingEgp) * 100);

  return (
    <>
      {isOpen && <div className="drawer-backdrop" onClick={onClose} />}
      <aside
        className={`cart-drawer${isOpen ? ' is-open' : ''}`}
        aria-label="Shopping bag"
        aria-hidden={!isOpen}
      >
        <div className="cart-drawer-header">
          <h2>SAINTV&amp;SOUTH Bag ({totalQty})</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close bag">
            ✕
          </button>
        </div>

        {/* Complimentary Egyptian Courier Progress */}
        <div className="shipping-progress-bar">
          <p>
            {remainingEgp === 0
              ? 'Complimentary Egyptian Express Courier unlocked.'
              : `Add ${formatMoney(remainingEgp, currency, currencies)} more for complimentary domestic courier.`}
          </p>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${shippingProgress}%` }} />
          </div>
        </div>

        <div className="cart-drawer-body">
          {cart.length === 0 ? (
            <p className="cart-empty">Your SAINTV&amp;SOUTH Cairo bag is currently empty.</p>
          ) : (
            cart.map((item, index) => (
              <div key={`${item.id}-${item.size}`} className="cart-item">
                <img
                  src={item.image}
                  alt={item.title}
                  onClick={() => {
                    onClose();
                    onOpenProduct(item.id);
                  }}
                  style={{ cursor: 'pointer' }}
                />
                <div>
                  <div className="cart-item-title">{item.title}</div>
                  <div className="cart-item-meta">
                    Size {item.size} · {item.gsm} · {formatMoney(item.price, currency, currencies)}
                  </div>
                  <div className="cart-item-actions">
                    <div className="qty-stepper">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(index, -1)}
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span>{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(index, 1)}
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="cart-item-remove"
                      onClick={() => onRemoveItem(index)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="cart-drawer-footer">
          <div className="order-note-block">
            <button
              type="button"
              className="note-toggle-btn"
              onClick={() => setNoteOpen((prev) => !prev)}
            >
              {noteOpen ? '− Hide Cairo atelier packaging note' : '+ Add Cairo atelier packaging note'}
            </button>
            {noteOpen && (
              <textarea
                rows="2"
                value={orderNote}
                onChange={(e) => setOrderNote(e.target.value)}
                placeholder="Optional gift / delivery instructions for our Cairo courier..."
              />
            )}
          </div>

          <div className="cart-subtotal-row">
            <span>Subtotal</span>
            <span>{formatMoney(subtotalEgp, currency, currencies)}</span>
          </div>
          <p className="cart-tax-note">
            Cash on Delivery (COD), InstaPay, &amp; Card accepted across Egypt.
          </p>
          <button
            type="button"
            className="btn-solid btn-full"
            onClick={() => onProceedToCheckout(orderNote)}
          >
            Proceed to Cairo Checkout — {formatMoney(subtotalEgp, currency, currencies)}
          </button>
        </div>
      </aside>
    </>
  );
}
