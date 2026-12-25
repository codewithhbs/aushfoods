import { ZodError } from 'zod';
import { OtpError } from '../services/otp.js';
import { OrderError } from '../services/orders.js';

export function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: 'Please check the highlighted fields',
      fields: Object.fromEntries(err.issues.map((i) => [i.path.join('.'), i.message])),
    });
  }
  if (err?.name === 'ValidationError' || err?.name === 'CastError') {
    return res.status(400).json({ error: err.message });
  }
  if (err?.code === 11000) return res.status(409).json({ error: 'That slug or key is already in use' });
  if (err?.name === 'MulterError' || err?.type === 'entity.parse.failed' || err?.type === 'entity.too.large') {
    return res.status(400).json({ error: err.message });
  }
  if (err instanceof OtpError || err instanceof OrderError) {
    return res.status(err.status).json({ error: err.message });
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
}
