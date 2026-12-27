import type { Metadata } from 'next';
import { MistakeSession } from '@/modules/practice';

export const metadata: Metadata = { title: 'Mistakes' };
export default function Page() {
  return <MistakeSession />;
}
