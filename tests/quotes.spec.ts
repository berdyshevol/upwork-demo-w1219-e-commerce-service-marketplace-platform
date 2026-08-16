import { expect, test } from '@playwright/test';
import { DEEP_CLEAN_ANSWERS, parseMoney, quotesUrl, totalsInOrder } from './helpers';

const DOWNTOWN_MORNING = `${DEEP_CLEAN_ANSWERS}&zone=downtown&slot=d1-morning`;

test('AC2a — quotes are listed cheapest-first and the rating toggle re-sorts them', async ({
  page,
}) => {
  await page.goto(quotesUrl(DOWNTOWN_MORNING));
  await page.locator('[data-testid="quote-card"]').first().waitFor();

  const byPrice = await totalsInOrder(page);
  expect(byPrice.length).toBeGreaterThanOrEqual(3);
  expect([...byPrice].sort((a, b) => a - b)).toEqual(byPrice);

  // Every card carries the trust signals FR6 asks for.
  const first = page.locator('[data-testid="quote-card"]').first();
  await expect(first.locator('[data-testid="quote-rating"]')).toBeVisible();
  await expect(first.locator('[data-testid="quote-reviews"]')).toBeVisible();
  await expect(first.locator('[data-testid="quote-jobs"]')).toBeVisible();
  await expect(first.locator('[data-testid="quote-next-free"]')).toBeVisible();

  await page.locator('[data-testid="sort-rating"]').click();
  const ratings = (
    await page.locator('[data-testid="quote-rating"]').allTextContents()
  ).map((t) => Number(t.replace(/[^0-9.]/g, '')));
  expect([...ratings].sort((a, b) => b - a)).toEqual(ratings);

  await page.locator('[data-testid="sort-price"]').click();
  expect(await totalsInOrder(page)).toEqual(byPrice);
});

test('AC2b — an expanded breakdown has line items that sum exactly to the total', async ({
  page,
}) => {
  await page.goto(quotesUrl(DOWNTOWN_MORNING));
  const card = page.locator('[data-testid="quote-card"]').first();
  await card.waitFor();

  await expect(card.locator('[data-testid="breakdown"]')).toBeHidden();
  await card.locator('[data-testid="breakdown-toggle"]').click();
  const breakdown = card.locator('[data-testid="breakdown"]');
  await expect(breakdown).toBeVisible();

  const amounts = (await breakdown.locator('[data-testid="line-amount"]').allTextContents()).map(
    (t) => Number(t.replace(/[^0-9.-]/g, '')),
  );
  expect(amounts.length).toBeGreaterThanOrEqual(4);

  const sum = amounts.reduce((a, b) => a + b, 0);
  const total = parseMoney(await card.locator('[data-testid="quote-total"]').textContent());
  expect(sum).toBe(total);

  // The lines the PRD names: base, bedrooms, oven, provider rate, zone surcharge.
  await expect(breakdown).toContainText('base price');
  await expect(breakdown).toContainText('Bedrooms');
  await expect(breakdown).toContainText('oven');
  await expect(breakdown).toContainText('zone surcharge');
});

test('AC3a — changing the zone changes which providers appear', async ({ page }) => {
  await page.goto(quotesUrl(`${DEEP_CLEAN_ANSWERS}&zone=downtown&slot=d1-morning`));
  await page.locator('[data-testid="quote-card"]').first().waitFor();
  const downtown = await page.locator('[data-testid="quote-name"]').allTextContents();
  expect(downtown.length).toBe(4);
  expect(downtown.join(' ')).not.toContain('Oasis Facilities');

  // Two of the six seeded providers do not cover Downtown, and the screen says so.
  await expect(page.locator('[data-testid="hidden-out-of-zone"]')).toContainText('2');

  await page.goto(quotesUrl(`${DEEP_CLEAN_ANSWERS}&zone=al-barsha&slot=d1-morning`));
  await page.locator('[data-testid="quote-card"]').first().waitFor();
  const barsha = await page.locator('[data-testid="quote-name"]').allTextContents();
  expect(barsha.length).toBe(3);
  expect(barsha.join(' ')).toContain('Oasis Facilities');
  expect(barsha).not.toEqual(downtown);
});

test('AC3b — a slot with no free provider shows an empty state, not an error', async ({ page }) => {
  // Palm Jumeirah is covered by one provider only, and it has blocked d2-evening.
  await page.goto(quotesUrl(`${DEEP_CLEAN_ANSWERS}&zone=palm-jumeirah&slot=d2-evening`));

  await expect(page.locator('[data-testid="quotes-empty"]')).toBeVisible();
  await expect(page.locator('[data-testid="quotes-empty"]')).toContainText('booked');
  await expect(page.locator('[data-testid="quote-card"]')).toHaveCount(0);

  await page.locator('[data-testid="quotes-change-slot"]').click();
  await expect(page).toHaveURL(/\/service\/deep-cleaning\/when/);

  // A slot the provider is free in brings the single eligible quote back.
  await page.goto(quotesUrl(`${DEEP_CLEAN_ANSWERS}&zone=palm-jumeirah&slot=d3-evening`));
  await expect(page.locator('[data-testid="quote-card"]')).toHaveCount(1);
  await expect(page.locator('[data-testid="quote-name"]')).toContainText('Oasis Facilities');
});

test('AC3c — the slot picker marks windows with no free provider in the chosen area', async ({
  page,
}) => {
  await page.goto(`/service/deep-cleaning/when?${DEEP_CLEAN_ANSWERS}`);
  await page.locator('[data-testid="zone-palm-jumeirah"]').click();

  const blocked = page.locator('[data-testid="slot-d2-evening"]');
  await expect(blocked).toHaveAttribute('data-available', 'false');
  await expect(page.locator('[data-testid="slot-d3-evening"]')).toHaveAttribute(
    'data-available',
    'true',
  );

  // Downtown has four providers, so the same window is open there.
  await page.locator('[data-testid="zone-downtown"]').click();
  await expect(page.locator('[data-testid="slot-d2-evening"]')).toHaveAttribute(
    'data-available',
    'true',
  );
});
