import Link from 'next/link';
import { Icon } from '@/components/Icon';
import { bootstrap } from '@/lib/api';

export const metadata = {
  title: 'Thank You | Aushfoods',
  description: 'We received your enquiry. Our New Delhi export desk will contact you shortly.',
  robots: { index: false, follow: false },
};

export default async function ThankYouPage() {
  const { settings } = await bootstrap();
  const wa = (settings.whatsapp || '').replace(/\D/g, '');

  return (
    <section className="bg-cream py-16 sm:py-24">
      <div className="wrap">
        <div className="mx-auto max-w-2xl rounded-3xl border border-line bg-white p-8 text-center shadow-lg sm:p-12">
          <span className="mx-auto flex size-20 items-center justify-center rounded-full bg-green text-white shadow-md">
            <Icon name="check" size={38} />
          </span>

          <p className="mt-6 text-xs font-extrabold uppercase tracking-[0.16em] text-green">
            Enquiry Submitted
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold text-ink sm:text-4xl">
            Thank You for Contacting Aushfoods!
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-muted">
            Your enquiry has been saved with our New Delhi export desk. Our team will reply shortly with transparent pricing, MOQ, and batch-specific Certificate of Analysis (COA) details.
          </p>

          <div className="mt-8 grid gap-3 rounded-2xl bg-cream p-5 text-left text-sm sm:grid-cols-2">
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-green text-white">
                <Icon name="check" size={12} />
              </span>
              <span className="font-semibold text-ink">Batch-Specific COA Shared</span>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-green text-white">
                <Icon name="check" size={12} />
              </span>
              <span className="font-semibold text-ink">3–4 Day Lab Samples Available</span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="/food-ingredients"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-gold px-7 text-sm font-extrabold uppercase tracking-wider text-ink shadow-sm transition-colors hover:bg-ink hover:text-white"
            >
              <span>Browse Ingredients</span>
              <Icon name="arrow" size={16} />
            </Link>
            {wa && (
              <a
                href={`https://wa.me/${wa}?text=${encodeURIComponent('Hello Aushfoods, I just submitted an enquiry on your website.')}`}
                target="_blank"
                rel="noopener"
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-green px-6 text-sm font-bold text-white transition-colors hover:bg-green-deep"
              >
                <Icon name="phone" size={16} />
                <span>Chat on WhatsApp</span>
              </a>
            )}
            <Link
              href="/"
              className="inline-flex min-h-12 items-center rounded-full border border-line bg-white px-6 text-sm font-bold text-ink transition-colors hover:border-ink"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
