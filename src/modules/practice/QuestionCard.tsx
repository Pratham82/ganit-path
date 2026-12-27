'use client';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { buildQuestion, topic as getTopic } from '@/modules/curriculum';
import { mark, type Answer } from '@/modules/grading';
import { Figure, MathText, Steps } from '@/modules/lesson';
import type { Outcome } from '@/modules/scheduler';
import { plural } from '@/modules/ui';
import { AnswerInput, emptyAnswer } from './AnswerInput';

export interface Dealt { topic: string; gen: number; seed: number }
interface Props {
  item: Dealt;
  tag: string;
  /** Hints, solutions and "show me how". Off in quizzes and placement. */
  coached: boolean;
  onAnswer: (ok: boolean, hinted: boolean) => Outcome | void;
  onNext: () => void;
  nextLabel?: string;
}
/** One question from start to finish. Give it a key per question so its state starts fresh. */
export function QuestionCard({ item, tag, coached, onAnswer, onNext, nextLabel = 'Next question' }: Props) {
  const t = getTopic(item.topic);
  const q = useMemo(() => buildQuestion(item.topic, item.gen, item.seed), [item]);
  const [value, setValue] = useState<Answer>(() => emptyAnswer(q));
  const [note, setNote] = useState('');
  const [hints, setHints] = useState(0);
  const [result, setResult] = useState<{ ok: boolean; gave: boolean; outcome: Outcome } | null>(null);
  const next = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (result) next.current?.focus({ preventScroll: true }); }, [result]);

  const settle = (ok: boolean, gave = false) => {
    if (result) return;
    setNote('');
    const outcome = onAnswer(ok, hints > 0) ?? {};
    if (coached) setResult({ ok, gave, outcome }); else onNext();
  };
  const submit = (a: Answer) => {
    if (result) return;
    setValue(a);
    const v = mark(q, a);
    if (v.retry) setNote(v.retry); else settle(!!v.ok);
  };
  const maxHints = q.s.length - 1, o = result?.outcome ?? {};
  return (
    <article className={`sheet t-${t.track}`}>
      <div className="where"><span>{coached ? t.name : ''}</span><span>{tag}</span></div>
      <MathText block className="ask scroll">{q.q}</MathText>
      {q.fig && <Figure svg={q.fig} />}
      <AnswerInput q={q} value={value} onChange={setValue} onSubmit={submit} locked={!!result} />
      {note && <p className="hint" role="status">{note}</p>}
      {!result && hints > 0 && <div className="done"><b>Hint</b><Steps steps={q.s.slice(0, hints)} /></div>}
      {!result && (
        <div className="row">
          {q.k !== 'c' && <button className="btn" onClick={() => submit(value)}>Check</button>}
          {coached && hints < maxHints && <button className="btn plain" onClick={() => setHints(hints + 1)}>{hints ? 'Another hint' : 'Give me a hint'}</button>}
          <button className={coached ? 'link' : 'btn plain'} onClick={() => settle(false, true)}>{coached ? 'Show me how' : 'I don’t know'}</button>
        </div>
      )}
      {result && (
        <>
          <p className={`verdict ${result.ok ? 'y' : 'n'}`} role="status">{result.ok ? 'Correct' : result.gave ? 'Here’s how' : 'Not this time'}</p>
          <Steps steps={q.s} />
          {o.passed && <div className="done"><b>You passed {t.name}.</b><span>First review in {plural(o.nextInDays ?? 1, 'day')}.{o.opens?.length ? ` This opens ${o.opens.map((x) => x.name).join(', ')}.` : ''}</span></div>}
          {o.relearn && <div className="done"><span>Two missed reviews in a row, so {t.name} goes back to learning. Two right answers will bring it back.</span></div>}
          {result.ok && !o.passed && o.nextInDays && <p className="note">Next review in {plural(o.nextInDays, 'day')}.{o.helped ? ` It also covered ${plural(o.helped, 'other review')}.` : ''}</p>}
          {result.ok && hints > 0 && !o.nextInDays && <p className="note">With a hint, this one doesn’t count towards passing.</p>}
          <div className="row">
            <button ref={next} className="btn" onClick={onNext}>{o.goalReached ? 'Finish today’s set' : nextLabel}</button>
            {!result.ok && <Link className="link" href={`/topic/${t.id}`}>Read the lesson</Link>}
          </div>
        </>
      )}
    </article>
  );
}
