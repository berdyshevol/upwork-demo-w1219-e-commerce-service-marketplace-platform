import { cookies } from 'next/headers';
import { isLang, LANG_COOKIE } from './i18n';
import type { Booking, Lang } from './types';

/**
 * Confirmed bookings ride with the visitor in a cookie. Nothing the visitor
 * writes is ever held in a module-level binding: on Vercel the next request is
 * a different instance with a different memory, so a booking kept in process
 * memory disappears on the very next page. See .claude/adr/0001.
 */

const BOOKINGS_COOKIE = 'sm_bookings';
const MAX_BOOKINGS = 8;
const FIRST_REF = 4021;

export interface BookingState {
  bookings: Booking[];
  nextRef: number;
}

const EMPTY: BookingState = { bookings: [], nextRef: FIRST_REF };

/** Safe in any server component or action. Never throws on a bad cookie. */
export async function readBookings(): Promise<BookingState> {
  const raw = (await cookies()).get(BOOKINGS_COOKIE)?.value;
  if (!raw) return EMPTY;
  try {
    const parsed = JSON.parse(decodeURIComponent(raw)) as Partial<BookingState>;
    return {
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings.slice(-MAX_BOOKINGS) : [],
      nextRef: typeof parsed.nextRef === 'number' ? parsed.nextRef : FIRST_REF,
    };
  } catch {
    return EMPTY; // tampered or truncated: fall back to the empty state
  }
}

/** ONLY callable from a server action or a route handler. */
export async function writeBookings(next: BookingState): Promise<void> {
  const trimmed: BookingState = {
    bookings: next.bookings.slice(-MAX_BOOKINGS),
    nextRef: next.nextRef,
  };
  (await cookies()).set(BOOKINGS_COOKIE, encodeURIComponent(JSON.stringify(trimmed)), {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function makeRef(nextRef: number): string {
  return `SM-${nextRef}`;
}

export async function readLang(): Promise<Lang> {
  const raw = (await cookies()).get(LANG_COOKIE)?.value;
  return isLang(raw) ? raw : 'en';
}

/** ONLY callable from a server action or a route handler. */
export async function writeLang(lang: Lang): Promise<void> {
  (await cookies()).set(LANG_COOKIE, lang, {
    path: '/',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 30,
  });
}
