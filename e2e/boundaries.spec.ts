import { test, expect } from './errors.fixture';

test('the healthy home is reachable', async ({ page }) => {
  await page.goto('/home');
  await expect(page.getByRole('heading', { name: 'Home', exact: true })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
});

test('a view failure leaves navigation and shell controls usable', async ({ page, errors }, testInfo) => {
  errors.allow('Unable to format the notice');
  await page.goto('/home');
  await page.getByRole('button', { name: 'Pin workspace' }).click();
  await page.getByRole('navigation').getByRole('link', { name: 'Notice' }).click();

  if (testInfo.project.name === 'router-boundaries') {
    await expect(page.getByRole('heading', { name: 'Unable to display this notice' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'This page is unavailable' })).toHaveCount(0);
    await expect.poll(() => errors.messages.some(message => message.includes('[view]'))).toBe(true);
  } else if (testInfo.project.name === 'template-boundaries') {
    await expect(page.getByRole('heading', { name: 'The notice is unavailable' })).toBeVisible();
    await expect(page.getByText('Notice preview', { exact: true })).toBeVisible();
  } else {
    await expect.poll(() => errors.messages.some(message => message.includes('Unable to format the notice'))).toBe(true);
    await expect(page.getByRole('heading', { name: /unavailable|Unable to display this notice/ })).toHaveCount(0);
  }

  await expect(page.getByRole('button', { name: 'Unpin workspace' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Unpin workspace' }).click();
  await expect(page.getByRole('button', { name: 'Pin workspace' })).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('navigation').getByRole('link', { name: 'Home', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Home', exact: true })).toBeVisible();
});

test('the notice fallback offers a keyboard-operable way back', async ({ page, errors }, testInfo) => {
  test.skip(testInfo.project.name !== 'router-boundaries' && testInfo.project.name !== 'template-boundaries');
  errors.allow('Unable to format the notice');
  await page.goto('/notice');
  const back = page.getByRole('link', { name: 'Back to home' });
  await back.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByRole('heading', { name: 'Home', exact: true })).toBeVisible();
});

test('preferences uses the global fallback when its route has none', async ({ page, errors }, testInfo) => {
  test.skip(testInfo.project.name !== 'router-boundaries');
  errors.allow('Unexpected preferences data');
  await page.goto('/preferences');
  await expect(page.getByRole('heading', { name: 'This page is unavailable' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Unable to display this notice' })).toHaveCount(0);
  await expect.poll(() => errors.messages.some(message => message.includes('[view]'))).toBe(true);
  await expect(page.getByText('Unexpected preferences data', { exact: true })).toHaveCount(0);
});

test('a resolver failure keeps the previous page and reports a navigation error', async ({ page, errors }) => {
  errors.allow('Unable to resolve archive');
  await page.goto('/home');
  await page.getByRole('navigation').getByRole('link', { name: 'Archive' }).click();
  await expect.poll(() => errors.messages.some(message =>
    message.includes('[navigation]') && message.includes('Unable to resolve archive'),
  )).toBe(true);
  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByRole('heading', { name: 'Home', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'This page is unavailable' })).toHaveCount(0);
});

test('the shell fits a narrow viewport', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/home');
  const fits = await page.evaluate(() =>
    document.documentElement.scrollWidth <= window.innerWidth,
  );
  expect(fits).toBe(true);
});
