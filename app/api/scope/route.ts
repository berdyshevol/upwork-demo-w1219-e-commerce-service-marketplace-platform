import { NextResponse } from 'next/server';

/**
 * The keyless fallback. A visitor with no key of their own still gets a real
 * AI answer, on the author's shared endpoint — which is an async job queue,
 * not a request/response API, and is deliberately slow.
 *
 * DEMO_LLM_URL is injected at deploy time and read only here, on the server.
 * If it is missing (someone cloned the repo and deployed it themselves) the
 * fallback is simply off: 503, and the UI shows the BYOK hint.
 */

const POLL_INTERVAL_MS = 2000;
const GIVE_UP_MS = 3 * 60 * 1000;
const MAX_PROMPT_CHARS = 4000;

// The shared queue can take minutes; ask the platform for the longest it will
// give us. If it cuts the request short anyway, the UI falls back to the
// deterministic summary rather than showing nothing.
export const maxDuration = 300;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function POST(request: Request) {
  const base = process.env.DEMO_LLM_URL;
  if (!base) {
    return NextResponse.json({ unavailable: true }, { status: 503 });
  }

  let prompt = '';
  try {
    const body = (await request.json()) as { prompt?: unknown };
    prompt = typeof body.prompt === 'string' ? body.prompt.slice(0, MAX_PROMPT_CHARS) : '';
  } catch {
    return NextResponse.json({ error: 'Malformed request body.' }, { status: 400 });
  }
  if (!prompt) return NextResponse.json({ error: 'Empty prompt.' }, { status: 400 });

  let created: Response;
  try {
    created = await fetch(base, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ prompt, profile: 'simple' }),
    });
  } catch {
    return NextResponse.json({ error: 'The shared AI endpoint did not answer.' }, { status: 502 });
  }

  if (created.status === 429) {
    return NextResponse.json(
      { error: 'The shared endpoint is rate-limited right now. Try again in a minute.' },
      { status: 429 },
    );
  }
  if (!created.ok) {
    return NextResponse.json({ error: 'The shared AI endpoint refused the job.' }, { status: 502 });
  }

  const { id } = (await created.json()) as { id?: number | string };
  if (id === undefined) {
    return NextResponse.json({ error: 'The shared endpoint returned no job id.' }, { status: 502 });
  }

  const deadline = Date.now() + GIVE_UP_MS;
  while (Date.now() < deadline) {
    await sleep(POLL_INTERVAL_MS);
    try {
      const res = await fetch(`${base}/${id}`);
      if (!res.ok) continue;
      const job = (await res.json()) as { status?: string; response?: string; error?: string };
      if (job.status === 'running') continue;
      if (job.status === 'done' && job.response) {
        return NextResponse.json({ text: job.response });
      }
      return NextResponse.json(
        { error: job.error ?? 'The shared AI job failed.' },
        { status: 502 },
      );
    } catch {
      // A single failed poll is not fatal — keep waiting until the deadline.
    }
  }

  return NextResponse.json(
    { error: 'The shared AI endpoint is still queueing. Add your own key in Settings.' },
    { status: 504 },
  );
}
