'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { depth, leadsTo, TOPICS, topic, upstream } from '@/modules/curriculum';
import { useProgress } from '@/modules/progress';
import { isPassed } from '@/modules/scheduler';
import { Band, plural } from '@/modules/ui';
import { statusOf } from './TopicTile';

const W = 176, H = 38, COL = 226, ROW = 52, PAD = 20;
/* Columns are prerequisite depth. Inside a column, topics sit near the average height of what they build on. */
function layout() {
  const at = new Map<string, { x: number; y: number }>(), cols: string[][] = [];
  TOPICS.forEach((t) => (cols[depth(t.id)] ??= []).push(t.id));
  cols.forEach((ids, c) => {
    const want = (id: string) => { const pre = topic(id).pre; return pre.length ? pre.reduce((s, p) => s + at.get(p)!.y, 0) / pre.length : 0; };
    if (c) ids.sort((a, b) => want(a) - want(b));
    ids.forEach((id, r) => at.set(id, { x: PAD + c * COL, y: PAD + r * ROW }));
  });
  return { at, width: cols.length * COL - (COL - W) + 2 * PAD, height: Math.max(...cols.map((c) => c.length)) * ROW + PAD };
}
export function SkillGraph() {
  const { progress: p, ready, set } = useProgress();
  const { at, width, height } = useMemo(layout, []);
  const [sel, setSel] = useState<string | null>(null);
  const under = sel ? upstream(sel) : null, inPath = (id: string) => !sel || id === sel || !!under?.has(id);
  const todo = under ? [...under].filter((id) => !isPassed(p, id)).length : 0;
  return (
    <>
      <Band><h1>{sel ? topic(sel).name : 'Skill map'}</h1>
        <p>{sel ? (todo ? `${plural(todo, 'topic')} to pass before this one.` : 'Everything it needs is done.') : 'Everything to the left of a topic comes first. Pick one to see its path.'}</p></Band>
      <div className="wrap pad">
        <div className="row">
          <select className="select" aria-label="Choose a topic" value={sel ?? ''} onChange={(e) => { const id = e.target.value || null; setSel(id); if (id) document.getElementById(`node-${id}`)?.scrollIntoView({ block: 'nearest', inline: 'center' }); }}>
            <option value="">Choose a topic</option>{[...TOPICS].sort((a, b) => a.name.localeCompare(b.name)).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          {sel && <Link className="btn" href={`/topic/${sel}`}>Open the lesson</Link>}
          {sel && ready && !isPassed(p, sel) && <button className="btn plain" disabled={p.settings.target === sel} onClick={() => set({ target: sel })}>{p.settings.target === sel ? 'This is your goal' : 'Make this my goal'}</button>}
          {sel && <button className="link" onClick={() => setSel(null)}>Show everything</button>}
        </div>
        <div className="graph" tabIndex={0} role="region" aria-label="Skill map, scrollable">
          <svg width={width} height={height}>
            {TOPICS.flatMap((t) => leadsTo(t.id).map((n) => {
              const a = at.get(t.id)!, b = at.get(n.id)!, x1 = a.x + W, y1 = a.y + H / 2, y2 = b.y + H / 2, hot = !!sel && inPath(t.id) && inPath(n.id);
              return sel && !hot ? null : <path key={`${t.id}-${n.id}`} className={`edge ${hot ? 'hot' : ''}`} d={`M${x1} ${y1}C${x1 + 40} ${y1} ${b.x - 40} ${y2} ${b.x} ${y2}`} />;
            }))}
            {TOPICS.map((t) => {
              const { x, y } = at.get(t.id)!, name = t.name.length > 24 ? t.name.slice(0, 23) + '…' : t.name;
              return (
                <g key={t.id} id={`node-${t.id}`} className={`node t-${t.track} ${statusOf(p, t)} ${inPath(t.id) ? '' : 'dim'} ${sel === t.id ? 'sel' : ''}`} transform={`translate(${x} ${y})`} role="button" tabIndex={0} aria-label={t.name} aria-pressed={sel === t.id}
                  onClick={() => setSel(sel === t.id ? null : t.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel(sel === t.id ? null : t.id); } }}>
                  <title>{t.name}</title><rect width={W} height={H} rx={7} /><text x={W / 2} y={H / 2 + 5} textAnchor="middle">{name}</text>
                </g>
              );
            })}
          </svg>
        </div>
        <p className="note">Blue topics are core math and orange ones are ML and DL. Filled means passed, and a dashed edge means something before it is still open.</p>
      </div>
    </>
  );
}
