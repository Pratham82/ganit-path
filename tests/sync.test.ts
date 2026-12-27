import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { beforeAll, describe, expect, it } from 'vitest';
import { syncOnce, type Remote, type Row } from '@/modules/cloud';
import { cleanProgress, emptyProgress, mergeProgress, type Progress } from '@/modules/progress';
import { record } from '@/modules/scheduler';

const at = (min: number) => new Date(2027, 0, 1, 9, min);
const say = (p: Progress, topic: string, ok: boolean, min: number, seed = min) => record(p, { topic, gen: 0, seed, ok }, at(min)).progress;
const json = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

describe('merging two devices', () => {
  const base = say(say(emptyProgress(), 'neg', true, 1), 'neg', false, 2);
  it('changes nothing when both agree', () => expect(mergeProgress(base, base, base)).toEqual(base));
  it('adds up work done on both, once', () => {
    const phone = say(say(base, 'neg', true, 3), 'vec', true, 4), mac = say(base, 'neg', true, 5);
    const m = mergeProgress(base, phone, mac);
    expect(m.topics.neg.answered).toBe(4);
    expect(m.topics.vec.answered).toBe(1);
    expect(Object.values(m.days)[0]).toMatchObject({ answered: 5, right: 4, marks: 'ynyyy' });
    expect(mergeProgress(m, m, m)).toEqual(m);
    expect(mergeProgress(mac, mac, m)).toEqual(m);
  });
  it('drops a mistake fixed on one device and keeps a new one', () => {
    const fixed = say(base, 'neg', true, 9, 2), other = say(base, 'vec', false, 8);
    expect(mergeProgress(base, fixed, other).mistakes.map((m) => m.topic)).toEqual(['vec']);
  });
  it('lets a reset win over older work, but keeps work done after it', () => {
    const wiped = { ...emptyProgress(), resetAt: 99 };
    expect(mergeProgress(base, wiped, say(base, 'vec', true, 7))).toEqual(wiped);
    const after = say(wiped, 'vec', true, 8);
    expect(mergeProgress(base, base, after)).toEqual(after);
  });
});

/** A cloud with one row, and hooks for things that happen mid-request. */
function fakeCloud(row: Row | null = null) {
  const c = { row, saves: 0, beforeSave: (() => {}) as () => void };
  const remote: Remote = {
    load: async () => json(c.row),
    save: async (data, rev) => { const f = c.beforeSave; c.beforeSave = () => {}; f(); if ((c.row?.rev ?? null) !== rev) return null; c.saves++; c.row = { data: json(data), rev: (rev ?? 0) + 1 }; return c.row.rev; },
    remove: async () => { c.row = null; },
  };
  return { c, remote };
}
function device(now: Progress) {
  const d = { now, base: emptyProgress(), sync: (r: Remote) => syncOnce({ read: () => ({ now: d.now, base: d.base }), write: (n, b) => { d.now = n; d.base = b; }, parse: cleanProgress, merge: mergeProgress }, r) };
  return d;
}
describe('syncing', () => {
  it('brings two devices to the same place without double counting', async () => {
    const { c, remote } = fakeCloud(), a = device(say(emptyProgress(), 'neg', true, 1)), b = device(say(emptyProgress(), 'neg', true, 2));
    for (const d of [a, b, a, b, a]) await d.sync(remote);
    expect(a.now).toEqual(b.now);
    expect(a.now.topics.neg.answered).toBe(2);
    expect(c.saves).toBe(2);
  });
  it('retries when another device saves first', async () => {
    const { c, remote } = fakeCloud({ data: json(emptyProgress()), rev: 1 }), a = device(say(emptyProgress(), 'neg', true, 1));
    c.beforeSave = () => { c.row = { data: json(say(emptyProgress(), 'vec', true, 2)), rev: 2 }; };
    await a.sync(remote);
    expect(Object.keys(a.now.topics).sort()).toEqual(['neg', 'vec']);
    expect(cleanProgress(c.row!.data)).toEqual(a.now);
  });
  it('keeps answers given while saving', async () => {
    const { c, remote } = fakeCloud(), a = device(say(emptyProgress(), 'neg', true, 1));
    c.beforeSave = () => { a.now = say(a.now, 'neg', true, 2); };
    await a.sync(remote);
    expect(a.now.topics.neg.answered).toBe(2);
    await a.sync(remote);
    expect(cleanProgress(c.row!.data).topics.neg.answered).toBe(2);
  });
});

describe('database rules', () => {
  const db = new PGlite(), A = '00000000-0000-0000-0000-00000000000a', B = '00000000-0000-0000-0000-00000000000b';
  const as = async (role: string, user: string | null, sql: string) => {
    await db.exec(`reset role; select set_config('request.uid', '${user ?? ''}', false); set role ${role};`);
    try { return await db.query<Record<string, unknown>>(sql); } finally { await db.exec('reset role'); }
  };
  beforeAll(async () => {
    /* The parts of Supabase the migration relies on, including its default grants. */
    await db.exec(`create role anon; create role authenticated; create schema auth; create table auth.users (id uuid primary key);
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.uid', true), '')::uuid $$;
      grant usage on schema auth, public to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;
      alter default privileges in schema public grant all on tables to anon, authenticated;
      insert into auth.users values ('${A}'), ('${B}');`);
    const sql = readFileSync(new URL('../supabase/migrations/20261227000000_app_state.sql', import.meta.url), 'utf8');
    await db.exec(sql); await db.exec(sql); // safe to run twice
    await as('authenticated', A, `insert into app_state (app, data) values ('ganit-path', '{"n":1}')`);
  });
  it('lets people read and change only their own row', async () => {
    expect((await as('authenticated', A, 'select * from app_state')).rows).toHaveLength(1);
    expect((await as('authenticated', B, 'select * from app_state')).rows).toHaveLength(0);
    expect((await as('authenticated', B, `update app_state set data = '{}' returning 1`)).rows).toHaveLength(0);
    expect((await as('authenticated', B, 'delete from app_state returning 1')).rows).toHaveLength(0);
  });
  it('stops anyone writing as someone else', async () => {
    await expect(as('authenticated', B, `insert into app_state (user_id, app, data) values ('${A}', 'other', '{}')`)).rejects.toThrow(/row-level security/);
    await expect(as('authenticated', A, `update app_state set user_id = '${B}'`)).rejects.toThrow(/row-level security/);
  });
  it('shuts out signed-out visitors', async () => { await expect(as('anon', null, 'select * from app_state')).rejects.toThrow(/permission denied/); });
  it('counts revisions itself and limits size', async () => {
    const r = await as('authenticated', A, `update app_state set data = '{"n":2}', rev = 500 where rev = 1 returning rev`);
    expect(Number(r.rows[0].rev)).toBe(2);
    expect((await as('authenticated', A, `update app_state set data = '{}' where rev = 1 returning rev`)).rows).toHaveLength(0);
    await expect(as('authenticated', A, `update app_state set data = to_jsonb(repeat('x', 1000001))`)).rejects.toThrow(/check constraint/);
  });
});
