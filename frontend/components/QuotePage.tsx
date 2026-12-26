import { bootstrap, getPage, must } from '@/lib/api';
import type { CatalogItem } from '@/lib/types';
import { PageHero } from './PageHero';
import { QuoteForm } from './QuoteForm';

export async function QuotePage({ orderType }: { orderType: 'bulk' | 'sample' }) {
  const [{ pillars, industries, settings, site }, { content }, catalog, sample] = await Promise.all([
    bootstrap(), getPage('quote'), must<CatalogItem[]>('/catalog'), getPage('sample'),
  ]);
  const isSample = orderType === 'sample';
  const head = isSample ? sample.content : content;
  const path = isSample ? '/request-sample' : '/get-quote';
  return (
    <>
      <PageHero crumbs={[{ name: isSample ? site.nav.sample : site.nav.quote, href: path }]} title={head.headline} intro={head.intro} />
      <div className="bg-cream py-10 pb-24">
        <div className="wrap">
          <div className="card mx-auto max-w-4xl p-6 sm:p-10">
            <QuoteForm
              orderType={orderType}
              text={{ ...content, fields: { ...content.fields, submit: isSample ? sample.content.submit : content.fields.submit } }}
              catalog={catalog}
              pillars={pillars.map((p) => ({ slug: p.slug, name: p.name }))}
              applications={industries.map((i) => i.name)}
              certifications={settings.certifications || []}
            />
          </div>
        </div>
      </div>
    </>
  );
}
