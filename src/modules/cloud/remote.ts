import type { SupabaseClient } from '@supabase/supabase-js';
import { supabase } from './client';
import { APP } from './config';

export interface Row { data: unknown; rev: number }
export interface Remote {
  load(): Promise<Row | null>;
  /** Saves over revision `rev` (null when there is no row yet). Returns the new revision, or null if another device saved first. */
  save(data: unknown, rev: number | null): Promise<number | null>;
  remove(): Promise<void>;
}
const DUPLICATE = '23505';

export function remoteFor(userId: string, client: () => Promise<Pick<SupabaseClient, 'from'>> = supabase): Remote {
  const table = async () => (await client()).from('app_state');
  return {
    async load() {
      const { data, error } = await (await table()).select('data, rev').eq('user_id', userId).eq('app', APP).maybeSingle();
      if (error) throw new Error(error.message);
      return data as Row | null;
    },
    async save(data, rev) {
      if (rev === null) {
        const r = await (await table()).insert({ user_id: userId, app: APP, data }).select('rev').single();
        if (r.error?.code === DUPLICATE) return null;
        if (r.error) throw new Error(r.error.message);
        return (r.data as { rev: number }).rev;
      }
      const r = await (await table()).update({ data }).eq('user_id', userId).eq('app', APP).eq('rev', rev).select('rev').maybeSingle();
      if (r.error) throw new Error(r.error.message);
      return (r.data as { rev: number } | null)?.rev ?? null;
    },
    async remove() {
      const { error } = await (await table()).delete().eq('user_id', userId).eq('app', APP);
      if (error) throw new Error(error.message);
    },
  };
}
