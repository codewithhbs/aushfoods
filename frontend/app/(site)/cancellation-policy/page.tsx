import { LegalPage } from '@/components/LegalPage';
import { pageMeta } from '@/lib/seo';

export const generateMetadata = () => pageMeta('cancellation', '/cancellation-policy');

export default function Page() {
  return <LegalPage pageKey="cancellation" path="/cancellation-policy" />;
}
