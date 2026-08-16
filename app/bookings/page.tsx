import Link from 'next/link';
import { localized, money, translator, type MessageKey } from '@/lib/i18n';
import { getProvider, getService, getZone } from '@/lib/seed';
import { formatDate, windowFromSlotId } from '@/lib/slots';
import { readBookings, readLang } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function BookingsPage() {
  const lang = await readLang();
  const t = translator(lang);
  const { bookings } = await readBookings();
  const ordered = [...bookings].reverse();

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold sm:text-3xl">{t('bookings.title')}</h1>
        <p className="text-ink-700">{t('bookings.subtitle')}</p>
      </div>

      {ordered.length === 0 ? (
        <div data-testid="bookings-empty" className="card space-y-3 p-6 text-center">
          <p className="text-ink-700">{t('bookings.empty')}</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white"
          >
            {t('bookings.emptyCta')}
            <span aria-hidden data-testid="cta-arrow" className="flip-rtl">
              →
            </span>
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {ordered.map((booking) => {
            const service = getService(booking.serviceSlug);
            const zone = getZone(booking.zoneId);
            const provider = getProvider(booking.providerId);
            if (!service || !zone || !provider) return null;
            const window = windowFromSlotId(booking.slotId);
            return (
              <li
                key={booking.ref}
                data-testid={`booking-row-${booking.ref}`}
                className="card flex flex-wrap items-center justify-between gap-3 p-5"
              >
                <div className="space-y-1">
                  <p className="font-semibold">
                    <span aria-hidden className="me-2">
                      {service.icon}
                    </span>
                    {localized(service, 'name', lang)}
                  </p>
                  <p className="text-sm text-ink-500">
                    {booking.ref} · {provider.name} · {localized(zone, 'name', lang)}
                  </p>
                  <p className="text-sm text-ink-500">
                    {formatDate(booking.slotDate, lang)} · {t(`window.${window}` as MessageKey)}
                  </p>
                </div>
                <div className="text-end">
                  <p className="text-lg font-semibold">{money(booking.total, lang)}</p>
                  <Link
                    href={`/booking/${booking.ref}`}
                    className="text-sm font-medium text-brand-600 underline"
                  >
                    {t('bookings.view')}
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
