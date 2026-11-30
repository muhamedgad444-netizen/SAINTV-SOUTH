const RESEND_API_URL = 'https://api.resend.com/emails';
const EMAIL_TIMEOUT_MS = 4000;

function getMailerConfig() {
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  const from = (process.env.RESEND_FROM_EMAIL || 'SAINTV & SOUTH <onboarding@resend.dev>').trim();
  const notifyEmail = (process.env.ORDER_NOTIFY_EMAIL || 'muhamedgad444@gmail.com').trim();
  const storeUrl = (process.env.PUBLIC_STORE_URL || 'https://saintv-south.vercel.app').replace(/\/$/, '');
  return { apiKey, from, notifyEmail, storeUrl };
}

export function isEmailConfigured() {
  return Boolean((process.env.RESEND_API_KEY || '').trim());
}

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatEgp(amount) {
  return `EGP ${Number(amount || 0).toLocaleString('en-US')}`;
}

async function sendResendEmail({ to, subject, html, replyTo }) {
  const cfg = getMailerConfig();
  if (!cfg.apiKey || !to) {
    return { ok: false, reason: 'missing_config_or_recipient' };
  }

  try {
    const payload = {
      from: cfg.from,
      to: Array.isArray(to) ? to : [to],
      subject,
      html
    };
    if (replyTo) {
      payload.reply_to = replyTo;
    }

    const res = await fetch(RESEND_API_URL, {
      method: 'POST',
      signal: AbortSignal.timeout(EMAIL_TIMEOUT_MS),
      headers: {
        Authorization: `Bearer ${cfg.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, reason: data?.message || `HTTP ${res.status}` };
    }
    return { ok: true, id: data?.id };
  } catch (err) {
    return { ok: false, reason: err?.message || 'network_error' };
  }
}

function resolveImageUrl(imagePath, storeUrl) {
  const raw = String(imagePath || '').trim();
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw)) return raw;
  return `${storeUrl}${raw.startsWith('/') ? '' : '/'}${raw}`;
}

function buildItemsTableHtml(items = [], storeUrl = 'https://saintv-south.vercel.app') {
  if (!Array.isArray(items) || items.length === 0) return '';

  const rows = items
    .map((it) => {
      const imgUrl = resolveImageUrl(it.image, storeUrl);
      const lineTotal = formatEgp(Number(it.unitPriceEgp || 0) * Number(it.qty || 1));
      const thumbHtml = imgUrl
        ? `<td width="68" valign="middle" style="padding:12px 12px 12px 0;border-bottom:1px solid #ececea;">
            <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(it.title)}" width="56" height="74" style="display:block;width:56px;height:74px;object-fit:contain;background:#ffffff;border:1px solid #ececea;border-radius:2px;" />
          </td>`
        : '';

      const metaParts = [`Size: ${it.size}`, `Qty: ${it.qty}`];
      if (it.sku) metaParts.push(it.sku);

      return `
      <tr>
        ${thumbHtml}
        <td valign="middle" style="padding:12px 10px 12px 0;border-bottom:1px solid #ececea;">
          <div style="font-size:13px;font-weight:600;line-height:1.35;color:#111111;">
            ${escapeHtml(it.title)}
          </div>
          <div style="margin-top:4px;font-size:11.5px;color:#6b6b68;">
            ${escapeHtml(metaParts.join(' · '))}
          </div>
        </td>
        <td valign="middle" align="right" style="padding:12px 0;border-bottom:1px solid #ececea;font-size:13px;font-weight:600;color:#111111;white-space:nowrap;">
          ${lineTotal}
        </td>
      </tr>`;
    })
    .join('');

  return `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="width:100%;border-collapse:collapse;margin:16px 0;">${rows}</table>`;
}

function buildTotalsTableHtml(order) {
  const shippingLabel =
    Number(order.shippingEgp || 0) === 0 ? 'Complimentary' : formatEgp(order.shippingEgp);

  return `
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="width:100%;border-collapse:collapse;margin-top:4px;font-size:13px;color:#333330;">
      <tr>
        <td style="padding:5px 0;">Subtotal</td>
        <td align="right" style="padding:5px 0;white-space:nowrap;">${formatEgp(order.subtotalEgp)}</td>
      </tr>
      <tr>
        <td style="padding:5px 0 10px;">Courier</td>
        <td align="right" style="padding:5px 0 10px;white-space:nowrap;">${shippingLabel}</td>
      </tr>
      <tr>
        <td style="padding:10px 0 0;border-top:1px solid #ececea;font-size:14px;font-weight:700;color:#0a0a0a;">Total</td>
        <td align="right" style="padding:10px 0 0;border-top:1px solid #ececea;font-size:14px;font-weight:700;color:#0a0a0a;white-space:nowrap;">${formatEgp(order.totalEgp)}</td>
      </tr>
    </table>`;
}

function wrapEditorialShell({ kicker, title, bodyHtml, storeUrl }) {
  return `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:32px 16px;background:#f7f7f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Helvetica,Arial,sans-serif;color:#111111;">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e5e5e2;padding:32px 28px;">
      <div style="text-align:center;letter-spacing:0.24em;font-weight:900;font-size:15px;padding-bottom:20px;border-bottom:1px solid #ececea;">
        SAINTV &nbsp;&#10022;&nbsp; SOUTH
      </div>
      <p style="margin:22px 0 6px;font-size:10px;letter-spacing:0.14em;text-transform:uppercase;color:#6b6b68;">
        ${escapeHtml(kicker)}
      </p>
      <h1 style="margin:0 0 18px;font-size:21px;font-weight:600;line-height:1.25;color:#0a0a0a;">
        ${escapeHtml(title)}
      </h1>
      ${bodyHtml}
      <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="width:100%;border-collapse:collapse;margin-top:26px;border-top:1px solid #ececea;">
        <tr>
          <td style="padding-top:18px;font-size:11px;color:#6b6b68;">SAINTV &amp; SOUTH · CAIRO STUDIO</td>
          <td align="right" style="padding-top:18px;font-size:11px;">
            <a href="${escapeHtml(storeUrl)}" style="color:#111111;text-decoration:underline;">Visit Storefront</a>
          </td>
        </tr>
      </table>
    </div>
  </body>
</html>`;
}

export async function sendNewOrderEmails(order) {
  if (!isEmailConfigured()) {
    return { enabled: false, ownerAlertSent: false, customerReceiptSent: false };
  }

  const cfg = getMailerConfig();
  const itemsHtml = buildItemsTableHtml(order.items, cfg.storeUrl);
  const totalsHtml = buildTotalsTableHtml(order);

  const ownerBody = `
    <p style="margin:0 0 14px;font-size:13px;line-height:1.6;color:#333330;">
      A new order has been placed on <strong>SAINTV &amp; SOUTH</strong>.
    </p>
    <div style="background:#f9f9f7;border:1px solid #ececea;padding:14px 16px;font-size:12.5px;line-height:1.65;">
      <div><strong>Order Reference:</strong> ${escapeHtml(order.orderNumber)}</div>
      <div><strong>Customer:</strong> ${escapeHtml(order.customerName)}</div>
      <div><strong>Phone:</strong> ${escapeHtml(order.customerPhone || 'N/A')}</div>
      ${order.customerEmail ? `<div><strong>Email:</strong> ${escapeHtml(order.customerEmail)}</div>` : ''}
      <div><strong>Governorate:</strong> ${escapeHtml(order.governorate)} (${escapeHtml(order.eta)})</div>
      <div><strong>Address:</strong> ${escapeHtml(order.streetAddress || 'N/A')}</div>
      <div><strong>Payment Method:</strong> ${escapeHtml(String(order.paymentMethod || 'cod').toUpperCase())}</div>
      ${order.orderNote ? `<div><strong>Note:</strong> ${escapeHtml(order.orderNote)}</div>` : ''}
    </div>
    ${itemsHtml}
    ${totalsHtml}
    <p style="margin:22px 0 0;">
      <a href="${escapeHtml(cfg.storeUrl)}" style="display:inline-block;background:#0a0a0a;color:#ffffff;text-decoration:none;font-size:12px;font-weight:600;padding:11px 20px;">
        Open Studio Admin Console
      </a>
    </p>`;

  const ownerPromise = sendResendEmail({
    to: cfg.notifyEmail,
    subject: `[SAINTV & SOUTH] New Order ${order.orderNumber} — ${formatEgp(order.totalEgp)}`,
    html: wrapEditorialShell({
      kicker: 'NEW STUDIO ORDER DISPATCH',
      title: `Order ${order.orderNumber}`,
      bodyHtml: ownerBody,
      storeUrl: cfg.storeUrl
    }),
    replyTo: order.customerEmail || undefined
  });

  let customerPromise = Promise.resolve({ ok: false, reason: 'no_customer_email' });
  if (order.customerEmail) {
    const customerBody = `
      <p style="margin:0 0 14px;font-size:13px;line-height:1.65;color:#333330;">
        Thank you, ${escapeHtml(order.customerName)}. Your order is confirmed and queued for dispatch from our Cairo studio.
      </p>
      <div style="background:#f9f9f7;border:1px solid #ececea;padding:14px 16px;font-size:12.5px;line-height:1.65;">
        <div><strong>Tracking Reference:</strong> ${escapeHtml(order.orderNumber)}</div>
        <div><strong>Status:</strong> ${escapeHtml(String(order.status || 'confirmed').toUpperCase())}</div>
        <div><strong>Destination:</strong> ${escapeHtml(order.governorate)}</div>
        <div><strong>Estimated Delivery:</strong> ${escapeHtml(order.eta)}</div>
        <div><strong>Payment:</strong> ${escapeHtml(String(order.paymentMethod || 'cod').toUpperCase())}</div>
      </div>
      ${itemsHtml}
      ${totalsHtml}
      <p style="margin:22px 0 0;">
        <a href="${escapeHtml(cfg.storeUrl)}" style="display:inline-block;background:#0a0a0a;color:#ffffff;text-decoration:none;font-size:12px;font-weight:600;padding:11px 20px;">
          Track Order ${escapeHtml(order.orderNumber)}
        </a>
      </p>`;

    customerPromise = sendResendEmail({
      to: order.customerEmail,
      subject: `Order Confirmed — ${order.orderNumber} | SAINTV & SOUTH`,
      html: wrapEditorialShell({
        kicker: 'CAIRO ATELIER RECEIPT',
        title: `Confirmed · ${order.orderNumber}`,
        bodyHtml: customerBody,
        storeUrl: cfg.storeUrl
      })
    });
  }

  const [ownerRes, customerRes] = await Promise.all([ownerPromise, customerPromise]);
  return {
    enabled: true,
    ownerAlertSent: ownerRes.ok,
    customerReceiptSent: customerRes.ok
  };
}

export async function sendOrderStatusUpdateEmail(order) {
  if (!isEmailConfigured() || !order?.customerEmail) {
    return { sent: false };
  }
  const cfg = getMailerConfig();
  const statusLabel = String(order.status || '').toUpperCase();
  const itemsHtml =
    Array.isArray(order.items) && order.items.length > 0
      ? buildItemsTableHtml(order.items, cfg.storeUrl)
      : '';

  const bodyHtml = `
    <p style="margin:0 0 14px;font-size:13px;line-height:1.65;color:#333330;">
      Your <strong>SAINTV &amp; SOUTH</strong> order <strong>${escapeHtml(order.orderNumber)}</strong> has been updated.
    </p>
    <div style="background:#f9f9f7;border:1px solid #ececea;padding:14px 16px;font-size:12.5px;line-height:1.65;">
      <div><strong>Current Stage:</strong> ${escapeHtml(statusLabel)}</div>
      <div><strong>Destination:</strong> ${escapeHtml(order.governorate)}</div>
      <div><strong>Courier Window:</strong> ${escapeHtml(order.eta)}</div>
    </div>
    ${itemsHtml}
    <p style="margin:22px 0 0;">
      <a href="${escapeHtml(cfg.storeUrl)}" style="display:inline-block;background:#0a0a0a;color:#ffffff;text-decoration:none;font-size:12px;font-weight:600;padding:11px 20px;">
        Track Order Status
      </a>
    </p>`;

  const res = await sendResendEmail({
    to: order.customerEmail,
    subject: `Order Update (${statusLabel}) — ${order.orderNumber} | SAINTV & SOUTH`,
    html: wrapEditorialShell({
      kicker: 'COURIER DISPATCH UPDATE',
      title: `${order.orderNumber} is now ${statusLabel}`,
      bodyHtml,
      storeUrl: cfg.storeUrl
    })
  });
  return { sent: res.ok };
}

export async function sendInquiryAlertEmail({ reference, name, email, showroom, message }) {
  if (!isEmailConfigured()) return { sent: false };
  const cfg = getMailerConfig();
  const bodyHtml = `
    <div style="background:#f9f9f7;border:1px solid #ececea;padding:14px 16px;font-size:12.5px;line-height:1.65;">
      <div><strong>Reference:</strong> ${escapeHtml(reference)}</div>
      <div><strong>Showroom:</strong> ${escapeHtml(showroom)}</div>
      <div><strong>Client:</strong> ${escapeHtml(name)} (${escapeHtml(email)})</div>
    </div>
    <p style="margin:16px 0 0;font-size:13px;line-height:1.65;color:#111111;">
      ${escapeHtml(message)}
    </p>`;

  const res = await sendResendEmail({
    to: cfg.notifyEmail,
    subject: `[SAINTV & SOUTH] Showroom Inquiry ${reference} — ${showroom}`,
    html: wrapEditorialShell({
      kicker: 'PRIVATE SHOWROOM REQUEST',
      title: `Inquiry ${reference}`,
      bodyHtml,
      storeUrl: cfg.storeUrl
    }),
    replyTo: email
  });
  return { sent: res.ok };
}
