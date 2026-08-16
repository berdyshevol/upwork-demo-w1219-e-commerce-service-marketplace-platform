/**
 * BYOK plumbing. The visitor's key lives in their own localStorage and the
 * request goes from their browser straight to the provider — it never reaches
 * this app's server, and the demo itself carries no credential of any kind.
 */

export const BYOK_KEY = 'byok';

export type ProviderId = 'anthropic' | 'openai' | 'google' | 'mock';

export interface ByokConfig {
  provider: ProviderId;
  apiKey: string;
  model: string;
}

export const PROVIDERS: { id: Exclude<ProviderId, 'mock'>; label: string; models: string[] }[] = [
  {
    id: 'anthropic',
    label: 'Anthropic',
    models: ['claude-haiku-4-5', 'claude-sonnet-4-6', 'claude-opus-4-7'],
  },
  { id: 'openai', label: 'OpenAI', models: ['gpt-4o-mini', 'gpt-4o', 'o1-mini'] },
  { id: 'google', label: 'Google', models: ['gemini-2.0-flash', 'gemini-2.5-pro'] },
];

export function providerLabel(id: ProviderId): string {
  return PROVIDERS.find((p) => p.id === id)?.label ?? 'Anthropic';
}

export function modelsFor(id: ProviderId): string[] {
  return PROVIDERS.find((p) => p.id === id)?.models ?? PROVIDERS[0].models;
}

export function readByok(): ByokConfig | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(BYOK_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ByokConfig>;
    if (!parsed.provider || !parsed.apiKey) return null;
    return {
      provider: parsed.provider as ProviderId,
      apiKey: parsed.apiKey,
      model: parsed.model || modelsFor(parsed.provider as ProviderId)[0],
    };
  } catch {
    return null;
  }
}

export function saveByok(config: ByokConfig): void {
  window.localStorage.setItem(BYOK_KEY, JSON.stringify(config));
}

export function clearByok(): void {
  window.localStorage.removeItem(BYOK_KEY);
}

/** Deterministic stand-in so the behavioural suite never needs a real key. */
function mockAnswer(prompt: string): string {
  const service = /Service: ([^(\n]+)/.exec(prompt)?.[1]?.trim() ?? 'the booked service';
  const provider = /Provider: ([^.\n]+)/.exec(prompt)?.[1]?.trim() ?? 'the provider';
  return [
    `Mock AI scope: ${provider} will arrive within the booked window and carry out ${service} exactly as specified in your answers.`,
    'Clear access to the working areas and keep pets away while the team is on site.',
    'The lead technician confirms the final scope with you before starting.',
  ].join(' ');
}

/** Browser -> provider directly. Nothing is proxied through this app. */
export async function generateWithByok(config: ByokConfig, prompt: string): Promise<string> {
  if (config.provider === 'mock') return mockAnswer(prompt);

  const { generateText } = await import('ai');

  if (config.provider === 'anthropic') {
    const { createAnthropic } = await import('@ai-sdk/anthropic');
    const anthropic = createAnthropic({
      apiKey: config.apiKey,
      // Anthropic requires this opt-in for a call made from a browser.
      headers: { 'anthropic-dangerous-direct-browser-access': 'true' },
    });
    const { text } = await generateText({
      model: anthropic(config.model),
      prompt,
      maxOutputTokens: 400,
    });
    return text;
  }

  if (config.provider === 'openai') {
    const { createOpenAI } = await import('@ai-sdk/openai');
    const openai = createOpenAI({ apiKey: config.apiKey });
    const { text } = await generateText({
      model: openai(config.model),
      prompt,
      maxOutputTokens: 400,
    });
    return text;
  }

  const { createGoogleGenerativeAI } = await import('@ai-sdk/google');
  const google = createGoogleGenerativeAI({ apiKey: config.apiKey });
  const { text } = await generateText({
    model: google(config.model),
    prompt,
    maxOutputTokens: 400,
  });
  return text;
}

export interface SharedResult {
  text?: string;
  /** Set when the deployment has no shared endpoint configured. */
  unavailable?: boolean;
  error?: string;
}

/** The slow shared path: our own route handler queues the job and polls it. */
export async function generateWithShared(prompt: string): Promise<SharedResult> {
  const res = await fetch('/api/scope', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });
  if (res.status === 503) return { unavailable: true };
  if (!res.ok) return { error: `HTTP ${res.status}` };
  return (await res.json()) as SharedResult;
}
