'use client';
import { useEffect, useState } from 'react';
import { api } from './api';

interface Row { id?: string; options: string[]; sku: string; price: number | string; mrp: number | string | null; stock: number | string | null; image: string; active: boolean; stockChanged?: boolean }
const blank = (options: string[]): Row => ({ options, sku: '', price: '', mrp: null, stock: null, image: '', active: true, stockChanged: true });
const num = (v: number | string | null) => (v === '' || v === null ? null : Number(v));

export function Variants({ productId }: { productId: string }) {
  const [names, setNames] = useState<string[]>([]);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [values, setValues] = useState(['', '', '']);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const show = (d: any) => { setNames(d.optionNames); setRows(d.variants); };
  useEffect(() => { api(`/products/${productId}/variants`).then(show).catch((e) => setError(e.message)); }, [productId]);
  if (!rows) return <p role="alert">{error || 'Loading variants…'}</p>;

  const edit = (i: number, patch: Partial<Row>) => setRows(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  function setOptionCount(next: string[]) {
    setNames(next);
    setRows(rows!.map((r) => ({ ...r, options: next.map((_, i) => r.options[i] || '') })));
  }

  /** Adds every combination of the typed values that is not listed yet. */
  function generate() {
    const lists = names.map((_, i) => values[i].split(',').map((v) => v.trim()).filter(Boolean));
    if (lists.some((l) => !l.length)) return setError('Type values for every option, separated by commas');
    const combos = lists.reduce<string[][]>((all, list) => all.flatMap((c) => list.map((v) => [...c, v])), [[]]);
    const have = new Set(rows!.map((r) => r.options.join('|').toLowerCase()));
    const fresh = combos.filter((c) => !have.has(c.join('|').toLowerCase())).map(blank);
    if (rows!.length + fresh.length > 100) return setError('A product can have at most 100 variants');
    setRows([...rows!, ...fresh]);
    setError('');
  }

  async function save() {
    setError('');
    if (rows!.some((r) => r.price === '')) return setError('Every variant needs a price');
    setStatus('Saving…');
    try {
      const variants = rows!.map(({ stockChanged, ...r }) => ({
        ...r,
        price: Number(r.price),
        mrp: num(r.mrp),
        // Untouched stock is not sent, so sales made while this page was open are kept.
        stock: stockChanged ? num(r.stock) : undefined,
      }));
      show(await api(`/products/${productId}/variants`, 'PUT', { optionNames: names, variants }));
      setStatus('Variants saved');
    } catch (e) {
      const x = e as Error & { fields?: Record<string, string> };
      setStatus('');
      setError(x.fields ? [...new Set(Object.values(x.fields))].join('. ') : x.message);
    }
  }

  return (
    <section className="card mt-6 p-5 sm:p-6">
      <div className="mb-4 border-b border-[#eef2ea] pb-3">
        <h2 className="text-lg font-bold text-ink">Variants, price &amp; stock</h2>
        <p className="text-xs text-muted">
          Define up to 3 variation attributes (e.g. <strong>Pack size</strong>, <strong>Mesh</strong>, <strong>Grade</strong>). Leave Stock empty if not tracked.
        </p>
      </div>
      <div className="space-y-3 rounded-xl border border-[#e3e8de] bg-[#f8faf6] p-4">
        <p className="text-xs font-bold uppercase tracking-wider text-muted">Variation options (attributes)</p>
        {names.map((n, i) => (
          <div key={i} className="grid gap-2 sm:grid-cols-[12rem_minmax(0,1fr)_auto] sm:items-end">
            <label className="block text-xs font-semibold text-muted">
              Option {i + 1} name
              <input aria-label={`Option ${i + 1} name`} placeholder="e.g. Pack size" className="field mt-1" value={n} onChange={(e) => setNames(names.map((x, j) => (j === i ? e.target.value : x)))} />
            </label>
            <label className="block text-xs font-semibold text-muted">
              Values for {n || `Option ${i + 1}`} (comma-separated, for auto-generate)
              <input aria-label={`Values for ${n}`} placeholder="e.g. 250 g, 500 g, 1 kg" className="field mt-1" value={values[i]} onChange={(e) => setValues(values.map((x, j) => (j === i ? e.target.value : x)))} />
            </label>
            {names.length > 1 && i === names.length - 1 ? (
              <button type="button" className="btn h-10! min-h-0! border-chili/30 bg-chili/5 text-xs! text-chili hover:bg-chili hover:text-white" onClick={() => setOptionCount(names.slice(0, -1))}>
                Remove option
              </button>
            ) : <div />}
          </div>
        ))}
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          {names.length < 3 && (
            <button type="button" className="btn btn-outline h-9! min-h-0! text-xs!" onClick={() => setOptionCount([...names, ''])}>
              + Add option (e.g. Mesh / Grade)
            </button>
          )}
          <button type="button" className="btn btn-outline h-9! min-h-0! border-green/40 bg-mint text-xs! text-green-deep hover:bg-leaf" onClick={generate}>
            Generate combinations
          </button>
          <button type="button" className="link ml-auto cursor-pointer text-xs" onClick={() => setRows([...rows, blank(names.map(() => ''))])}>
            + Add single row manually
          </button>
        </div>
      </div>

      {rows.length > 0 && (
        <div className="mt-4 overflow-x-auto">
          <table className="sheet wide">
            <thead><tr>{names.map((n, i) => <th key={i}>{n || `Option ${i + 1}`}</th>)}<th>SKU</th><th>Price ₹</th><th>MRP ₹</th><th>Stock</th><th>Image URL</th><th>Active</th><th /></tr></thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.id || i}>
                  {names.map((n, k) => <td key={k}><input aria-label={`${n} row ${i + 1}`} className="field min-w-24" value={r.options[k] || ''} onChange={(e) => edit(i, { options: names.map((_, j) => (j === k ? e.target.value : r.options[j] || '')) })} /></td>)}
                  <td><input aria-label="SKU" className="field min-w-24" value={r.sku} onChange={(e) => edit(i, { sku: e.target.value })} /></td>
                  <td><input aria-label="Price" type="number" min={0} className="field w-28" value={r.price} onChange={(e) => edit(i, { price: e.target.value })} /></td>
                  <td><input aria-label="MRP" type="number" min={0} className="field w-28" value={r.mrp ?? ''} onChange={(e) => edit(i, { mrp: e.target.value })} /></td>
                  <td><input aria-label="Stock" type="number" min={0} step={1} className="field w-24" value={r.stock ?? ''} onChange={(e) => edit(i, { stock: e.target.value, stockChanged: true })} /></td>
                  <td><input aria-label="Image URL" className="field min-w-40" value={r.image} onChange={(e) => edit(i, { image: e.target.value })} /></td>
                  <td><input aria-label="Active" type="checkbox" className="size-5" checked={r.active} onChange={(e) => edit(i, { active: e.target.checked })} /></td>
                  <td><button type="button" aria-label="Remove variant" className="cursor-pointer text-chili" onClick={() => setRows(rows.filter((_, j) => j !== i))}>✕</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" className="btn btn-solid" onClick={save}>Save variants</button>
        <span role="status">{status}</span>
        <span role="alert" className="text-chili">{error}</span>
      </div>
    </section>
  );
}
