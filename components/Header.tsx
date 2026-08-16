import Link from 'next/link';
import { LangToggle } from './LangToggle';
import { translator } from '@/lib/i18n';
import type { Lang } from '@/lib/types';

export function Header({ lang }: { lang: Lang }) {
  const t = translator(lang);

  return (
    <header className="border-b border-[#e3e8ec] bg-white">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold text-ink-900">
          <span aria-hidden className="text-xl">
            🏠
          </span>
          <span>{t('brand')}</span>
        </Link>

        <nav className="ms-auto flex items-center gap-3 text-sm">
          <Link href="/bookings" className="text-ink-700 hover:text-brand-600">
            {t('nav.bookings')}
          </Link>
          <Link href="/settings" className="text-ink-700 hover:text-brand-600">
            {t('nav.settings')}
          </Link>
          <LangToggle label={t('lang.switch')} />
        </nav>
      </div>
    </header>
  );
}
