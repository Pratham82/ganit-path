'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { AccountLink, startAccount } from '@/modules/account';
import { useProgress } from '@/modules/progress';

const LINKS: [string, string, string[]][] = [
  ['/', 'Today', ['/placement', '/quiz']], ['/learn', 'Modules', ['/topic']], ['/graph', 'Skill map', []], ['/mistakes', 'Mistakes', []], ['/progress', 'Progress', []],
];
export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname(), load = useProgress((s) => s.load), saved = useProgress((s) => s.saved);
  useEffect(() => { load(); return startAccount(); }, [load]);
  const on = (href: string, also: string[]) => (href === '/' ? path === '/' : path.startsWith(href)) || also.some((a) => path.startsWith(a));
  return (
    <>
      <header className="top">
        <Link className="brand" href="/">Ganit Path</Link>
        <nav aria-label="Main">{LINKS.map(([href, name, also]) => <Link key={href} href={href} aria-current={on(href, also) ? 'page' : undefined}>{name}</Link>)}</nav>
        <AccountLink />
      </header>
      {!saved && <p className="pad warn" role="alert">This browser isn’t saving your progress. Private browsing or full storage can cause this.</p>}
      <main>{children}</main>
    </>
  );
}
