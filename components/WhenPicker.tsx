'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { money, translator } from '@/lib/i18n';
import { selectionQuery } from '@/lib/state';
import type { Answers, Lang } from '@/lib/types';

export interface ZoneOption {
  id: string;
  name: string;
  surcharge: number;
}

export interface DayOption {
  offset: number;
  label: string;
}

export interface WindowOption {
  id: string;
  label: string;
  time: string;
}

export interface ProviderAvailability {
  id: string;
  zoneIds: string[];
  unavailableSlots: string[];
}

export function WhenPicker({
  slug,
  lang,
  answers,
  zones,
  days,
  windows,
  providers,
  initialZoneId,
  initialSlotId,
}: {
  slug: string;
  lang: Lang;
  answers: Answers;
  zones: ZoneOption[];
  days: DayOption[];
  windows: WindowOption[];
  providers: ProviderAvailability[];
  initialZoneId: string;
  initialSlotId: string;
}) {
  const t = translator(lang);
  const router = useRouter();
  const [zoneId, setZoneId] = useState(initialZoneId);
  const [slotId, setSlotId] = useState(initialSlotId);

  useEffect(() => {
    const qs = selectionQuery({ answers, zoneId, slotId });
    window.history.replaceState(null, '', `${window.location.pathname}${qs}`);
  }, [answers, zoneId, slotId]);

  /** A window is open if any provider covering the zone is free in it. */
  const isSlotAvailable = (candidate: string): boolean => {
    if (!zoneId) return true;
    return providers.some(
      (p) => p.zoneIds.includes(zoneId) && !p.unavailableSlots.includes(candidate),
    );
  };

  const onContinue = () => {
    if (!zoneId || !slotId) return;
    router.push(`/service/${slug}/quotes${selectionQuery({ answers, zoneId, slotId })}`);
  };

  return (
    <div className="space-y-5">
      <section className="card space-y-3 p-5">
        <h2 className="text-lg font-semibold">{t('when.zone')}</h2>
        <div className="flex flex-wrap gap-2">
          {zones.map((zone) => {
            const selected = zone.id === zoneId;
            return (
              <button
                key={zone.id}
                type="button"
                data-testid={`zone-${zone.id}`}
                data-selected={selected ? 'true' : 'false'}
                aria-pressed={selected}
                onClick={() => setZoneId(zone.id)}
                className={`rounded-xl border px-4 py-2 text-sm font-medium transition ${
                  selected
                    ? 'border-brand-500 bg-brand-50 text-brand-700'
                    : 'border-[#d7dee4] text-ink-700 hover:border-brand-500'
                }`}
              >
                {zone.name}
                <span className="ms-2 text-xs text-ink-500">
                  {zone.surcharge > 0 ? `+${money(zone.surcharge, lang)}` : '—'}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="card space-y-3 p-5">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold">{t('when.slot')}</h2>
          <p className="text-sm text-ink-500">{t('when.slotHint')}</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] border-separate border-spacing-1 text-sm">
            <thead>
              <tr>
                <th className="w-24 text-start text-xs font-medium text-ink-500" />
                {windows.map((w) => (
                  <th key={w.id} className="text-start text-xs font-medium text-ink-500">
                    {w.label}
                    <span className="block font-normal">{w.time}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {days.map((day) => (
                <tr key={day.offset}>
                  <th scope="row" className="text-start text-xs font-medium text-ink-700">
                    {day.label}
                  </th>
                  {windows.map((w) => {
                    const id = `d${day.offset}-${w.id}`;
                    const available = isSlotAvailable(id);
                    const selected = id === slotId;
                    return (
                      <td key={id}>
                        <button
                          type="button"
                          data-testid={`slot-${id}`}
                          data-available={available ? 'true' : 'false'}
                          data-selected={selected ? 'true' : 'false'}
                          aria-pressed={selected}
                          onClick={() => setSlotId(id)}
                          className={`w-full rounded-lg border px-2 py-2 text-xs font-medium transition ${
                            selected
                              ? 'border-brand-500 bg-brand-500 text-white'
                              : available
                                ? 'border-[#d7dee4] text-ink-700 hover:border-brand-500'
                                : 'border-dashed border-[#d7dee4] bg-[#f2f4f6] text-ink-500'
                          }`}
                        >
                          {available ? w.label : t('when.fullyBooked')}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="card flex flex-wrap items-center justify-between gap-3 p-5">
        <p className="text-sm text-ink-500">{t('when.pickBoth')}</p>
        <button
          type="button"
          data-testid="when-continue"
          onClick={onContinue}
          disabled={!zoneId || !slotId}
          className="flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white transition hover:bg-brand-700 disabled:opacity-40"
        >
          {t('when.continue')}
          <span aria-hidden data-testid="cta-arrow" className="flip-rtl">
            →
          </span>
        </button>
      </div>
    </div>
  );
}
