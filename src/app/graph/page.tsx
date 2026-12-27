import type { Metadata } from 'next';
import { SkillGraph } from '@/modules/map';

export const metadata: Metadata = { title: 'Skill map' };
export default function Page() {
  return <SkillGraph />;
}
