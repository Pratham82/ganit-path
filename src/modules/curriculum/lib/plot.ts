/* small graph on squared paper */
type Fn = (x: number) => number;
type Pt = [number, number];
export interface PlotOptions {
  x: Pt; y: Pt; alt?: string; eq?: boolean | number; circle?: number;
  f?: [Fn, string?][]; fill?: [Fn, number, number]; poly?: Pt[][];
  v?: [number, number, number, number, string?, string?][]; p?: [number, number, string?][]; t?: [number, number, string][];
}
export function plot(o: PlotOptions): string {
  const [a, b] = o.x, [c, d] = o.y, W = 340, H = o.eq ? Math.round(W * (d - c) / (b - a)) : 220;
  const X_ = (x: number) => (x - a) / (b - a) * W, Y_ = (y: number) => H - (y - c) / (d - c) * H, f1 = (v: number) => v.toFixed(1);
  let s = '';
  const sx = (b - a) > 14 ? 2 : 1, sy = (d - c) > 14 ? 2 : (d - c) < 3 ? .5 : 1;
  for (let x = Math.ceil(a / sx) * sx; x <= b; x += sx) s += `<line class="g" x1="${f1(X_(x))}" x2="${f1(X_(x))}" y1="0" y2="${H}"/>`;
  for (let y = Math.ceil(c / sy) * sy; y <= d; y += sy) s += `<line class="g" y1="${f1(Y_(y))}" y2="${f1(Y_(y))}" x1="0" x2="${W}"/>`;
  if (o.fill) { const [f, p, q] = o.fill; let t = `M${f1(X_(p))} ${f1(Y_(0))}`; for (let i = 0; i <= 60; i++) { const x = p + (q - p) * i / 60; t += `L${f1(X_(x))} ${f1(Y_(f(x)))}`; } s += `<path class="area" d="${t}L${f1(X_(q))} ${f1(Y_(0))}Z"/>`; }
  s += `<line class="ax" x1="0" x2="${W}" y1="${f1(Y_(0))}" y2="${f1(Y_(0))}"/><line class="ax" y1="0" y2="${H}" x1="${f1(X_(0))}" x2="${f1(X_(0))}"/>`;
  (o.f || []).forEach(([f, k = 'k1']) => { let t = '', on = 0; for (let i = 0; i <= 200; i++) { const x = a + (b - a) * i / 200, y = f(x); if (!isFinite(y) || y < c - (d - c) || y > d + (d - c)) { on = 0; continue; } t += `${on ? 'L' : 'M'}${f1(X_(x))} ${f1(Y_(y))}`; on = 1; } s += `<path class="${k}" d="${t}"/>`; });
  if (o.circle) s += `<circle class="k1" cx="${f1(X_(0))}" cy="${f1(Y_(0))}" r="${f1(X_(o.circle) - X_(0))}"/>`;
  (o.poly || []).forEach(p => { s += `<polygon class="area" points="${p.map(([x, y]) => f1(X_(x)) + ',' + f1(Y_(y))).join(' ')}"/>`; });
  (o.v || []).forEach(([x0, y0, x1, y1, k = 'k1', l]) => { const p = X_(x1), q = Y_(y1), t = Math.atan2(q - Y_(y0), p - X_(x0)), h = (z: number) => `${f1(p - 11 * Math.cos(t + z))},${f1(q - 11 * Math.sin(t + z))}`; s += `<line class="${k}" x1="${f1(X_(x0))}" y1="${f1(Y_(y0))}" x2="${f1(p)}" y2="${f1(q)}"/><polygon class="${k} head" points="${f1(p)},${f1(q)} ${h(.42)} ${h(-.42)}"/>`; if (l) s += `<text x="${f1(Math.min(W - 40, p + 8))}" y="${f1(Math.max(16, q - 6))}">${l}</text>`; });
  (o.p || []).forEach(([x, y, l]) => { s += `<circle class="dot" cx="${f1(X_(x))}" cy="${f1(Y_(y))}" r="5"/>`; if (l) s += `<text x="${f1(Math.min(W - 60, X_(x) + 9))}" y="${f1(Math.max(16, Y_(y) - 9))}">${l}</text>`; });
  (o.t || []).forEach(([x, y, l]) => { s += `<text x="${f1(X_(x))}" y="${f1(Y_(y))}">${l}</text>`; });
  return `<svg class="plot" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.alt || 'Graph'}">${s}</svg>`;
}
