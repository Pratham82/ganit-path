import type { SupabaseClient } from '@supabase/supabase-js';
import { APP, cloud } from './config';

let client: Promise<SupabaseClient> | null = null;
/** Loads Supabase only when it is needed. */
export function supabase(): Promise<SupabaseClient> {
  if (!cloud) throw new Error('Accounts are not set up');
  const { url, key } = cloud;
  client ??= import('@supabase/supabase-js').then(({ createClient }) => createClient(url, key, { auth: { storageKey: `${APP}-auth`, detectSessionInUrl: false } }));
  return client;
}
