/** This app's id in the shared table. The only line that differs between apps. */
export const APP = 'ganit-path';

/* All three values are public by design. Access is guarded by row level security. */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
/** Null until every value is set. The app then works without accounts. */
export const cloud = url && key && googleClientId ? { url, key, googleClientId } : null;
