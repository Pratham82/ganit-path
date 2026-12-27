import { supabase } from './client';
import { cloud } from './config';

interface GoogleIds {
  initialize(o: { client_id: string; nonce: string; callback: (r: { credential: string }) => void; use_fedcm_for_button?: boolean }): void;
  renderButton(el: HTMLElement, o: Record<string, string | number>): void;
}
declare global { interface Window { google?: { accounts: { id: GoogleIds } } } }

let script: Promise<GoogleIds> | null = null;
function loadGoogle(): Promise<GoogleIds> {
  script ??= new Promise<GoogleIds>((ok, fail) => {
    const s = Object.assign(document.createElement('script'), { src: 'https://accounts.google.com/gsi/client', async: true });
    s.onload = () => (window.google ? ok(window.google.accounts.id) : fail(new Error('Google did not load')));
    s.onerror = () => { script = null; s.remove(); fail(new Error('Google did not load')); };
    document.head.append(s);
  });
  return script;
}
const hex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');

/** Draws Google's button. Google sees a hashed nonce and Supabase checks the original, so a stolen token can't be replayed. */
export async function drawGoogleButton(el: HTMLElement, onResult: (error: string | null) => void) {
  const google = await loadGoogle();
  const nonce = hex(crypto.getRandomValues(new Uint8Array(32)));
  const hashed = hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(nonce))));
  google.initialize({
    client_id: cloud!.googleClientId, nonce: hashed, use_fedcm_for_button: true,
    callback: async ({ credential }) => {
      const { error } = await (await supabase()).auth.signInWithIdToken({ provider: 'google', token: credential, nonce });
      onResult(error?.message ?? null);
    },
  });
  el.replaceChildren();
  google.renderButton(el, { theme: matchMedia('(prefers-color-scheme: dark)').matches ? 'filled_black' : 'outline', size: 'large', text: 'continue_with', width: 260 });
}
