'use client';
import { useEffect, useState } from 'react';
import { api } from '@/components/admin/api';
import { AdminPageHeader, ConfirmModal } from '@/components/admin/ui';
import { inr } from '@/lib/types';

interface Coupon {
  _id: string;
  code: string;
  description: string;
  type: 'percent' | 'flat';
  value: number;
  minOrder: number;
  maxDiscount: number | null;
  usageLimit: number | null;
  usedCount: number;
  expiresAt: string | null;
  active: boolean;
}

const emptyForm = {
  code: '',
  description: '',
  type: 'percent' as 'percent' | 'flat',
  value: '10',
  minOrder: '0',
  maxDiscount: '',
  usageLimit: '',
  expiresAt: '',
  active: true,
};

export default function CouponsPage() {
  const [rows, setRows] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Coupon | null>(null);

  async function load() {
    setLoading(true);
    try {
      setRows(await api<Coupon[]>('/coupons'));
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    setErr('');
    try {
      await api('/coupons', 'POST', {
        code: form.code.trim().toUpperCase(),
        description: form.description.trim(),
        type: form.type,
        value: Number(form.value),
        minOrder: Number(form.minOrder) || 0,
        maxDiscount: form.maxDiscount ? Number(form.maxDiscount) : null,
        usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
        expiresAt: form.expiresAt || null,
        active: form.active,
      });
      setForm(emptyForm);
      setMsg('Coupon created successfully.');
      await load();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function toggle(c: Coupon) {
    setErr('');
    try {
      await api(`/coupons/${c._id}`, 'PATCH', { active: !c.active });
      await load();
    } catch (e) {
      setErr((e as Error).message);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await api(`/coupons/${deleteTarget._id}`, 'DELETE');
      setDeleteTarget(null);
      await load();
    } catch (e) {
      setErr((e as Error).message);
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Coupons"
        subtitle="Create discount codes for checkout and track usage."
      />

      <form onSubmit={create} className="card space-y-4 p-5 sm:p-6">
        <h2 className="text-base font-bold text-ink">Create new coupon</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="label mb-0 text-sm">Code
            <input required placeholder="SAVE10" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="field mt-1 uppercase" />
          </label>
          <label className="label mb-0 text-sm">Type
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as 'percent' | 'flat' })} className="field mt-1">
              <option value="percent">Percentage (%)</option>
              <option value="flat">Flat amount (₹)</option>
            </select>
          </label>
          <label className="label mb-0 text-sm">Value {form.type === 'percent' ? '(%)' : '(₹)'}
            <input type="number" required min={1} max={form.type === 'percent' ? 100 : undefined} step="0.01" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} className="field mt-1" />
          </label>
          <label className="label mb-0 text-sm">Min order (₹)
            <input type="number" min={0} step="1" value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: e.target.value })} className="field mt-1" />
          </label>
          <label className="label mb-0 text-sm">Max discount cap (₹, optional)
            <input type="number" min={0} step="1" placeholder="No cap" value={form.maxDiscount} onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })} className="field mt-1" />
          </label>
          <label className="label mb-0 text-sm">Usage limit (optional)
            <input type="number" min={1} step="1" placeholder="Unlimited" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} className="field mt-1" />
          </label>
          <label className="label mb-0 text-sm">Expiry date (optional)
            <input type="date" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} className="field mt-1" />
          </label>
          <label className="label mb-0 text-sm">Description (optional)
            <input placeholder="First order discount" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="field mt-1" />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="size-4 accent-green" />
            Active immediately
          </label>
          <button type="submit" disabled={busy} className="btn btn-solid">
            {busy ? 'Creating…' : '+ Create coupon'}
          </button>
        </div>

        {msg && <p role="status" className="text-sm font-semibold text-green-deep">{msg}</p>}
        {err && <p role="alert" className="text-sm font-semibold text-chili">{err}</p>}
      </form>

      <div className="card overflow-x-auto">
        {loading ? (
          <p className="p-6 text-sm text-muted">Loading coupons…</p>
        ) : rows.length === 0 ? (
          <p className="p-6 text-sm text-muted">No coupons created yet.</p>
        ) : (
          <table className="sheet">
            <thead>
              <tr>
                <th>Code</th>
                <th>Discount</th>
                <th>Min order</th>
                <th>Used</th>
                <th>Expires</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c._id}>
                  <td>
                    <span className="font-mono font-bold text-ink">{c.code}</span>
                    {c.description && <span className="block text-xs text-muted">{c.description}</span>}
                  </td>
                  <td className="font-semibold">
                    {c.type === 'percent' ? `${c.value}%` : inr(c.value)}
                    {c.maxDiscount ? <span className="block text-xs font-normal text-muted">Max {inr(c.maxDiscount)}</span> : null}
                  </td>
                  <td>{c.minOrder > 0 ? inr(c.minOrder) : 'None'}</td>
                  <td className="tabular-nums">{c.usedCount}{c.usageLimit ? ` / ${c.usageLimit}` : ''}</td>
                  <td>{c.expiresAt ? new Date(c.expiresAt).toLocaleDateString('en-IN') : 'Never'}</td>
                  <td>
                    <button
                      type="button"
                      onClick={() => toggle(c)}
                      className={`badge cursor-pointer ${c.active ? 'bg-mint text-green-deep' : 'bg-line text-muted'}`}
                    >
                      {c.active ? 'Active' : 'Disabled'}
                    </button>
                  </td>
                  <td className="text-right">
                    <button type="button" onClick={() => setDeleteTarget(c)} className="cursor-pointer text-xs font-bold text-chili hover:underline">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={deleteTarget ? `Delete coupon ${deleteTarget.code}?` : ''}
        message="Customers will no longer be able to apply this code at checkout."
        confirmLabel="Delete coupon"
        danger
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
