'use client';
import { useState } from 'react';
import { api } from './api';
import { HtmlEditor } from './HtmlEditor';
import type { FieldDef } from './resources';

export interface Options { [source: string]: { _id: string; name: string }[] }

const words = (k: string) => k.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase());
const isImage = (v: any) => v && typeof v === 'object' && !Array.isArray(v) && 'url' in v && 'alt' in v;
const blankLike = (v: any): any =>
  Array.isArray(v) ? [] : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blankLike(x)])) : '';

function Input({ value, onChange, long, label }: { value: string; onChange: (v: string) => void; long?: boolean; label: string }) {
  return long ? (
    <textarea aria-label={label} className="field" rows={Math.min(14, Math.max(3, Math.ceil(value.length / 80)))} value={value} onChange={(e) => onChange(e.target.value)} />
  ) : (
    <input aria-label={label} className="field" value={value} onChange={(e) => onChange(e.target.value)} />
  );
}

function ImageField({ value, onChange }: { value: any; onChange: (v: any) => void }) {
  const [status, setStatus] = useState('');
  const v = value || {};
  async function upload(file?: File) {
    if (!file) return;
    setStatus('Uploading…');
    const data = new FormData();
    data.append('file', file);
    try {
      const r = await api('/upload', 'POST', data);
      onChange({ ...v, url: r.url, publicId: r.publicId, credit: '', creditUrl: '' });
      setStatus('Uploaded. Save to keep it.');
    } catch (e) { setStatus((e as Error).message); }
  }
  return (
    <div className="space-y-2 border border-line p-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {v.url && <img src={v.url} alt="" className="h-24 max-w-full object-contain" />}
      <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" aria-label="Upload image" onChange={(e) => upload(e.target.files?.[0])} />
      <p role="status" className="text-sm">{status}</p>
      {(['url', 'alt', 'credit', 'creditUrl'] as const).map((k) => (
        <label key={k} className="block text-sm">{k === 'url' ? 'Image URL' : k === 'alt' ? 'Alt text' : words(k)}
          <input className="field" value={v[k] || ''} onChange={(e) => onChange({ ...v, [k]: e.target.value })} />
        </label>
      ))}
      <button type="button" className="cursor-pointer text-sm text-chili underline" onClick={() => onChange({ url: '', alt: '', credit: '', creditUrl: '' })}>Clear image</button>
    </div>
  );
}

/** Editor for free-form page text: strings, lists and groups. */
function Tree({ value, onChange, label }: { value: any; onChange: (v: any) => void; label: string }) {
  if (isImage(value)) return <ImageField value={value} onChange={onChange} />;
  if (Array.isArray(value)) {
    return (
      <div className="space-y-3 border-l-2 border-line pl-3">
        {value.map((item, i) => (
          <div key={i} className="flex items-start gap-2">
            <div className="min-w-0 flex-1"><Tree label={`${label} ${i + 1}`} value={item} onChange={(x) => onChange(value.map((o, j) => (j === i ? x : o)))} /></div>
            <button type="button" className="cursor-pointer text-sm text-chili underline" onClick={() => onChange(value.filter((_, j) => j !== i))}>Remove</button>
          </div>
        ))}
        <button type="button" className="link cursor-pointer text-sm" onClick={() => onChange([...value, blankLike(value[0] ?? '')])}>Add item</button>
      </div>
    );
  }
  if (value && typeof value === 'object') {
    return (
      <div className="space-y-4">
        {Object.entries(value).map(([k, v]) => (
          <div key={k}>
            <p className="label">{words(k)}</p>
            {k === 'body' && typeof v === 'string' ? <HtmlEditor label={words(k)} value={v} onChange={(x) => onChange({ ...value, [k]: x })} /> :
            <div className={v && typeof v === 'object' ? 'border-l-2 border-green pl-3' : ''}>
              <Tree label={words(k)} value={v} onChange={(x) => onChange({ ...value, [k]: x })} />
            </div>}
          </div>
        ))}
      </div>
    );
  }
  const s = String(value ?? '');
  return <Input label={label} value={s} onChange={onChange} long={s.length > 70 || s.includes('\n')} />;
}

export function Field({ def, value, onChange, options, certifications }: {
  def: FieldDef; value: any; onChange: (v: any) => void; options: Options; certifications: string[];
}) {
  const list = options[def.source || ''] || [];
  const toggle = (id: string, on: boolean) => onChange(on ? [...(value || []), id] : (value || []).filter((x: string) => x !== id));
  const boxes = (items: { _id: string; name: string }[]) => (
    <div className="max-h-52 overflow-y-auto border border-line p-2">
      {items.map((o) => (
        <label key={o._id} className="flex items-center gap-2 py-0.5">
          <input type="checkbox" checked={(value || []).includes(o._id)} onChange={(e) => toggle(o._id, e.target.checked)} />{o.name}
        </label>
      ))}
    </div>
  );

  let control: React.ReactNode;
  switch (def.type) {
    case 'html':
      control = <HtmlEditor label={def.label} value={value || ''} onChange={onChange} />; break;
    case 'textarea':
      control = <textarea aria-label={def.label} className="field" rows={3} required={def.required} value={value || ''} onChange={(e) => onChange(e.target.value)} />; break;
    case 'number':
      control = <input aria-label={def.label} type="number" className="field max-w-32" value={value ?? 0} onChange={(e) => onChange(Number(e.target.value))} />; break;
    case 'bool':
      control = <input aria-label={def.label} type="checkbox" className="size-5" checked={value ?? !def.off} onChange={(e) => onChange(e.target.checked)} />; break;
    case 'optnumber':
      control = <input aria-label={def.label} type="number" min={0} step={1} className="field max-w-32" value={value ?? ''} onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))} />; break;
    case 'date':
      control = <input aria-label={def.label} type="date" className="field max-w-56" value={String(value || '').slice(0, 10)} onChange={(e) => onChange(e.target.value || undefined)} />; break;
    case 'ref':
      control = (
        <select aria-label={def.label} className="field" required={def.required} value={value || ''} onChange={(e) => onChange(e.target.value)}>
          <option value="">Choose…</option>
          {list.map((o) => <option key={o._id} value={o._id}>{o.name}</option>)}
        </select>
      ); break;
    case 'refs': control = boxes(list); break;
    case 'checks': control = boxes([...new Set([...certifications, ...(value || [])])].map((c) => ({ _id: c, name: c }))); break;
    case 'lines':
      control = <textarea aria-label={def.label} className="field" rows={6} value={(value || []).join('\n')} onChange={(e) => onChange(e.target.value.split('\n'))} />; break;
    case 'image': control = <ImageField value={value} onChange={onChange} />; break;
    case 'images':
      control = (
        <div className="space-y-3">
          {(value || []).map((img: any, i: number) => (
            <ImageField key={i} value={img} onChange={(x) => onChange(x.url ? value.map((o: any, j: number) => (j === i ? x : o)) : value.filter((_: any, j: number) => j !== i))} />
          ))}
          <button type="button" className="btn btn-outline" onClick={() => onChange([...(value || []), { url: '', alt: '', credit: '', creditUrl: '' }])}>Add image</button>
        </div>
      ); break;
    case 'links':
      control = (
        <div className="space-y-2">
          {(value || []).map((l: any, i: number) => (
            <div key={i} className="flex flex-wrap gap-2">
              <input aria-label="Link label" placeholder="Label" className="field w-full sm:max-w-48" value={l.label || ''} onChange={(e) => onChange(value.map((o: any, j: number) => (j === i ? { ...o, label: e.target.value } : o)))} />
              <input aria-label="Link URL" placeholder="https://" className="field w-full sm:max-w-96" value={l.url || ''} onChange={(e) => onChange(value.map((o: any, j: number) => (j === i ? { ...o, url: e.target.value } : o)))} />
              <button type="button" className="cursor-pointer text-sm text-chili underline" onClick={() => onChange(value.filter((_: any, j: number) => j !== i))}>Remove</button>
            </div>
          ))}
          <button type="button" className="link cursor-pointer text-sm" onClick={() => onChange([...(value || []), { label: '', url: '' }])}>Add link</button>
        </div>
      ); break;
    case 'seo':
      control = (
        <div className="space-y-2 border border-line p-3">
          {(['title', 'description', 'ogImage'] as const).map((k) => (
            <label key={k} className="block text-sm">{k === 'ogImage' ? 'Social image URL' : `${words(k)} (${(value?.[k] || '').length} characters)`}
              <input className="field" value={value?.[k] || ''} onChange={(e) => onChange({ ...value, [k]: e.target.value })} />
            </label>
          ))}
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!value?.noindex} onChange={(e) => onChange({ ...value, noindex: e.target.checked })} />Hide from search engines</label>
        </div>
      ); break;
    case 'tree': control = <Tree label={def.label} value={value || {}} onChange={onChange} />; break;
    default:
      control = <input aria-label={def.label} className="field" required={def.required} value={value || ''} onChange={(e) => onChange(e.target.value)} />;
  }

  return (
    <div>
      <p className="label">{def.label}</p>
      {control}
      {def.help && <p className="mt-1 text-sm text-muted">{def.help}</p>}
    </div>
  );
}
