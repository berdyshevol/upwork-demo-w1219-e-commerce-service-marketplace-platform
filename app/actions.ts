'use server';

import { redirect } from 'next/navigation';
import type { MessageKey } from '@/lib/i18n';
import { computeQuote, missingAnswers } from '@/lib/pricing';
import { getProvider, getService, getZone } from '@/lib/seed';
import { findSlot, isProviderFree } from '@/lib/slots';
import { parseSelection } from '@/lib/state';
import { makeRef, readBookings, writeBookings } from '@/lib/store';
import type { Booking } from '@/lib/types';

export interface CheckoutState {
  error?: MessageKey;
}

/**
 * FR12 — the simulated gateway. It has to succeed before anything is written,
 * and the total is recomputed here rather than trusted from the form, because
 * the form is client-side and the price is a server concern.
 */
export async function confirmBooking(
  _prev: CheckoutState,
  form: FormData,
): Promise<CheckoutState> {
  const cardName = String(form.get('cardName') ?? '').trim();
  const cardNumber = String(form.get('cardNumber') ?? '').replace(/[\s-]/g, '');
  if (cardName.length < 2 || !/^\d{16}$/.test(cardNumber)) {
    return { error: 'checkout.error' };
  }

  const slug = String(form.get('slug') ?? '');
  const query = new URLSearchParams(String(form.get('q') ?? ''));
  const { answers, zoneId, slotId, providerId } = parseSelection(
    Object.fromEntries(query.entries()),
  );

  const service = getService(slug);
  const zone = getZone(zoneId);
  const slot = findSlot(slotId);
  const provider = getProvider(providerId);
  if (!service || !zone || !slot || !provider) return { error: 'checkout.error' };

  // Re-check eligibility: the link could have been sat on while the slot filled.
  if (!provider.zoneIds.includes(zone.id) || !isProviderFree(provider, slot.id)) {
    return { error: 'checkout.error' };
  }
  if (missingAnswers(service, answers).length > 0) return { error: 'questions.error' };

  const quote = computeQuote({ service, answers, zone, provider });

  const state = await readBookings();
  const ref = makeRef(state.nextRef);
  const booking: Booking = {
    ref,
    serviceSlug: service.slug,
    answers,
    zoneId: zone.id,
    slotId: slot.id,
    slotDate: slot.date,
    providerId: provider.id,
    total: quote.total,
    createdAt: new Date().toISOString(),
  };

  // Cookie, not module state: the request that renders /booking/<ref> may be
  // served by a different instance than this one. See .claude/adr/0001.
  await writeBookings({
    bookings: [...state.bookings, booking],
    nextRef: state.nextRef + 1,
  });

  redirect(`/booking/${ref}`);
}
