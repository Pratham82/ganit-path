'use client';
import Link from 'next/link';
import { MODULES, moduleBySlug } from '@/modules/curriculum';
import { useProgress } from '@/modules/progress';
import { isPassed } from '@/modules/scheduler';
import { Band, Bar } from '@/modules/ui';
import { statusOf, TopicTile } from './TopicTile';

export function ModuleView({ slug }: { slug: string }) {
  const p = useProgress((s) => s.progress), m = moduleBySlug(slug)!;
  const i = MODULES.indexOf(m), n = m.topics.filter((t) => isPassed(p, t.id)).length;
  const next = m.topics.find((t) => statusOf(p, t) === 'learn') ?? m.topics.find((t) => statusOf(p, t) === 'ready');
  return (
    <>
      <Band><p>{m.level}</p><h1>{m.name}</h1><p>{m.about}</p></Band>
      <div className={`wrap pad t-${m.track}`}>
        <section className="sec"><div className="sechead"><span>{n} of {m.topics.length} topics passed</span>{next && <Link className="btn" href={`/topic/${next.id}`}>{statusOf(p, next) === 'learn' ? 'Continue' : 'Start'}: {next.name}</Link>}</div><Bar value={n / m.topics.length} /></section>
        <div className="tiles">{m.topics.map((t) => <TopicTile key={t.id} t={t} p={p} />)}</div>
        <div className="row">{MODULES[i - 1] && <Link className="btn plain" href={`/learn/${MODULES[i - 1].slug}`}>Previous: {MODULES[i - 1].name}</Link>}{MODULES[i + 1] && <Link className="btn plain" href={`/learn/${MODULES[i + 1].slug}`}>Next: {MODULES[i + 1].name}</Link>}</div>
      </div>
    </>
  );
}
