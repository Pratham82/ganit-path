'use client';
import { create } from 'zustand';
import { cloud, remoteFor, supabase, syncOnce } from '@/modules/cloud';
import { cleanProgress, mergeProgress, useProgress } from '@/modules/progress';

export interface User { id: string; name: string; email: string }
export type SyncState = 'idle' | 'saving' | 'saved' | 'offline';
interface Account {
  user: User | null;
  sync: SyncState;
  /** Resolves false when the latest changes couldn't be saved. */
  syncNow: () => Promise<boolean>;
  signOut: () => Promise<void>;
  /** Deletes the cloud copy, keeps progress on this device and signs out. */
  forget: () => Promise<boolean>;
}
let running: Promise<boolean> | null = null, again = false;

export const useAccount = create<Account>((set, get) => {
  const run = async (id: string): Promise<boolean> => {
    set({ sync: 'saving' });
    try {
      do {
        again = false;
        await syncOnce({
          read: () => { const p = useProgress.getState(); return { now: p.progress, base: p.base }; },
          write: (now, base) => { if (useProgress.getState().owner === id) useProgress.getState().synced(now, base); },
          parse: cleanProgress, merge: mergeProgress,
        }, remoteFor(id));
      } while (again && get().user?.id === id);
      set({ sync: 'saved' });
      return true;
    } catch { set({ sync: 'offline' }); return false; }
  };
  const leave = async () => { set({ user: null, sync: 'idle' }); await (await supabase()).auth.signOut({ scope: 'local' }); };
  return {
    user: null, sync: 'idle',
    syncNow: () => {
      const id = get().user?.id;
      if (!id) return Promise.resolve(false);
      if (running) { again = true; return running; }
      running = run(id).finally(() => { running = null; });
      return running;
    },
    signOut: async () => { await get().syncNow(); useProgress.getState().close(false); await leave(); },
    forget: async () => {
      const id = get().user?.id;
      if (!id) return false;
      await running;
      try { await remoteFor(id).remove(); } catch { return false; }
      useProgress.getState().close(true);
      await leave();
      return true;
    },
  };
});

/** Follows the session and keeps progress in step with the cloud. Returns a function that stops it. */
export function startAccount(): () => void {
  if (!cloud) return () => {};
  const { syncNow } = useAccount.getState();
  let timer: ReturnType<typeof setTimeout> | undefined, stopAuth = () => {}, stopped = false;
  supabase().then((c) => {
    if (stopped) return;
    const { data } = c.auth.onAuthStateChange((_event, session) => {
      const u = session?.user, now = useAccount.getState().user;
      if (u && u.id === now?.id) return;
      if (!u) { if (useProgress.getState().owner) { useProgress.getState().close(false); useAccount.setState({ user: null, sync: 'idle' }); } return; }
      useAccount.setState({ user: { id: u.id, name: String(u.user_metadata.full_name ?? u.email ?? 'Learner'), email: u.email ?? '' } });
      useProgress.getState().openFor(u.id);
      /* Supabase holds a lock during this callback, so requests must wait until it returns. */
      setTimeout(syncNow, 0);
    });
    stopAuth = () => data.subscription.unsubscribe();
  }).catch(() => useAccount.setState({ sync: 'offline' }));
  const stopEdits = useProgress.subscribe((s, old) => { if (s.edits !== old.edits && useAccount.getState().user) { clearTimeout(timer); timer = setTimeout(syncNow, 1500); } });
  const wake = () => { clearTimeout(timer); syncNow(); };
  document.addEventListener('visibilitychange', wake);
  window.addEventListener('online', wake);
  return () => { stopped = true; stopAuth(); stopEdits(); clearTimeout(timer); document.removeEventListener('visibilitychange', wake); window.removeEventListener('online', wake); };
}
