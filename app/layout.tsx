import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { dir, translator } from '@/lib/i18n';
import { readLang } from '@/lib/store';
import './globals.css';

export const metadata: Metadata = {
  title: 'ServiceMatch — instant home-service quotes',
  description:
    'Pick a service, answer a short question set, and compare live quotes from every provider covering your area.',
};

export const dynamic = 'force-dynamic';

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await readLang();
  const t = translator(lang);

  return (
    <html lang={lang} dir={dir(lang)}>
      <body className="antialiased">
        <Header lang={lang} />
        <main className="mx-auto w-full max-w-5xl px-4 pb-16 pt-6 sm:px-6">{children}</main>
        <footer className="mx-auto w-full max-w-5xl px-4 pb-10 text-xs text-ink-500 sm:px-6">
          {t('demo.note')}
        </footer>
      </body>
    </html>
  );
}
