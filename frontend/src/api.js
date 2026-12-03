const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export function fetchStorefront() {
  return request('/api/storefront');
}

export function createOrder(payload) {
  return request('/api/orders', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export function lookupOrder(orderNumber) {
  return request(`/api/orders/${encodeURIComponent(orderNumber)}`);
}

export function subscribeNewsletter(email) {
  return request('/api/newsletter', {
    method: 'POST',
    body: JSON.stringify({ email })
  });
}

export function submitInquiry(payload) {
  return request('/api/inquiries', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export function fetchAdminOverview(passcode) {
  return request('/api/admin/overview', {
    headers: {
      'x-admin-passcode': passcode
    }
  });
}

export function updateAdminOrderStatus(passcode, orderNumber, status) {
  return request(`/api/admin/orders/${encodeURIComponent(orderNumber)}`, {
    method: 'PATCH',
    headers: {
      'x-admin-passcode': passcode
    },
    body: JSON.stringify({ status })
  });
}

export function verifyPaymobReturn(searchString) {
  return request(`/api/payments/paymob/return${searchString}`);
}
