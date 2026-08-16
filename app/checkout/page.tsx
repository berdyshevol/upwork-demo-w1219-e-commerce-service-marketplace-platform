import Link from 'next/link';
import { redirect } from 'next/navigation';
import { CheckoutForm } from '@/components/CheckoutForm';
import { localized, money, translator, type MessageKey } from '@/lib/i18n';
import { computeQuote } from '@/lib/pricing';
import { answerLines } from '@/lib/scope';
import { getProvider, getService, getZone } from '@/lib/seed';
import { findSlot, slotDayLabel, windowTime } from '@/lib/slots';
import { parseSelection, selectionQuery, type RawSearchParams } from '@/lib/state';
import { readLang } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const sp = await searchParams;
  const slug = typeof sp.slug === 'string' ? sp.slug : '';
  const { answers, zoneId, slotId, providerId } = parseSelection(sp);

  const service = getService(slug);
  const zone = getZone(zoneId);
  const slot = findSlot(slotId);
  const provider = getProvider(providerId);
  if (!service || !zone || !slot || !provider) redirect('/');

  const lang = await readLang();
  const t = translator(lang);
  const quote = computeQuote({ service, answers, zone, provider });
  const query = selectionQuery({ answers, zoneId, slotId, providerId }).slice(1);
  const backHref = `/service/${slug}/quotes${selectionQuery({ answers, zoneId, slotId })}`;

  return (
    <div className="space-y-5">
      <Link href={backHref} className="inline-flex items-center gap-2 text-sm text-ink-700">
        <span aria-hidden className="flip-rtl">
          ←
        </span>
        {t('quotes.title')}
      </Link>

      <h1 className="text-2xl font-semibold sm:text-3xl">{t('checkout.title')}</h1>

      <div className="grid gap-5 md:grid-cols-2">
        <section className="card space-y-3 p-5">
          <h2 className="text-lg font-semibold">{t('checkout.summary')}</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-ink-500">{t('nav.services')}</dt>
              <dd className="font-medium">{localized(service, 'name', lang)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-ink-500">{t('booking.provider')}</dt>
              <dd className="font-medium">{provider.name}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-ink-500">{t('booking.area')}</dt>
              <dd className="font-medium">{localized(zone, 'name', lang)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-ink-500">{t('booking.slot')}</dt>
              <dd className="font-medium">
                {slotDayLabel(slot, lang)} · {t(`window.${slot.window}` as MessageKey)}{' '}
                {windowTime(slot.window)}
              </dd>
            </div>
            {answerLines(service, answers, lang).map((line) => (
              <div key={line.id} className="flex justify-between gap-4">
                <dt className="text-ink-500">{line.label}</dt>
                <dd className="font-medium">{line.value}</dd>
              </div>
            ))}
          </dl>

          <div className="space-y-1 border-t border-[#e3e8ec] pt-3 text-sm">
            {quote.lines.map((line) => (
              <div key={line.key} className="flex justify-between gap-4">
                <span className="text-ink-700">{localized(line, 'label', lang)}</span>
                <span className="tabular-nums">{money(line.amount, lang)}</span>
              </div>
            ))}
            <div className="flex justify-between gap-4 border-t border-[#e3e8ec] pt-2 text-base font-semibold">
              <span>{t('quotes.total')}</span>
              <span className="tabular-nums">{money(quote.total, lang)}</span>
            </div>
          </div>
        </section>

        <CheckoutForm
          lang={lang}
          slug={slug}
          query={query}
          amountLabel={money(quote.total, lang)}
        />
      </div>
    </div>
  );
}
