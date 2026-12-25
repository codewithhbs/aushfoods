import jwt from 'jsonwebtoken';
import { env } from '../env.js';
import { AdminUserModel } from '../models/admin.js';

export const COOKIE = 'aush_admin';

export async function requireAdmin(req, res, next) {
  try {
    const payload = jwt.verify(req.cookies?.[COOKIE] || '', env.jwtSecret, { algorithms: ['HS256'] })

;
    const user = await AdminUserModel.findById(payload.sub).lean();
    if (!user || user.tokenVersion !== payload.v) throw new Error('revoked');
    res.locals.admin = { id: String(user._id), email: user.email };
    next();
  } catch {
    res.status(401).json({ error: 'Not signed in' });
  }
}

const bare = (u) => u.replace(/^(https?:\/\/)www\./, '$1');
// Outside production any address of this computer or the local network is fine (localhost, 127.0.0.1, 192.168.x.x).
const LOCAL = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\]|10(\.\d+){3}|192\.168(\.\d+){2}|172\.(1[6-9]|2\d|3[01])(\.\d+){2})(:\d+)?$/;

export const originAllowed = (origin) => bare(origin) === bare(env.siteUrl) || (!env.isProd && LOCAL.test(origin));

/** Reject cross-site writes (in addition to the SameSite cookie). */
export function sameOrigin(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.get('origin');
  if (origin && !originAllowed(origin)) {
    console.warn(`[origin] refused ${origin}. SITE_URL is ${env.siteUrl}. For local work set NODE_ENV=development in backend/.env`);
    return res.status(403).json({ error: 'Cross-origin request refused' });
  }
  next();
}
