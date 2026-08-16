'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { translator } from '@/lib/i18n';
import { generateWithByok, generateWithShared, readByok, type ByokConfig } from '@/lib/llm';
import type { Lang } from '@/lib/types';

/**
 * FR11. The deterministic summary is what the page renders first — it needs no
 * key, no network and always says something true. The AI rewrite replaces it
 * only once it actually lands.
 */
export function ScopeSummary({
  lang,
  templateText,
  prompt,
}: {
  lang: Lang;
  templateText: string;
  prompt: string;
}) {
  const t = translator(lang);
  const [config, setConfig] = useState<ByokConfig | null>(null);
  const [text, setText] = useState(templateText);
  const [source, setSource] = useState<'template' | 'ai'>('template');
  const [working, setWorking] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    setConfig(readByok());
  }, []);

  const generate = async () => {
    setWorking(true);
    setMessage(config ? null : t('scope.shared'));
    try {
      if (config) {
        const answer = await generateWithByok(config, prompt);
        setText(answer.trim() || templateText);
        setSource('ai');
        setMessage(null);
      } else {
        const result = await generateWithShared(prompt);
        if (result.text) {
          setText(result.text.trim());
          setSource('ai');
          setMessage(null);
        } else {
          setMessage(result.unavailable ? t('scope.off') : (result.error ?? t('scope.failed')));
        }
      }
    } catch {
      setMessage(t('scope.failed'));
    } finally {
      setWorking(false);
    }
  };

  return (
    <section className="card space-y-3 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">{t('booking.scope')}</h2>
        <span
          data-testid="scope-source"
          className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700"
        >
          {source === 'ai' ? t('scope.ai') : t('scope.template')}
        </span>
      </div>

      <p data-testid="scope-summary" className="whitespace-pre-line text-ink-700">
        {text}
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          data-testid="scope-generate"
          onClick={generate}
          disabled={working}
          className="rounded-xl border border-brand-500 px-4 py-2 text-sm font-semibold text-brand-700 transition hover:bg-brand-50 disabled:opacity-50"
        >
          {working ? t('scope.working') : t('scope.generate')}
        </button>

        {config ? null : (
          <p data-testid="ai-hint" className="text-sm text-ink-500">
            {t('scope.hint')}{' '}
            <Link href="/settings" className="font-medium text-brand-600 underline">
              {t('nav.settings')}
            </Link>
          </p>
        )}
      </div>

      {message ? (
        <p role="status" className="text-sm text-amber-700">
          {message}
        </p>
      ) : null}
    </section>
  );
}
