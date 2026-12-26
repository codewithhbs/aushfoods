'use client';
import { useEffect, useState } from 'react';
import { HeroSlider } from '@/components/HeroSlider';
import { api } from '@/components/admin/api';
import { Field } from '@/components/admin/Fields';
import { AdminPageHeader, ConfirmModal } from '@/components/admin/ui';
import { blankSlide, FEATURE_ICONS, heroFrom, PICTURE_STYLES, type Hero, type HeroSlide } from '@/lib/hero';

const empty = () => ({ url: '', alt: '', credit: '', creditUrl: '' });

function Text({ label, value, onChange, long }: { label: string; value?: string; onChange: (v: string) => void; long?: boolean }) {
  return (
    <label className="label mb-0 text-sm">{label}
      {long ? <textarea className="field mt-1 font-normal" rows={2} value={value || ''} onChange={(e) => onChange(e.target.value)} />
        : <input className="field mt-1 font-normal" value={value || ''} onChange={(e) => onChange(e.target.value)} />}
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
      setStatus('Saved. The website updates in a few moments.');
    } catch (e) { setStatus((e as Error).message); }
  }

  const s = hero.slides[open];
  const previewHero = s ? { seconds: '0', slides: [{ ...s, show: 'yes' }] } : null;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Hero slider"
        subtitle="Manage homepage banner slides, live preview, and rotation timing."
        actions={
          <>
            {(status || dirty) && (
              <span role="status" className={`rounded-full px-3 py-1 text-xs font-bold ${dirty ? 'bg-gold/20 text-[#8a6500]' : 'bg-mint text-green-deep'}`}>
                {status || 'Unsaved changes'}
              </span>
            )}
            <button type="button" className="btn btn-solid" onClick={save}>Save slider</button>
          </>
        }
      />

      {previewHero && (
        <div className="card overflow-hidden">
          <div className="border-b border-[#e3e8de] bg-[#f8faf6] px-4 py-2 text-xs font-bold uppercase tracking-wider text-muted">
            Live Slide Preview
          </div>
          <div inert><HeroSlider hero={previewHero} preview /></div>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[19rem_minmax(0,1fr)]">
        <div className="card min-w-0 space-y-2.5 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-muted">Slides ({hero.slides.length})</p>
          {hero.slides.map((sl, i) => (
            <div key={i} className={`flex items-center gap-2 rounded-xl border p-2.5 transition-colors ${i === open ? 'border-green bg-mint/70' : 'border-[#e3e8de] bg-white hover:bg-tint'}`}>
              <button type="button" aria-current={i === open} onClick={() => setOpen(i)} className="min-w-0 flex-1 cursor-pointer text-left text-sm font-bold text-ink">
                {i + 1}. {sl.tab || 'Untitled'}{sl.show === 'no' && <span className="badge ml-2">Hidden</span>}
              </button>
              <button type="button" aria-label={`Move ${sl.tab} up`} disabled={i === 0} onClick={() => move(i, -1)} className="cursor-pointer rounded px-1.5 py-0.5 text-xs hover:bg-white disabled:opacity-30">↑</button>
              <button type="button" aria-label={`Move ${sl.tab} down`} disabled={i === hero.slides.length - 1} onClick={() => move(i, 1)} className="cursor-pointer rounded px-1.5 py-0.5 text-xs hover:bg-white disabled:opacity-30">↓</button>
            </div>
          ))}
          <button type="button" className="btn btn-outline w-full" onClick={() => { setSlides([...hero.slides, blankSlide()]); setOpen(hero.slides.length); }}>+ Add slide</button>
          <div className="border-t border-[#eef2ea] pt-3">
            <Text label="Seconds per slide (0 = manual)" value={hero.seconds} onChange={(v) => change({ ...hero, seconds: v.replace(/\D/g, '') })} />
          </div>
        </div>

        {s && (
          <div key={open} className="card grid min-w-0 grid-cols-1 gap-4 p-5 sm:p-6 md:grid-cols-2">
            <Text label="Tab name" value={s.tab} onChange={(v) => patch(open, { tab: v })} />
            <Text label="Small badge" value={s.badge} onChange={(v) => patch(open, { badge: v })} />
            <Text label="Heading, first line" value={s.titleTop} onChange={(v) => patch(open, { titleTop: v })} />
            <Text label="Heading, coloured line" value={s.titleAccent} onChange={(v) => patch(open, { titleAccent: v })} />
            <div className="md:col-span-2"><Text long label="Description" value={s.text} onChange={(v) => patch(open, { text: v })} /></div>
            <Text label="Button text" value={s.button} onChange={(v) => patch(open, { button: v })} />
            <Text label="Button link" value={s.href} onChange={(v) => patch(open, { href: v })} />
            <label className="label mb-0 text-sm">Picture style
              <select className="field mt-1 font-normal" value={s.style} onChange={(e) => patch(open, { style: e.target.value })}>
                {PICTURE_STYLES.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
              </select>
            </label>
            <div className="hidden md:block" />
            <Picture label="Main picture" help="About 1200 px. For the cut-out style use a white or transparent background." value={s.image} onChange={(v) => patch(open, { image: v })} />
            <Picture label="Tab icon picture" value={s.tabImage} onChange={(v) => patch(open, { tabImage: v })} />

            <fieldset className="min-w-0 space-y-2.5 rounded-xl border border-[#e3e8de] bg-[#f8faf6] p-4 md:col-span-2">
              <legend className="label px-1 text-sm">Highlights under the button (up to 3)</legend>
              {s.features.map((f, n) => (
                <div key={n} className="flex flex-wrap gap-2">
                  <select aria-label="Icon" className="field w-32!" value={f.icon} onChange={(e) => patch(open, { features: s.features.map((o, j) => (j === n ? { ...o, icon: e.target.value } : o)) })}>
                    {FEATURE_ICONS.map((x) => <option key={x}>{x}</option>)}
                  </select>
                  <input aria-label="Point text" className="field min-w-0 flex-1" value={f.text} onChange={(e) => patch(open, { features: s.features.map((o, j) => (j === n ? { ...o, text: e.target.value } : o)) })} />
                  <button type="button" className="cursor-pointer px-2 text-xs font-semibold text-chili underline" onClick={() => patch(open, { features: s.features.filter((_, j) => j !== n) })}>Remove</button>
                </div>
              ))}
              {s.features.length < 3 && <button type="button" className="link cursor-pointer text-xs" onClick={() => patch(open, { features: [...s.features, { icon: 'leaf', text: '' }] })}>+ Add highlight point</button>}
            </fieldset>

            <fieldset className="min-w-0 space-y-3 rounded-xl border border-[#e3e8de] bg-[#f8faf6] p-4 md:col-span-2">
              <legend className="label px-1 text-sm">Floating pictures around the main one (up to 4)</legend>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {s.decorations.map((d, n) => (
                  <div key={n} className="rounded-lg bg-white p-3">
                    <Picture label={`Floating picture ${n + 1}`} value={d} onChange={(v) => patch(open, { decorations: s.decorations.map((o, j) => (j === n ? v : o)) })} />
                    <button type="button" className="mt-2 cursor-pointer text-xs font-semibold text-chili underline" onClick={() => patch(open, { decorations: s.decorations.filter((_, j) => j !== n) })}>Remove picture {n + 1}</button>
                  </div>
                ))}
              </div>
              {s.decorations.length < 4 && <button type="button" className="btn btn-outline" onClick={() => patch(open, { decorations: [...s.decorations, empty()] })}>+ Add floating picture</button>}
            </fieldset>

            <div className="flex flex-wrap items-center gap-4 border-t border-[#eef2ea] pt-4 md:col-span-2">
              <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-ink">
                <input type="checkbox" className="size-4 accent-green" checked={s.show !== 'no'} onChange={(e) => patch(open, { show: e.target.checked ? 'yes' : 'no' })} />
                Show this slide on storefront
              </label>
              <button
                type="button"
                className="ml-auto cursor-pointer text-xs font-bold text-chili underline disabled:opacity-40"
                disabled={hero.slides.length === 1}
                onClick={() => setConfirmDelete(true)}
              >
                Delete slide
              </button>
            </div>
          </div>
        )}
      </div>

      <ConfirmModal
        open={confirmDelete}
        title={`Delete slide "${s?.tab || 'Untitled'}"?`}
        message="This slide will be removed from the slider. Save the slider to apply changes to the storefront."
        confirmLabel="Delete slide"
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
