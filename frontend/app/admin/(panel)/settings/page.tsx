'use client';
import { useEffect, useState } from 'react';
import { Icon } from '@/components/Icon';
import { api } from '@/components/admin/api';
import { Field } from '@/components/admin/Fields';
import { settingsFields } from '@/components/admin/resources';
import { AdminPageHeader } from '@/components/admin/ui';

const TABS = [
  {
    id: 'brand',
    label: 'Brand & Identity',
    icon: 'leaf',
    description: 'Storefront name, full brand logo, and header wordmark.',
    keys: ['siteName', 'logo', 'wordmark'],
  },
  {
    id: 'contact',
    label: 'Contact & WhatsApp',
    icon: 'phone',
    description: 'Public email, WhatsApp enquiry routing, and office/factory address.',
    keys: ['email', 'whatsapp', 'leadWhatsapp', 'address'],
  },
  {
    id: 'tax',
    label: 'Tax & Compliance',
    icon: 'shield',
    description: 'GST registration details for invoices and quality certifications.',
    keys: ['gstin', 'gstState', 'certifications'],
  },
  {
    id: 'seo',
    label: 'Social & SEO',
    icon: 'globe',
    description: 'Social media links, Google Analytics (GA4), Search Console, and OG image.',
    keys: ['socials', 'ga4Id', 'searchConsole', 'defaultOgImage'],
  },
] as const;

type TabId = (typeof TABS)[number]['id'];

export default function SettingsPage() {
  const [doc, setDoc] = useState<any>(null);
  const [tab, setTab] = useState<TabId>('brand');
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api('/settings').then(setDoc).catch((e) => setError(e.message));
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setStatus('');
    try {
      const body = {
        ...doc,
        certifications: (doc.certifications || []).map((c: string) => c.trim()).filter(Boolean),
        socials: (doc.socials || []).filter((s: any) => s.url),
      };
      setDoc(await api('/settings', 'PUT', body));
      setDirty(false);
      setStatus('Settings saved successfully.');
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  }

  if (!doc) {
    return error
      ? <p role="alert" className="rounded-xl border border-chili/25 bg-chili/5 p-4 text-sm font-medium text-chili">{error}</p>
      : <div className="w-full space-y-4"><div className="card h-14 animate-pulse bg-white/70" /><div className="card h-80 animate-pulse bg-white/70" /></div>;
  }

  const activeTab = TABS.find((t) => t.id === tab) || TABS[0];
  const fieldsByKey = Object.fromEntries(settingsFields.map((f) => [f.key, f]));
  const visibleFields = activeTab.keys.map((k) => fieldsByKey[k]).filter(Boolean);

  return (
    <form onSubmit={save} className="w-full space-y-6">
      <AdminPageHeader
        title="Storefront & system settings"
        subtitle="Configure brand identity, WhatsApp & email routing, GST invoicing, and SEO."
        actions={
          <div className="flex items-center gap-3">
            {dirty && (
              <span className="rounded-full bg-gold/20 px-3 py-1 text-xs font-bold text-[#8a6500]">
                Unsaved changes
              </span>
            )}
            {status && !dirty && (
              <span role="status" className="rounded-full bg-mint px-3 py-1 text-xs font-bold text-green-deep">
                {status}
              </span>
            )}
            <button type="submit" className="btn btn-solid" disabled={busy}>
              {busy ? 'Saving…' : 'Save all settings'}
            </button>
          </div>
        }
      />

      {error && (
        <p role="alert" className="rounded-xl border border-chili/25 bg-chili/5 px-4 py-3 text-sm font-medium text-chili">
          {error}
        </p>
      )}

      <div className="card overflow-hidden">
        <div role="tablist" aria-label="Settings sections" className="flex flex-wrap gap-1.5 border-b border-[#e3e8de] bg-[#f8faf6] p-2.5">
          {TABS.map((t) => {
            const active = t.id === tab;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.id)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all ${
                  active
                    ? 'bg-green text-white shadow-sm'
                    : 'text-muted hover:bg-white hover:text-ink'
                }`}
              >
                <Icon name={t.icon} size={16} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <div role="tabpanel" className="p-5 sm:p-7">
          <div className="mb-6 border-b border-[#eef2ea] pb-4">
            <h2 className="text-lg font-extrabold text-ink">{activeTab.label}</h2>
            <p className="mt-0.5 text-sm text-muted">{activeTab.description}</p>
          </div>

          <div className="max-w-3xl space-y-5">
            {visibleFields.map((f) => (
              <Field
                key={f.key}
                def={f}
                value={doc[f.key]}
                options={{}}
                certifications={[]}
                onChange={(v) => {
                  setDirty(true);
                  setStatus('');
                  setDoc((d: any) => ({ ...d, [f.key]: v }));
                }}
              />
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#eef2ea] pt-5">
            <p className="text-xs text-muted">Changes across all tabs are saved together.</p>
            <button type="submit" className="btn btn-solid" disabled={busy}>
              {busy ? 'Saving…' : 'Save all settings'}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
