import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { PRODUCTS_SEED, LOOKBOOK_TILES_SEED } from './seedData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

let dbInstance = null;

function createMemoryStore() {
  const state = {
    products: PRODUCTS_SEED.map((p, idx) => ({
      id: p.id,
      sku: p.sku,
      title: p.title,
      category: p.category,
      color: p.color,
      color_hex: p.colorHex,
      price_egp: p.priceEgp,
      gsm: p.gsm,
      badge: p.badge,
      origin: p.origin,
      silhouette: p.silhouette,
      model_spec: p.modelSpec,
      stock_status: p.stockStatus,
      paired_with_id: p.pairedWithId,
      siblings_json: JSON.stringify(p.siblings),
      description: p.description,
      details_json: JSON.stringify(p.detailsList),
      care_copy: p.careCopy,
      primary_img: p.primaryImg,
      hover_img: p.hoverImg,
      gallery_json: JSON.stringify(p.gallery),
      sort_order: idx
    })),
    lookbook_tiles: LOOKBOOK_TILES_SEED.map((t, idx) => ({
      id: idx + 1,
      src: t.src,
      alt: t.alt,
      label: t.label,
      tag: t.tag,
      product_id: t.productId,
      sort_order: idx
    })),
    orders: [],
    order_items: [],
    newsletter_subscribers: new Set(),
    studio_inquiries: []
  };

  return {
    exec() {},
    prepare(sql) {
      const norm = sql.replace(/\s+/g, ' ').trim();
      return {
        get(...args) {
          if (norm.includes('COUNT(*) AS cnt FROM products')) {
            return { cnt: state.products.length };
          }
          if (norm.includes('FROM products WHERE id = ? OR sku = ?')) {
            return state.products.find((p) => p.id === args[0] || p.sku === args[1]) || undefined;
          }
          if (norm.includes('FROM products WHERE id = ?')) {
            return state.products.find((p) => p.id === args[0]) || undefined;
          }
          if (norm.includes('FROM orders WHERE order_number = ?')) {
            return state.orders.find((o) => o.order_number === args[0]) || undefined;
          }
          return undefined;
        },
        all(...args) {
          if (norm.includes('FROM products ORDER BY sort_order ASC')) {
            return [...state.products].sort((a, b) => a.sort_order - b.sort_order);
          }
          if (norm.includes('FROM lookbook_tiles ORDER BY sort_order ASC')) {
            return [...state.lookbook_tiles].sort((a, b) => a.sort_order - b.sort_order);
          }
          if (norm.includes('FROM order_items WHERE order_id = ?')) {
            return state.order_items.filter((i) => i.order_id === args[0]);
          }
          if (norm.includes('FROM orders ORDER BY')) {
            return [...state.orders].sort((a, b) => b.id - a.id);
          }
          if (norm.includes('FROM newsletter_subscribers ORDER BY')) {
            return [...state.newsletter_subscribers].map((email, idx) => ({
              id: idx + 1,
              email,
              created_at: new Date().toISOString()
            })).reverse();
          }
          if (norm.includes('FROM studio_inquiries ORDER BY')) {
            return [...state.studio_inquiries].sort((a, b) => b.id - a.id);
          }
          return [];
        },
        run(...args) {
          if (norm.startsWith('UPDATE orders SET payment_method =')) {
            const target = state.orders.find((o) => o.order_number === args[args.length - 1]);
            if (!target) return { changes: 0 };
            target.payment_method = args[0];
            if (args.length >= 3) {
              target.status = args[1];
            }
            return { changes: 1 };
          }
          if (norm.startsWith('UPDATE orders SET status = ? WHERE order_number = ?')) {
            const target = state.orders.find((o) => o.order_number === args[1]);
            if (!target) return { changes: 0 };
            target.status = args[0];
            return { changes: 1 };
          }
          if (norm.startsWith('INSERT INTO orders')) {
            const id = state.orders.length + 1;
            state.orders.push({
              id,
              order_number: args[0],
              customer_name: args[1],
              customer_phone: args[2],
              customer_email: args[3],
              governorate: args[4],
              street_address: args[5],
              payment_method: args[6],
              order_note: args[7],
              subtotal_egp: args[8],
              shipping_egp: args[9],
              total_egp: args[10],
              eta_label: args[11],
              status: 'confirmed',
              created_at: new Date().toISOString()
            });
            return { lastInsertRowid: id };
          }
          if (norm.startsWith('INSERT INTO order_items')) {
            state.order_items.push({
              id: state.order_items.length + 1,
              order_id: args[0],
              product_id: args[1],
              sku: args[2],
              title: args[3],
              size: args[4],
              qty: args[5],
              unit_price_egp: args[6],
              image: args[7]
            });
            return { lastInsertRowid: state.order_items.length };
          }
          if (norm.startsWith('INSERT INTO newsletter_subscribers')) {
            state.newsletter_subscribers.add(args[0]);
            return { lastInsertRowid: state.newsletter_subscribers.size };
          }
          if (norm.startsWith('INSERT INTO studio_inquiries')) {
            state.studio_inquiries.push({
              id: state.studio_inquiries.length + 1,
              reference: args[0],
              name: args[1],
              email: args[2],
              showroom: args[3],
              message: args[4],
              created_at: new Date().toISOString()
            });
            return { lastInsertRowid: state.studio_inquiries.length };
          }
          return { lastInsertRowid: 0 };
        }
      };
    }
  };
}

export function getDb() {
  if (dbInstance) return dbInstance;

  try {
    const { DatabaseSync } = require('node:sqlite');
    const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
    const defaultDbPath = isServerless
      ? path.join(os.tmpdir(), 'saintv_south.sqlite')
      : './data/saintv_south.sqlite';
    const configuredPath = process.env.DB_PATH || defaultDbPath;
    const resolvedPath = path.isAbsolute(configuredPath)
      ? configuredPath
      : path.resolve(__dirname, '..', configuredPath);

    fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });

    const db = new DatabaseSync(resolvedPath);
    db.exec('PRAGMA journal_mode = WAL;');
    db.exec('PRAGMA foreign_keys = ON;');

    db.exec(`
      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        sku TEXT NOT NULL UNIQUE,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        color TEXT NOT NULL,
        color_hex TEXT NOT NULL,
        price_egp INTEGER NOT NULL,
        gsm TEXT NOT NULL,
        badge TEXT,
        origin TEXT NOT NULL,
        silhouette TEXT NOT NULL,
        model_spec TEXT NOT NULL,
        stock_status TEXT NOT NULL,
        paired_with_id TEXT,
        siblings_json TEXT NOT NULL,
        description TEXT NOT NULL,
        details_json TEXT NOT NULL,
        care_copy TEXT NOT NULL,
        primary_img TEXT NOT NULL,
        hover_img TEXT NOT NULL,
        gallery_json TEXT NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS lookbook_tiles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        src TEXT NOT NULL,
        alt TEXT NOT NULL,
        label TEXT NOT NULL,
        tag TEXT NOT NULL,
        product_id TEXT NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_number TEXT NOT NULL UNIQUE,
        customer_name TEXT NOT NULL,
        customer_phone TEXT NOT NULL,
        customer_email TEXT,
        governorate TEXT NOT NULL,
        street_address TEXT NOT NULL,
        payment_method TEXT NOT NULL,
        order_note TEXT,
        subtotal_egp INTEGER NOT NULL,
        shipping_egp INTEGER NOT NULL,
        total_egp INTEGER NOT NULL,
        eta_label TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'confirmed',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        product_id TEXT NOT NULL,
        sku TEXT NOT NULL,
        title TEXT NOT NULL,
        size TEXT NOT NULL,
        qty INTEGER NOT NULL,
        unit_price_egp INTEGER NOT NULL,
        image TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS newsletter_subscribers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL UNIQUE,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS studio_inquiries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        reference TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        showroom TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
    `);

    const countRow = db.prepare('SELECT COUNT(*) AS cnt FROM products').get();
    if (!countRow || countRow.cnt === 0) {
      seedDatabase(db);
    }

    dbInstance = db;
    return db;
  } catch {
    dbInstance = createMemoryStore();
    return dbInstance;
  }
}

export function seedDatabase(db = getDb()) {
  db.exec('DELETE FROM products;');
  const upsertProduct = db.prepare(`
    INSERT INTO products (
      id, sku, title, category, color, color_hex, price_egp, gsm, badge,
      origin, silhouette, model_spec, stock_status, paired_with_id,
      siblings_json, description, details_json, care_copy,
      primary_img, hover_img, gallery_json, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      sku = excluded.sku,
      title = excluded.title,
      category = excluded.category,
      color = excluded.color,
      color_hex = excluded.color_hex,
      price_egp = excluded.price_egp,
      gsm = excluded.gsm,
      badge = excluded.badge,
      origin = excluded.origin,
      silhouette = excluded.silhouette,
      model_spec = excluded.model_spec,
      stock_status = excluded.stock_status,
      paired_with_id = excluded.paired_with_id,
      siblings_json = excluded.siblings_json,
      description = excluded.description,
      details_json = excluded.details_json,
      care_copy = excluded.care_copy,
      primary_img = excluded.primary_img,
      hover_img = excluded.hover_img,
      gallery_json = excluded.gallery_json,
      sort_order = excluded.sort_order
  `);

  PRODUCTS_SEED.forEach((p, idx) => {
    upsertProduct.run(
      p.id,
      p.sku,
      p.title,
      p.category,
      p.color,
      p.colorHex,
      p.priceEgp,
      p.gsm,
      p.badge,
      p.origin,
      p.silhouette,
      p.modelSpec,
      p.stockStatus,
      p.pairedWithId,
      JSON.stringify(p.siblings),
      p.description,
      JSON.stringify(p.detailsList),
      p.careCopy,
      p.primaryImg,
      p.hoverImg,
      JSON.stringify(p.gallery),
      idx
    );
  });

  db.exec('DELETE FROM lookbook_tiles;');
  const insertTile = db.prepare(`
    INSERT INTO lookbook_tiles (src, alt, label, tag, product_id, sort_order)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  LOOKBOOK_TILES_SEED.forEach((t, idx) => {
    insertTile.run(t.src, t.alt, t.label, t.tag, t.productId, idx);
  });
}

export function mapProductRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    sku: row.sku,
    title: row.title,
    category: row.category,
    color: row.color,
    colorHex: row.color_hex,
    price: row.price_egp,
    priceEgp: row.price_egp,
    gsm: row.gsm,
    badge: row.badge,
    origin: row.origin,
    silhouette: row.silhouette,
    modelSpec: row.model_spec,
    stockStatus: row.stock_status,
    pairedWithId: row.paired_with_id,
    siblings: JSON.parse(row.siblings_json),
    description: row.description,
    detailsList: JSON.parse(row.details_json),
    careCopy: row.care_copy,
    primaryImg: row.primary_img,
    hoverImg: row.hover_img,
    gallery: JSON.parse(row.gallery_json)
  };
}
