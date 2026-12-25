import { LegalPage } from '@/components/LegalPage';
import { pageMeta } from '@/lib/seo';

export const generateMetadata = () => pageMeta('terms', '/terms');

export default function Page() {
  return <LegalPage pageKey="terms" path="/terms" />;
}
