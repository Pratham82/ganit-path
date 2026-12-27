import type { Metadata } from 'next';
import { QuizSession } from '@/modules/practice';

export const metadata: Metadata = { title: 'Mixed quiz' };
export default function Page() {
  return <QuizSession />;
}
