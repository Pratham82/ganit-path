import type { Metadata } from 'next';
import { ModuleList } from '@/modules/map';

export const metadata: Metadata = { title: 'Modules' };
export default function Page() {
  return <ModuleList />;
}
