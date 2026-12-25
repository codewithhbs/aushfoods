import jwt from 'jsonwebtoken';
import { env } from '../env.js';
import { UserModel } from '../models/commerce.js';

export const USER_COOKIE = 'aush_user';
export const userCookie = { httpOnly: true, secure: env.isProd, sameSite: 'lax' , path: '/' };

export const signUser = (u) =>
  jwt.sign({ sub: String(u._id), v: u.tokenVersion }, env.jwtSecret, { expiresIn: '30d', audience: 'customer' });

export async function currentUser(req) {
  try {
    const p = jwt.verify(req.cookies?.[USER_COOKIE] || '', env.jwtSecret, { algorithms: ['HS256'], audience: 'customer' }) ;
    const u = await UserModel.findById(p.sub).lean();
    return u && !u.blocked && u.tokenVersion === p.v ? u : null;
  } catch {
    return null;
  }
}

export async function requireUser(req, res, next) {
  const user = await currentUser(req);
  if (!user) return res.status(401).json({ error: 'Please sign in' });
  res.locals.user = user;
  next();
}

export const profile = (u) => ({ phone: u.phone, name: u.name, company: u.company, email: u.email, address: u.address });
