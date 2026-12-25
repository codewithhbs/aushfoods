import { env } from '../env.js';
import { bustCache } from './redis.js';

/** Tell Next.js to rebuild cached pages. Never throws. */
export async function revalidateSite() {
  await bustCache(); // Redis first, so Next.js refetches fresh data
  try {
    const res = await fetch(`${env.frontendInternalUrl}/internal/revalidate`, {
      method: 'POST',
      headers: { 'x-revalidate-secret': env.revalidateSecret },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.warn(`[revalidate] frontend answered ${res.status}`);
  } catch (err) {
    console.warn('[revalidate] could not reach frontend:', (err).message);
  }
}
