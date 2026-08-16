import Link from 'next/link';
import { ScopeSummary } from '@/components/ScopeSummary';
import { localized, money, translator, type MessageKey } from '@/lib/i18n';
import { answerLines, scopePrompt, templateScope, type ScopeContext } from '@/lib/scope';
import { getProvider, getService, getZone } from '@/lib/seed';
import { formatDate, windowFromSlotId, windowTime } from '@/lib/slots';
import { readBookings, readLang } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function BookingPage({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  const lang = await readLang();
  const t = translator(lang);

  // Straight out of the visitor's cookie — the instance that wrote it is not
  // necessarily the instance rendering this page.
  const { bookings } = await readBookings();
  const booking = bookings.find((b) => b.ref === ref);

  const service = booking ? getService(booking.serviceSlug) : undefined;
  const zone = booking ? getZone(booking.zoneId) : undefined;
  const provider = booking ? getProvider(booking.providerId) : undefined;

  if (!booking || !service || !zone || !provider) {
    return (
      <div className="card space-y-3 p-6 text-center">
        <h1 className="text-xl font-semibold">{t('booking.notFound')}</h1>
        <Link href="/bookings" className="font-medium text-brand-600 underline">
          {t('booking.viewAll')}
        </Link>
      </div>
    );
  }

  const window = windowFromSlotId(booking.slotId);
  const ctx: ScopeContext = {
    service,
    answers: booking.answers,
    zone,
    slot: {
      id: booking.slotId,
      dayOffset: Number(booking.slotId.slice(1).split('-')[0]) || 0,
      window,
      date: booking.slotDate,
    },
    provider,
    total: booking.total,
    lang,
  };

  const slotLabel = `${formatDate(booking.slotDate, lang)} · ${t(
    `window.${window}` as MessageKey,
  )} ${windowTime(window)}`;

  return (
    <div className="space-y-5">
      <section className="card space-y-2 p-6">
        <p className="text-3xl" aria-hidden>
          ✅
        </p>
        <h1 className="text-2xl font-semibold sm:text-3xl">{t('booking.title')}</h1>
        <p className="text-ink-700">{t('booking.subtitle')}</p>
        <p className="text-sm text-ink-500">{t('booking.ref')}</p>
        <p data-testid="booking-ref" className="text-2xl font-semibold tracking-wide">
          {booking.ref}
        </p>
      </section>

      <section className="card space-y-3 p-5">
        <h2 className="text-lg font-semibold">{localized(service, 'name', lang)}</h2>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-ink-500">{t('booking.provider')}</dt>
            <dd data-testid="booking-provider" className="font-medium">
              {provider.name}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-ink-500">{t('booking.slot')}</dt>
            <dd data-testid="booking-slot" className="font-medium">
              {slotLabel}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-ink-500">{t('booking.area')}</dt>
            <dd data-testid="booking-area" className="font-medium">
              {localized(zone, 'name', lang)}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-ink-500">{t('booking.total')}</dt>
            <dd data-testid="booking-total" className="font-medium">
              {money(booking.total, lang)}
            </dd>
          </div>
        </dl>

        <div className="border-t border-[#e3e8ec] pt-3">
          <h3 className="mb-2 text-sm font-semibold">{t('booking.answers')}</h3>
          <dl data-testid="booking-answers" className="space-y-1 text-sm">
            {answerLines(service, booking.answers, lang).map((line) => (
              <div key={line.id} className="flex justify-between gap-4">
                <dt className="text-ink-500">{line.label}</dt>
                <dd className="font-medium">{line.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <ScopeSummary lang={lang} templateText={templateScope(ctx)} prompt={scopePrompt(ctx)} />

      <Link href="/bookings" className="inline-flex items-center gap-2 font-medium text-brand-600">
        {t('booking.viewAll')}
        <span aria-hidden data-testid="cta-arrow" className="flip-rtl">
          →
        </span>
      </Link>
    </div>
  );
}
