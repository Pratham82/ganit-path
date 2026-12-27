'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { buildQuestion, newSeed, topic } from '@/modules/curriculum';
import { MathText, Steps } from '@/modules/lesson';
import { useProgress } from '@/modules/progress';
import { QUIZ_EVERY, quizReady, quizTopics } from '@/modules/scheduler';
import { Band, Loading, plural } from '@/modules/ui';
import { QuestionCard, type Dealt } from './QuestionCard';

export function QuizSession() {
  const { progress: p, ready, answer, finishQuiz } = useProgress();
  const [items, setItems] = useState<Dealt[] | null>(null);
  const [marks, setMarks] = useState<boolean[]>([]);
  const done = !!items && marks.length === items.length;
  useEffect(() => { if (done) finishQuiz(marks.filter(Boolean).length, marks.length); }, [done]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!ready) return <Loading />;
  const list = quizTopics(p), last = p.quizzes.at(-1);
  const start = () => { setMarks([]); setItems(list.map((t) => ({ topic: t.id, seed: newSeed(), gen: Math.floor(Math.random() * t.gens.length) }))); };

  if (!items) return (
    <>
      <Band><h1>Mixed quiz</h1><p>Questions from different modules, in no particular order and without hints. Working out what kind of question it is counts as part of the practice.</p></Band>
      <div className="desk pad"><article className="sheet">
        {list.length < 4 ? <><h2>Pass 4 topics to unlock quizzes</h2><p className="prose">You’ve passed {list.length} so far.</p><div className="row"><Link className="btn" href="/">Go to today’s set</Link></div></>
          : <><h2>{plural(list.length, 'question')}</h2><p className="prose">{quizReady(p) || !last ? 'Missed topics come back as reviews tomorrow.' : `Quizzes work best about every ${QUIZ_EVERY} answers. You’ve done ${p.sinceQuiz} since the last one, but you can take one any time.`}{last ? ` Last time you got ${last.right} of ${last.total}.` : ''}</p><div className="row"><button className="btn" onClick={start}>Start the quiz</button></div></>}
      </article></div>
    </>
  );
  if (done) {
    const missed = items.filter((_, i) => !marks[i]);
    return (
      <>
        <Band><h1>{marks.filter(Boolean).length} of {marks.length} right</h1><p>{missed.length ? 'The topics you missed will come back tomorrow.' : 'Everything has stuck. Those topics won’t need a review for a while.'}</p></Band>
        <div className="desk pad"><div className="lesson wide">
          {missed.map((m) => { const q = buildQuestion(m.topic, m.gen, m.seed); return <article key={m.seed} className={`sheet t-${topic(m.topic).track}`}><div className="where"><Link href={`/topic/${m.topic}`}>{topic(m.topic).name}</Link></div><MathText block className="ask small scroll">{q.q}</MathText><Steps steps={q.s} /></article>; })}
          <div className="row"><Link className="btn" href="/">Back to today</Link></div>
        </div></div>
      </>
    );
  }
  const i = marks.length;
  return (
    <>
      <Band><h1>Question {i + 1} of {items.length}</h1></Band>
      <div className="desk pad"><QuestionCard key={items[i].seed} item={items[i]} tag="Quiz" coached={false} onAnswer={(ok) => { answer({ ...items[i], ok, quiz: true }); setMarks((m) => [...m, ok]); }} onNext={() => {}} />
        <aside className="side"><section><h3>So far</h3><div className="answers">{items.map((x, j) => <i key={x.seed} className={j < i ? (marks[j] ? 'y' : 'n') : ''}>{j < i ? (marks[j] ? '✓' : '✕') : ''}</i>)}</div></section></aside></div>
    </>
  );
}
