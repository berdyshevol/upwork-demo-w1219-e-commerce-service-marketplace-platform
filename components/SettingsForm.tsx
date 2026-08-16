'use client';

import { useEffect, useState } from 'react';
import { translator } from '@/lib/i18n';
import {
  clearByok,
  modelsFor,
  providerLabel,
  PROVIDERS,
  readByok,
  saveByok,
  type ProviderId,
} from '@/lib/llm';
import type { Lang } from '@/lib/types';

const FIELD =
  'w-full rounded-xl border border-[#d7dee4] bg-white px-3 py-2 text-sm outline-none focus:border-brand-500';

export function SettingsForm({ lang }: { lang: Lang }) {
  const t = translator(lang);
  const [provider, setProvider] = useState<ProviderId>('anthropic');
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState(modelsFor('anthropic')[0]);
  const [status, setStatus] = useState<string | null>(null);
  const [hasSaved, setHasSaved] = useState(false);

  useEffect(() => {
    const saved = readByok();
    if (!saved) return;
    setProvider(saved.provider);
    setApiKey(saved.apiKey);
    setModel(saved.model);
    setHasSaved(true);
  }, []);

  const onProviderChange = (next: ProviderId) => {
    setProvider(next);
    setModel(modelsFor(next)[0]);
    setStatus(null);
  };

  return (
    <div className="card space-y-4 p-5">
      <label className="block space-y-1">
        <span className="text-sm font-medium">{t('settings.provider')}</span>
        <select
          data-testid="byok-provider"
          value={provider}
          onChange={(event) => onProviderChange(event.target.value as ProviderId)}
          className={FIELD}
        >
          {PROVIDERS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
      </label>

      <label className="block space-y-1">
        <span data-testid="byok-key-label" className="text-sm font-medium">
          {t('settings.key', { provider: providerLabel(provider) })}
        </span>
        <input
          data-testid="byok-key"
          type="password"
          value={apiKey}
          autoComplete="off"
          placeholder="sk-…"
          onChange={(event) => setApiKey(event.target.value)}
          className={FIELD}
        />
      </label>

      <label className="block space-y-1">
        <span className="text-sm font-medium">{t('settings.model')}</span>
        <select
          data-testid="byok-model"
          value={model}
          onChange={(event) => setModel(event.target.value)}
          className={FIELD}
        >
          {modelsFor(provider).map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </label>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          data-testid="byok-save"
          onClick={() => {
            if (!apiKey.trim()) return;
            saveByok({ provider, apiKey: apiKey.trim(), model });
            setHasSaved(true);
            setStatus(t('settings.saved'));
          }}
          className="rounded-xl bg-brand-600 px-5 py-2 font-semibold text-white transition hover:bg-brand-700"
        >
          {t('settings.save')}
        </button>
        <button
          type="button"
          data-testid="byok-clear"
          onClick={() => {
            clearByok();
            setApiKey('');
            setHasSaved(false);
            setStatus(t('settings.cleared'));
          }}
          className="rounded-xl border border-[#d7dee4] px-5 py-2 font-semibold text-ink-700 transition hover:border-brand-500"
        >
          {t('settings.clear')}
        </button>
      </div>

      <p data-testid="byok-status" className="text-sm text-ink-500">
        {status ?? (hasSaved ? t('settings.active') : t('settings.none'))}
      </p>
    </div>
  );
}
