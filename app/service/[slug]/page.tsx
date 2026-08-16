import Link from 'next/link';
import { notFound } from 'next/navigation';
import { QuestionForm } from '@/components/QuestionForm';
import { localized, translator } from '@/lib/i18n';
import { getService } from '@/lib/seed';
import { parseSelection, type RawSearchParams } from '@/lib/state';
import { readLang } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function ServiceQuestionsPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<RawSearchParams>;
}) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  const lang = await readLang();
  const t = translator(lang);
  const { answers } = parseSelection(await searchParams);

  return (
    <div className="space-y-5">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-ink-700">
        <span aria-hidden className="flip-rtl">
          ←
        </span>
        {t('nav.services')}
      </Link>

      <div className="space-y-1">
        <h1 className="flex items-center gap-2 text-2xl font-semibold sm:text-3xl">
          <span aria-hidden>{service.icon}</span>
          {localized(service, 'name', lang)}
        </h1>
        <p className="text-ink-700">{t('questions.subtitle')}</p>
      </div>

      <QuestionForm service={service} lang={lang} initialAnswers={answers} />
    </div>
  );
}
