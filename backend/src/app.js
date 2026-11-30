import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { getDb } from './db.js';
import apiRouter from './routes/api.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const NODE_ENV = process.env.NODE_ENV || 'development';
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:8765';
const SERVE_FRONTEND_DIST =
  !process.env.VERCEL && (process.env.SERVE_FRONTEND_DIST === 'true' || NODE_ENV === 'production');

// Initialize SQLite / serverless store & seed data
getDb();

const app = express();

// Baseline security headers
app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

const allowedOrigins = CORS_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean);
app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        process.env.VERCEL ||
        allowedOrigins.includes('*') ||
        allowedOrigins.includes(origin) ||
        origin.endsWith('.vercel.app')
      ) {
        return callback(null, true);
      }
      return callback(new Error('Origin not permitted by CORS'));
    }
  })
);

app.use(express.json({ limit: '64kb' }));

// Mount API routes (support both /api/* and rewritten serverless paths)
app.use('/api', apiRouter);
if (process.env.VERCEL) {
  app.use('/', apiRouter);
}

// Optional static production serving of compiled React frontend (standalone Node server)
const frontendDist = path.resolve(__dirname, '../../frontend/dist');
if (SERVE_FRONTEND_DIST && fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    return res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: 'Endpoint not found.' });
});

// Safe global error handler
app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  if (NODE_ENV !== 'production') {
    console.error('[SAINTV&SOUTH API Error]', err.message);
  }
  res.status(status).json({
    error: status === 500 ? 'Internal server error.' : err.message
  });
});

export default app;
