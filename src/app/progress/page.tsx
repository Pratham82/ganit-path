import type { Metadata } from 'next';
import { ProgressView } from '@/modules/insights';

export const metadata: Metadata = { title: 'Progress' };
export default function Page() {
  return <ProgressView />;
}
