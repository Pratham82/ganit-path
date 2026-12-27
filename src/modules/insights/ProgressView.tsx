'use client';
import Link from 'next/link';
import { MODULES, TOPICS, type Topic, type Track } from '@/modules/curriculum';
import { useProgress, type Progress } from '@/modules/progress';
import { dayKey, isPassed, streak } from '@/modules/scheduler';
import { Band, Bar, Loading, Segmented } from '@/modules/ui';
import { Backup } from './Backup';

const ENOUGH = 8, WEEKS = 16, FORECAST = 14;
const totals = (p: Progress, ts: Topic[]) => ts.reduce((z, t) => ({ n: z.n + (p.topics[t.id]?.answered ?? 0), ok: z.ok + (p.topics[t.id]?.right ?? 0) }), { n: 0, ok: 0 });
const pct = (z: { n: number; ok: number }) => (z.n ? Math.round((z.ok / z.n) * 100) : null);

export function ProgressView() {
  const { progress: p, ready, set } = useProgress();
  if (!ready) return <Loading />;
  const now = new Date(), day = (i: number) => dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + i));
  const passed = (ts: Topic[]) => ts.filter((t) => isPassed(p, t.id)).length, all = totals(p, TOPICS);
  const rows = MODULES.map((m) => ({ m, n: passed(m.topics), z: totals(p, m.topics) }));
  const rated = rows.filter((r) => r.z.n >= ENOUGH).sort((a, b) => b.z.ok / b.z.n - a.z.ok / a.z.n), best = rated[0], low = rated.at(-1);
  const rate = (t: Topic) => p.topics[t.id].right / p.topics[t.id].answered;
  const weak = TOPICS.filter((t) => (p.topics[t.id]?.answered ?? 0) >= 3 && rate(t) < 0.75).sort((a, b) => rate(a) - rate(b)).slice(0, 6);
  const wd = (now.getDay() + 6) % 7, first = -(WEEKS - 1) * 7 - wd;
  const ahead = Array.from({ length: FORECAST }, (_, i) => ({ i, n: TOPICS.filter((t) => isPassed(p, t.id) && (i ? p.topics[t.id].due === day(i) : p.topics[t.id].due <= day(0))).length })), peak = Math.max(1, ...ahead.map((x) => x.n));
  const group = (k: Track, name: string) => {
    const ts = TOPICS.filter((t) => t.track === k), a = pct(totals(p, ts));
    return (
      <section className={`sec t-${k}`}>
        <div className="sechead"><h3>{name}</h3><span className="note">{passed(ts)} of {ts.length} topics{a === null ? '' : `, ${a}% right`}</span></div>
        <div className="cmp">{rows.filter((r) => r.m.track === k).map(({ m, n, z }) => (
          <Link key={m.id} href={`/learn/${m.slug}`}><b>{m.name}</b><Bar value={n / m.topics.length} /><span className="r">{n}/{m.topics.length}</span><span className="r acc note">{z.n ? `${pct(z)}% right` : 'No answers yet'}</span></Link>
        ))}</div>
      </section>
    );
  };
  return (
    <>
      <Band><h1>Progress</h1><div className="nums">{([[passed(TOPICS), `of ${TOPICS.length} topics passed`], [streak(p, now), 'day streak'], [all.n ? `${pct(all)}%` : '–', 'answers right'], [all.n, 'questions answered']] as const).map(([v, l]) => <div key={l}><b className="big">{v}</b><span>{l}</span></div>)}</div></Band>
      <div className="wrap pad">
        <section className="sec"><h2>Module by module</h2><p className="prose">{best && low && pct(best.z) !== pct(low.z) ? `${best.m.name} is your strongest module at ${pct(best.z)}%. ${low.m.name} is the hardest right now at ${pct(low.z)}%.` : `Answer about ${ENOUGH} questions in two modules and the gap between your strongest and weakest shows here.`}</p></section>
        {group('core', 'Core math')}{group('ml', 'Math for ML and DL')}
        <div className="two">
          <section><h2>Reviews in the next 2 weeks</h2><div className="fore" role="img" aria-label={ahead.map((x) => `${x.i ? `in ${x.i} days` : 'today'}: ${x.n}`).join(', ')}>{ahead.map((x) => <div key={x.i}><span>{x.n || ''}</span><i style={{ height: `${(x.n / peak) * 100}%` }} /><small>{x.i ? new Date(now.getFullYear(), now.getMonth(), now.getDate() + x.i).getDate() : 'Now'}</small></div>)}</div></section>
          <section><h2>Topics to revisit</h2>{weak.length ? <ul className="list">{weak.map((t) => <li key={t.id}><Link href={`/topic/${t.id}`}><span>{t.name}</span><span className="note">{Math.round(rate(t) * 100)}% right</span></Link></li>)}</ul> : <p className="note">Topics where you’re under 75% will be listed here.</p>}</section>
          <section><h2>Last {WEEKS} weeks</h2><div className="cal" role="img" aria-label="Practice days">{Array.from({ length: WEEKS * 7 }, (_, j) => { const i = first + j, d = p.days[day(i)]; return <i key={i} className={i > 0 ? 'z' : d?.done ? 'b' : d?.answered ? 'a' : ''} title={`${day(i)}: ${d?.answered ?? 0} questions`} />; })}</div><p className="note">Full colour is a finished set, lighter is a partial one.</p></section>
          <section><h2>Quizzes</h2>{p.quizzes.length ? <ul className="list">{p.quizzes.slice(-6).reverse().map((q) => <li key={q.at}><span className="line"><span>{new Date(q.at).toLocaleDateString(undefined, { day: 'numeric', month: 'long' })}</span><b>{q.right} of {q.total}</b></span></li>)}</ul> : <p className="note">Your quiz scores will be listed here.</p>}<div><Link className="btn plain" href="/quiz">Go to quizzes</Link></div></section>
        </div>
        <section className="sec"><h2>Questions a day</h2><Segmented label="Questions a day" value={p.settings.goal} options={[[5, '5'], [10, '10'], [20, '20']]} onChange={(goal) => set({ goal })} /></section>
        <Backup />
      </div>
    </>
  );
}
