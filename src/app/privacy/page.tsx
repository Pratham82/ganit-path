import type { Metadata } from 'next';
import Link from 'next/link';
import { Band } from '@/modules/ui/parts';

export const metadata: Metadata = { title: 'Privacy', description: 'What Pratham82 Apps, including Ganit Path, store when you sign in.' };
export default function Page() {
  return (
    <>
      <Band><h1>Privacy</h1><p>For Ganit Path and other Pratham82 Apps that share this sign-in. Updated 27 December 2026.</p></Band>
      <div className="desk pad"><article className="sheet">
        <section className="lesson">
          <section className="prose"><h3>Without signing in</h3><p>Your progress stays in your browser. We don’t receive it.</p></section>
          <section className="prose"><h3>When you sign in with Google</h3><p>We receive your name, email address, profile picture link and Google account ID. We use them only to recognise you and show your name. We never see your password, and we don’t ask for access to your Gmail, Drive or anything else.</p></section>
          <section className="prose"><h3>What we store</h3><p>Those details and your progress in each app you use, in a Supabase database in Mumbai, India. Vercel hosts the site. Both handle technical data such as IP addresses to run their services.</p></section>
          <section className="prose"><h3>What we don’t do</h3><p>We don’t sell or share your data, show ads or use tracking.</p></section>
          <section className="prose"><h3>Deleting your data</h3><p>On the <Link href="/account">account page</Link>, “Delete my cloud copy” removes your saved progress at once. To have your account details removed too, contact <a href="https://github.com/Pratham82">Pratham82 on GitHub</a>. You can also remove the app’s access in your Google account settings.</p></section>
        </section>
      </article></div>
    </>
  );
}
