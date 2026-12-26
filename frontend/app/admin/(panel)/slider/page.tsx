'use client';
import { useEffect, useState } from 'react';
import { HeroSlider } from '@/components/HeroSlider';
import { api } from '@/components/admin/api';
import { Field } from '@/components/admin/Fields';
import { AdminPageHeader, ConfirmModal } from '@/components/admin/ui';
import { blankSlide, heroFrom, type Hero, type HeroSlide } from '@/lib/hero';

function Text({ label, hint, value, onChange, long }: { label: string; hint?: string; value?: string; onChange: (v: string) => void; long?: boolean }) {
  return (
    <label className="label mb-0 text-sm">
      <span className="flex items-center justify-between gap-2">
        <span>{label}</span>
        {hint && <span className="text-[11px] font-normal text-muted">{hint}</span>}
      </span>
      {long ? (
        <textarea className="field mt-1 font-normal" rows={2} value={value || ''} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input className="field mt-1 font-normal" value={value || ''} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  );
}

function Picture({ label, help, value, onChange }: { label: string; help?: string; value: any; onChange: (v: any) => void }) {
  return <Field def={{ key: label, label, type: 'image', help }} value={value} onChange={onChange} options={{}} certifications={[]} />;
}

export default function SliderPage() {
  const [page, setPage] = useState<any>(null);
  const [hero, setHero] = useState<Hero | null>(null);
  const [open, setOpen] = useState(0);
  const [status, setStatus] = useState('');
  const [dirty, setDirty] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    (async () => {
      const list = await api('/pages?q=home');
      const found = list.rows.find((p: any) => p.key === 'home');
      if (!found) throw new Error('The home page is missing. Run "npm run seed" in the backend.');
      const full = await api(`/pages/${found._id}`);
      setPage(full);
      setHero(heroFrom(full.content.v2));
    })().catch((e) => setStatus(e.message));
  }, []);

  if (!hero) return <p role="status" className="text-sm text-muted">{status || 'Loading hero slider…'}</p>;

  const change = (next: Hero) => { setHero(next); setDirty(true); setStatus(''); };
  const setSlides = (slides: HeroSlide[]) => change({ ...hero, slides });
  const patch = (i: number, p: Partial<HeroSlide>) => setSlides(hero.slides.map((s, j) => (j === i ? { ...s, ...p } : s)));
  const move = (i: number, step: number) => {
    const next = [...hero.slides];
    [next[i], next[i + step]] = [next[i + step], next[i]];
    setSlides(next);
    setOpen(i + step);
  };

  async function save() {
    setStatus('Saving…');
    try {
      const saved = await api(`/pages/${page._id}`, 'PUT', { content: { ...page.content, v2: { ...page.content.v2, hero } } });
      setPage(saved);
      setDirty(false);
      setStatus('Saved! Storefront updates shortly.');
    } catch (e) { setStatus((e as Error).message); }
  }

  const s = hero.slides[open];
  const previewHero = s ? { seconds: '0', slides: [{ ...s, show: 'yes' }] } : null;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Hero slider"
        subtitle="Edit the exact slides shown on the homepage banner. Click a slide on the left to edit & preview it."
        actions={
          <>
            {(status || dirty) && (
              <span role="status" className={`rounded-full px-3 py-1 text-xs font-bold ${dirty ? 'bg-gold/20 text-[#8a6500]' : 'bg-mint text-green-deep'}`}>
                {status || 'Unsaved changes'}
              </span>
            )}
            <button type="button" className="btn btn-solid" onClick={save}>Save changes</button>
          </>
        }
      />

      {previewHero && (
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#e3e8de] bg-[#f8faf6] px-4 py-2 text-xs font-bold uppercase tracking-wider text-muted">
            <span>Live preview — Slide {open + 1}: {s.tab || 'Untitled'}</span>
            <span className={`rounded-full px-2.5 py-0.5 text-[10px] ${s.show === 'no' ? 'bg-line text-muted' : 'bg-mint text-green-deep'}`}>
              {s.show === 'no' ? 'Hidden' : 'Visible'}
            </span>
          </div>
          <div inert className="max-h-[28rem] overflow-hidden"><HeroSlider hero={previewHero} preview /></div>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[19rem_minmax(0,1fr)]">
        {/* Left: Slides List */}
        <div className="card min-w-0 space-y-2.5 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-muted">Slides ({hero.slides.length})</p>
          {hero.slides.map((sl, i) => (
            <div key={i} className={`flex items-center gap-2 rounded-xl border p-2.5 transition-colors ${i === open ? 'border-green bg-mint/70' : 'border-[#e3e8de] bg-white hover:bg-tint'}`}>
              <button type="button" aria-current={i === open} onClick={() => setOpen(i)} className="min-w-0 flex-1 cursor-pointer text-left text-sm font-bold text-ink">
                <span className="block truncate">{i + 1}. {sl.tab || 'Untitled'}</span>
                <span className={`text-[11px] font-semibold ${sl.show === 'no' ? 'text-muted' : 'text-green-deep'}`}>
                  {sl.show === 'no' ? 'Hidden' : 'Live on homepage'}
                </span>
              </button>
              <button type="button" aria-label={`Move ${sl.tab} up`} disabled={i === 0} onClick={() => move(i, -1)} className="cursor-pointer rounded border border-line bg-white px-2 py-1 text-xs hover:bg-mint disabled:opacity-30">↑</button>
              <button type="button" aria-label={`Move ${sl.tab} down`} disabled={i === hero.slides.length - 1} onClick={() => move(i, 1)} className="cursor-pointer rounded border border-line bg-white px-2 py-1 text-xs hover:bg-mint disabled:opacity-30">↓</button>
            </div>
          ))}
          <button type="button" className="btn btn-outline w-full" onClick={() => { setSlides([...hero.slides, blankSlide()]); setOpen(hero.slides.length); }}>+ Add new slide</button>
          <div className="border-t border-[#eef2ea] pt-3">
            <Text label="Auto-slide timer" hint="Seconds (0 = off)" value={hero.seconds} onChange={(v) => change({ ...hero, seconds: v.replace(/\D/g, '') })} />
          </div>
        </div>

        {/* Right: Clean Active Slide Editor */}
        {s && (
          <div key={open} className="card space-y-5 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eef2ea] pb-4">
              <div>
                <h2 className="text-base font-bold text-ink">Editing slide {open + 1}</h2>
                <p className="text-xs text-muted">Changes appear in the preview immediately. Click <strong>Save changes</strong> above to publish.</p>
              </div>
              <label className="flex cursor-pointer items-center gap-2 rounded-full border border-line bg-[#f8faf6] px-4 py-1.5 text-xs font-bold text-ink">
                <input type="checkbox" className="size-4 accent-green" checked={s.show !== 'no'} onChange={(e) => patch(open, { show: e.target.checked ? 'yes' : 'no' })} />
                Show on homepage
              </label>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Text label="Slide name" hint="Shown in this list" value={s.tab} onChange={(v) => patch(open, { tab: v })} />
              <Text label="Top pill badge" hint="Above headline" value={s.badge} onChange={(v) => patch(open, { badge: v })} />
              <Text label="Headline — Line 1" hint="White text" value={s.titleTop} onChange={(v) => patch(open, { titleTop: v })} />
              <Text label="Headline — Line 2" hint="Golden text" value={s.titleAccent} onChange={(v) => patch(open, { titleAccent: v })} />
              <div className="md:col-span-2">
                <Text long label="Short description" value={s.text} onChange={(v) => patch(open, { text: v })} />
              </div>
              <Text label="Button text" value={s.button} onChange={(v) => patch(open, { button: v })} />
              <Text label="Button link" hint="e.g. /shop or /get-quote" value={s.href} onChange={(v) => patch(open, { href: v })} />
            </div>

            <div className="border-t border-[#eef2ea] pt-4">
              <Picture
                label="Slide background image (optional)"
                help="Recommended 16:9 widescreen image. If empty, the default studio food-ingredient banner is used."
                value={s.image}
                onChange={(v) => patch(open, { image: v })}
              />
            </div>

            <div className="flex items-center justify-between border-t border-[#eef2ea] pt-4">
              <p className="text-xs text-muted">Need to reorder? Use ↑ / ↓ arrows on the left.</p>
              <button
                type="button"
                className="cursor-pointer rounded-lg border border-chili/25 bg-chili/5 px-3.5 py-2 text-xs font-bold text-chili hover:bg-chili hover:text-white disabled:opacity-40"
                disabled={hero.slides.length === 1}
                onClick={() => setConfirmDelete(true)}
              >
                Delete this slide
              </button>
            </div>
          </div>
        )}
      </div>

      <ConfirmModal
        open={confirmDelete}
        title={`Delete slide "${s?.tab || 'Untitled'}"?`}
        message="This slide will be removed from the slider. Click Save changes to update the live site."
        confirmLabel="Delete slide"
        danger
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => {
          setSlides(hero.slides.filter((_, j) => j !== open));
          setOpen(0);
          setConfirmDelete(false);
        }}
      />
    </div>
  );
}
