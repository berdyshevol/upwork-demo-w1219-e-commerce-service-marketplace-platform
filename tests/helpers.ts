import type { Page } from '@playwright/test';

/** "AED 1,234" / "1,234 د.إ" -> 1234 */
export function parseMoney(text: string | null): number {
  const digits = (text ?? '').replace(/[^0-9]/g, '');
  return digits ? Number(digits) : NaN;
}

export async function totalsInOrder(page: Page): Promise<number[]> {
  const raw = await page.locator('[data-testid="quote-total"]').allTextContents();
  return raw.map(parseMoney);
}

/** Deep Cleaning, villa, 3 bedrooms, oven on — the PRD's scenario A answers. */
export const DEEP_CLEAN_ANSWERS =
  'a_property-type=villa&a_bedrooms=3&a_oven=yes';

export function quotesUrl(query: string): string {
  return `/service/deep-cleaning/quotes?${query}`;
}

/** Seeds the BYOK blob before any app script runs. */
export async function seedMockKey(page: Page) {
  await page.addInitScript(() => {
    window.localStorage.setItem(
      'byok',
      JSON.stringify({ provider: 'mock', apiKey: 'test', model: 'mock' }),
    );
  });
}

/** Walks the full booking flow and returns the booking reference. */
export async function bookDeepClean(page: Page): Promise<string> {
  await page.goto('/');
  await page.locator('[data-testid="service-card-deep-cleaning"]').click();

  await page.locator('[data-testid="option-property-type-villa"]').click();
  await page.locator('[data-testid="stepper-bedrooms-inc"]').click();
  await page.locator('[data-testid="toggle-oven"]').click();
  await page.locator('[data-testid="questions-continue"]').click();

  await page.locator('[data-testid="zone-downtown"]').click();
  await page.locator('[data-testid="slot-d1-morning"]').click();
  await page.locator('[data-testid="when-continue"]').click();

  await page.locator('[data-testid="quote-card"]').first().waitFor();
  await page.locator('[data-testid="quote-book"]').first().click();

  await page.locator('[data-testid="card-name"]').fill('Layla Haddad');
  await page.locator('[data-testid="card-number"]').fill('4242424242424242');
  await page.locator('[data-testid="card-expiry"]').fill('11/29');
  await page.locator('[data-testid="card-cvc"]').fill('123');
  await page.locator('[data-testid="pay-button"]').click();

  const ref = page.locator('[data-testid="booking-ref"]');
  await ref.waitFor();
  return (await ref.textContent())?.trim() ?? '';
}
