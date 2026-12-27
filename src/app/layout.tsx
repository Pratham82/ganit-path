import '@fontsource/figtree/latin-400.css';
import '@fontsource/figtree/latin-500.css';
import '@fontsource/figtree/latin-600.css';
import '@fontsource/gabarito/latin-700.css';
import 'katex/dist/katex.min.css';
import './globals.css';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Shell } from '@/modules/ui';

export const metadata: Metadata = {
  title: { default: 'Ganit Path', template: '%s | Ganit Path' },
  description: 'A free maths course from Std 8 algebra to the maths behind machine learning and deep learning.',
};
export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body><Shell>{children}</Shell></body></html>;
}
