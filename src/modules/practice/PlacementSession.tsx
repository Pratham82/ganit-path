'use client';
import Link from 'next/link';
import { useState } from 'react';
import { MODULES } from '@/modules/curriculum';
import { useProgress } from '@/modules/progress';
import { answerPlacement, knownFrom, placementTopic, startPlacement, type Placement } from '@/modules/scheduler';
import { Band, Loading, plural } from '@/modules/ui';
import { dealHard } from './deal';
import { QuestionCard } from './QuestionCard';

export function PlacementSession() {
  const { ready, place } = useProgress();
  const [run, setRun] = useState<{ s: Placement; item: ReturnType<typeof dealHard> } | null>(null);
  const [added, setAdded] = useState<number | null>(null);
  if (!ready) return <Loading />;
  if (added !== null) return (
    <>
      <Band><h1>Placement done</h1></Band>
      <div className="desk pad"><article className="sheet"><h2>{added ? `${plural(added, 'topic')} marked as known` : 'You’ll start from the beginning'}</h2>
        <p className="prose">{added ? 'They’ll come back as short reviews over the next two weeks. If one turns out shaky, it returns to learning.' : 'That’s a good place to be. Each topic is small, and nothing assumes something you haven’t done here.'}</p>
        <div className="row"><Link className="btn" href="/">Start today’s set</Link></div></article></div>
    </>
  );
  if (!run) return (
    <>
      <Band><h1>Placement check</h1><p>Find your starting point, so you don’t repeat what you know.</p></Band>
      <div className="desk pad"><article className="sheet"><h2>Usually 6 to 15 questions</h2><p className="prose">It moves up module by module and stops when the questions get past what you know. Skip anything unfamiliar: a lucky guess can place you too high.</p>
        <div className="row"><button className="btn" onClick={() => { const s = startPlacement(); setRun({ s, item: dealHard(placementTopic(s)) }); }}>Start the check</button><Link className="btn plain" href="/">Not now</Link></div></article></div>
    </>
  );
  return (
    <>
      <Band><h1>{MODULES[run.s.module].name}</h1><p>Question {run.s.total + 1}</p></Band>
      <div className="desk pad"><QuestionCard key={run.item.seed} item={run.item} tag="Placement" coached={false} onNext={() => {}} onAnswer={(ok) => {
        const s = answerPlacement(run.s, ok);
        if (s.over) setAdded(place(knownFrom(s))); else setRun({ s, item: dealHard(placementTopic(s)) });
      }} /></div>
    </>
  );
}
