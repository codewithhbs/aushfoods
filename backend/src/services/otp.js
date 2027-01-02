import { createHash, randomInt, timingSafeEqual } from 'crypto';
import { env } from '../env.js';
import { OtpModel } from '../models/commerce.js';

const TTL = 5 * 60;
const COOLDOWN = 60;
const PER_HOUR = 5;
const MAX_TRIES = 5;

export class OtpError extends Error {
  constructor(message,  status = 400) { super(message);this.status = status;; }
}

const hash = (phone, code) => createHash('sha256').update(`${env.jwtSecret}:${phone}:${code}`).digest('hex');
const unavailable = () => new OtpError('Sign-in is unavailable right now. Please try again shortly.', 503);

/**
 * Deliver through a Meta "authentication" template. To send by SMS instead,
 * replace this function with your DLT-registered provider's API call.
 */
async function deliver(phone, code) {
  if (!env.wa.token || !env.wa.phoneId) {
    if (env.isProd) throw unavailable();
    console.log(`[otp] development code for ${phone}: ${code}`);
    return;
  }
  const res = await fetch(`https://graph.facebook.com/${env.wa.apiVersion}/${env.wa.phoneId}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.wa.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: phone.replace(/\D/g, ''),
      type: 'template',
      template: {
        name: env.otpTemplate,
        language: { code: env.wa.lang },
        components: [
          { type: 'body', parameters: [{ type: 'text', text: code }] },
          { type: 'button', sub_type: 'url', index: '0', parameters: [{ type: 'text', text: code }] },
        ],
      },
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) {
    console.warn(`[otp] WhatsApp ${res.status}: ${(await res.text()).slice(0, 300)}`);
    throw new OtpError('We could not send the code. Check the number and try again.', 502);
  }
}

const HOUR = 3600_000;
const tooSoon = () => new OtpError('Please wait a minute before asking for another code', 429);

export async function sendOtp(phone) {
  const now = new Date();
  const old = await OtpModel.findOne({ phone }).lean();
  if (old?.sentAt && +now - +old.sentAt < COOLDOWN * 1000) throw tooSoon();
  const sameWindow = !!old?.windowStart && +now - +old.windowStart < HOUR;
  const count = sameWindow ? old.count + 1 : 1;
  if (count > PER_HOUR) throw new OtpError('Too many codes for this number. Try again in an hour.', 429);

  const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
  const next = {
    hash: hash(phone, code),
    tries: 0,
    expiresAt: new Date(+now + TTL * 1000),
    sentAt: now,
    windowStart: sameWindow ? old.windowStart : now,
    count,
    purgeAt: new Date(+now + HOUR),
  };
  try {
    if (old) {
      // Matching on sentAt lets only one of two simultaneous requests through.
      const r = await OtpModel.updateOne({ phone, sentAt: old.sentAt }, { $set: next });
      if (!r.modifiedCount) throw tooSoon();
    } else await OtpModel.create({ phone, ...next });
  } catch (err) {
    if ((err).code === 11000) throw tooSoon();
    throw err;
  }
  await deliver(phone, code);
  return env.isProd ? undefined : code;
}

export async function verifyOtp(phone, code) {
  const wrong = new OtpError('That code is wrong or has expired');
  // Count the attempt before comparing, so parallel guesses cannot exceed the limit.
  const doc = await OtpModel.findOneAndUpdate(
    { phone, hash: { $ne: '' }, expiresAt: { $gt: new Date() } },
    { $inc: { tries: 1 } },
    { returnDocument: 'after' },
  ).lean();
  if (!doc) throw wrong;
  if (doc.tries > MAX_TRIES) throw new OtpError('Too many attempts. Ask for a new code.', 429);
  if (!timingSafeEqual(Buffer.from(doc.hash), Buffer.from(hash(phone, code)))) throw wrong;
  // Only one request can consume the code.
  const used = await OtpModel.updateOne({ _id: doc._id, hash: doc.hash }, { $set: { hash: '' } });
  if (!used.modifiedCount) throw wrong;
}
