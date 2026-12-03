import { getDb, mapProductRow } from './db.js';
import { PRODUCTS_SEED, LOOKBOOK_TILES_SEED } from './seedData.js';

const REQUEST_TIMEOUT_MS = 4500;

function getSupabaseConfig() {
  const url = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
  const key = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || '';
  const rpcSecret = process.env.SUPABASE_SERVER_RPC_SECRET || '';
  if (!url || !key || !rpcSecret) return null;
  return { url, key, rpcSecret };
}

function buildSupabaseHeaders(cfg, extra = {}) {
  const headers = {
    apikey: cfg.key,
    'Content-Type': 'application/json',
    ...extra
  };
  if (cfg.key.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${cfg.key}`;
  }
  return headers;
}

async function supabaseRest(cfg, path, options = {}) {
  const res = await fetch(`${cfg.url}/rest/v1/${path}`, {
    ...options,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    headers: buildSupabaseHeaders(cfg, options.headers || {})
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const err = new Error(data?.message || data?.error || `Supabase request failed (${res.status})`);
    err.status = res.status >= 400 && res.status < 500 ? res.status : 502;
    throw err;
  }
  return data;
}

async function supabaseRpc(cfg, fnName, params) {
  return supabaseRest(cfg, `rpc/${fnName}`, {
    method: 'POST',
    body: JSON.stringify({
      p_secret: cfg.rpcSecret,
      ...params
    })
  });
}

function sqliteAdminOverview(db) {
  const orderRows = db.prepare('SELECT * FROM orders ORDER BY id DESC LIMIT 100').all();
  const getItemsStmt = db.prepare('SELECT * FROM order_items WHERE order_id = ?');
  const subRows = db.prepare('SELECT * FROM newsletter_subscribers ORDER BY id DESC LIMIT 200').all();
  const inqRows = db.prepare('SELECT * FROM studio_inquiries ORDER BY id DESC LIMIT 100').all();

  const orders = orderRows.map((o) => ({
    orderNumber: o.order_number,
    customerName: o.customer_name,
    customerPhone: o.customer_phone,
    customerEmail: o.customer_email,
    governorate: o.governorate,
    streetAddress: o.street_address,
    paymentMethod: o.payment_method,
    orderNote: o.order_note,
    subtotalEgp: o.subtotal_egp,
    shippingEgp: o.shipping_egp,
    totalEgp: o.total_egp,
    eta: o.eta_label,
    status: o.status,
    createdAt: o.created_at,
    items: getItemsStmt.all(o.id).map((i) => ({
      productId: i.product_id,
      sku: i.sku,
      title: i.title,
      size: i.size,
      qty: i.qty,
      unitPriceEgp: i.unit_price_egp,
      image: i.image
    }))
  }));

  const totalRevenueEgp = orders.reduce(
    (sum, o) => (o.status !== 'cancelled' ? sum + (Number(o.totalEgp) || 0) : sum),
    0
  );
  const pendingCount = orders.filter((o) =>
    ['confirmed', 'packed', 'shipped'].includes(o.status)
  ).length;

  return {
    storage: 'sqlite',
    stats: {
      totalOrders: orders.length,
      totalRevenueEgp,
      pendingCount,
      subscriberCount: subRows.length,
      inquiryCount: inqRows.length
    },
    orders,
    subscribers: subRows.map((s) => ({
      id: s.id,
      email: s.email,
      createdAt: s.created_at
    })),
    inquiries: inqRows.map((i) => ({
      reference: i.reference,
      name: i.name,
      email: i.email,
      showroom: i.showroom,
      message: i.message,
      createdAt: i.created_at
    }))
  };
}

export async function getHealthStatus() {
  const cfg = getSupabaseConfig();
  if (cfg) {
    try {
      const rows = await supabaseRest(cfg, 'products?select=id');
      return {
        storage: 'supabase',
        productCount: Array.isArray(rows) ? rows.length : PRODUCTS_SEED.length
      };
    } catch {
      // Automatic fallback below so paused/unreachable DB never causes a 500
    }
  }
  const db = getDb();
  const { cnt } = db.prepare('SELECT COUNT(*) AS cnt FROM products').get();
  return { storage: 'sqlite', productCount: cnt };
}

export async function getStorefrontCatalog() {
  const cfg = getSupabaseConfig();
  if (cfg) {
    try {
      const [productRows, tileRows] = await Promise.all([
        supabaseRest(cfg, 'products?select=*&order=sort_order.asc'),
        supabaseRest(cfg, 'lookbook_tiles?select=*&order=sort_order.asc')
      ]);
      if (Array.isArray(productRows) && productRows.length > 0) {
        return {
          products: productRows.map(mapProductRow),
          lookbookTiles: (tileRows || []).map((t) => ({
            id: t.id,
            src: t.src,
            alt: t.alt,
            label: t.label,
            tag: t.tag,
            productId: t.product_id
          }))
        };
      }
    } catch {
      // Fallback to SQLite/embedded seed below
    }
  }

  const db = getDb();
  const productRows = db.prepare('SELECT * FROM products ORDER BY sort_order ASC').all();
  const tileRows = db.prepare('SELECT * FROM lookbook_tiles ORDER BY sort_order ASC').all();

  return {
    products: productRows.map(mapProductRow),
    lookbookTiles: tileRows.map((t) => ({
      id: t.id,
      src: t.src,
      alt: t.alt,
      label: t.label,
      tag: t.tag,
      productId: t.product_id
    }))
  };
}

export async function getProductsFiltered({ category, q } = {}) {
  const { products } = await getStorefrontCatalog();
  let rows = products;

  if (category && category !== 'All') {
    rows = rows.filter((p) => p.category.toLowerCase() === String(category).toLowerCase());
  }
  if (q && String(q).trim()) {
    const term = String(q).trim().toLowerCase();
    rows = rows.filter(
      (p) =>
        p.title.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term) ||
        p.color.toLowerCase().includes(term) ||
        p.sku.toLowerCase().includes(term)
    );
  }
  return rows;
}

export async function getProductByIdOrSku(idOrSku) {
  const { products } = await getStorefrontCatalog();
  const found = products.find((p) => p.id === idOrSku || p.sku === idOrSku);
  if (found) return found;
  const fallback = PRODUCTS_SEED.find((p) => p.id === idOrSku || p.sku === idOrSku);
  return fallback || null;
}

export async function resolveOrderItems(rawItems) {
  const { products } = await getStorefrontCatalog();
  const productMap = new Map(products.map((p) => [p.id, p]));
  const ALLOWED_SIZES = new Set(['XS', 'S', 'M', 'L', 'XL']);

  const resolvedItems = [];
  let subtotalEgp = 0;

  for (const rawItem of rawItems) {
    const prod = productMap.get(String(rawItem.id || ''));
    if (!prod) {
      const err = new Error(`Unknown product in bag: ${rawItem.id}`);
      err.status = 400;
      throw err;
    }
    const size = String(rawItem.size || 'M').toUpperCase();
    if (!ALLOWED_SIZES.has(size)) {
      const err = new Error(`Invalid size: ${size}`);
      err.status = 400;
      throw err;
    }
    const qty = Math.max(1, Math.min(10, parseInt(rawItem.qty, 10) || 1));
    subtotalEgp += prod.priceEgp * qty;

    resolvedItems.push({
      productId: prod.id,
      sku: prod.sku,
      title: prod.title,
      size,
      qty,
      unitPriceEgp: prod.priceEgp,
      image: prod.primaryImg
    });
  }

  return { resolvedItems, subtotalEgp };
}

export async function createStoreOrder(orderData, resolvedItems) {
  const cfg = getSupabaseConfig();
  if (cfg) {
    try {
      const created = await supabaseRpc(cfg, 'svs_create_order', {
        p_order: orderData,
        p_items: resolvedItems
      });
      if (created) return created;
    } catch (err) {
      if (err.status && err.status < 500) throw err;
    }
  }

  const db = getDb();
  db.exec('BEGIN');
  try {
    const insertOrder = db.prepare(`
      INSERT INTO orders (
        order_number, customer_name, customer_phone, customer_email,
        governorate, street_address, payment_method, order_note,
        subtotal_egp, shipping_egp, total_egp, eta_label, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed')
    `);

    const info = insertOrder.run(
      orderData.orderNumber,
      orderData.customerName,
      orderData.customerPhone,
      orderData.customerEmail || null,
      orderData.governorate,
      orderData.streetAddress,
      orderData.paymentMethod,
      orderData.orderNote || null,
      orderData.subtotalEgp,
      orderData.shippingEgp,
      orderData.totalEgp,
      orderData.eta
    );

    const orderId = Number(info.lastInsertRowid);
    const insertItem = db.prepare(`
      INSERT INTO order_items (
        order_id, product_id, sku, title, size, qty, unit_price_egp, image
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const line of resolvedItems) {
      insertItem.run(
        orderId,
        line.productId,
        line.sku,
        line.title,
        line.size,
        line.qty,
        line.unitPriceEgp,
        line.image
      );
    }

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return {
    orderNumber: orderData.orderNumber,
    customerName: orderData.customerName,
    customerPhone: orderData.customerPhone,
    customerEmail: orderData.customerEmail || null,
    governorate: orderData.governorate,
    streetAddress: orderData.streetAddress,
    paymentMethod: orderData.paymentMethod,
    orderNote: orderData.orderNote || null,
    subtotalEgp: orderData.subtotalEgp,
    shippingEgp: orderData.shippingEgp,
    totalEgp: orderData.totalEgp,
    eta: orderData.eta,
    status: 'confirmed',
    items: resolvedItems
  };
}

export async function getStoreOrder(orderNumber) {
  const code = String(orderNumber || '').trim().toUpperCase();
  const cfg = getSupabaseConfig();
  if (cfg) {
    try {
      const order = await supabaseRpc(cfg, 'svs_get_order', { p_order_number: code });
      if (order) return order;
    } catch {
      // Fall back to local store lookup below
    }
  }

  const db = getDb();
  const orderRow = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(code);
  if (!orderRow) return null;

  const itemRows = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(orderRow.id);
  return {
    orderNumber: orderRow.order_number,
    customerName: orderRow.customer_name,
    customerPhone: orderRow.customer_phone,
    customerEmail: orderRow.customer_email,
    governorate: orderRow.governorate,
    streetAddress: orderRow.street_address,
    paymentMethod: orderRow.payment_method,
    orderNote: orderRow.order_note,
    subtotalEgp: orderRow.subtotal_egp,
    shippingEgp: orderRow.shipping_egp,
    totalEgp: orderRow.total_egp,
    eta: orderRow.eta_label,
    status: orderRow.status,
    createdAt: orderRow.created_at,
    items: itemRows.map((i) => ({
      productId: i.product_id,
      sku: i.sku,
      title: i.title,
      size: i.size,
      qty: i.qty,
      unitPriceEgp: i.unit_price_egp,
      image: i.image
    }))
  };
}

export async function addNewsletterSubscriber(email) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cfg = getSupabaseConfig();
  if (cfg) {
    try {
      await supabaseRpc(cfg, 'svs_subscribe_newsletter', { p_email: cleanEmail });
      return;
    } catch {
      // Fallback below
    }
  }

  const db = getDb();
  db.prepare(`
    INSERT INTO newsletter_subscribers (email) VALUES (?)
    ON CONFLICT(email) DO NOTHING
  `).run(cleanEmail);
}

export async function addStudioInquiry({ reference, name, email, showroom, message }) {
  const cfg = getSupabaseConfig();
  if (cfg) {
    try {
      await supabaseRpc(cfg, 'svs_create_inquiry', {
        p_reference: reference,
        p_name: name,
        p_email: email,
        p_showroom: showroom,
        p_message: message
      });
      return;
    } catch {
      // Fallback below
    }
  }

  const db = getDb();
  db.prepare(`
    INSERT INTO studio_inquiries (reference, name, email, showroom, message)
    VALUES (?, ?, ?, ?, ?)
  `).run(reference, name, email, showroom, message);
}

export async function getAdminOverview() {
  const cfg = getSupabaseConfig();
  if (cfg) {
    try {
      const overview = await supabaseRpc(cfg, 'svs_admin_overview', {});
      if (overview) {
        return {
          storage: 'supabase',
          ...overview
        };
      }
    } catch {
      // Fallback below
    }
  }

  return sqliteAdminOverview(getDb());
}

export async function updateOrderStatus(orderNumber, status) {
  const code = String(orderNumber || '').trim().toUpperCase();
  const cleanStatus = String(status || '').trim().toLowerCase();

  const cfg = getSupabaseConfig();
  if (cfg) {
    try {
      const updated = await supabaseRpc(cfg, 'svs_admin_update_order_status', {
        p_order_number: code,
        p_status: cleanStatus
      });
      if (updated) return updated;
    } catch {
      // Fallback below
    }
  }

  const db = getDb();
  const info = db.prepare('UPDATE orders SET status = ? WHERE order_number = ?').run(cleanStatus, code);
  if (!info || info.changes === 0) return null;
  return getStoreOrder(code);
}

export async function markOrderPaid(orderNumber, txId) {
  const code = String(orderNumber || '').trim().toUpperCase();
  const cleanTx = String(txId || 'verified').trim();

  const cfg = getSupabaseConfig();
  if (cfg) {
    try {
      const res = await supabaseRpc(cfg, 'svs_mark_order_paid', {
        p_order_number: code,
        p_tx_id: cleanTx
      });
      if (res) return res;
    } catch {
      // Fallback below
    }
  }

  const existing = await getStoreOrder(code);
  if (!existing) return null;
  if (existing.paymentMethod === 'card_paid') {
    return { alreadyPaid: true, order: existing };
  }

  const db = getDb();
  const info = db
    .prepare('UPDATE orders SET payment_method = ?, status = ? WHERE order_number = ?')
    .run('card_paid', 'confirmed', code);
  if (!info || info.changes === 0) return null;

  const updated = await getStoreOrder(code);
  return { alreadyPaid: false, order: updated };
}
