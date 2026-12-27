import type { ReactNode } from 'react';

export const Band = ({ children }: { children: ReactNode }) => <div className="band pad">{children}</div>;
export const Bar = ({ value }: { value: number }) => <div className="bar"><i style={{ width: `${value * 100}%` }} /></div>;
export const Pips = ({ on, of }: { on: number; of: number }) => (
  <div className="pips" role="img" aria-label={`${on} of ${of}`}>{Array.from({ length: of }, (_, i) => <i key={i} className={i < on ? 'on' : ''} />)}</div>
);
export function Segmented<T extends string | number>({ value, options, onChange, label }: { value: T; options: [T, string][]; onChange: (v: T) => void; label: string }) {
  return <div className="seg" role="group" aria-label={label}>{options.map(([v, name]) => <button key={v} aria-pressed={v === value} onClick={() => onChange(v)}>{name}</button>)}</div>;
}
export const Loading = () => <p className="wait">Opening your progress…</p>;
export const plural = (n: number, one: string, many = one + 's') => `${n} ${n === 1 ? one : many}`;
