import { LegalPage } from '@/components/LegalPage';
import { pageMeta } from '@/lib/seo';

export const generateMetadata = () => pageMeta('refund', '/refund-policy');

export default function Page() {
  return <LegalPage pageKey="refund" path="/refund-policy" />;
}
