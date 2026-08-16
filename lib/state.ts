import type { Answers } from './types';

/**
 * The in-progress selection (service, answers, zone, slot, provider) lives in
 * the URL query string — never in server memory. Two requests to a serverless
 * deployment are two processes; a quote link has to survive being handled by a
 * different one, shared, or reloaded. See .claude/adr/0001.
 */

export type RawSearchParams = Record<string, string | string[] | undefined>;

export const ANSWER_PREFIX = 'a_';

export interface Selection {
  answers: Answers;
  zoneId: string;
  slotId: string;
  providerId: string;
}

function one(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

export function parseSelection(sp: RawSearchParams): Selection {
  const answers: Answers = {};
  for (const [key, value] of Object.entries(sp)) {
    if (key.startsWith(ANSWER_PREFIX)) {
      const id = key.slice(ANSWER_PREFIX.length);
      if (id) answers[id] = one(value);
    }
  }
  return {
    answers,
    zoneId: one(sp.zone),
    slotId: one(sp.slot),
    providerId: one(sp.provider),
  };
}

export function selectionQuery(sel: Partial<Selection>): string {
  const params = new URLSearchParams();
  for (const [id, value] of Object.entries(sel.answers ?? {})) {
    if (value !== '') params.set(`${ANSWER_PREFIX}${id}`, value);
  }
  if (sel.zoneId) params.set('zone', sel.zoneId);
  if (sel.slotId) params.set('slot', sel.slotId);
  if (sel.providerId) params.set('provider', sel.providerId);
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export function answersFromFormData(form: FormData): Answers {
  const answers: Answers = {};
  for (const [key, value] of form.entries()) {
    if (key.startsWith(ANSWER_PREFIX) && typeof value === 'string') {
      answers[key.slice(ANSWER_PREFIX.length)] = value;
    }
  }
  return answers;
}
