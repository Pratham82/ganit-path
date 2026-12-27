'use client';
import Link from 'next/link';
import { useState } from 'react';
import { MODULES, TOPICS, type Track } from '@/modules/curriculum';
import { useProgress } from '@/modules/progress';
import { isPassed } from '@/modules/scheduler';
import { Band, Bar } from '@/modules/ui';
import { TopicTile } from './TopicTile';

const GROUPS: [Track, string, string][] = [['core', 'Core math', 'Std 8 algebra up to calculus and discrete maths.'], ['ml', 'Math for ML and DL', 'Vectors up to transformers. Each topic opens when the maths under it is done.']];
export function ModuleList() {
  const p = useProgress((s) => s.progress);
  const [find, setFind] = useState('');
  const word = find.trim().toLowerCase();
  const hits = word ? TOPICS.filter((t) => `${t.name} ${t.idea} ${t.use}`.toLowerCase().includes(word)).sort((a, b) => Number(b.name.toLowerCase().includes(word)) - Number(a.name.toLowerCase().includes(word))) : [];
  return (
    <>
      <Band><h1>{MODULES.length} modules, {TOPICS.length} topics</h1><p>{TOPICS.filter((t) => isPassed(p, t.id)).length} topics passed so far.</p></Band>
      <div className="wrap pad">
        <input className="inp search" type="search" aria-label="Search topics" placeholder="Search topics, like softmax or slope" value={find} onChange={(e) => setFind(e.target.value)} />
        {word ? (hits.length ? <div className="tiles">{hits.map((t) => <TopicTile key={t.id} t={t} p={p} />)}</div> : <p className="note">No topic mentions “{find}”.</p>)
          : GROUPS.map(([track, name, about]) => (
            <section key={track} className={`sec t-${track}`}>
              <div><h2>{name}</h2><p className="note">{about}</p></div>
              <div className="mods">{MODULES.filter((m) => m.track === track).map((m) => {
                const n = m.topics.filter((t) => isPassed(p, t.id)).length;
                return <Link key={m.id} className="mod" href={`/learn/${m.slug}`}><div><h3>{m.name}</h3><p className="note">{m.about}</p></div><div><span className="note">{n} of {m.topics.length} topics</span><Bar value={n / m.topics.length} /></div></Link>;
              })}</div>
            </section>
          ))}
      </div>
    </>
  );
}
