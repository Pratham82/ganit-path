'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cloud } from '@/modules/cloud';
import { useAccount } from './store';

const NOTE = { idle: '', saving: 'Saving', saved: 'Saved', offline: 'Not synced' };
export function AccountLink() {
  const { user, sync } = useAccount(), path = usePathname();
  if (!cloud) return null;
  return <Link className="acct" href="/account" aria-current={path === '/account' ? 'page' : undefined}>{user ? <>{user.name.split(' ')[0]} <small>{NOTE[sync]}</small></> : 'Sign in'}</Link>;
}
