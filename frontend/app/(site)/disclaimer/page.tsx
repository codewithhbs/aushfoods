import { LegalPage } from '@/components/LegalPage';
import { pageMeta } from '@/lib/seo';

export const generateMetadata = () => pageMeta('disclaimer', '/disclaimer');

export default function Page() {
  return <LegalPage pageKey="disclaimer" path="/disclaimer" />;
}
