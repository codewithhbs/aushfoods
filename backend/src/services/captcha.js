import { env } from '../env.js';

export async function checkCaptcha(token, ip) {
  if (!env.turnstileSecret) return 'disabled';
  if (!token) return 'rejected';
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret: env.turnstileSecret, response: token, remoteip: ip }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return 'unverified';
    return ((await res.json()) ).success ? 'verified' : 'rejected';
  } catch {
    return 'unverified'; // Cloudflare unreachable
  }
}
