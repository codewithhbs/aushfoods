import { LegalPage } from '@/components/LegalPage';
import { pageMeta } from '@/lib/seo';

export const generateMetadata = () => pageMeta('cookie', '/cookie-policy');

export default function Page() {
  return <LegalPage pageKey="cookie" path="/cookie-policy" />;
}
