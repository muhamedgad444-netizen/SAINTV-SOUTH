import https from 'node:https';
import crypto from 'node:crypto';

const PAYMOB_HOST = 'accept.paymob.com';
const PAYMOB_TIMEOUT_MS = 10000;

const PAYMOB_HMAC_FIELDS = [
  'amount_cents',
  'created_at',
  'currency',
  'error_occured',
  'has_parent_transaction',
  'id',
  'integration_id',
  'is_3d_secure',
  'is_auth',
  'is_capture',
  'is_refunded',
  'is_standalone_payment',
  'is_voided',
  'order.id',
  'owner',
  'pending',
  'source_data.pan',
  'source_data.sub_type',
  'source_data.type',
  'success'
];

function getPaymobConfig() {
  const secretKey = (process.env.PAYMOB_SECRET_KEY || '').trim();
  const publicKey = (process.env.PAYMOB_PUBLIC_KEY || '').trim();
  const integrationId = (process.env.PAYMOB_INTEGRATION_ID || '').trim();
  const hmacSecret = (process.env.PAYMOB_HMAC_SECRET || '').trim();
  return { secretKey, publicKey, integrationId, hmacSecret };
}

export function getPaymobMode() {
  const { secretKey, publicKey, integrationId, hmacSecret } = getPaymobConfig();
  if (!secretKey || !publicKey || !integrationId || !hmacSecret) {
    return 'disabled';
  }
  return secretKey.startsWith('egy_sk_live_') ? 'live' : 'test';
}

export function isPaymobConfigured() {
  return getPaymobMode() !== 'disabled';
}

function paymobPostJson(path, token, payload) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify(payload);
    const req = https.request(
      {
        hostname: PAYMOB_HOST,
        path,
        method: 'POST',
        family: 4,
        timeout: PAYMOB_TIMEOUT_MS,
        headers: {
          Authorization: `Token ${token}`,
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body)
        }
      },
      (res) => {
        let out = '';
        res.on('data', (chunk) => {
          out += chunk;
        });
        res.on('end', () => {
          try {
            const data = out ? JSON.parse(out) : {};
            if (res.statusCode >= 400) {
              const err = new Error(data?.detail || data?.message || `Paymob error (${res.statusCode})`);
              err.status = res.statusCode;
              return reject(err);
            }
            return resolve(data);
          } catch {
            return reject(new Error(`Invalid Paymob response (${res.statusCode})`));
          }
        });
      }
    );
    req.on('timeout', () => {
      req.destroy(new Error('Paymob request timed out'));
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

function splitCustomerName(fullName) {
  const parts = String(fullName || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return { firstName: 'Cairo', lastName: 'Customer' };
  if (parts.length === 1) return { firstName: parts[0], lastName: 'Customer' };
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(' ')
  };
}

export async function createPaymobCheckoutSession({ order, items, originUrl }) {
  const { secretKey, publicKey, integrationId } = getPaymobConfig();
  if (!secretKey || !publicKey || !integrationId) {
    throw new Error('Paymob is not configured.');
  }

  const base = String(originUrl || 'https://saintv-south.vercel.app').replace(/\/$/, '');
  const { firstName, lastName } = splitCustomerName(order.customerName);
  const email = order.customerEmail || 'orders@saintvsouth.eg';
  const totalPiasters = Math.round(Number(order.totalEgp || 0) * 100);

  const paymobItems = (items || []).map((it) => ({
    name: String(it.title || 'SAINTV&SOUTH Piece').slice(0, 50),
    amount: Math.round(Number(it.unitPriceEgp || 0) * 100),
    description: `Size ${it.size || 'M'}`,
    quantity: Math.max(1, Number(it.qty || 1))
  }));

  const shippingPiasters = Math.round(Number(order.shippingEgp || 0) * 100);
  if (shippingPiasters > 0) {
    paymobItems.push({
      name: 'Cairo Express Courier',
      amount: shippingPiasters,
      description: String(order.governorate || 'Egypt'),
      quantity: 1
    });
  }

  const payload = {
    amount: totalPiasters,
    currency: 'EGP',
    payment_methods: [Number(integrationId)],
    items: paymobItems,
    special_reference: order.orderNumber,
    billing_data: {
      apartment: 'NA',
      first_name: firstName,
      last_name: lastName,
      street: String(order.streetAddress || 'Cairo').slice(0, 120),
      building: 'NA',
      phone_number: String(order.customerPhone || '+201000000000').replace(/\s+/g, ''),
      city: String(order.governorate || 'Cairo'),
      country: 'EG',
      email,
      floor: 'NA',
      state: String(order.governorate || 'Cairo')
    },
    customer: {
      first_name: firstName,
      last_name: lastName,
      email
    },
    extras: {
      orderNumber: order.orderNumber
    },
    notification_url: `${base}/api/payments/paymob/webhook`,
    redirection_url: `${base}/?payment=return&svs_order=${encodeURIComponent(order.orderNumber)}`
  };

  const data = await paymobPostJson('/v1/intention/', secretKey, payload);
  if (!data?.client_secret) {
    throw new Error('Paymob did not return a checkout client secret.');
  }

  const checkoutUrl = `https://accept.paymob.com/unifiedcheckout/?publicKey=${encodeURIComponent(
    publicKey
  )}&clientSecret=${encodeURIComponent(data.client_secret)}`;

  return {
    intentionId: data.id,
    clientSecret: data.client_secret,
    checkoutUrl
  };
}

function readPaymobField(payload, field) {
  if (!payload || typeof payload !== 'object') return '';
  if (field === 'order.id') {
    const nested = payload.order && typeof payload.order === 'object' ? payload.order.id : payload.order;
    return nested ?? '';
  }
  if (field.startsWith('source_data.')) {
    const subKey = field.slice('source_data.'.length);
    const val =
      payload.source_data && typeof payload.source_data === 'object'
        ? payload.source_data[subKey]
        : payload[field];
    return val ?? '';
  }
  const val = payload[field];
  return val ?? '';
}

export function verifyPaymobHmac(payload, receivedHmac) {
  const { hmacSecret } = getPaymobConfig();
  const cleanHmac = String(receivedHmac || '').trim().toLowerCase();
  if (!hmacSecret || !cleanHmac || !payload || typeof payload !== 'object') {
    return false;
  }

  const concatenated = PAYMOB_HMAC_FIELDS.map((field) => String(readPaymobField(payload, field))).join('');
  const expected = crypto.createHmac('sha512', hmacSecret).update(concatenated).digest('hex').toLowerCase();

  const expectedBuf = Buffer.from(expected, 'utf8');
  const receivedBuf = Buffer.from(cleanHmac, 'utf8');
  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}
