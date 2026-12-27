{
/* ---------- text and maths ---------- */
const $ = s => document.querySelector(s), app = $('#app');
const k = (t, d) => { try { return katex.renderToString(t, { displayMode: d, throwOnError: false, strict: false }); } catch { return t.replace(/</g, '&lt;'); } };
const tx = s => String(s).split(/(@@[\s\S]+?@@|\$[\s\S]+?\$)/).map(p => p.startsWith('@@') ? k(p.slice(2, -2), true) : p.length > 1 && p[0] === '$' ? k(p.slice(1, -1), false) : p.replace(/(^|[\s(])-(?=\d)/g, '$1−')).join('');

/* ---------- dates and saved state ---------- */
const PASS = 4, KEY = 'ganit-path-v1';
const day = (o = 0) => { const d = new Date(); d.setDate(d.getDate() + o); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const inDays = s => { const [y, m, d] = s.split('-').map(Number), n = new Date(); return Math.round((new Date(y, m - 1, d) - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5); };
const isDay = s => /^\d{4}-\d\d-\d\d$/.test(s);
const num = v => Number.isFinite(+v) ? +v : 0;
const clean = o => {
  o = o && typeof o === 'object' ? o : {};
  const s = { v: 1, r: num(o.r), u: num(o.u), goal: [5, 10, 20].includes(o.goal) ? o.goal : 10, focus: ['both', 'core', 'ml'].includes(o.focus) ? o.focus : 'both', placed: o.placed ? 1 : 0, t: {}, d: {} };
  for (const id in o.t || {}) if (TOPIC[id]) { const a = o.t[id]; s.t[id] = { s: num(a.s), p: a.p ? 1 : 0, iv: num(a.iv), due: isDay(a.due) ? a.due : '', n: num(a.n), ok: num(a.ok), f: num(a.f), seen: a.seen ? 1 : 0, u: num(a.u) }; }
  for (const d in o.d || {}) if (isDay(d)) s.d[d] = { n: num(o.d[d].n), ok: num(o.d[d].ok), g: o.d[d].g ? 1 : 0, m: String(o.d[d].m || '').replace(/[^yn]/g, '').slice(0, 60) };
  return s;
};
/* join two copies: newest version of each topic, fuller version of each day; a reset wins outright */
const merge = (a, b) => {
  if (a.r !== b.r) return a.r > b.r ? a : b;
  const n = a.u >= b.u ? a : b, o = n === a ? b : a, z = { ...n, placed: a.placed || b.placed, t: { ...o.t }, d: { ...o.d } };
  for (const id in n.t) if (!z.t[id] || n.t[id].u >= z.t[id].u) z.t[id] = n.t[id];
  for (const d in n.d) if (!z.d[d] || n.d[d].n >= z.d[d].n) z.d[d] = n.d[d];
  return z;
};
let st = clean();
try { st = clean(JSON.parse(localStorage.getItem(KEY))); } catch {}
let ref = null, timer = 0, busy = false, again = false;
const say = t => { $('#sync').textContent = t; };
const pull = async () => { const s = await ref.get(); if (s.metadata?.fromCache) throw Error('offline'); return s.exists ? clean(s.data()) : null; };
async function push() {
  if (!ref) return;
  if (busy) { again = true; return; }
  busy = true;
  try { const r = await pull(); if (r) st = merge(st, r); await ref.set(JSON.parse(JSON.stringify(st))); say('Progress saved'); }
  catch { say('Saved on this device'); }
  busy = false;
  if (again) { again = false; push(); }
}
const save = () => { st.u = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} clearTimeout(timer); timer = setTimeout(push, 900); };
addEventListener('visibilitychange', () => { if (document.hidden && timer) { clearTimeout(timer); push(); } });
async function connect() {
  try {
    const [db, user] = await Promise.all([window.claude?.use('db'), window.claude?.use('user')]);
    const id = user && await user.id();
    if (!db || !id) { say('Saved on this device'); return; }
    ref = db.doc('data/users/' + id + '/state');
    const before = JSON.stringify(st.t), r = await pull();
    if (r) { st = merge(st, r); try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} }
    say('Progress saved');
    if (JSON.stringify(st.t) !== before && !(cur && (cur.shown || typed()))) { cur = null; render(); }
  } catch { say('Saved on this device'); }
}

/* ---------- learning rules ---------- */
const T0 = { s: 0, p: 0, iv: 0, due: '', n: 0, ok: 0, f: 0, seen: 0, u: 0 };
const g = id => st.t[id] || T0, edit = id => { const a = st.t[id] = { ...g(id), u: Date.now() }; return a; };
const passed = id => !!g(id).p, open = t => t.pre.every(passed), isDue = id => passed(id) && g(id).due <= day();
const SECT = Object.fromEntries(SECTIONS.map(s => [s.id, s]));
const upstream = (id, out = new Set()) => { TOPIC[id].pre.forEach(p => { if (!out.has(p)) { out.add(p); upstream(p, out); } }); return out; };
const NEEDML = new Set(); TOPICS.filter(t => t.track === 'ml').forEach(t => { NEEDML.add(t.id); upstream(t.id).forEach(x => NEEDML.add(x)); });
const inFocus = t => st.focus === 'both' || (st.focus === 'core' ? t.track === 'core' : NEEDML.has(t.id));
const today = () => st.d[day()] || { n: 0, ok: 0, g: 0, m: '' };
const dueList = () => TOPICS.filter(t => isDue(t.id)).sort((a, b) => g(a.id).due < g(b.id).due ? -1 : 1);
function learning() {
  const f = TOPICS.filter(t => !passed(t.id) && open(t) && inFocus(t));
  const mid = f.filter(t => g(t.id).n || g(t.id).seen).sort((a, b) => g(b.id).u - g(a.id).u);
  if (mid[0]) return mid[0];
  if (st.focus === 'core') return f[0];
  const share = k => { const a = TOPICS.filter(t => t.track === k); return a.filter(t => passed(t.id)).length / a.length; };
  const want = st.focus === 'ml' || share('ml') < share('core') ? 'ml' : 'core';
  return f.find(t => t.track === want) || f[0];
}
function record(id, ok) {
  const a = edit(id), D = st.d[day()] = { ...today() }, msg = { ok };
  a.n++; if (ok) a.ok++; a.seen = 1;
  D.n++; if (ok) D.ok++; D.m = (D.m + (ok ? 'y' : 'n')).slice(0, 60);
  if (D.n >= st.goal && !D.g) { D.g = 1; msg.goal = 1; }
  if (!a.p) {
    a.s = ok ? a.s + 1 : Math.max(0, a.s - 1);
    if (a.s >= PASS) { a.p = 1; a.iv = 1; a.f = 0; a.due = day(1); msg.passed = 1; msg.opens = TOPICS.filter(t => t.pre.includes(id) && !passed(t.id) && open(t)); }
  } else if (ok && a.due <= day()) {
    a.iv = Math.min(180, Math.max(a.iv + 1, Math.round(a.iv * 2.3))); a.due = day(a.iv); a.f = 0; msg.next = a.iv;
    /* using a skill also refreshes the skills beneath it */
    TOPIC[id].pre.forEach(p => { if (isDue(p)) { const b = edit(p); b.due = day(Math.max(1, Math.ceil(b.iv / 2))); } });
  } else if (!ok) {
    a.iv = Math.max(1, Math.floor(a.iv / 3)); a.due = day(1); a.f++;
    if (a.f >= 2) { a.p = 0; a.s = 2; a.f = 0; msg.back = 1; } else msg.next = 1;
  }
  save(); return msg;
}
const streak = () => { let n = 0, i = today().g ? 0 : -1; while (st.d[day(i)]?.g) { n++; i--; } return n; };

/* ---------- the question on the desk ----------
   cur: {mode:'daily'|'topic'|'place', id, gi, seed, lesson, shown, ok, msg}; the question is rebuilt from the seed */
let cur = null, extra = false, place = null, view = 'today', mapTrack = 'core', draft = null;
const make = (id, gi, sd) => { setSeed(sd); return TOPIC[id].gens[gi](); };
const sd = () => Math.floor(Math.random() * 2 ** 31);
function deal(mode, id, lesson) {
  const a = g(id), n = TOPIC[id].gens.length;
  const gi = mode === 'place' ? n - 1 : a.p ? Math.floor(Math.random() * n) : Math.min(n - 1, a.s);
  cur = { mode, id, gi, seed: sd(), lesson: !!lesson, review: mode === 'daily' && !!a.p, shown: false };
  cur.q = make(id, gi, cur.seed); draft = null;
}
function nextDaily() {
  const due = dueList(), l = learning();
  if (!due.length && !l) { const p = TOPICS.filter(t => passed(t.id)); return p.length ? deal('daily', p[Math.floor(Math.random() * p.length)].id) : null; }
  const rev = due.length && (!l || today().n % 2 === 0) ? due[0] : null;
  rev ? deal('daily', rev.id) : deal('daily', l.id, !g(l.id).seen);
}
const typed = () => [...app.querySelectorAll('.inp')].some(e => e.value.trim());
const read = () => { const q = cur.q; if (q.k !== 'm') return $('#ans')?.value ?? ''; return q.a.map((r, i) => r.map((_, j) => $(`#c${i}-${j}`).value)); };

function answerBox(q) {
  if (q.k === 'c') return `<div class="opts">${q.c.map((o, i) => `<button class="opt" data-opt="${i}">${tx(o)}</button>`).join('')}</div>`;
  const at = 'class="inp" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"';
  if (q.k === 'm') { const w = q.a[0].length, r = q.rows; return `<div class="scroll"><div class="grid" style="grid-template-columns:${r ? 'auto ' : ''}repeat(${w},84px)">${q.a.map((row, i) => (r ? `<span>${tx('$' + r[i] + '$')}</span>` : '') + row.map((_, j) => `<input ${at} id="c${i}-${j}" aria-label="Row ${i + 1}, column ${j + 1}">`).join('')).join('')}</div></div>`; }
  const ph = { n: 'Number or fraction', s: 'Like 2, -5', x: 'Like 3x^2 - 4x + 1' }[q.k];
  const keys = q.k === 'x' ? ['x', ...(q.q.includes('(x, y)') ? ['y'] : []), '^', '(', ')', '+', '-', '/', ...(/e\^|\\ln/.test(q.q) ? ['e^(', 'ln('] : [])] : q.k === 's' ? ['-', ','] : ['-', '/', '.'];
  return `<div class="row"><input ${at} id="ans" aria-label="Your answer" placeholder="${ph}"></div><div class="keys" aria-label="Insert a symbol">${keys.map(c => `<button data-key="${c}" aria-label="Insert ${c}">${c.replace('-', '−')}</button>`).join('')}</div>`;
}
const example = (t, i = 0) => { const q = make(t.id, i, 77 + t.i * 31 + i); return `<div class="example"><div class="ask scroll" style="font-size:18px">${tx(q.q)}</div>${q.fig || ''}<ol class="steps">${q.s.map(s => `<li>${tx(s)}</li>`).join('')}</ol></div>`; };
const lesson = t => `<div class="lesson"><section class="prose"><div>${tx(t.idea)}</div></section>${t.fig ? t.fig() : ''}
  <section><h3>Worked example</h3>${example(t)}</section>${t.gens.length > 1 ? `<section><h3>A harder one</h3>${example(t, t.gens.length - 1)}</section>` : ''}
  <section class="prose"><h3>Watch out</h3><p>${tx(t.watch)}</p></section>
  <section class="prose"><h3>${t.track === 'ml' ? 'Where it shows up' : 'Why it matters for ML'}</h3><p>${tx(t.use)}</p></section></div>`;

function sheet() {
  const t = TOPIC[cur.id], s = SECT[t.sec], a = g(t.id), q = cur.q;
  const tag = cur.mode === 'place' ? `Placement check` : cur.lesson ? 'New topic' : a.p || cur.review ? 'Review' : `${Math.min(a.s, PASS)} of ${PASS} to pass`;
  const head = `<div class="where"><span>${cur.lesson ? s.name : t.name}</span><span id="tag">${tag}</span></div>`;
  if (cur.lesson) return `<article class="sheet t-${t.track}">${head}<h2>${t.name}</h2>${lesson(t)}<div class="row"><button class="btn" data-do="begin">Start the questions</button></div></article>`;
  return `<article class="sheet t-${t.track}">${head}<div class="ask scroll">${tx(q.q)}</div>${q.fig || ''}<div id="box">${answerBox(q)}</div><p class="hint" id="hint" role="status"></p>
  <div id="after"><div class="row">${q.k === 'c' ? '' : '<button class="btn" data-do="check">Check</button>'}<button class="btn plain" data-do="giveup">${cur.mode === 'place' ? 'I haven’t learned this' : 'Show me how'}</button></div></div></article>`;
}
function after() {
  const { q, ok, msg = {} } = cur, el = $('#after'), t = TOPIC[cur.id]; if (!el) return;
  $('#hint').textContent = '';
  app.querySelectorAll('.inp,.opt,.keys button').forEach(e => e.disabled = true);
  if (cur.mode !== 'place' && !cur.review) $('#tag').textContent = passed(t.id) ? 'Passed' : `${g(t.id).s} of ${PASS} to pass`;
  const keys = $('.keys'); if (keys) keys.hidden = true;
  if (q.k === 'c') app.querySelectorAll('.opt').forEach((e, i) => { if (q.c[i] === q.a) e.classList.add('good'); else if (i === cur.pick) e.classList.add('wrong'); });
  const extraMsg = msg.passed ? `<div class="done"><b>You passed ${t.name}.</b><span>It comes back for a quick review tomorrow.${msg.opens?.length ? ` This opens ${msg.opens.map(x => x.name).join(', ')}.` : ''}</span></div>`
    : msg.back ? `<div class="done"><span>Two misses in a row, so ${t.name} goes back to learning. A couple of right answers will bring it back.</span></div>`
    : ok && msg.next ? `<p class="note">Next review in ${msg.next} days.</p>` : '';
  el.innerHTML = `<div style="display:grid;gap:14px"><p class="verdict ${ok ? 'y' : 'n'}" role="status">${ok ? 'Correct' : cur.gave ? 'Here’s how' : 'Not this time'}</p>
    <ol class="steps">${q.s.map(s => `<li>${tx(s)}</li>`).join('')}</ol>${extraMsg}
    <div class="row"><button class="btn" data-do="next">${cur.mode === 'daily' && msg.goal ? 'Finish today’s set' : 'Next question'}</button>${!ok && cur.mode !== 'topic' ? `<a class="link" href="#t-${t.id}">Read the lesson</a>` : ''}</div></div>`;
  el.querySelector('.btn').focus({ preventScroll: true });
}
function settle(ok, pick) {
  cur.shown = true; cur.ok = ok; cur.pick = pick;
  if (cur.mode === 'place') return placeNext(ok);
  cur.msg = record(cur.id, ok);
  after(); chrome();
}

/* ---------- placement check ---------- */
function placeStart() { place = { si: 0, qi: 0, right: 0, miss: 0, n: 0, got: [] }; deal('place', SECTIONS[0].anchors[0]); location.hash === '#today' ? render() : location.hash = '#today'; }
function placeNext(ok) {
  const s = SECTIONS[place.si]; place.n++;
  if (ok) { place.right++; place.got.push(s.anchors[place.qi]); }
  place.qi++;
  if (place.qi >= s.anchors.length || (place.qi === 2 && !place.right)) { if (place.right < 2) place.miss++; place.si++; place.qi = 0; place.right = 0; }
  if (place.miss >= 2 || place.si >= SECTIONS.length) {
    const all = new Set(place.got); place.got.forEach(id => upstream(id).forEach(x => all.add(x)));
    let i = 0, c = 0; all.forEach(id => { if (!passed(id)) { const a = edit(id); a.p = 1; a.s = PASS; a.seen = 1; a.iv = 5; a.due = day(2 + i++ % 12); c++; } });
    st.placed = 1; save(); place = { over: 1, c, n: place.n }; cur = null; return render();
  }
  deal('place', SECTIONS[place.si].anchors[place.qi]); render();
}

/* ---------- screens ---------- */
const band = h => `<div class="band pad">${h}</div>`;
function bandToday() {
  const d = today(), G = st.goal, sq = Array.from({ length: G }, (_, i) => { const c = d.m[i] ?? (i < d.n ? 'y' : ''); return `<i class="${c || (i === d.n ? 'now' : '')}">${c === 'y' ? '✓' : c === 'n' ? '✕' : ''}</i>`; }).join(''), s = streak();
  return `<div class="bandrow"><h1>${d.g ? 'Today’s set is done' : d.n ? `${G - d.n} to go today` : `${G} questions for today`}</h1><p class="streak"><b>${s}</b>day streak</p></div><div class="squares" role="img" aria-label="${Math.min(d.n, G)} of ${G} done">${sq}</div>`;
}
function side() {
  const l = learning(), due = dueList(), a = l && g(l.id);
  return `${l ? `<section class="t-${l.track}"><h3>Learning now</h3><a class="link" href="#t-${l.id}">${l.name}</a><div class="pips" role="img" aria-label="${a.s} of ${PASS}">${Array.from({ length: PASS }, (_, i) => `<i class="${i < a.s ? 'on' : ''}"></i>`).join('')}</div><p class="note">${PASS} right answers pass a topic. A miss takes one back.</p></section>` : ''}
  <section><h3>Reviews due</h3>${due.length ? due.slice(0, 4).map(t => `<a class="link" style="padding:4px 0;min-height:0" href="#t-${t.id}">${t.name}</a>`).join('') + (due.length > 4 ? `<p class="note">and ${due.length - 4} more</p>` : '') : '<p class="note">None today.</p>'}</section>
  <section><h3>New topics from</h3><div class="seg">${[['both', 'Both'], ['core', 'Core math'], ['ml', 'ML and DL']].map(([v, n]) => `<button data-focus="${v}" aria-pressed="${st.focus === v}">${n}</button>`).join('')}</div>${st.focus === 'ml' ? '<p class="note">Core topics still appear when an ML topic needs them.</p>' : ''}</section>
  ${st.placed ? '' : `<section><h3>Know some of this already?</h3><p class="note">A short check skips what you can do.</p><button class="btn plain" data-do="place">Take the placement check</button></section>`}`;
}
/* refresh the band and the side column without touching the question */
function chrome() { const b = $('#tb'), s = $('#side'); if (b) b.innerHTML = bandToday(); if (s) s.innerHTML = side(); }
function vToday() {
  if (cur && (cur.mode === 'topic')) cur = null;
  if (place && !place.over) {
    if (!cur) deal('place', SECTIONS[place.si].anchors[place.qi]);
    return band(`<h1>Placement check</h1><p>${SECTIONS[place.si].name}. Question ${place.n + 1}. It stops once the questions get past what you know.</p>`) + `<div class="desk pad">${sheet()}<aside class="side"><section><p class="note">Skip anything unfamiliar. A guess can place you too high.</p><button class="link" data-do="quit">Leave the check</button></section></aside></div>`;
  }
  let main;
  if (place?.over) main = `<article class="sheet"><h2>${place.c ? `${place.c} topics marked as known` : 'You’ll start from the beginning'}</h2><p class="prose">${place.c ? 'They’ll come back as short reviews over the next two weeks. If one turns out shaky, it returns to learning.' : 'That’s a good place to be. Each topic is small, and nothing assumes something you haven’t done here.'}</p><div class="row"><button class="btn" data-do="go">Start today’s set</button></div></article>`;
  else if (today().g && !extra && !(cur && !cur.shown)) { const d = today(); main = `<article class="sheet"><h2>${d.ok} of ${d.n} right today</h2><p class="prose">${dueList().length ? `${dueList().length} reviews are still waiting if you have a few more minutes.` : 'Your reviews are clear. Come back tomorrow and the spacing will do its work.'}</p><div class="row"><button class="btn" data-do="more">Keep going</button><a class="btn plain" href="#map">See the map</a></div></article>`; }
  else { if (!cur || cur.mode !== 'daily') nextDaily(); main = sheet(); }
  return `<div class="band pad" id="tb">${bandToday()}</div><div class="desk pad"><div>${main}</div><aside class="side" id="side">${side()}</aside></div>`;
}
const count = a => a.filter(t => passed(t.id)).length;
function tile(t) {
  const a = g(t.id), miss = t.pre.filter(p => !passed(p));
  const [c, m] = a.p ? ['passed', isDue(t.id) ? 'Review due' : `Review in ${inDays(a.due)}d`] : miss.length && !a.n ? ['locked', `After ${TOPIC[miss[miss.length - 1]].name}`] : a.n ? ['learn', `${a.s} of ${PASS}`] : ['', 'Ready to learn'];
  return `<a class="tile ${c}" style="--f:${a.s / PASS * 100}%" href="#t-${t.id}"><span>${t.name}</span><small>${m}</small></a>`;
}
function vMap() {
  const all = TOPICS.filter(t => t.track === mapTrack);
  return band(`<div class="bandrow"><h1>${mapTrack === 'core' ? 'Core math' : 'Math for ML and DL'}</h1><p>${count(all)} of ${all.length} topics passed</p></div><p>${mapTrack === 'core' ? 'Std 8 algebra up to calculus, in the order it builds.' : 'Vectors up to attention. Each topic opens when the core math under it is done.'}</p>`)
    + `<div class="wrap pad t-${mapTrack}"><div class="seg"><button data-track="core" aria-pressed="${mapTrack === 'core'}">Core math</button><button data-track="ml" aria-pressed="${mapTrack === 'ml'}">Math for ML and DL</button></div>${SECTIONS.filter(s => s.track === mapTrack).map(s => `<section class="sec" id="s-${s.id}"><div class="sechead"><h2>${s.name}</h2><span class="note">${s.level}, ${count(s.topics)} of ${s.topics.length}</span></div><div class="bar"><i style="width:${count(s.topics) / s.topics.length * 100}%"></i></div><div class="tiles">${s.topics.map(tile).join('')}</div></section>`).join('')}</div>`;
}
function vTopic(id) {
  const t = TOPIC[id], a = g(id), miss = t.pre.filter(p => !passed(p)), opens = TOPICS.filter(x => x.pre.includes(id));
  if (cur && (cur.mode !== 'topic' || cur.id !== id)) cur = null;
  const links = l => l.map(x => `<a class="link" style="padding:4px 0;min-height:0" href="#t-${x.id}">${x.name}</a>`).join('');
  return band(`<p>${SECT[t.sec].name}</p><h1>${t.name}</h1><p>${a.p ? (isDue(id) ? 'Passed. A review is due.' : `Passed. Next review in ${inDays(a.due)} days.`) : a.n ? `${a.s} of ${PASS} right answers` : 'Not started'}${a.n ? `, ${Math.round(a.ok / a.n * 100)}% right over ${a.n} questions` : ''}</p>`)
    + `<div class="desk pad"><div>${cur ? sheet() : `<article class="sheet t-${t.track}">${miss.length ? `<div class="done"><span>This will go more easily after ${miss.map(p => `<a href="#t-${p}">${TOPIC[p].name}</a>`).join(' and ')}.</span></div>` : ''}${lesson(t)}<div class="row"><button class="btn" data-do="practise">Practise this topic</button></div></article>`}</div>
    <aside class="side t-${t.track}">${cur ? '<section><button class="link" data-do="lesson">Back to the lesson</button></section>' : ''}${t.pre.length ? `<section><h3>Builds on</h3>${links(t.pre.map(p => TOPIC[p]))}</section>` : ''}${opens.length ? `<section><h3>Leads to</h3>${links(opens)}</section>` : ''}<section><a class="link" href="#map" data-totrack="${t.track}">Back to the map</a></section></aside></div>`;
}
function vProgress() {
  const tot = a => a.reduce((z, t) => { const x = g(t.id); z.n += x.n; z.ok += x.ok; return z; }, { n: 0, ok: 0 }), acc = z => z.n ? Math.round(z.ok / z.n * 100) : null;
  const A = tot(TOPICS), rows = SECTIONS.map(s => ({ s, p: count(s.topics), z: tot(s.topics) })), rated = rows.filter(r => r.z.n >= 8).sort((x, y) => y.z.ok / y.z.n - x.z.ok / x.z.n);
  const best = rated[0], low = rated[rated.length - 1];
  const find = rated.length > 1 && acc(best.z) !== acc(low.z) ? `${best.s.name} is your strongest section at ${acc(best.z)}%. ${low.s.name} is the hardest right now at ${acc(low.z)}%.` : 'Answer about 8 questions in two sections and the gap between your strongest and weakest shows here.';
  const weak = TOPICS.filter(t => g(t.id).n >= 3 && g(t.id).ok / g(t.id).n < .75).sort((a, b) => g(a.id).ok / g(a.id).n - g(b.id).ok / g(b.id).n).slice(0, 6);
  const group = k => { const L = TOPICS.filter(t => t.track === k), z = tot(L); return `<section class="sec t-${k}"><div class="sechead"><h3>${k === 'core' ? 'Core math' : 'Math for ML and DL'}</h3><span class="note">${count(L)} of ${L.length} topics${acc(z) === null ? '' : `, ${acc(z)}% right`}</span></div><div class="cmp">${rows.filter(r => r.s.track === k).map(r => `<a href="#map" data-totrack="${k}" data-sec="${r.s.id}"><b>${r.s.name}</b><span class="bar"><i style="width:${r.p / r.s.topics.length * 100}%"></i></span><span class="r">${r.p}/${r.s.topics.length}</span><span class="r acc note">${r.z.n ? acc(r.z) + '% right' : 'No answers yet'}</span></a>`).join('')}</div></section>`; };
  const wd = (new Date().getDay() + 6) % 7, W = 16, cells = []; for (let i = -(W - 1) * 7 - wd; i <= 6 - wd; i++) { const d = st.d[day(i)]; cells.push(`<i class="${i > 0 ? 'z' : d?.g ? 'b' : d?.n ? 'a' : ''}" title="${day(i)}: ${d?.n || 0} questions"></i>`); }
  return band(`<h1>Progress</h1><div class="nums"><div><b class="big">${count(TOPICS)}</b><span>of ${TOPICS.length} topics passed</span></div><div><b class="big">${streak()}</b><span>day streak</span></div><div><b class="big">${A.n ? acc(A) + '%' : '–'}</b><span>answers right</span></div><div><b class="big">${A.n}</b><span>questions answered</span></div></div>`)
    + `<div class="wrap pad"><section class="sec"><h2>Section by section</h2><p class="prose">${find}</p></section>${group('core')}${group('ml')}
    <div class="two"><section><h2>Topics to revisit</h2>${weak.length ? `<ul class="list">${weak.map(t => `<li><a href="#t-${t.id}"><span>${t.name}</span><span class="note">${Math.round(g(t.id).ok / g(t.id).n * 100)}% right</span></a></li>`).join('')}</ul>` : '<p class="note">Topics where you’re under 75% will be listed here.</p>'}</section>
    <section><h2>Last 16 weeks</h2><div class="cal" role="img" aria-label="Practice days">${cells.join('')}</div><p class="note">Full colour is a finished set, lighter is a partial one.</p></section></div>
    <section class="sec"><h2>Settings</h2><p>Questions a day</p><div class="seg">${[5, 10, 20].map(n => `<button data-goal="${n}" aria-pressed="${st.goal === n}">${n}</button>`).join('')}</div>
    <div class="row"><button class="btn plain" data-do="place">${st.placed ? 'Retake' : 'Take'} the placement check</button><span id="rs"><button class="link" data-do="reset" style="color:var(--bad)">Reset all progress</button></span></div></section></div>`;
}

/* ---------- routing and clicks ---------- */
let last = '';
function render(keep) {
  const h = location.hash.slice(1), id = h.startsWith('t-') && TOPIC[h.slice(2)] ? h.slice(2) : '';
  view = id ? 'topic' : ['map', 'progress'].includes(h) ? h : 'today';
  app.innerHTML = view === 'topic' ? vTopic(id) : { today: vToday, map: vMap, progress: vProgress }[view]();
  document.querySelectorAll('nav a').forEach(a => { const on = a.hash === '#' + view || (view === 'topic' && a.hash === '#map'); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  if (cur?.shown && $('#after')) { fill(cur.val); after(); } else { if (draft) fill(draft); if (matchMedia('(hover:hover)').matches) app.querySelector('.inp')?.focus({ preventScroll: true }); }
  if (!keep && last !== h) scrollTo(0, 0);
  last = h;
}
function fill(v) { if (!v || !cur) return; if (cur.q.k === 'm') cur.q.a.forEach((r, i) => r.forEach((_, j) => { const e = $(`#c${i}-${j}`); if (e) e.value = v[i]?.[j] ?? ''; })); else if ($('#ans')) $('#ans').value = v; }
const check = () => { if (!cur || cur.shown) return; cur.val = read(); const r = mark(cur.q, cur.val); if (r.retry) { $('#hint').textContent = r.retry; return; } settle(r.ok); };
const top = () => { const s = $('.sheet'); if (s && (s.getBoundingClientRect().top < 0)) s.scrollIntoView({ block: 'start' }); };
const DO = {
  check, begin() { edit(cur.id).seen = 1; save(); cur.lesson = false; render(1); top(); },
  giveup() { cur.gave = 1; cur.val = cur.q.k === 'c' ? '' : read(); settle(false); },
  next() { if (cur.mode === 'topic') deal('topic', cur.id); else { cur = null; } render(1); top(); },
  more() { extra = true; cur = null; render(1); }, go() { place = null; cur = null; render(); },
  place: placeStart, quit() { place = null; cur = null; render(); },
  practise() { deal('topic', location.hash.slice(3)); render(1); scrollTo(0, 0); }, lesson() { cur = null; render(1); },
  reset() { $('#rs').innerHTML = '<span class="row"><span>This erases every topic and day.</span><button class="btn bad" data-do="wipe">Erase progress</button><button class="link" data-do="keep">Keep it</button></span>'; },
  keep() { render(1); }, wipe() { const o = st; st = clean({ goal: o.goal, focus: o.focus }); st.r = Date.now(); cur = null; place = null; extra = false; save(); render(1); }
};
document.addEventListener('click', e => {
  const b = e.target.closest('button,a'); if (!b || b.disabled) return; const d = b.dataset;
  if (d.totrack) { mapTrack = d.totrack; if (d.sec) setTimeout(() => $('#s-' + d.sec)?.scrollIntoView(), 60); }
  if (d.do) DO[d.do]();
  else if (d.opt !== undefined) { if (!cur.shown) settle(cur.q.c[+d.opt] === cur.q.a, +d.opt); }
  else if (d.key) { const i = $('#ans'), p = i.selectionStart ?? i.value.length, q = i.selectionEnd ?? p; i.value = i.value.slice(0, p) + d.key + i.value.slice(q); i.focus(); i.setSelectionRange(p + d.key.length, p + d.key.length); }
  else if (d.track) { mapTrack = d.track; render(1); }
  else if (d.goal) { st.goal = +d.goal; const t = st.d[day()]; if (t && t.n >= st.goal) t.g = 1; save(); render(1); }
  else if (d.focus) { st.focus = d.focus; save(); if (cur && !cur.shown && cur.lesson) { cur = null; render(1); } else chrome(); }
});
document.addEventListener('keydown', e => { if (e.key !== 'Enter' || !e.target.classList?.contains('inp')) return; e.preventDefault(); const l = [...app.querySelectorAll('.inp')], n = l.slice(l.indexOf(e.target) + 1).find(x => !x.value.trim()); n ? n.focus() : check(); });
addEventListener('hashchange', () => render());

/* ---------- start; a new version of the page puts the open question back ---------- */
const start = s => {
  if (s?.cur && TOPIC[s.cur.id] && TOPIC[s.cur.id].gens[s.cur.gi]) { cur = { ...s.cur }; cur.q = make(cur.id, cur.gi, cur.seed); draft = s.val || null; extra = !!s.extra; place = s.place || null; mapTrack = s.mapTrack === 'ml' ? 'ml' : 'core'; }
  render(); connect();
};
const hot = window.claude?.hot;
hot?.snapshot?.(() => { const c = cur && { ...cur, q: undefined }; if (c?.msg) c.msg = { ...c.msg, opens: undefined }; return JSON.parse(JSON.stringify({ cur: c, val: cur && !cur.shown && !cur.lesson && $('#box') && cur.q.k !== 'c' ? read() : null, extra, place, mapTrack })); });
hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
}
