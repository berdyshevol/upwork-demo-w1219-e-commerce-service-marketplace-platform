'use client';

import { useActionState } from 'react';
import { confirmBooking, type CheckoutState } from '@/app/actions';
import { translator } from '@/lib/i18n';
import type { Lang } from '@/lib/types';

const FIELD =
  'w-full rounded-xl border border-[#d7dee4] px-3 py-2 text-sm outline-none focus:border-brand-500';

export function CheckoutForm({
  lang,
  slug,
  query,
  amountLabel,
}: {
  lang: Lang;
  slug: string;
  query: string;
  amountLabel: string;
}) {
  const t = translator(lang);
  const [state, formAction, pending] = useActionState<CheckoutState, FormData>(confirmBooking, {});

  return (
    <form action={formAction} className="card space-y-4 p-5">
      <p
        data-testid="simulated-badge"
        className="rounded-xl bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800"
      >
        {t('checkout.simulated')}
      </p>

      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="q" value={query} />

      <label className="block space-y-1">
        <span className="text-sm font-medium">{t('checkout.name')}</span>
        <input
          name="cardName"
          data-testid="card-name"
          autoComplete="off"
          defaultValue=""
          className={FIELD}
        />
      </label>

      <label className="block space-y-1">
        <span className="text-sm font-medium">{t('checkout.card')}</span>
        <input
          name="cardNumber"
          data-testid="card-number"
          inputMode="numeric"
          placeholder="4242 4242 4242 4242"
          autoComplete="off"
          className={`${FIELD} tabular-nums`}
        />
      </label>

      <div className="flex gap-3">
        <label className="block flex-1 space-y-1">
          <span className="text-sm font-medium">{t('checkout.expiry')}</span>
          <input
            name="expiry"
            data-testid="card-expiry"
            placeholder="11/29"
            autoComplete="off"
            className={FIELD}
          />
        </label>
        <label className="block flex-1 space-y-1">
          <span className="text-sm font-medium">{t('checkout.cvc')}</span>
          <input
            name="cvc"
            data-testid="card-cvc"
            placeholder="123"
            autoComplete="off"
            className={FIELD}
          />
        </label>
      </div>

      {state.error ? (
        <p
          data-testid="checkout-error"
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {t(state.error)}
        </p>
      ) : null}

      <button
        type="submit"
        data-testid="pay-button"
        disabled={pending}
        className="w-full rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
      >
        {t('checkout.pay', { amount: amountLabel })}
      </button>
    </form>
  );
}
