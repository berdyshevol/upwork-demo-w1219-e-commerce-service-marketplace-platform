import { expect, test } from '@playwright/test';
import { bookDeepClean, seedMockKey } from './helpers';

test('AC6a — with no key the AI feature is gated by a hint and the template scope still shows', async ({
  page,
}) => {
  await bookDeepClean(page);

  await expect(page.locator('[data-testid="ai-hint"]')).toContainText(
    'Choose a provider and paste your API key in Settings',
  );
  await expect(page.locator('[data-testid="scope-source"]')).toContainText(
    'Generated from your answers',
  );
  await expect(page.locator('[data-testid="scope-summary"]')).not.toBeEmpty();
});

test('AC6b — with a key saved, the AI rewrite replaces the scope summary', async ({ page }) => {
  await seedMockKey(page);
  await bookDeepClean(page);

  await expect(page.locator('[data-testid="ai-hint"]')).toHaveCount(0);
  await page.locator('[data-testid="scope-generate"]').click();

  await expect(page.locator('[data-testid="scope-source"]')).toContainText('Written by AI');
  await expect(page.locator('[data-testid="scope-summary"]')).toContainText('Mock AI scope');
});

test('AC6c — Settings saves a provider, key and model, and clearing puts the gate back', async ({
  page,
}) => {
  await page.goto('/settings');

  await expect(page.locator('[data-testid="byok-key-label"]')).toContainText('Anthropic');
  await expect(page.locator('[data-testid="byok-model"] option').first()).toHaveText(
    'claude-haiku-4-5',
  );

  await page.locator('[data-testid="byok-provider"]').selectOption('openai');
  await expect(page.locator('[data-testid="byok-key-label"]')).toContainText('OpenAI');
  await expect(page.locator('[data-testid="byok-model"] option').first()).toHaveText('gpt-4o-mini');

  await page.locator('[data-testid="byok-key"]').fill('sk-test-not-a-real-key');
  await page.locator('[data-testid="byok-save"]').click();
  await expect(page.locator('[data-testid="byok-status"]')).toContainText('Saved');

  const saved = await page.evaluate(() => window.localStorage.getItem('byok'));
  expect(JSON.parse(saved ?? '{}')).toMatchObject({
    provider: 'openai',
    apiKey: 'sk-test-not-a-real-key',
    model: 'gpt-4o-mini',
  });

  await page.reload();
  await expect(page.locator('[data-testid="byok-provider"]')).toHaveValue('openai');

  await page.locator('[data-testid="byok-clear"]').click();
  await expect(page.locator('[data-testid="byok-status"]')).toContainText('Cleared');
  expect(await page.evaluate(() => window.localStorage.getItem('byok'))).toBeNull();
});
