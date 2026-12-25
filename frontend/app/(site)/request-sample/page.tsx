import { QuotePage } from '@/components/QuotePage';
import { pageMeta } from '@/lib/seo';

export const generateMetadata = () => pageMeta('sample', '/request-sample');

export default function Page() {
  return <QuotePage orderType="sample" />;
}
