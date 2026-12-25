import { QuotePage } from '@/components/QuotePage';
import { pageMeta } from '@/lib/seo';

export const generateMetadata = () => pageMeta('quote', '/get-quote');

export default function Page() {
  return <QuotePage orderType="bulk" />;
}
