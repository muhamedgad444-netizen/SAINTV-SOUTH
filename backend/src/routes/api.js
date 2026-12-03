import { Router } from 'express';
import crypto from 'node:crypto';
import {
  BRAND_META,
  CURRENCIES,
  GOVERNORATES,
  ATELIER_PILLARS,
  SIZE_GUIDE
} from '../seedData.js';
import {
  getHealthStatus,
  getStorefrontCatalog,
  getProductsFiltered,
  getProductByIdOrSku,
  resolveOrderItems,
  createStoreOrder,
  getStoreOrder,
  addNewsletterSubscriber,
  addStudioInquiry,
  getAdminOverview,
  updateOrderStatus,
  markOrderPaid
} from '../store.js';
import {
  isEmailConfigured,
  sendNewOrderEmails,
  sendOrderStatusUpdateEmail,
  sendInquiryAlertEmail
} from '../mailer.js';
import {
  getPaymobMode,
  isPaymobConfigured,
  createPaymobCheckoutSession,
  verifyPaymobHmac
} from '../paymob.js';

let emitMetric = null;
import('@vercel/functions')
  .then((mod) => {
    if (typeof mod.metric === 'function') emitMetric = mod.metric;
  })
  .catch(() => {});

const router = Router();
const ALLOWED_PAYMENTS = new Set(['cod', 'instapay', 'card']);
const ALLOWED_ORDER_STATUSES = new Set(['confirmed', 'packed', 'shipped', 'delivered', 'cancelled']);

const asyncRoute = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

function isAdminAuthorized(req) {
  const expected = process.env.ADMIN_PASSCODE || 'SVS-CAIRO-2026';
  const provided = String(req.headers['x-admin-passcode'] || '').trim();
  if (!provided) return false;
  const expectedDigest = crypto.createHash('sha256').update(expected).digest();
  const providedDigest = crypto.createHash('sha256').update(provided).digest();
  return crypto.timingSafeEqual(expectedDigest, providedDigest);
}

function requireAdmin(req, res, next) {
  if (!isAdminAuthorized(req)) {
    return res.status(401).json({ error: 'Invalid studio admin passcode.' });
  }
  return next();
}

router.get(
  '/health',
  asyncRoute(async (_req, res) => {
    const health = await getHealthStatus();
    res.json({
      status: 'ok',
      service: 'saintv-and-south-cairo-api',
      storage: health.storage,
      email: isEmailConfigured() ? 'resend' : 'disabled',
      paymob: getPaymobMode(),
      productCount: health.productCount
    });
  })
);

router.get(
  '/storefront',
  asyncRoute(async (_req, res) => {
    const { products, lookbookTiles } = await getStorefrontCatalog();
    res.json({
      brand: BRAND_META,
      currencies: CURRENCIES,
      governorates: GOVERNORATES,
      atelierPillars: ATELIER_PILLARS,
      sizeGuide: SIZE_GUIDE,
      products,
      lookbookTiles
    });
  })
);

router.get(
  '/products',
  asyncRoute(async (req, res) => {
    const { category, q } = req.query;
    const rows = await getProductsFiltered({ category, q });
    res.json({ products: rows });
  })
);

router.get(
  '/products/:id',
  asyncRoute(async (req, res) => {
    const product = await getProductByIdOrSku(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    return res.json({ product });
  })
);

router.post(
  '/orders',
  asyncRoute(async (req, res) => {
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
    const { resolvedItems, subtotalEgp } = await resolveOrderItems(items);

    const isInternational = govEntry.name.toLowerCase().includes('international');
    const shippingEgp =
      !isInternational && subtotalEgp >= BRAND_META.freeShippingThresholdEgp
        ? 0
        : govEntry.shippingEgp;
    const totalEgp = subtotalEgp + shippingEgp;

    const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
    const stamp = String(Date.now()).slice(-4);
    const orderNumber = `SVS-CAI-${stamp}${suffix}`;
    const usePaymob = cleanPay === 'card' && isPaymobConfigured();

    const order = await createStoreOrder(
      {
        orderNumber,
        customerName: cleanName,
        customerPhone: cleanPhone,
        customerEmail: cleanEmail || null,
        governorate: govEntry.name,
        streetAddress: cleanAddr,
        paymentMethod: usePaymob ? 'card_pending' : cleanPay,
        orderNote: cleanNote || null,
        subtotalEgp,
        shippingEgp,
        totalEgp,
        eta: govEntry.eta
      },
      resolvedItems
    );

    if (usePaymob) {
      const rawOrigin = String(req.headers.origin || '').trim();
      const originUrl =
        rawOrigin.startsWith('http://localhost') || rawOrigin.startsWith('https://')
          ? rawOrigin
          : process.env.PUBLIC_STORE_URL || 'https://saintv-south.vercel.app';

      let paymentSession;
      try {
        paymentSession = await createPaymobCheckoutSession({
          order,
          items: resolvedItems,
          originUrl
        });
      } catch (err) {
        await updateOrderStatus(orderNumber, 'cancelled').catch(() => {});
        throw err;
      }

      if (emitMetric) {
        emitMetric('orders.created', 1, { outcome: 'success', payment_method: 'card_pending' });
        emitMetric('orders.duration_ms', performance.now() - startedAt, { outcome: 'success' });
      }

      return res.status(201).json({
        order,
        payment: {
          provider: 'paymob',
          mode: getPaymobMode(),
          checkoutUrl: paymentSession.checkoutUrl,
          intentionId: paymentSession.intentionId
        }
      });
    }

    const emailStatus = await sendNewOrderEmails(order);

    if (emitMetric) {
      emitMetric('orders.created', 1, { outcome: 'success', payment_method: cleanPay });
      emitMetric('orders.duration_ms', performance.now() - startedAt, { outcome: 'success' });
      emitMetric('emails.sent', 1, { outcome: emailStatus.ownerAlertSent ? 'success' : 'skipped' });
    }

    return res.status(201).json({ order, emailStatus });
  })
);

router.post(
  '/payments/paymob/webhook',
  asyncRoute(async (req, res) => {
    const obj = req.body?.obj;
    const receivedHmac = req.query?.hmac || req.body?.hmac;

    if (!verifyPaymobHmac(obj, receivedHmac)) {
      return res.status(401).json({ error: 'Invalid Paymob HMAC signature.' });
    }

    const orderNumber = String(
      obj.order?.merchant_order_id ||
        obj.payment_key_claims?.extra?.orderNumber ||
        obj.payment_key_claims?.special_reference ||
        ''
    )
      .trim()
      .toUpperCase();

    if (orderNumber) {
      if (String(obj.success) === 'true') {
        const result = await markOrderPaid(orderNumber, String(obj.id || ''));
        if (result && !result.alreadyPaid) {
          await sendNewOrderEmails(result.order);
        }
        if (emitMetric) {
          emitMetric('payments.paymob', 1, { outcome: 'paid' });
        }
      } else if (String(obj.pending) !== 'true') {
        await updateOrderStatus(orderNumber, 'cancelled');
        if (emitMetric) {
          emitMetric('payments.paymob', 1, { outcome: 'failed' });
        }
      }
    }

    return res.json({ received: true });
  })
);

router.get(
  '/payments/paymob/return',
  asyncRoute(async (req, res) => {
    if (!verifyPaymobHmac(req.query, req.query?.hmac)) {
      return res.status(400).json({ error: 'Invalid Paymob verification signature.' });
    }

    const orderNumber = String(req.query?.svs_order || req.query?.merchant_order_id || '')
      .trim()
      .toUpperCase();

    if (String(req.query?.success) === 'true' && orderNumber) {
      const result = await markOrderPaid(orderNumber, String(req.query?.id || ''));
      if (result && !result.alreadyPaid) {
        await sendNewOrderEmails(result.order);
      }
      return res.json({ paid: true, order: result?.order || null });
    }

    if (orderNumber && String(req.query?.pending) !== 'true') {
      await updateOrderStatus(orderNumber, 'cancelled');
    }

    return res.json({ paid: false, orderNumber });
  })
);

router.get(
  '/orders/:orderNumber',
  asyncRoute(async (req, res) => {
    const code = String(req.params.orderNumber || '').trim().toUpperCase();
    const order = await getStoreOrder(code);
    if (!order) {
      return res.status(404).json({ error: `No order found with reference ${code}.` });
    }
    return res.json({ order });
  })
);

router.post(
  '/newsletter',
  asyncRoute(async (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    await addNewsletterSubscriber(email);

    return res.status(201).json({
      ok: true,
      message: 'Registered for SAINTV&SOUTH Cairo Archive 04 private drop access.'
    });
  })
);

router.post(
  '/inquiries',
  asyncRoute(async (req, res) => {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim();
    const showroom = String(req.body?.showroom || 'Cairo Flagship Studio').trim();
    const message = String(req.body?.message || '').trim();

    if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 5) {
      return res.status(400).json({ error: 'Please complete your name, valid email, and inquiry details.' });
    }

    const reference = `INQ-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const inquiryPayload = {
      reference,
      name,
      email,
      showroom,
      message: message.slice(0, 1000)
    };
    await addStudioInquiry(inquiryPayload);
    await sendInquiryAlertEmail(inquiryPayload);

    return res.status(201).json({
      ok: true,
      reference,
      message: `Showroom request (${reference}) logged for ${showroom}.`
    });
  })
);

router.get(
  '/admin/overview',
  requireAdmin,
  asyncRoute(async (_req, res) => {
    const overview = await getAdminOverview();
    res.json(overview);
  })
);

router.patch(
  '/admin/orders/:orderNumber',
  requireAdmin,
  asyncRoute(async (req, res) => {
    const code = String(req.params.orderNumber || '').trim().toUpperCase();
    const status = String(req.body?.status || '').trim().toLowerCase();

    if (!ALLOWED_ORDER_STATUSES.has(status)) {
      return res.status(400).json({ error: 'Invalid order status.' });
    }

    const order = await updateOrderStatus(code, status);
    if (!order) {
      return res.status(404).json({ error: `No order found with reference ${code}.` });
    }

    await sendOrderStatusUpdateEmail(order);

    if (emitMetric) {
      emitMetric('orders.status_updated', 1, { status });
    }

    return res.json({ order });
  })
);

export default router;
