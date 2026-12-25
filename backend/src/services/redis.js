import Redis from 'ioredis';

import { env } from '../env.js';

export const redis = new Redis(env.redisUrl, {
  maxRetriesPerRequest: 1,
  enableOfflineQueue: false, // when Redis is down, fail at once and use the database
  retryStrategy: (n) => Math.min(n * 500, 5000),
});

let warned = false;
redis.on('error', (err) => {
  if (!warned) console.warn('[redis]', err.message);
  warned = true;
});
redis.on('ready', () => {
  warned = false;
  // Changes made while Redis was away could not clear the cache, so clear it now.
  void bustCache();
});

const VERSION = 'aush:cache:version';

/** One counter bump makes every cached response stale. Old keys expire by TTL. */
export async function bustCache() {
  try {
    await redis.incr(VERSION);
  } catch (err) {
    console.warn('[cache] could not clear:', (err).message);
  }
}

/** Cache successful public GET responses in Redis. */
export async function cached(req, res, next) {
  if (req.method !== 'GET') return next();
  let key = '';
  try {
    key = `aush:cache:${(await redis.get(VERSION)) || 0}:${req.originalUrl.slice(0, 500)}`;
    const hit = await redis.get(key);
    if (hit) return res.set('X-Cache', 'HIT').type('application/json').send(hit);
  } catch {
    return next();
  }
  const json = res.json.bind(res);
  res.json = (body) => {
    if (res.statusCode === 200) redis.set(key, JSON.stringify(body), 'EX', env.cacheTtl).catch(() => {});
    res.set('X-Cache', 'MISS');
    return json(body);
  };
  next();
}
