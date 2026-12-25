import { LegalPage } from '@/components/LegalPage';
import { pageMeta } from '@/lib/seo';

export const generateMetadata = () => pageMeta('shipping', '/shipping-policy');

export default function Page() {
  return <LegalPage pageKey="shipping" path="/shipping-policy" />;
}
