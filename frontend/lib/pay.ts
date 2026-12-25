export interface Pay { keyId: string; orderId: string; amount: number; name?: string; contact?: string }

declare global {
  interface Window { Razorpay?: new (o: object) => { open(): void } }
}

const load = () =>
  new Promise<void>((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve();
    s.onerror = () => { s.remove(); reject(new Error('Could not load the payment window. Check your connection.')); };
    document.body.appendChild(s);
  });

/** Opens Razorpay Checkout. Resolves with the signed result, or null if the buyer closes it. */
export async function openCheckout(pay: Pay): Promise<Record<string, string> | null> {
  await load();
  return new Promise((resolve) => {
    new window.Razorpay!({
      key: pay.keyId,
      order_id: pay.orderId,
      amount: pay.amount,
      currency: 'INR',
      name: 'Aushfoods',
      prefill: { name: pay.name, contact: pay.contact },
      theme: { color: '#098410' },
      handler: (r: Record<string, string>) => resolve(r),
      modal: { ondismiss: () => resolve(null) },
    }).open();
  });
}
