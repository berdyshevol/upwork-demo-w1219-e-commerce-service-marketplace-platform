'use client';

/**
 * A plain form POST to a route handler, which sets the cookie on the response
 * and 303s back to where the visitor was. That gives a full document load, so
 * the <html dir> the server picked is the one the browser applies — no
 * client-side flip that could disagree with the server.
 */
export function LangToggle({ label }: { label: string }) {
  return (
    <form
      method="POST"
      action="/api/lang"
      onSubmit={(event) => {
        const target = event.currentTarget.elements.namedItem('target') as HTMLInputElement | null;
        if (target) target.value = window.location.pathname + window.location.search;
      }}
    >
      <input type="hidden" name="target" defaultValue="/" />
      <button
        type="submit"
        data-testid="lang-toggle"
        className="rounded-full border border-[#d7dee4] px-3 py-1 text-sm font-medium text-ink-700 transition hover:border-brand-500 hover:text-brand-600"
      >
        {label}
      </button>
    </form>
  );
}
