import { expect, test } from '@playwright/test';
import { bookDeepClean, DEEP_CLEAN_ANSWERS, parseMoney } from './helpers';

test('AC5a — mock checkout confirms a booking with a reference and a scope summary', async ({
  page,
}) => {
  const ref = await bookDeepClean(page);
  expect(ref).toMatch(/^SM-\d+$/);

  await expect(page.locator('[data-testid="booking-provider"]')).not.toBeEmpty();
  await expect(page.locator('[data-testid="booking-slot"]')).not.toBeEmpty();
  await expect(page.locator('[data-testid="booking-area"]')).toContainText('Downtown');
  await expect(page.locator('[data-testid="booking-answers"]')).toContainText('Villa');
  await expect(page.locator('[data-testid="booking-answers"]')).toContainText('3');

  const scope = page.locator('[data-testid="scope-summary"]');
  await expect(scope).toBeVisible();
  await expect(scope).toContainText('Deep Cleaning');
  expect((await scope.textContent())?.length ?? 0).toBeGreaterThan(80);

  expect(parseMoney(await page.locator('[data-testid="booking-total"]').textContent())).toBeGreaterThan(0);
});

test('AC5b — the booking is still under My Bookings after a hard refresh', async ({ page }) => {
  const ref = await bookDeepClean(page);

  await page.goto('/bookings');
  const row = page.locator(`[data-testid="booking-row-${ref}"]`);
  await expect(row).toBeVisible();
  await expect(row).toContainText('Deep Cleaning');

  await page.reload();
  await expect(page.locator(`[data-testid="booking-row-${ref}"]`)).toBeVisible();

  // And the confirmation page itself reloads from the same cookie.
  await page.goto(`/booking/${ref}`);
  await expect(page.locator('[data-testid="booking-ref"]')).toHaveText(ref);
});

test('AC5c — checkout refuses an incomplete card and confirms nothing', async ({ page }) => {
  await page.goto(
    `/checkout?${DEEP_CLEAN_ANSWERS}&zone=downtown&slot=d1-morning&provider=gulfserve&slug=deep-cleaning`,
  );
  await expect(page.locator('[data-testid="simulated-badge"]')).toContainText('Simulated');

  await page.locator('[data-testid="card-name"]').fill('Layla Haddad');
  await page.locator('[data-testid="card-number"]').fill('4242');
  await page.locator('[data-testid="pay-button"]').click();

  await expect(page.locator('[data-testid="checkout-error"]')).toBeVisible();
  await expect(page).toHaveURL(/\/checkout/);

  await page.goto('/bookings');
  await expect(page.locator('[data-testid="bookings-empty"]')).toBeVisible();
});
