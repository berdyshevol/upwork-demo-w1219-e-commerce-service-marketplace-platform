import { localized, money } from './i18n';
import { isToggleOn, stepperValue } from './pricing';
import { sortedQuestions } from './seed';
import { slotDayLabel, windowTime } from './slots';
import type { Answers, Lang, Provider, Service, Slot, Zone } from './types';

export interface AnswerLine {
  id: string;
  label: string;
  value: string;
}

/** Human-readable answer list, driven entirely by the seeded question config. */
export function answerLines(service: Service, answers: Answers, lang: Lang): AnswerLine[] {
  const out: AnswerLine[] = [];
  for (const q of sortedQuestions(service)) {
    const label = localized(q, 'label', lang);
    if (q.type === 'select') {
      const opt = (q.options ?? []).find((o) => o.value === answers[q.id]);
      if (opt) out.push({ id: q.id, label, value: localized(opt, 'label', lang) });
    } else if (q.type === 'stepper') {
      out.push({ id: q.id, label, value: String(stepperValue(q, answers)) });
    } else {
      out.push({
        id: q.id,
        label,
        value: isToggleOn(q, answers)
          ? lang === 'ar'
            ? 'مشمول'
            : 'Included'
          : lang === 'ar'
            ? 'غير مشمول'
            : 'Not included',
      });
    }
  }
  return out;
}

export interface ScopeContext {
  service: Service;
  answers: Answers;
  zone: Zone;
  slot: Slot;
  provider: Provider;
  total: number;
  lang: Lang;
}

/**
 * Deterministic scope of work, built from the seeded config. This is what the
 * page renders with no key and no network — the AI rewrite in FR11 replaces it
 * only once it actually lands.
 */
export function templateScope(ctx: ScopeContext): string {
  const { service, answers, zone, slot, provider, total, lang } = ctx;
  const details = answerLines(service, answers, lang)
    .map((l) => `${l.label}: ${l.value}`)
    .join(lang === 'ar' ? '، ' : '; ');
  const when = `${slotDayLabel(slot, lang)}, ${windowTime(slot.window)}`;

  if (lang === 'ar') {
    return [
      `${localized(service, 'name', lang)} في ${localized(zone, 'name', lang)} يوم ${when}.`,
      `سينفذ العمل فريق ${provider.name}.`,
      `تفاصيل المهمة كما أدخلتها: ${details}.`,
      `تم تسعير العمل بمبلغ ${money(total, lang)} من إجاباتك، ويؤكده المزود عند الوصول.`,
    ].join(' ');
  }

  return [
    `${localized(service, 'name', lang)} in ${localized(zone, 'name', lang)} on ${when}.`,
    `${provider.name} will carry out the work.`,
    `Job details as entered: ${details}.`,
    `Priced at ${money(total, lang)} from your answers, confirmed by the provider on arrival.`,
  ].join(' ');
}

/** Compact prompt — the shared fallback gateway caps the request body. */
export function scopePrompt(ctx: ScopeContext): string {
  const { service, answers, zone, slot, provider, total, lang } = ctx;
  const details = answerLines(service, answers, 'en')
    .map((l) => `${l.label}: ${l.value}`)
    .join('; ');
  return [
    'Write a plain-language scope of work for a home-services booking.',
    'Three or four short sentences, no bullet points, no headings, no preamble.',
    'Say what the provider will do on site and what the customer should prepare.',
    lang === 'ar' ? 'Answer in Arabic.' : 'Answer in English.',
    '',
    `Service: ${service.name_en} (base AED ${service.basePrice})`,
    `Customer answers: ${details}`,
    `Area: ${zone.name_en}. Slot: ${slot.date} ${slot.window}.`,
    `Provider: ${provider.name}. Agreed total: AED ${total}.`,
  ].join('\n');
}
