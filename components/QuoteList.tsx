'use client';

import { useState } from 'react';
import Link from 'next/link';
import { translator } from '@/lib/i18n';
import type { Lang } from '@/lib/types';

export interface QuoteItem {
  providerId: string;
  name: string;
  tagline: string;
  rating: number;
  reviewCount: number;
  jobsCompleted: number;
  total: number;
  totalLabel: string;
  nextFreeLabel: string;
  bookHref: string;
  lines: { key: string; label: string; amountLabel: string }[];
}

type SortKey = 'price' | 'rating';

export function QuoteList({ items, lang }: { items: QuoteItem[]; lang: Lang }) {
  const t = translator(lang);
  const [sort, setSort] = useState<SortKey>('price');
  const [expanded, setExpanded] = useState<string[]>([]);

  const sorted = [...items].sort((a, b) =>
    sort === 'price' ? a.total - b.total : b.rating - a.rating,
  );

  const toggle = (id: string) =>
    setExpanded((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-ink-500">{t('quotes.sort')}</span>
        {(
          [
            { key: 'price', testid: 'sort-price', label: t('quotes.sortPrice') },
            { key: 'rating', testid: 'sort-rating', label: t('quotes.sortRating') },
          ] as const
        ).map((option) => (
          <button
            key={option.key}
            type="button"
            data-testid={option.testid}
            aria-pressed={sort === option.key}
            onClick={() => setSort(option.key)}
            className={`rounded-full border px-3 py-1 text-sm font-medium transition ${
              sort === option.key
                ? 'border-brand-500 bg-brand-50 text-brand-700'
                : 'border-[#d7dee4] text-ink-700 hover:border-brand-500'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <ul className="space-y-3">
        {sorted.map((item, index) => {
          const open = expanded.includes(item.providerId);
          return (
            <li key={item.providerId} data-testid="quote-card" className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 data-testid="quote-name" className="text-lg font-semibold">
                      {item.name}
                    </h3>
                    {sort === 'price' && index === 0 ? (
                      <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">
                        {t('quotes.sortPrice')}
                      </span>
                    ) : null}
                  </div>
                  <p className="text-sm text-ink-500">{item.tagline}</p>
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-700">
                    <span data-testid="quote-rating">★ {item.rating.toFixed(1)}</span>
                    <span data-testid="quote-reviews">
                      {item.reviewCount} {t('quotes.reviews')}
                    </span>
                    <span data-testid="quote-jobs">
                      {item.jobsCompleted.toLocaleString('en-US')} {t('quotes.jobs')}
                    </span>
                    <span data-testid="quote-next-free">
                      {t('quotes.nextFree')}: {item.nextFreeLabel}
                    </span>
                  </p>
                </div>

                <div className="text-end">
                  <p data-testid="quote-total" className="text-2xl font-semibold">
                    {item.totalLabel}
                  </p>
                  <Link
                    href={item.bookHref}
                    data-testid="quote-book"
                    className="mt-2 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
                  >
                    {t('quotes.book')}
                    <span aria-hidden data-testid="cta-arrow" className="flip-rtl">
                      →
                    </span>
                  </Link>
                </div>
              </div>

              <button
                type="button"
                data-testid="breakdown-toggle"
                aria-expanded={open}
                onClick={() => toggle(item.providerId)}
                className="mt-3 text-sm font-medium text-brand-600 underline-offset-2 hover:underline"
              >
                {open ? t('quotes.hideBreakdown') : t('quotes.showBreakdown')}
              </button>

              {open ? (
                <dl
                  data-testid="breakdown"
                  className="mt-3 space-y-1 border-t border-[#e3e8ec] pt-3 text-sm"
                >
                  {item.lines.map((line) => (
                    <div key={line.key} className="flex justify-between gap-4">
                      <dt className="text-ink-700">{line.label}</dt>
                      <dd data-testid="line-amount" className="tabular-nums">
                        {line.amountLabel}
                      </dd>
                    </div>
                  ))}
                  <div className="flex justify-between gap-4 border-t border-[#e3e8ec] pt-2 font-semibold">
                    <dt>{t('quotes.total')}</dt>
                    <dd className="tabular-nums">{item.totalLabel}</dd>
                  </div>
                </dl>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
