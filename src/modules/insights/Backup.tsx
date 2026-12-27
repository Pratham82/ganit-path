'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useAccount } from '@/modules/account';
import { cloud } from '@/modules/cloud';
import { cleanProgress, emptyProgress, useProgress } from '@/modules/progress';
import { dayKey } from '@/modules/scheduler';

export function Backup() {
  const { progress, replace } = useProgress(), user = useAccount((s) => s.user);
  const [note, setNote] = useState(''), [asking, setAsking] = useState(false);
  const download = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' }));
    Object.assign(document.createElement('a'), { href: url, download: `ganit-path-${dayKey(new Date())}.json` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const restore = async (f?: File) => {
    if (!f) return;
    try { replace(cleanProgress(JSON.parse(await f.text()))); setNote('Backup restored.'); } catch { setNote('That file isn’t a Ganit Path backup, so nothing changed.'); }
  };
  return (
    <section className="sec">
      <h2>Your data</h2>
      <p className="prose">{user ? 'Progress is saved to your account and in this browser.' : `Progress is kept in this browser only. ${cloud ? 'Sign in to sync it, or download' : 'Download'} a backup to move it to another device.`}</p>
      <div className="row">
        <button className="btn plain" onClick={download}>Download a backup</button>
        <label className="btn plain file">Restore a backup<input type="file" accept="application/json,.json" onChange={(e) => { restore(e.target.files?.[0]); e.target.value = ''; }} /></label>
        <Link className="btn plain" href="/placement">{progress.placed ? 'Retake' : 'Take'} the placement check</Link>
      </div>
      {asking ? <div className="row"><span>This erases every topic and day{user ? ', on all your devices' : ''}.</span><button className="btn bad" onClick={() => { replace({ ...emptyProgress(), settings: { ...progress.settings, target: null } }); setAsking(false); setNote('Progress erased.'); }}>Erase progress</button><button className="link" onClick={() => setAsking(false)}>Keep it</button></div>
        : <div><button className="link danger" onClick={() => setAsking(true)}>Reset all progress</button></div>}
      <p role="status" className="note">{note}</p>
    </section>
  );
}
