'use client';
import { useRouter } from 'next/navigation';
import { Icon } from '../Icon';
import { useCart } from './CartProvider';

export function WishButton({ slug, name, className = '' }: { slug: string; name: string; className?: string }) {
  const { user, saved, toggleSaved, notify } = useCart();
  const router = useRouter();
  const on = saved.some((s) => s.slug === slug);
  return (
    <button type="button" aria-pressed={on} aria-label={`${on ? 'Remove from' : 'Add to'} saved list: ${name}`} title={on ? 'Saved' : 'Save for later'}
      onClick={async () => {
        if (!user) return router.push(`/login?next=/shop/${slug}`);
        try { await toggleSaved(slug); } catch (e) { notify((e as Error).message, { error: true }); }
      }}
      className={`flex size-10 cursor-pointer items-center justify-center rounded-full border bg-white shadow-sm ${on ? 'border-green text-green [&_path]:fill-green' : 'border-line text-muted hover:text-green'} ${className}`}>
      <Icon name="heart" size={20} />
    </button>
  );
}
