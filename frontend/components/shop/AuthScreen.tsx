import Link from 'next/link';
import { Icon } from '../Icon';
import { LoginForm } from './LoginForm';

const PERKS = [['truck', 'Track every order and download invoices'], ['heart', 'Save products and reorder in one click'], ['pin', 'Keep delivery addresses ready for checkout'], ['mail', 'See the status of your quote enquiries']];

export function AuthScreen({ t, next, register }: { t: any; next: string; register?: boolean }) {
  const q = next === '/account' ? '' : `?next=${next}`;
  const tab = (on: boolean) => `flex-1 rounded-full py-2 text-center text-sm font-bold ${on ? 'bg-green text-white' : 'text-muted hover:text-green'}`;
  return (
    <div className="bg-mint px-4 py-10 pb-24">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl lg:grid-cols-[1fr_1.15fr]">
        <div className="bg-gradient-to-br from-green to-green-deep p-8 text-white sm:p-10">
          <h2 className="h2">{register ? 'Join Aushfoods' : 'Welcome back'}</h2>
          <p className="mt-3 text-white/85">One account for your orders, samples and enquiries.</p>
          <ul className="mt-8 space-y-4 max-lg:hidden">
            {PERKS.map(([icon, text]) => <li key={text} className="flex items-center gap-4"><span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/15"><Icon name={icon} size={20} /></span>{text}</li>)}
          </ul>
        </div>
        <div className="p-6 sm:p-10">
          <nav aria-label="Sign in or register" className="flex gap-1 rounded-full bg-mint p-1">
            <Link href={`/login${q}`} aria-current={register ? undefined : 'page'} className={tab(!register)}>Sign in</Link>
            <Link href={`/register${q}`} aria-current={register ? 'page' : undefined} className={tab(!!register)}>Register</Link>
          </nav>
          <h1 className="page-title mt-6">{register ? 'Create your account' : 'Sign in'}</h1>
          <p className="mt-2 text-muted">{t.intro}</p>
          <LoginForm key={register ? 'r' : 'l'} t={t} next={next} register={register} />
          <p className="mt-5 text-sm text-muted">By continuing you agree to our <Link href="/terms" className="link">Terms</Link> and <Link href="/privacy-policy" className="link">Privacy policy</Link>.</p>
        </div>
      </div>
    </div>
  );
}

/** Only same-site paths, so the link cannot send people elsewhere. */
export const safeNext = (next?: string) => (typeof next === 'string' && /^\/(cart|shop|account)(\/[\w-]+)*$/.test(next) ? next : '/account');
