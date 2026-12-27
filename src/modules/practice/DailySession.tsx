'use client';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { moduleOf, topic } from '@/modules/curriculum';
import { Lesson } from '@/modules/lesson';
import { useProgress } from '@/modules/progress';
import { currentTopic, dayKey, dueReviews, isPassed, nextTask, PASS, quizReady, QUIZ_SIZE, streak } from '@/modules/scheduler';
import { Loading, Pips, plural, Segmented } from '@/modules/ui';
import { deal } from './deal';
import { QuestionCard, type Dealt } from './QuestionCard';

type Item = Dealt & { kind: 'review' | 'learn' | 'extra'; lesson: boolean };

export function DailySession() {
  const { progress: p, ready, owner, answer, see, set } = useProgress();
  const [item, setItem] = useState<Item | null>(null);
  const [extra, setExtra] = useState(false);
  const desk = useRef<HTMLDivElement>(null);
  const now = new Date(), day = p.days[dayKey(now)], goal = p.settings.goal;

  const advance = useCallback((last?: string) => {
    const s = useProgress.getState().progress, task = nextTask(s, new Date(), last);
    setItem(task && { ...deal(s, task.topic.id), kind: task.kind, lesson: task.kind === 'learn' && !s.topics[task.topic.id]?.seen });
    const el = desk.current; if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView();
  }, []);
  /* Pick the first question once progress has loaded, and again when the focus changes. */
  useEffect(() => {
    if (!ready) return;
    if (useProgress.getState().progress.days[dayKey(new Date())]?.done) setItem(null); else advance();
  }, [ready, owner, advance, p.settings.focus, p.settings.target]);
  if (!ready) return <Loading />;

  const answered = day?.answered ?? 0, finished = !!day?.done && !extra;
  const cur = currentTopic(p), due = dueReviews(p, now);
  const t = item && topic(item.topic), a = t && p.topics[t.id];
  const tag = !item ? '' : item.kind === 'learn' && !a?.passed ? `${a?.score ?? 0} of ${PASS} to pass` : item.kind === 'learn' ? 'Passed' : item.kind === 'review' ? 'Review' : 'Extra practice';
  /* The last question stays on screen until it's dismissed. */
  const showSummary = finished && !item;

  return (
    <>
      <div className="band pad">
        <div className="bandrow">
          <h1>{day?.done ? 'Today’s set is done' : answered ? `${goal - answered} to go today` : `${goal} questions for today`}</h1>
          <p className="streak"><b>{streak(p, now)}</b>day streak</p>
        </div>
        <div className="squares" role="img" aria-label={`${Math.min(answered, goal)} of ${goal} done`}>
          {Array.from({ length: goal }, (_, i) => { const m = day?.marks[i]; return <i key={i} className={m ?? (i === answered ? 'now' : '')}>{m === 'y' ? '✓' : m === 'n' ? '✕' : ''}</i>; })}
        </div>
      </div>
      <div className="desk pad" ref={desk}>
        <div>
          {showSummary ? (
            <article className="sheet">
              <h2>{day!.right} of {day!.answered} right today</h2>
              <p className="prose">{due.length ? `${plural(due.length, 'review is', 'reviews are')} still waiting if you have a few more minutes.` : 'Your reviews are clear. Come back tomorrow and the spacing will do its work.'}</p>
              <div className="row"><button className="btn" onClick={() => { setExtra(true); advance(); }}>Keep going</button><Link className="btn plain" href="/learn">See the modules</Link></div>
            </article>
          ) : !item || !t ? <Loading /> : item.lesson ? (
            <article className={`sheet t-${t.track}`}>
              <div className="where"><span>{moduleOf(t).name}</span><span>New topic</span></div>
              <h2>{t.name}</h2>
              <Lesson topic={t} />
              <div className="row"><button className="btn" onClick={() => { see(t.id); setItem({ ...item, lesson: false }); desk.current?.scrollIntoView(); }}>Start the questions</button></div>
            </article>
          ) : (
            <QuestionCard key={`${item.topic}-${item.seed}`} item={item} tag={tag} coached
              onAnswer={(ok, hinted) => answer({ topic: item.topic, gen: item.gen, seed: item.seed, ok, hinted })}
              onNext={() => { if (useProgress.getState().progress.days[dayKey(new Date())]?.done && !extra) setItem(null); else advance(item.topic); }} />
          )}
        </div>
        <aside className="side">
          {quizReady(p) && <section><h3>Quiz ready</h3><p className="note">{QUIZ_SIZE} mixed questions without hints, to see what has stuck.</p><Link className="btn" href="/quiz">Take the quiz</Link></section>}
          {cur && <section className={`t-${cur.track}`}><h3>Learning now</h3><Link className="link" href={`/topic/${cur.id}`}>{cur.name}</Link><Pips on={p.topics[cur.id]?.score ?? 0} of={PASS} /></section>}
          <section>
            <h3>Reviews due</h3>
            {due.slice(0, 4).map((d) => <Link key={d.id} className="link tight" href={`/topic/${d.id}`}>{d.name}</Link>)}
            <p className="note">{due.length > 4 ? `and ${due.length - 4} more` : due.length ? '' : 'None today.'}</p>
          </section>
          {p.settings.target && !isPassed(p, p.settings.target) ? (
            <section><h3>Working towards</h3><Link className="link tight" href={`/topic/${p.settings.target}`}>{topic(p.settings.target).name}</Link><button className="link tight" onClick={() => set({ target: null })}>Clear this goal</button></section>
          ) : (
            <section><h3>New topics from</h3><Segmented label="New topics from" value={p.settings.focus} options={[['both', 'Both'], ['core', 'Core math'], ['ml', 'ML and DL']]} onChange={(focus) => set({ focus })} />{p.settings.focus === 'ml' && <p className="note">Core topics still appear when an ML topic needs them.</p>}</section>
          )}
          {!p.placed && <section><h3>Know some of this already?</h3><p className="note">A short check skips what you can do.</p><Link className="btn plain" href="/placement">Take the placement check</Link></section>}
        </aside>
      </div>
    </>
  );
}
