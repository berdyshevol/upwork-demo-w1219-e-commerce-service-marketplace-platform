import { expect, test } from '@playwright/test';
import { DEEP_CLEAN_ANSWERS, parseMoney, quotesUrl, totalsInOrder } from './helpers';

const SERVICES = [
  { slug: 'deep-cleaning', name: 'Deep Cleaning', questions: ['property-type', 'bedrooms', 'oven'] },
  { slug: 'ac-servicing', name: 'AC Servicing', questions: ['unit-type', 'units', 'gas-refill'] },
  { slug: 'plumbing', name: 'Plumbing', questions: ['issue', 'fixtures', 'urgent'] },
  { slug: 'handyman', name: 'Handyman', questions: ['job-type', 'hours', 'materials'] },
];

test('AC1a — the catalogue lists four seeded services with a starting price', async ({ page }) => {
  await page.goto('/');
  for (const svc of SERVICES) {
    const card = page.locator(`[data-testid="service-card-${svc.slug}"]`);
    await expect(card).toBeVisible();
    await expect(card).toContainText(svc.name);
    await expect(card).toContainText('AED');
  }
  await expect(page.locator('[data-testid^="service-card-"]')).toHaveCount(4);
});

test('AC1b — each service renders its own question set with the right input types', async ({
  page,
}) => {
  for (const svc of SERVICES) {
    await page.goto(`/service/${svc.slug}`);
    await expect(page.locator('h1')).toContainText(svc.name);

    const [selectId, stepperId, toggleId] = svc.questions;
    await expect(page.locator(`[data-testid="question-${selectId}"]`)).toHaveAttribute(
      'data-qtype',
      'select',
    );
    await expect(page.locator(`[data-testid="question-${stepperId}"]`)).toHaveAttribute(
      'data-qtype',
      'stepper',
    );
    await expect(page.locator(`[data-testid="question-${toggleId}"]`)).toHaveAttribute(
      'data-qtype',
      'toggle',
    );

    // Exactly the three seeded questions, no more.
    await expect(page.locator('[data-testid^="question-"]')).toHaveCount(3);
  }
});

test('AC1c — a required question blocks advancing until it is answered', async ({ page }) => {
  await page.goto('/service/deep-cleaning');
  await page.locator('[data-testid="questions-continue"]').click();

  await expect(page.locator('[data-testid="questions-error"]')).toBeVisible();
  await expect(page.locator('[data-testid="required-property-type"]')).toBeVisible();
  await expect(page).toHaveURL(/\/service\/deep-cleaning(\?|$)/);

  await page.locator('[data-testid="option-property-type-apartment"]').click();
  await page.locator('[data-testid="questions-continue"]').click();
  await expect(page).toHaveURL(/\/service\/deep-cleaning\/when/);
});

test('AC1d — changing an answer changes the server-computed quotes', async ({ page }) => {
  await page.goto(quotesUrl('a_property-type=apartment&a_bedrooms=2&a_oven=no&zone=downtown&slot=d1-morning'));
  await page.locator('[data-testid="quote-card"]').first().waitFor();
  const withoutOven = (await totalsInOrder(page))[0];

  await page.goto(quotesUrl('a_property-type=apartment&a_bedrooms=2&a_oven=yes&zone=downtown&slot=d1-morning'));
  await page.locator('[data-testid="quote-card"]').first().waitFor();
  const withOven = (await totalsInOrder(page))[0];
  expect(withOven).toBeGreaterThan(withoutOven);

  await page.goto(quotesUrl('a_property-type=villa&a_bedrooms=5&a_oven=yes&zone=downtown&slot=d1-morning'));
  await page.locator('[data-testid="quote-card"]').first().waitFor();
  const villaFiveBed = (await totalsInOrder(page))[0];
  expect(villaFiveBed).toBeGreaterThan(withOven);
});

test('AC1e — the in-progress selection survives a reload because it lives in the URL', async ({
  page,
}) => {
  await page.goto(`/service/deep-cleaning?${DEEP_CLEAN_ANSWERS}`);
  await expect(page.locator('[data-testid="stepper-bedrooms-value"]')).toHaveText('3');
  await expect(page.locator('[data-testid="option-property-type-villa"]')).toHaveAttribute(
    'data-selected',
    'true',
  );

  await page.reload();
  await expect(page.locator('[data-testid="stepper-bedrooms-value"]')).toHaveText('3');
  await expect(page.locator('[data-testid="toggle-oven"]')).toHaveAttribute('aria-checked', 'true');

  const running = parseMoney(await page.locator('[data-testid="running-price"]').textContent());
  expect(running).toBeGreaterThan(220);
});
