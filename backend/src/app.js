import express from 'express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { env } from './env.js';
import { errorHandler } from './middleware/errors.js';
import { adminRouter } from './routes/admin.js';
import { enquiryRouter } from './routes/enquiries.js';
import { paymentsRouter } from './routes/payments.js';
import { publicRouter } from './routes/public.js';
import { authRouter, shopRouter } from './routes/shop.js';
import { cached } from './services/redis.js';

export const app = express();
app.set('trust proxy', 'loopback'); // nginx and the Next dev proxy run on this host
app.disable('x-powered-by');
app.use(helmet());
// One line per request, so you can see what the site is calling. Query strings are left out.
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => console.log(`${req.method} ${req.originalUrl.split('?')[0]} ${res.statusCode} ${Date.now() - start}ms`));
  next();
});
app.use('/api/payments', paymentsRouter);
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

app.get('/api/health', (_req, res) => res.json({ ok: true, env: env.isProd ? 'production' : 'development' }));
app.use('/api/public', cached, publicRouter);
app.use('/api/auth', authRouter);
app.use('/api/shop', shopRouter);
app.use('/api/enquiries', enquiryRouter);
app.use('/api/admin', adminRouter);
app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));
app.use(errorHandler);
