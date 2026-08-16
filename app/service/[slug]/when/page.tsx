import Link from 'next/link';
import { notFound } from 'next/navigation';
import { WhenPicker } from '@/components/WhenPicker';
import { localized, translator, type MessageKey } from '@/lib/i18n';
import { getService, PROVIDERS, ZONES } from '@/lib/seed';
import { parseSelection, selectionQuery, type RawSearchParams } from '@/lib/state';
import { buildSlots, DAY_COUNT, slotDayLabel, WINDOWS } from '@/lib/slots';
import { readLang } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function WhenPage({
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

  // Slot labels are formatted on the server so the markup the browser hydrates
  // is the markup the server sent, whatever locale the browser is set to.
  const slots = buildSlots();
  const days = Array.from({ length: DAY_COUNT }, (_, offset) => {
    const slot = slots.find((s) => s.dayOffset === offset)!;
    return { offset, label: slotDayLabel(slot, lang) };
  });
  const windows = WINDOWS.map((w) => ({
    id: w.id,
    label: t(`window.${w.id}` as MessageKey),
    time: w.time,
  }));

  return (
    <div className="space-y-5">
      <Link
        href={`/service/${slug}${selectionQuery({ answers })}`}
        className="inline-flex items-center gap-2 text-sm text-ink-700"
      >
        <span aria-hidden className="flip-rtl">
          ←
        </span>
        {t('quotes.editAnswers')}
      </Link>

      <div className="space-y-1">
        <h1 className="text-2xl font-semibold sm:text-3xl">{t('when.title')}</h1>
        <p className="text-ink-700">{localized(service, 'name', lang)}</p>
      </div>

      <WhenPicker
        slug={slug}
        lang={lang}
        answers={answers}
        zones={ZONES.map((z) => ({
          id: z.id,
          name: localized(z, 'name', lang),
          surcharge: z.surcharge,
        }))}
        days={days}
        windows={windows}
        providers={PROVIDERS.map((p) => ({
          id: p.id,
          zoneIds: p.zoneIds,
          unavailableSlots: p.unavailableSlots,
        }))}
        initialZoneId={zoneId}
        initialSlotId={slotId}
      />
    </div>
  );
}
