import { LegalPage } from '@/components/LegalPage';
import { pageMeta } from '@/lib/seo';

export const generateMetadata = () => pageMeta('privacy', '/privacy-policy');

export default function Page() {
  return <LegalPage pageKey="privacy" path="/privacy-policy" />;
}
