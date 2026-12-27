'use client';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { leadsTo, moduleOf, topic } from '@/modules/curriculum';
import { useProgress } from '@/modules/progress';
import { daysUntil, isPassed, PASS } from '@/modules/scheduler';
import { Band, plural } from '@/modules/ui';
import { deal } from './deal';
import { QuestionCard, type Dealt } from './QuestionCard';

/** The topic page around a lesson that was rendered on the server. */
export function TopicPractice({ id, children }: { id: string; children: ReactNode }) {
  const t = topic(id), m = moduleOf(t);
  const { progress: p, ready, answer, set } = useProgress();
  const [item, setItem] = useState<Dealt | null>(null);
  const a = p.topics[id], missing = t.pre.filter((x) => !isPassed(p, x)), left = a?.passed ? daysUntil(a.due, new Date()) : 0;
  const status = !ready ? '\u00a0' : a?.passed ? (left <= 0 ? 'Passed. A review is due.' : `Passed. Next review in ${plural(left, 'day')}.`) : a?.answered ? `${a.score} of ${PASS} right answers` : 'Not started';
  const list = (ids: string[]) => ids.map((x) => <Link key={x} className="link tight" href={`/topic/${x}`}>{topic(x).name}</Link>);
  const start = () => { setItem(deal(useProgress.getState().progress, id)); scrollTo(0, 0); };
  return (
    <>
      <Band><p><Link href={`/learn/${m.slug}`}>{m.name}</Link></p><h1>{t.name}</h1><p>{status}{ready && a?.answered ? ` ${Math.round((a.right / a.answered) * 100)}% right over ${plural(a.answered, 'question')}.` : ''}</p></Band>
      <div className="desk pad">
        <div>
          {item && <QuestionCard key={item.seed} item={item} coached tag={a?.passed ? 'Passed' : `${a?.score ?? 0} of ${PASS} to pass`} onAnswer={(ok, hinted) => answer({ ...item, ok, hinted })} onNext={() => setItem(deal(useProgress.getState().progress, id))} />}
          <article className={`sheet t-${t.track}`} hidden={!!item}>
            {ready && missing.length > 0 && <div className="done"><span>This will go more easily after {missing.map((x, i) => <span key={x}>{i ? ' and ' : ''}<Link href={`/topic/${x}`}>{topic(x).name}</Link></span>)}.</span></div>}
            {children}
            <div className="row"><button className="btn" disabled={!ready} onClick={start}>Practise this topic</button></div>
          </article>
        </div>
        <aside className={`side t-${t.track}`}>
          {item && <section><button className="link" onClick={() => setItem(null)}>Back to the lesson</button></section>}
          {t.pre.length > 0 && <section><h3>Builds on</h3>{list(t.pre)}</section>}
          {leadsTo(id).length > 0 && <section><h3>Leads to</h3>{list(leadsTo(id).map((x) => x.id))}</section>}
          {ready && !a?.passed && missing.length > 0 && <section>{p.settings.target === id ? <><p className="note">This is your goal. New topics are chosen to get you here.</p><button className="link tight" onClick={() => set({ target: null })}>Clear this goal</button></> : <button className="btn plain" onClick={() => set({ target: id })}>Make this my goal</button>}</section>}
        </aside>
      </div>
    </>
  );
}
