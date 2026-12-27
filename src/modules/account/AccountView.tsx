'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { cloud, drawGoogleButton } from '@/modules/cloud';
import { Band } from '@/modules/ui/parts';
import { useAccount } from './store';

function GoogleButton() {
  const box = useRef<HTMLDivElement>(null);
  const [note, setNote] = useState('');
  useEffect(() => {
    let live = true;
    drawGoogleButton(box.current!, (e) => { if (live && e) setNote(`Sign-in didn’t work: ${e}`); }).catch(() => { if (live) setNote('Google’s button didn’t load. An ad blocker or no connection can cause this.'); });
    return () => { live = false; };
  }, []);
  return <><div ref={box} className="google" /><p role="alert" className="hint">{note}</p></>;
}
export function AccountView() {
  const { user, sync, syncNow, signOut, forget } = useAccount();
  const [asking, setAsking] = useState(false), [note, setNote] = useState('');
  if (!cloud) return <><Band><h1>Account</h1></Band><div className="desk pad"><article className="sheet"><h2>Accounts aren’t set up here</h2><p className="prose">Progress is saved in this browser.</p></article></div></>;
  if (!user) return (
    <>
      <Band><h1>Sign in</h1><p>Keep your progress on every device.</p></Band>
      <div className="desk pad"><article className="sheet">
        <h2>Continue with Google</h2>
        <p className="prose">What you’ve done in this browser comes with you. Google shares your name, email address and profile picture, and nothing else. <Link href="/privacy">How your data is used</Link></p>
        <GoogleButton /><p role="status" className="note">{note}</p>
      </article></div>
    </>
  );
  return (
    <>
      <Band><h1>{user.name}</h1><p>{user.email}</p></Band>
      <div className="desk pad"><article className="sheet">
        <h2>{sync === 'offline' ? 'Not synced yet' : sync === 'saving' ? 'Saving your progress' : 'Your progress is saved'}</h2>
        <p className="prose">{sync === 'offline' ? 'Your latest work is safe in this browser. It will sync when the connection is back.' : 'Sign in on another device to carry on from here.'}</p>
        <div className="row">{sync === 'offline' && <button className="btn" onClick={syncNow}>Try again</button>}<Link className="btn plain" href="/">Back to today</Link><button className="btn plain" onClick={signOut}>Sign out</button></div>
        {asking ? <div className="row"><span>This deletes your progress from your account. It stays on this device.</span><button className="btn bad" onClick={async () => { if (await forget()) { setAsking(false); setNote('Your cloud copy is deleted.'); } else setNote('That didn’t work, so nothing was deleted. Try again when you’re online.'); }}>Delete cloud copy</button><button className="link" onClick={() => setAsking(false)}>Keep it</button></div>
          : <div><button className="link danger" onClick={() => setAsking(true)}>Delete my cloud copy</button></div>}
        <p role="status" className="note">{note}</p>
      </article></div>
    </>
  );
}
