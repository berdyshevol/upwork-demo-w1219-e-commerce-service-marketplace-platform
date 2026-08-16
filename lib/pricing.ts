import { sortedQuestions } from './seed';
import { isProviderFree } from './slots';
import type { Answers, Provider, Quote, QuoteLine, Question, Service, Zone } from './types';

/**
 * Pure pricing engine. Nothing here knows what a "bedroom" or an "AC unit" is —
 * every line comes from the seeded question config, so adding a service is a
 * JSON edit, not a code change.
 *
 * Order of application, and therefore the order of the breakdown lines:
 *   base price -> flat deltas (select / stepper / toggle) -> multipliers
 *   (select) -> provider rate multiplier -> zone surcharge.
 *
 * Every line is rounded as it is added to the running total, so the displayed
 * lines always sum exactly to the displayed total.
 */

export function isAnswered(question: Question, answers: Answers): boolean {
  const raw = answers[question.id];
  if (question.type === 'toggle') return true; // absent means "off"
  if (raw === undefined || raw === '') return false;
  if (question.type === 'stepper') return Number.isFinite(Number(raw));
  return (question.options ?? []).some((o) => o.value === raw);
}

export function missingAnswers(service: Service, answers: Answers): Question[] {
  return sortedQuestions(service).filter((q) => q.required && !isAnswered(q, answers));
}

export function stepperValue(question: Question, answers: Answers): number {
  const raw = Number(answers[question.id]);
  const fallback = question.default ?? question.min ?? 1;
  const value = Number.isFinite(raw) ? raw : fallback;
  const min = question.min ?? 1;
  const max = question.max ?? 99;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function isToggleOn(question: Question, answers: Answers): boolean {
  return answers[question.id] === 'yes';
}

/** The part of the price that does not depend on the provider or the zone. */
function answerLines(service: Service, answers: Answers) {
  const deltas: QuoteLine[] = [];
  const multipliers: { line: Omit<QuoteLine, 'amount'>; factor: number }[] = [];

  for (const q of sortedQuestions(service)) {
    if (q.type === 'select') {
      const opt = (q.options ?? []).find((o) => o.value === answers[q.id]);
      if (!opt) continue;
      if (opt.priceMultiplier !== undefined && opt.priceMultiplier !== 1) {
        multipliers.push({
          line: {
            key: q.id,
            label_en: `${opt.label_en} (×${opt.priceMultiplier})`,
            label_ar: `${opt.label_ar} (×${opt.priceMultiplier})`,
          },
          factor: opt.priceMultiplier,
        });
      } else if (opt.priceDelta) {
        deltas.push({
          key: q.id,
          label_en: opt.label_en,
          label_ar: opt.label_ar,
          amount: opt.priceDelta,
        });
      }
    }

    if (q.type === 'stepper') {
      const value = stepperValue(q, answers);
      const extra = Math.max(0, value - (q.includedUnits ?? 0));
      const unit = q.unitDelta ?? 0;
      if (extra > 0 && unit > 0) {
        deltas.push({
          key: q.id,
          label_en: `${q.label_en}: ${extra} × ${q.unitLabel_en ?? 'unit'}`,
          label_ar: `${q.label_ar}: ${extra} × ${q.unitLabel_ar ?? 'وحدة'}`,
          amount: extra * unit,
        });
      }
    }

    if (q.type === 'toggle' && isToggleOn(q, answers) && q.priceDelta) {
      deltas.push({
        key: q.id,
        label_en: q.label_en,
        label_ar: q.label_ar,
        amount: q.priceDelta,
      });
    }
  }

  return { deltas, multipliers };
}

export interface QuoteInput {
  service: Service;
  answers: Answers;
  zone: Zone;
  provider: Provider;
}

export function computeQuote({ service, answers, zone, provider }: QuoteInput): Quote {
  const lines: QuoteLine[] = [
    {
      key: 'base',
      label_en: `${service.name_en} base price`,
      label_ar: `السعر الأساسي لـ${service.name_ar}`,
      amount: service.basePrice,
    },
  ];
  let running = service.basePrice;

  const { deltas, multipliers } = answerLines(service, answers);

  for (const line of deltas) {
    lines.push(line);
    running += line.amount;
  }

  for (const m of multipliers) {
    const amount = Math.round(running * (m.factor - 1));
    if (amount !== 0) {
      lines.push({ ...m.line, amount });
      running += amount;
    }
  }

  const providerAmount = Math.round(running * (provider.rateMultiplier - 1));
  if (providerAmount !== 0) {
    lines.push({
      key: 'provider-rate',
      label_en: `${provider.name} rate (×${provider.rateMultiplier})`,
      label_ar: `سعر ${provider.name} (×${provider.rateMultiplier})`,
      amount: providerAmount,
    });
    running += providerAmount;
  }

  if (zone.surcharge !== 0) {
    lines.push({
      key: 'zone',
      label_en: `${zone.name_en} zone surcharge`,
      label_ar: `رسوم منطقة ${zone.name_ar}`,
      amount: zone.surcharge,
    });
    running += zone.surcharge;
  }

  return { providerId: provider.id, lines, total: running };
}

const NEUTRAL_ZONE: Zone = { id: '', name_en: '', name_ar: '', surcharge: 0 };
const NEUTRAL_PROVIDER: Provider = {
  id: '',
  name: '',
  tagline_en: '',
  tagline_ar: '',
  rating: 0,
  reviewCount: 0,
  jobsCompleted: 0,
  rateMultiplier: 1,
  zoneIds: [],
  unavailableSlots: [],
};

/**
 * Price of the answers alone — no provider rate, no zone surcharge. Used for
 * the running figure on the question screen, which is why it is labelled
 * "indicative" there: the real quote is computed per provider.
 */
export function indicativeTotal(service: Service, answers: Answers): number {
  return computeQuote({
    service,
    answers,
    zone: NEUTRAL_ZONE,
    provider: NEUTRAL_PROVIDER,
  }).total;
}

export interface Eligibility {
  eligible: Provider[];
  outOfZone: Provider[];
  busy: Provider[];
}

/** FR7 — a provider must cover the zone AND be free in the chosen slot. */
export function filterProviders(
  providers: Provider[],
  zoneId: string,
  slotId: string,
): Eligibility {
  const eligible: Provider[] = [];
  const outOfZone: Provider[] = [];
  const busy: Provider[] = [];

  for (const p of providers) {
    if (!p.zoneIds.includes(zoneId)) outOfZone.push(p);
    else if (!isProviderFree(p, slotId)) busy.push(p);
    else eligible.push(p);
  }

  return { eligible, outOfZone, busy };
}
