import { expect, test } from '@playwright/test';
import { DEEP_CLEAN_ANSWERS, quotesUrl } from './helpers';

test('AC4a — the Arabic toggle flips the whole interface to RTL and survives a reload', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');

  await page.locator('[data-testid="lang-toggle"]').click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('[data-testid="catalogue-title"]')).toContainText(
    'ما الذي يحتاج إلى إنجاز',
  );
  await expect(page.locator('[data-testid="service-card-deep-cleaning"]')).toContainText(
    'تنظيف عميق',
  );

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

  // And it stays Arabic when the visitor moves deeper into the flow.
  await page.goto(quotesUrl(`${DEEP_CLEAN_ANSWERS}&zone=downtown&slot=d1-morning`));
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('[data-testid="quotes-title"]')).toContainText('عروض');
});

test('AC4b — directional icons and spacing mirror in RTL, at a 375px viewport', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 780 });
  await page.goto('/');

  const arrow = page.locator('[data-testid="cta-arrow"]').first();
  const ltrTransform = await arrow.evaluate((el) => getComputedStyle(el).transform);

  await page.locator('[data-testid="lang-toggle"]').click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

  const rtlArrow = page.locator('[data-testid="cta-arrow"]').first();
  const rtlTransform = await rtlArrow.evaluate((el) => getComputedStyle(el).transform);
  expect(rtlTransform).not.toBe(ltrTransform);
  expect(rtlTransform).toContain('-1');

  // Nothing overflows the 375px viewport and the card is still tappable.
  const card = page.locator('[data-testid="service-card-deep-cleaning"]');
  await expect(card).toBeVisible();
  const box = await card.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(375);

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});

test('AC4c — the Arabic empty state explains that no provider is free', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-testid="lang-toggle"]').click();

  await page.goto(quotesUrl(`${DEEP_CLEAN_ANSWERS}&zone=palm-jumeirah&slot=d2-evening`));
  const empty = page.locator('[data-testid="quotes-empty"]');
  await expect(empty).toBeVisible();
  await expect(empty).toContainText('لا يوجد مزود متاح');
  await expect(page.locator('[data-testid="quotes-change-slot"]')).toContainText('غيّر');
});
