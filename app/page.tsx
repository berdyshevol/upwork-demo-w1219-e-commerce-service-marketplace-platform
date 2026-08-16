import Link from 'next/link';
import { localized, money, translator } from '@/lib/i18n';
import { SERVICES } from '@/lib/seed';
import { readLang } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function CataloguePage() {
  const lang = await readLang();
  const t = translator(lang);

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 data-testid="catalogue-title" className="text-2xl font-semibold sm:text-3xl">
          {t('catalogue.title')}
        </h1>
        <p className="max-w-2xl text-ink-700">{t('catalogue.subtitle')}</p>
      </section>

      <ul className="grid gap-4 sm:grid-cols-2">
        {SERVICES.map((service) => (
          <li key={service.id}>
            <Link
              href={`/service/${service.slug}`}
              data-testid={`service-card-${service.slug}`}
              className="card flex h-full flex-col gap-3 p-5 transition hover:border-brand-500"
            >
              <div className="flex items-start gap-3">
                <span aria-hidden className="text-3xl">
                  {service.icon}
                </span>
                <div className="space-y-1">
                  <h2 className="text-lg font-semibold">{localized(service, 'name', lang)}</h2>
                  <p className="text-sm text-ink-700">{localized(service, 'description', lang)}</p>
                </div>
              </div>

              <div className="mt-auto flex items-center justify-between pt-2">
                <span
                  data-testid={`service-price-${service.slug}`}
                  className="text-sm text-ink-500"
                >
                  {t('catalogue.from')}{' '}
                  <strong className="text-base text-ink-900">
                    {money(service.basePrice, lang)}
                  </strong>
                </span>
                <span className="flex items-center gap-1 text-sm font-medium text-brand-600">
                  {t('catalogue.cta')}
                  <span aria-hidden data-testid="cta-arrow" className="flip-rtl">
                    →
                  </span>
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
