import express, { Router } from 'express';
import { env } from '../env.js';
import { markPaid, validSignature } from '../services/razorpay.js';

/** Razorpay calls this directly. It needs the raw body, so it sits before express.json. */
export const paymentsRouter = Router();

paymentsRouter.post('/razorpay/webhook', express.raw({ type: '*/*', limit: '200kb' }), async (req, res) => {
  if (!Buffer.isBuffer(req.body) || !validSignature(req.body, String(req.get('x-razorpay-signature') || ''), env.razorpay.webhookSecret)) {
    return res.status(400).json({ error: 'Bad signature' });
  }
  const event = JSON.parse(req.body.toString());
  const payment = event.payload?.payment?.entity;
  if (['payment.captured', 'order.paid'].includes(event.event) && payment?.order_id) await markPaid(payment.order_id, payment.id);
  res.json({ ok: true });
});
