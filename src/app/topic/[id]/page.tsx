import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { findTopic, TOPICS } from '@/modules/curriculum';
import { Lesson } from '@/modules/lesson';
import { TopicPractice } from '@/modules/practice';

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => TOPICS.map((t) => ({ id: t.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: findTopic((await params).id)?.name };
}
/** Lessons are rendered at build time; only the practice runs in the browser. */
export default async function Page({ params }: Props) {
  const t = findTopic((await params).id);
  if (!t) notFound();
  return <TopicPractice key={t.id} id={t.id}><Lesson topic={t} /></TopicPractice>;
}
