import React, { useState, useEffect, useCallback } from 'react';
import { fetchAdminOverview, updateAdminOrderStatus } from '../api.js';
import { formatMoney } from '../utils/format.js';

const PASSCODE_STORAGE_KEY = 'svs_admin_pass';
const ORDER_STATUSES = ['confirmed', 'packed', 'shipped', 'delivered', 'cancelled'];

export default function AdminModal({
  isOpen,
  currency,
  currencies,
  onClose,
  onShowToast
}) {
  const [passcodeInput, setPasscodeInput] = useState('');
  const [activePasscode, setActivePasscode] = useState(() =>
    typeof window !== 'undefined' ? window.sessionStorage.getItem(PASSCODE_STORAGE_KEY) || '' : ''
  );
  const [tab, setTab] = useState('orders');
  const [loading, setLoading] = useState(false);
  const [updatingCode, setUpdatingCode] = useState('');
  const [error, setError] = useState('');
  const [data, setData] = useState(null);

  const loadOverview = useCallback(
    async (code) => {
      const clean = String(code || '').trim();
      if (!clean) return;
      setLoading(true);
      setError('');
      try {
        const res = await fetchAdminOverview(clean);
        setData(res);
        setActivePasscode(clean);
        window.sessionStorage.setItem(PASSCODE_STORAGE_KEY, clean);
      } catch (err) {
        setError(err.message || 'Unable to unlock Studio Admin.');
        if (err.message?.toLowerCase().includes('passcode')) {
          window.sessionStorage.removeItem(PASSCODE_STORAGE_KEY);
          setActivePasscode('');
          setData(null);
        }
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (isOpen && activePasscode && !data && !loading) {
      loadOverview(activePasscode);
    }
  }, [isOpen, activePasscode, data, loading, loadOverview]);

  if (!isOpen) return null;

  async function handleUnlock(e) {
    e.preventDefault();
    await loadOverview(passcodeInput);
  }

  function handleLock() {
    window.sessionStorage.removeItem(PASSCODE_STORAGE_KEY);
    setActivePasscode('');
    setPasscodeInput('');
    setData(null);
    setError('');
  }

  async function handleStatusChange(orderNumber, nextStatus) {
    setUpdatingCode(orderNumber);
    setError('');
    try {
      const res = await updateAdminOrderStatus(activePasscode, orderNumber, nextStatus);
      setData((prev) => {
        if (!prev) return prev;
        const orders = prev.orders.map((o) =>
          o.orderNumber === orderNumber ? { ...o, status: res.order.status } : o
        );
        const totalRevenueEgp = orders.reduce(
          (sum, o) => (o.status !== 'cancelled' ? sum + (Number(o.totalEgp) || 0) : sum),
          0
        );
        const pendingCount = orders.filter((o) =>
          ['confirmed', 'packed', 'shipped'].includes(o.status)
        ).length;
        return {
          ...prev,
          orders,
          stats: {
            ...prev.stats,
            totalRevenueEgp,
            pendingCount
          }
        };
      });
      onShowToast?.(`Order ${orderNumber} marked ${nextStatus.toUpperCase()}.`);
    } catch (err) {
      setError(err.message || 'Failed to update status.');
    } finally {
      setUpdatingCode('');
    }
  }

  const storageLabel =
    data?.storage === 'supabase' ? 'SUPABASE POSTGRES · LIVE' : 'LOCAL SQLITE · DEV';

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="SAINTV&SOUTH Studio Admin"
    >
      <div
        className={`modal-panel ${data ? 'admin-modal-panel' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <p className="eyebrow">SAINTV&amp;SOUTH — STUDIO DISPATCH CONSOLE</p>
            <h2>Studio Admin</h2>
          </div>
          <div className="admin-header-actions">
            {data && (
              <>
                <span className="admin-storage-badge">{storageLabel}</span>
                <button
                  type="button"
                  className="btn-ghost admin-mini-btn"
                  onClick={() => loadOverview(activePasscode)}
                  disabled={loading}
                >
                  {loading ? 'Syncing...' : 'Refresh'}
                </button>
                <button
                  type="button"
                  className="btn-ghost admin-mini-btn"
                  onClick={handleLock}
                >
                  Lock
                </button>
              </>
            )}
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Close admin console">
              ✕
            </button>
          </div>
        </div>

        {!data ? (
          <form className="checkout-form" onSubmit={handleUnlock}>
            <p className="footer-copy" style={{ margin: 0 }}>
              Enter your Studio Admin passcode to inspect live Cairo orders, update courier dispatch stages,
              and review showroom inquiries or Drop 04 waitlist signups.
            </p>
            <label>
              <span>Studio Passcode</span>
              <input
                type="password"
                placeholder="Enter studio passcode"
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                required
                autoFocus
              />
            </label>
            {error && <p className="form-feedback is-err">{error}</p>}
            <button type="submit" className="btn-solid btn-block" disabled={loading}>
              {loading ? 'Verifying...' : 'Unlock Studio Console'}
            </button>
          </form>
        ) : (
          <div className="admin-console-body">
            <div className="admin-kpi-grid">
              <div className="admin-kpi-card">
                <span className="admin-kpi-label">Gross Revenue</span>
                <strong className="admin-kpi-val">
                  {formatMoney(data.stats?.totalRevenueEgp || 0, currency, currencies)}
                </strong>
              </div>
              <div className="admin-kpi-card">
                <span className="admin-kpi-label">Total Orders</span>
                <strong className="admin-kpi-val">{data.stats?.totalOrders || 0}</strong>
              </div>
              <div className="admin-kpi-card">
                <span className="admin-kpi-label">Active Dispatch</span>
                <strong className="admin-kpi-val">{data.stats?.pendingCount || 0}</strong>
              </div>
              <div className="admin-kpi-card">
                <span className="admin-kpi-label">Waitlist / Inquiries</span>
                <strong className="admin-kpi-val">
                  {data.stats?.subscriberCount || 0} / {data.stats?.inquiryCount || 0}
                </strong>
              </div>
            </div>

            <div className="admin-tabs" role="tablist">
              <button
                type="button"
                className={`filter-pill${tab === 'orders' ? ' is-active' : ''}`}
                onClick={() => setTab('orders')}
              >
                Orders ({data.orders.length})
              </button>
              <button
                type="button"
                className={`filter-pill${tab === 'inquiries' ? ' is-active' : ''}`}
                onClick={() => setTab('inquiries')}
              >
                Showroom Inquiries ({data.inquiries.length})
              </button>
              <button
                type="button"
                className={`filter-pill${tab === 'subscribers' ? ' is-active' : ''}`}
                onClick={() => setTab('subscribers')}
              >
                Drop List ({data.subscribers.length})
              </button>
            </div>

            {error && <p className="form-feedback is-err">{error}</p>}

            {tab === 'orders' && (
              <div className="admin-list">
                {data.orders.length === 0 ? (
                  <p className="admin-empty">
                    No customer orders recorded yet. Orders submitted at checkout appear here immediately.
                  </p>
                ) : (
                  data.orders.map((order) => (
                    <div key={order.orderNumber} className="admin-order-card">
                      <div className="admin-order-top">
                        <div>
                          <span className="admin-order-ref">{order.orderNumber}</span>
                          <span className="admin-order-meta">
                            {order.customerName} · {order.customerPhone} · {order.governorate}
                          </span>
                        </div>
                        <div className="admin-order-controls">
                          <span className="pay-tag">{String(order.paymentMethod || 'cod').toUpperCase()}</span>
                          <select
                            aria-label={`Update status for ${order.orderNumber}`}
                            className="admin-status-select"
                            value={order.status}
                            disabled={updatingCode === order.orderNumber}
                            onChange={(e) => handleStatusChange(order.orderNumber, e.target.value)}
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st.toUpperCase()}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <p className="admin-order-addr">{order.streetAddress}</p>
                      <div className="admin-order-items">
                        {order.items.map((it, idx) => (
                          <span key={idx} className="admin-item-chip">
                            {it.qty}× {it.title} ({it.size})
                          </span>
                        ))}
                      </div>
                      <div className="admin-order-bottom">
                        <span className="admin-order-meta">{order.eta}</span>
                        <strong>{formatMoney(order.totalEgp, currency, currencies)}</strong>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'inquiries' && (
              <div className="admin-list">
                {data.inquiries.length === 0 ? (
                  <p className="admin-empty">No showroom appointment requests yet.</p>
                ) : (
                  data.inquiries.map((inq) => (
                    <div key={inq.reference} className="admin-order-card">
                      <div className="admin-order-top">
                        <span className="admin-order-ref">{inq.reference}</span>
                        <span className="admin-order-meta">{inq.showroom}</span>
                      </div>
                      <p className="admin-order-addr">
                        <strong>{inq.name}</strong> ({inq.email})
                      </p>
                      <p className="admin-order-meta" style={{ margin: '4px 0 0', lineHeight: 1.5 }}>
                        {inq.message}
                      </p>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'subscribers' && (
              <div className="admin-list">
                {data.subscribers.length === 0 ? (
                  <p className="admin-empty">No private drop list signups yet.</p>
                ) : (
                  data.subscribers.map((sub, idx) => (
                    <div key={sub.id || sub.email || idx} className="admin-sub-row">
                      <span>{sub.email}</span>
                      <span className="admin-order-meta">
                        {sub.createdAt ? String(sub.createdAt).slice(0, 10) : 'Active'}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
