'use client';
import { useEffect } from 'react';

const TONES: Record<string, string> = {
  // Order & lead positive / active
  Delivered: 'bg-mint text-green-deep border border-green/20',
  Won: 'bg-mint text-green-deep border border-green/20',
  paid: 'bg-mint text-green-deep border border-green/20',
  Active: 'bg-mint text-green-deep border border-green/20',
  Yes: 'bg-mint text-green-deep border border-green/20',
  // In progress / attention
  Placed: 'bg-gold/15 text-[#8a6500] border border-gold/40',
  Confirmed: 'bg-[#e8f2fc] text-[#12528f] border border-[#12528f]/20',
  Packed: 'bg-[#eef0fc] text-[#3540a8] border border-[#3540a8]/20',
  Shipped: 'bg-[#e6f6fa] text-[#0b687d] border border-[#0b687d]/20',
  New: 'bg-gold/20 text-[#8a6500] border border-gold/45',
  Contacted: 'bg-[#e8f2fc] text-[#12528f] border border-[#12528f]/20',
  Quoted: 'bg-[#eef0fc] text-[#3540a8] border border-[#3540a8]/20',
  // Negative / alert
  Cancelled: 'bg-chili/10 text-chili border border-chili/25',
  Lost: 'bg-chili/10 text-chili border border-chili/25',
  unpaid: 'bg-chili/10 text-chili border border-chili/25',
  Blocked: 'bg-chili/10 text-chili border border-chili/25',
  failed: 'bg-chili/10 text-chili border border-chili/25',
};

export function StatusBadge({ value }: { value: string }) {
  const cls = TONES[value] || 'bg-[#f1f3ee] text-muted border border-line';
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold capitalize whitespace-nowrap ${cls}`}>
      {value}
    </span>
  );
}

export function AdminPageHeader({
  title,
  subtitle,
  actions,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-[1.65rem]">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="card flex flex-col items-center justify-center px-6 py-12 text-center">
      <p className="text-base font-bold text-ink">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-muted">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Modal({
  open,
  title,
  description,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="fixed inset-0 bg-ink/55 backdrop-blur-[2px]" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-[#e3e8de] bg-white shadow-2xl">
        <div className="h-1 w-full bg-gradient-to-r from-green via-gold to-chili" />
        <div className="p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="modal-title" className="font-sans text-lg font-extrabold text-ink">{title}</h2>
              {description && <p className="mt-1 text-sm text-muted">{description}</p>}
            </div>
            <button
              type="button"
              aria-label="Close modal"
              onClick={onClose}
              className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-tint hover:text-ink"
            >
              ✕
            </button>
          </div>
          <div className="mt-5">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  danger = true,
  busy = false,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Modal open={open} title={title} description={message} onClose={onClose}>
      <div className="flex flex-wrap justify-end gap-2.5">
        <button type="button" className="btn btn-outline" disabled={busy} onClick={onClose}>Cancel</button>
        <button
          type="button"
          disabled={busy}
          onClick={onConfirm}
          className={`btn ${danger ? 'border-chili bg-chili text-white hover:bg-[#940f0b]' : 'btn-solid'}`}
        >
          {busy ? 'Please wait…' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
