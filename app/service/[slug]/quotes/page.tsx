import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { QuoteList, type QuoteItem } from '@/components/QuoteList';
import { localized, money, translator, type MessageKey } from '@/lib/i18n';
import { computeQuote, filterProviders } from '@/lib/pricing';
import { getService, getZone, PROVIDERS } from '@/lib/seed';
import { parseSelection, selectionQuery, type RawSearchParams } from '@/lib/state';
import { findSlot, nextAvailableSlot, slotDayLabel, windowTime } from '@/lib/slots';
import { readLang } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function QuotesPage({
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
  const { answers, zoneId, slotId } = parseSelection(await searchParams);

  const zone = getZone(zoneId);
  const slot = findSlot(slotId);
  // Without an area and a slot there is nothing to price — send them back.
  if (!zone || !slot) redirect(`/service/${slug}/when${selectionQuery({ answers })}`);

  // FR5: the quote is computed here, on the server, from the URL state alone.
  const { eligible, outOfZone, busy } = filterProviders(PROVIDERS, zone.id, slot.id);

  const items: QuoteItem[] = eligible
    .map((provider) => {
      const quote = computeQuote({ service, answers, zone, provider });
      const next = nextAvailableSlot(provider);
      return {
        providerId: provider.id,
        name: provider.name,
        tagline: localized(provider, 'tagline', lang),
        rating: provider.rating,
        reviewCount: provider.reviewCount,
        jobsCompleted: provider.jobsCompleted,
        total: quote.total,
        totalLabel: money(quote.total, lang),
        nextFreeLabel: next
          ? `${slotDayLabel(next, lang)} · ${t(`window.${next.window}` as MessageKey)}`
          : '—',
        bookHref: `/checkout${selectionQuery({
          answers,
          zoneId: zone.id,
          slotId: slot.id,
          providerId: provider.id,
        })}&slug=${slug}`,
        lines: quote.lines.map((line) => ({
          key: line.key,
          label: localized(line, 'label', lang),
          amountLabel: money(line.amount, lang),
        })),
      };
    })
    .sort((a, b) => a.total - b.total);

  const whenHref = `/service/${slug}/when${selectionQuery({ answers, zoneId: zone.id, slotId: slot.id })}`;

  return (
    <div className="space-y-5">
      <Link href={whenHref} className="inline-flex items-center gap-2 text-sm text-ink-700">
        <span aria-hidden className="flip-rtl">
          ←
        </span>
        {t('quotes.changeSlot')}
      </Link>

      <div className="space-y-1">
        <h1 data-testid="quotes-title" className="text-2xl font-semibold sm:text-3xl">
          {t('quotes.title')}
        </h1>
        <p className="text-ink-700">
          {localized(service, 'name', lang)} · {localized(zone, 'name', lang)} ·{' '}
          {slotDayLabel(slot, lang)} {windowTime(slot.window)}
        </p>
      </div>

      {items.length > 0 ? (
        <>
          <p className="text-sm text-ink-500">{t('quotes.count', { n: items.length })}</p>
          <QuoteList items={items} lang={lang} />
        </>
      ) : (
        <div
          data-testid="quotes-empty"
          className="card space-y-3 p-6 text-center"
          role="status"
        >
          <p className="text-3xl" aria-hidden>
            🗓️
          </p>
          <h2 className="text-lg font-semibold">{t('quotes.emptyTitle')}</h2>
          <p className="mx-auto max-w-md text-ink-700">{t('quotes.emptyBody')}</p>
          <Link
            href={whenHref}
            data-testid="quotes-change-slot"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white transition hover:bg-brand-700"
          >
            {t('quotes.changeSlot')}
            <span aria-hidden data-testid="cta-arrow" className="flip-rtl">
              →
            </span>
          </Link>
        </div>
      )}

      <div className="space-y-1 text-sm text-ink-500">
        {outOfZone.length > 0 ? (
          <p data-testid="hidden-out-of-zone">
            {t('quotes.hiddenOutOfZone', {
              n: outOfZone.length,
              zone: localized(zone, 'name', lang),
            })}
          </p>
        ) : null}
        {busy.length > 0 ? (
          <p data-testid="hidden-busy">{t('quotes.hiddenBusy', { n: busy.length })}</p>
        ) : null}
      </div>
    </div>
  );
}
