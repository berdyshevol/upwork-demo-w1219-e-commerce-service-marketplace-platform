import { SettingsForm } from '@/components/SettingsForm';
import { translator } from '@/lib/i18n';
import { readLang } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const lang = await readLang();
  const t = translator(lang);

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold sm:text-3xl">{t('settings.title')}</h1>
        <p className="max-w-2xl text-ink-700">{t('settings.subtitle')}</p>
      </div>

      <SettingsForm lang={lang} />

      <p className="max-w-2xl text-sm text-ink-500">{t('scope.shared')}</p>
    </div>
  );
}
