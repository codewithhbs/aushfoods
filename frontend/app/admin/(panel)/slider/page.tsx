'use client';
import { useEffect, useState } from 'react';
import { HeroSlider } from '@/components/HeroSlider';
import { api } from '@/components/admin/api';
import { Field } from '@/components/admin/Fields';
import { blankSlide, FEATURE_ICONS, heroFrom, PICTURE_STYLES, type Hero, type HeroSlide } from '@/lib/hero';

const empty = () => ({ url: '', alt: '', credit: '', creditUrl: '' });

function Text({ label, value, onChange, long }: { label: string; value?: string; onChange: (v: string) => void; long?: boolean }) {
  return (
    <label className="label mb-0">{label}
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

  if (!hero) return <p role="status">{status || 'Loading…'}</p>;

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
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-2xl">Hero slider</h1>
        <span role="status" className="text-sm">{status || (dirty ? 'Changes not saved yet.' : '')}</span>
        <button type="button" className="btn btn-solid" onClick={save}>Save slider</button>
      </div>

      {previewHero && <div className="card overflow-hidden" inert><HeroSlider hero={previewHero} preview /></div>}

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[18rem_minmax(0,1fr)]">
        <div className="card min-w-0 space-y-2 p-4">
          {hero.slides.map((sl, i) => (
            <div key={i} className={`flex items-center gap-2 rounded-lg border p-2 ${i === open ? 'border-green bg-mint' : 'border-line'}`}>
              <button type="button" aria-current={i === open} onClick={() => setOpen(i)} className="min-w-0 flex-1 cursor-pointer text-left font-bold">
                {i + 1}. {sl.tab}{sl.show === 'no' && <span className="badge ml-2">Hidden</span>}
              </button>
              <button type="button" aria-label={`Move ${sl.tab} up`} disabled={i === 0} onClick={() => move(i, -1)} className="cursor-pointer px-2 disabled:opacity-30">↑</button>
              <button type="button" aria-label={`Move ${sl.tab} down`} disabled={i === hero.slides.length - 1} onClick={() => move(i, 1)} className="cursor-pointer px-2 disabled:opacity-30">↓</button>
            </div>
          ))}
          <button type="button" className="btn btn-outline w-full" onClick={() => { setSlides([...hero.slides, blankSlide()]); setOpen(hero.slides.length); }}>Add slide</button>
          <Text label="Seconds per slide (0 stops auto-play)" value={hero.seconds} onChange={(v) => change({ ...hero, seconds: v.replace(/\D/g, '') })} />
        </div>

        {s && (
          <div key={open} className="card grid min-w-0 grid-cols-1 gap-4 p-5 md:grid-cols-2">
            <Text label="Tab name" value={s.tab} onChange={(v) => patch(open, { tab: v })} />
            <Text label="Small badge" value={s.badge} onChange={(v) => patch(open, { badge: v })} />
            <Text label="Heading, first line" value={s.titleTop} onChange={(v) => patch(open, { titleTop: v })} />
            <Text label="Heading, coloured line" value={s.titleAccent} onChange={(v) => patch(open, { titleAccent: v })} />
            <div className="md:col-span-2"><Text long label="Description" value={s.text} onChange={(v) => patch(open, { text: v })} /></div>
            <Text label="Button text" value={s.button} onChange={(v) => patch(open, { button: v })} />
            <Text label="Button link" value={s.href} onChange={(v) => patch(open, { href: v })} />
            <label className="label mb-0">Picture style
              <select className="field mt-1 font-normal" value={s.style} onChange={(e) => patch(open, { style: e.target.value })}>
                {PICTURE_STYLES.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
              </select>
            </label>
            <Picture label="Main picture" help="About 1200 px. For the cut-out style use a white or transparent background." value={s.image} onChange={(v) => patch(open, { image: v })} />
            <Picture label="Tab icon picture" value={s.tabImage} onChange={(v) => patch(open, { tabImage: v })} />

            <fieldset className="min-w-0 space-y-2 md:col-span-2">
              <legend className="label">Points under the button (up to 3)</legend>
              {s.features.map((f, n) => (
                <div key={n} className="flex flex-wrap gap-2">
                  <select aria-label="Icon" className="field w-32!" value={f.icon} onChange={(e) => patch(open, { features: s.features.map((o, j) => (j === n ? { ...o, icon: e.target.value } : o)) })}>
                    {FEATURE_ICONS.map((x) => <option key={x}>{x}</option>)}
                  </select>
                  <input aria-label="Point text" className="field min-w-0 flex-1" value={f.text} onChange={(e) => patch(open, { features: s.features.map((o, j) => (j === n ? { ...o, text: e.target.value } : o)) })} />
                  <button type="button" className="cursor-pointer text-chili underline" onClick={() => patch(open, { features: s.features.filter((_, j) => j !== n) })}>Remove</button>
                </div>
              ))}
              {s.features.length < 3 && <button type="button" className="link cursor-pointer" onClick={() => patch(open, { features: [...s.features, { icon: 'leaf', text: '' }] })}>Add point</button>}
            </fieldset>

            <fieldset className="min-w-0 space-y-3 md:col-span-2">
              <legend className="label">Floating pictures around the main one (up to 4)</legend>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {s.decorations.map((d, n) => (
                  <div key={n}>
                    <Picture label={`Floating picture ${n + 1}`} value={d} onChange={(v) => patch(open, { decorations: s.decorations.map((o, j) => (j === n ? v : o)) })} />
                    <button type="button" className="cursor-pointer text-sm text-chili underline" onClick={() => patch(open, { decorations: s.decorations.filter((_, j) => j !== n) })}>Remove picture {n + 1}</button>
                  </div>
                ))}
              </div>
              {s.decorations.length < 4 && <button type="button" className="btn btn-outline" onClick={() => patch(open, { decorations: [...s.decorations, empty()] })}>Add floating picture</button>}
            </fieldset>

            <div className="flex flex-wrap items-center gap-4 border-t border-line pt-4 md:col-span-2">
              <label className="flex items-center gap-2"><input type="checkbox" className="size-5" checked={s.show !== 'no'} onChange={(e) => patch(open, { show: e.target.checked ? 'yes' : 'no' })} />Show this slide</label>
              <button type="button" className="ml-auto cursor-pointer text-chili underline" disabled={hero.slides.length === 1}
                onClick={() => { if (window.confirm(`Delete the slide "${s.tab}"?`)) { setSlides(hero.slides.filter((_, j) => j !== open)); setOpen(0); } }}>Delete slide</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
