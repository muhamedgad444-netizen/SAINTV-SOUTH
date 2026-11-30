import { Router } from 'express';
import crypto from 'node:crypto';
import { getDb, mapProductRow } from '../db.js';
import {
  BRAND_META,
  CURRENCIES,
  GOVERNORATES,
  ATELIER_PILLARS,
  SIZE_GUIDE
} from '../seedData.js';

let emitMetric = null;
import('@vercel/functions')
  .then((mod) => {
    if (typeof mod.metric === 'function') emitMetric = mod.metric;
  })
  .catch(() => {});

const router = Router();
const ALLOWED_SIZES = new Set(['XS', 'S', 'M', 'L', 'XL']);
const ALLOWED_PAYMENTS = new Set(['cod', 'instapay', 'card']);

router.get('/health', (_req, res) => {
  const db = getDb();
  const { cnt } = db.prepare('SELECT COUNT(*) AS cnt FROM products').get();
  res.json({
    status: 'ok',
    service: 'saintv-and-south-cairo-api',
    productCount: cnt
  });
});

router.get('/storefront', (_req, res) => {
  const db = getDb();
  const productRows = db.prepare('SELECT * FROM products ORDER BY sort_order ASC').all();
  const tileRows = db.prepare('SELECT * FROM lookbook_tiles ORDER BY sort_order ASC').all();

  res.json({
    brand: BRAND_META,
    currencies: CURRENCIES,
    governorates: GOVERNORATES,
    atelierPillars: ATELIER_PILLARS,
    sizeGuide: SIZE_GUIDE,
    products: productRows.map(mapProductRow),
    lookbookTiles: tileRows.map((t) => ({
      id: t.id,
      src: t.src,
      alt: t.alt,
      label: t.label,
      tag: t.tag,
      productId: t.product_id
    }))
  });
});

router.get('/products', (req, res) => {
  const db = getDb();
  const { category, q } = req.query;
  let rows = db.prepare('SELECT * FROM products ORDER BY sort_order ASC').all().map(mapProductRow);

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

  res.json({ products: rows });
});

router.get('/products/:id', (req, res) => {
  const db = getDb();
  const row = db
    .prepare('SELECT * FROM products WHERE id = ? OR sku = ?')
    .get(req.params.id, req.params.id);

  if (!row) {
    return res.status(404).json({ error: 'Product not found.' });
  }

  res.json({ product: mapProductRow(row) });
});

router.post('/orders', (req, res) => {
  const startedAt = performance.now();
  const {
    customerName,
    customerPhone,
    customerEmail,
    governorate,
    streetAddress,
    paymentMethod,
    orderNote,
    items
  } = req.body || {};

  const cleanName = String(customerName || '').trim();
  const cleanPhone = String(customerPhone || '').trim();
  const cleanEmail = String(customerEmail || '').trim();
  const cleanGov = String(governorate || '').trim();
  const cleanAddr = String(streetAddress || '').trim();
  const cleanPay = String(paymentMethod || 'cod').trim().toLowerCase();
  const cleanNote = String(orderNote || '').trim().slice(0, 500);

  if (cleanName.length < 2) {
    return res.status(400).json({ error: 'Please provide your full name.' });
  }
  if (!/^[+\d\s()-]{8,20}$/.test(cleanPhone)) {
    return res.status(400).json({ error: 'Please enter a valid Egyptian or international phone number.' });
  }
  if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (cleanAddr.length < 5) {
    return res.status(400).json({ error: 'Please enter your building, street, and district address.' });
  }
  if (!ALLOWED_PAYMENTS.has(cleanPay)) {
    return res.status(400).json({ error: 'Invalid payment method selected.' });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Your bag is empty.' });
  }

  const govEntry = GOVERNORATES.find((g) => g.name === cleanGov) || GOVERNORATES[0];
  const db = getDb();
  const getProductStmt = db.prepare('SELECT * FROM products WHERE id = ?');

  const resolvedItems = [];
  let subtotalEgp = 0;

  for (const rawItem of items) {
    const prodRow = getProductStmt.get(String(rawItem.id || ''));
    if (!prodRow) {
      return res.status(400).json({ error: `Unknown product in bag: ${rawItem.id}` });
    }
    const size = String(rawItem.size || 'M').toUpperCase();
    if (!ALLOWED_SIZES.has(size)) {
      return res.status(400).json({ error: `Invalid size: ${size}` });
    }
    const qty = Math.max(1, Math.min(10, parseInt(rawItem.qty, 10) || 1));
    subtotalEgp += prodRow.price_egp * qty;

    resolvedItems.push({
      productId: prodRow.id,
      sku: prodRow.sku,
      title: prodRow.title,
      size,
      qty,
      unitPriceEgp: prodRow.price_egp,
      image: prodRow.primary_img
    });
  }

  const isInternational = govEntry.name.toLowerCase().includes('international');
  const shippingEgp =
    !isInternational && subtotalEgp >= BRAND_META.freeShippingThresholdEgp
      ? 0
      : govEntry.shippingEgp;
  const totalEgp = subtotalEgp + shippingEgp;

  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  const stamp = String(Date.now()).slice(-4);
  const orderNumber = `SVS-CAI-${stamp}${suffix}`;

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
      orderNumber,
      cleanName,
      cleanPhone,
      cleanEmail || null,
      govEntry.name,
      cleanAddr,
      cleanPay,
      cleanNote || null,
      subtotalEgp,
      shippingEgp,
      totalEgp,
      govEntry.eta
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

    if (emitMetric) {
      emitMetric('orders.created', 1, { outcome: 'success', payment_method: cleanPay });
      emitMetric('orders.duration_ms', performance.now() - startedAt, { outcome: 'success' });
    }

    return res.status(201).json({
      order: {
        orderNumber,
        customerName: cleanName,
        governorate: govEntry.name,
        paymentMethod: cleanPay,
        subtotalEgp,
        shippingEgp,
        totalEgp,
        eta: govEntry.eta,
        status: 'confirmed',
        items: resolvedItems
      }
    });
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
});

router.get('/orders/:orderNumber', (req, res) => {
  const code = String(req.params.orderNumber || '').trim().toUpperCase();
  const db = getDb();
  const orderRow = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(code);

  if (!orderRow) {
    return res.status(404).json({ error: `No order found with reference ${code}.` });
  }

  const itemRows = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(orderRow.id);

  return res.json({
    order: {
      orderNumber: orderRow.order_number,
      customerName: orderRow.customer_name,
      governorate: orderRow.governorate,
      paymentMethod: orderRow.payment_method,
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
    }
  });
});

router.post('/newsletter', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  const db = getDb();
  db.prepare(`
    INSERT INTO newsletter_subscribers (email) VALUES (?)
    ON CONFLICT(email) DO NOTHING
  `).run(email);

  return res.status(201).json({
    ok: true,
    message: 'Registered for SAINTV&SOUTH Cairo Archive 04 private drop access.'
  });
});

router.post('/inquiries', (req, res) => {
  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim();
  const showroom = String(req.body?.showroom || 'Cairo Flagship Studio').trim();
  const message = String(req.body?.message || '').trim();

  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 5) {
    return res.status(400).json({ error: 'Please complete your name, valid email, and inquiry details.' });
  }

  const reference = `INQ-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const db = getDb();
  db.prepare(`
    INSERT INTO studio_inquiries (reference, name, email, showroom, message)
    VALUES (?, ?, ?, ?, ?)
  `).run(reference, name, email, showroom, message.slice(0, 1000));

  return res.status(201).json({
    ok: true,
    reference,
    message: `Showroom request (${reference}) logged for ${showroom}.`
  });
});

export default router;
