import 'dotenv/config';

const e = process.env;
const isProd = e.NODE_ENV === 'production';

function need(name, devDefault) {
  const v = e[name];
  if (v) return v;
  if (isProd) throw new Error(`Missing environment variable: ${name}`);
  return devDefault;
}

export const env = {
  isProd,
  port: Number(e.PORT || 4000),
  mongoUri: need('MONGODB_URI', 'mongodb://127.0.0.1:27017/aushfoods'),
  jwtSecret: need('JWT_SECRET', 'dev-only-secret-change-me-dev-only-secret'),
  siteUrl: (e.SITE_URL || 'http://localhost:3000').replace(/\/$/, ''),
  frontendInternalUrl: (e.FRONTEND_INTERNAL_URL || 'http://127.0.0.1:3000').replace(/\/$/, ''),
  revalidateSecret: need('REVALIDATE_SECRET', 'dev-revalidate'),
  turnstileSecret: need('TURNSTILE_SECRET_KEY', ''),
  redisUrl: e.REDIS_URL || 'redis://127.0.0.1:6379',
  cacheTtl: Number(e.CACHE_TTL_SECONDS || 300),
  otpTemplate: e.WHATSAPP_OTP_TEMPLATE || 'aushfoods_otp',
  razorpay: {
    keyId: e.RAZORPAY_KEY_ID || '',
    keySecret: e.RAZORPAY_KEY_SECRET || '',
    webhookSecret: e.RAZORPAY_WEBHOOK_SECRET || '',
    apiUrl: e.RAZORPAY_API_URL || 'https://api.razorpay.com',
  },
  r2: {
    // R2_ENDPOINT is only needed for a jurisdiction bucket (for example EU).
    endpoint: e.R2_ENDPOINT || (e.R2_ACCOUNT_ID ? `https://${e.R2_ACCOUNT_ID}.r2.cloudflarestorage.com` : ''),
    accessKeyId: e.R2_ACCESS_KEY_ID || '',
    secretAccessKey: e.R2_SECRET_ACCESS_KEY || '',
    bucket: e.R2_BUCKET || e.R2_PUBLIC_BUCKET || '',
    publicUrl: (e.R2_PUBLIC_URL || '').replace(/\/$/, ''),
  },
  smtp: {
    host: e.SMTP_HOST || '',
    port: Number(e.SMTP_PORT || 587),
    user: e.SMTP_USER || '',
    pass: e.SMTP_PASS || '',
    from: e.MAIL_FROM || 'Aushfoods <exports@aushfoods.com>',
  },
  wa: {
    token: e.WHATSAPP_TOKEN || '',
    phoneId: e.WHATSAPP_PHONE_NUMBER_ID || '',
    apiVersion: e.WHATSAPP_API_VERSION || 'v23.0',
    lang: e.WHATSAPP_TEMPLATE_LANG || 'en',
    leadTemplate: e.WHATSAPP_LEAD_TEMPLATE || 'aushfoods_new_lead',
    factoryTemplate: e.WHATSAPP_FACTORY_TEMPLATE || 'aushfoods_factory_inquiry',
  },
};
