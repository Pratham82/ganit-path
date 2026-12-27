'use client';
import Link from 'next/link';
import { topic, type Topic } from '@/modules/curriculum';
import type { Progress } from '@/modules/progress';
import { daysUntil, isPassed, PASS } from '@/modules/scheduler';

export type Status = 'passed' | 'learn' | 'ready' | 'locked';
export function statusOf(p: Progress, t: Topic): Status {
  const a = p.topics[t.id];
  return a?.passed ? 'passed' : a?.answered ? 'learn' : t.pre.every((x) => isPassed(p, x)) ? 'ready' : 'locked';
}
export function TopicTile({ t, p }: { t: Topic; p: Progress }) {
  const s = statusOf(p, t), a = p.topics[t.id], left = s === 'passed' ? daysUntil(a.due, new Date()) : 0;
  const note = s === 'passed' ? (left <= 0 ? 'Review due' : `Review in ${left}d`) : s === 'learn' ? `${a.score} of ${PASS}` : s === 'ready' ? 'Ready to learn' : `After ${topic(t.pre.filter((x) => !isPassed(p, x)).at(-1)!).name}`;
  return (
    <Link className={`tile t-${t.track} ${s}`} style={{ '--f': `${((a?.score ?? 0) / PASS) * 100}%` } as React.CSSProperties} href={`/topic/${t.id}`}><span>{t.name}</span><small>{note}</small></Link>
  );
}
