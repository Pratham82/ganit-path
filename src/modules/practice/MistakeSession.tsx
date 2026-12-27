'use client';
import Link from 'next/link';
import { useState } from 'react';
import { buildQuestion, topic } from '@/modules/curriculum';
import { MathText } from '@/modules/lesson';
import { useProgress, type Mistake } from '@/modules/progress';
import { Band, Loading, plural } from '@/modules/ui';
import { QuestionCard } from './QuestionCard';

export function MistakeSession() {
  const { progress: p, ready, answer } = useProgress();
  const [item, setItem] = useState<(Mistake & { round: number }) | null>(null);
  if (!ready) return <Loading />;
  const open = (m: Mistake | undefined) => { setItem(m ? { ...m, round: (item?.round ?? 0) + 1 } : null); scrollTo(0, 0); };
  const rest = p.mistakes.filter((m) => m.seed !== item?.seed);
  return (
    <>
      <Band><h1>Mistakes</h1><p>{p.mistakes.length ? `${plural(p.mistakes.length, 'question')} to put right. Each one leaves the list when you get it.` : 'Questions you miss are kept here, exactly as you saw them.'}</p></Band>
      <div className="desk pad">
        <div className="lesson wide">
          {item && <QuestionCard key={`${item.seed}-${item.round}`} item={item} tag="Second try" coached onAnswer={(ok, hinted) => answer({ topic: item.topic, gen: item.gen, seed: item.seed, ok, hinted })} onNext={() => open(rest[0])} nextLabel={rest.length ? 'Next mistake' : 'Done'} />}
          {!item && !p.mistakes.length && <article className="sheet"><h2>Nothing to fix</h2><div className="row"><Link className="btn" href="/">Go to today’s set</Link></div></article>}
          {!item && p.mistakes.map((m) => (
            <article key={`${m.topic}-${m.gen}-${m.seed}`} className={`sheet t-${topic(m.topic).track}`}>
              <div className="where"><Link href={`/topic/${m.topic}`}>{topic(m.topic).name}</Link><span>{new Date(m.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</span></div>
              <MathText block className="ask small scroll">{buildQuestion(m.topic, m.gen, m.seed).q}</MathText>
              <div className="row"><button className="btn plain" onClick={() => open(m)}>Try it again</button></div>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
