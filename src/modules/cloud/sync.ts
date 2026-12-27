import type { Remote } from './remote';

/** What an app must provide: where its state lives and how to combine two copies that share a past. */
export interface Synced<T> {
  read(): { now: T; base: T };
  /** Stores the merged state, and what the cloud holds, for the next merge. */
  write(now: T, base: T): void;
  parse(raw: unknown): T;
  merge(base: T, mine: T, theirs: T): T;
}
/** Same content whatever order the keys are in; the database doesn't keep their order. */
export const same = (a: unknown, b: unknown): boolean => stable(a) === stable(b);
const stable = (v: unknown): string =>
  Array.isArray(v) ? `[${v.map(stable).join()}]` : v && typeof v === 'object' ? `{${Object.entries(v).filter(([, x]) => x !== undefined).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => JSON.stringify(k) + stable(x)).join()}}` : JSON.stringify(v) ?? 'null';

/** Pull, merge, push. Retries when another device saves in between. */
export async function syncOnce<T>(app: Synced<T>, remote: Remote): Promise<void> {
  for (let i = 0; i < 5; i++) {
    const row = await remote.load();
    const { now: mine, base } = app.read();
    const theirs = row ? app.parse(row.data) : null;
    const merged = theirs ? app.merge(base, mine, theirs) : mine;
    if (!theirs || !same(merged, theirs)) {
      const rev = await remote.save(merged, row?.rev ?? null);
      if (rev === null) continue;
    }
    /* Keep anything that changed here while the request was in flight. */
    app.write(app.merge(mine, app.read().now, merged), merged);
    return;
  }
  throw new Error('Another device keeps saving');
}
