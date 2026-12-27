'use client';
import { useEffect, useRef } from 'react';
import type { Question } from '@/modules/curriculum';
import type { Answer } from '@/modules/grading';
import { MathText } from '@/modules/lesson';

export const emptyAnswer = (q: Question): Answer => (q.k === 'm' ? q.a.map((r) => r.map(() => '')) : '');
const PLACEHOLDER = { n: 'Number or fraction', s: 'Like 2, -5', x: 'Like 3x^2 - 4x + 1' };
const FIELD = { className: 'inp', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false } as const;

function keysFor(q: Question): string[] {
  if (q.k === 's') return ['-', ','];
  if (q.k !== 'x') return ['-', '/', '.'];
  const extra = [...(/e\^/.test(q.q) ? ['e^('] : []), ...(/\\ln/.test(q.q) ? ['ln('] : []), ...(/\\sin|\\cos/.test(q.q) ? ['sin(', 'cos('] : [])];
  return ['x', ...(q.q.includes('(x, y)') ? ['y'] : []), '^', '(', ')', '+', '-', '/', ...extra];
}
interface Props { q: Question; value: Answer; onChange: (a: Answer) => void; onSubmit: (a: Answer) => void; locked: boolean }

export function AnswerInput({ q, value, onChange, onSubmit, locked }: Props) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (matchMedia('(hover: hover)').matches) box.current?.querySelector('input')?.focus({ preventScroll: true }); }, []);

  if (q.k === 'c') {
    return (
      <div className="opts">{q.c.map((o) => (
        <button key={o} className={`opt ${locked && o === q.a ? 'good' : locked && o === value ? 'wrong' : ''}`} disabled={locked} onClick={() => onSubmit(o)}><MathText>{o}</MathText></button>
      ))}</div>
    );
  }
  if (q.k === 'm') {
    const v = value as string[][];
    const enter = (el: HTMLInputElement) => {
      const all = [...(box.current?.querySelectorAll('input') ?? [])], empty = all.slice(all.indexOf(el) + 1).find((x) => !x.value.trim());
      if (empty) empty.focus(); else onSubmit(v);
    };
    return (
      <div className="scroll" ref={box}>
        <div className="grid" style={{ gridTemplateColumns: `${q.rows ? 'auto ' : ''}repeat(${q.a[0].length}, 84px)` }}>
          {q.a.map((row, i) => [
            q.rows && <MathText key={`r${i}`}>{`$${q.rows[i]}$`}</MathText>,
            ...row.map((_, j) => (
              <input key={`${i}-${j}`} {...FIELD} aria-label={`Row ${i + 1}, column ${j + 1}`} disabled={locked} value={v[i][j]}
                onChange={(e) => onChange(v.map((r, a) => r.map((x, b) => (a === i && b === j ? e.target.value : x))))}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); enter(e.currentTarget); } }} />
            )),
          ])}
        </div>
      </div>
    );
  }
  const text = value as string;
  const insert = (k: string) => {
    const el = box.current?.querySelector('input'); if (!el) return;
    const a = el.selectionStart ?? text.length, b = el.selectionEnd ?? a;
    onChange(text.slice(0, a) + k + text.slice(b));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(a + k.length, a + k.length); });
  };
  return (
    <div ref={box} className="stackd">
      <input {...FIELD} aria-label="Your answer" placeholder={PLACEHOLDER[q.k]} disabled={locked} value={text} onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onSubmit(text); } }} />
      {!locked && <div className="keys" role="group" aria-label="Insert a symbol">{keysFor(q).map((k) => <button key={k} aria-label={`Insert ${k}`} onClick={() => insert(k)}>{k.replace('-', '−')}</button>)}</div>}
    </div>
  );
}
