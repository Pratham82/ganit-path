import type { Metadata } from 'next';
import { PlacementSession } from '@/modules/practice';

export const metadata: Metadata = { title: 'Placement check' };
export default function Page() {
  return <PlacementSession />;
}
