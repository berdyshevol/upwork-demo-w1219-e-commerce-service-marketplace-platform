import type { Provider, Slot, WindowId } from './types';

export const WINDOWS: { id: WindowId; time: string }[] = [
  { id: 'morning', time: '08:00 – 11:00' },
  { id: 'afternoon', time: '12:00 – 15:00' },
  { id: 'evening', time: '16:00 – 19:00' },
];

export const DAY_COUNT = 7;

function isoPlusDays(offset: number): string {
  const d = new Date();
  d.setUTCHours(12, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
}

/** Next 7 days x 3 windows, generated from the current date on every request. */
export function buildSlots(): Slot[] {
  const slots: Slot[] = [];
  for (let dayOffset = 0; dayOffset < DAY_COUNT; dayOffset++) {
    const date = isoPlusDays(dayOffset);
    for (const w of WINDOWS) {
      slots.push({ id: `d${dayOffset}-${w.id}`, dayOffset, window: w.id, date });
    }
  }
  return slots;
}

export function findSlot(id: string): Slot | undefined {
  return buildSlots().find((s) => s.id === id);
}

export function formatDate(iso: string, lang: 'en' | 'ar'): string {
  const fmt = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-AE' : 'en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
  return fmt.format(new Date(`${iso}T12:00:00Z`));
}

export function slotDayLabel(slot: Slot, lang: 'en' | 'ar'): string {
  return formatDate(slot.date, lang);
}

/** A booking keeps its slot id; the window is the part after the day offset. */
export function windowFromSlotId(slotId: string): WindowId {
  const part = slotId.split('-')[1];
  return WINDOWS.some((w) => w.id === part) ? (part as WindowId) : 'morning';
}

export function windowTime(window: WindowId): string {
  return WINDOWS.find((w) => w.id === window)?.time ?? '';
}

export function isProviderFree(provider: Provider, slotId: string): boolean {
  return !provider.unavailableSlots.includes(slotId);
}

/** First slot in the grid the provider has not blocked out. */
export function nextAvailableSlot(provider: Provider): Slot | undefined {
  return buildSlots().find((s) => isProviderFree(provider, s.id));
}
