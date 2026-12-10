import { expect, test, type Page } from '@playwright/test';

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    // Optional files in public/local/ (your own prize photos) are allowed to be missing.
    if (msg.text().startsWith('Failed to load resource') && /\/local\//.test(msg.location().url)) return;
    errors.push(msg.text());
  });
  return errors;
}

/** Starts a game and draws one number. Returns the number that came out. */
async function drawOne(page: Page): Promise<number> {
  await page.getByRole('button', { name: 'Começar jogo' }).click();
  await page.keyboard.press('Space');
  const live = page.locator('[aria-live="polite"]');
  await expect(live).toHaveText(/^Saiu o número \d+$/, { timeout: 15_000 });
  const n = Number((await live.textContent())!.match(/\d+/)![0]);
  expect(n).toBeGreaterThanOrEqual(1);
  expect(n).toBeLessThanOrEqual(90);
  return n;
}

test('the start card shows the game, the credit and the version', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/?lite');
  await expect(page).toHaveTitle(/Bingo/);
  await expect(page.getByRole('button', { name: 'Começar jogo' })).toBeFocused();
  await expect(page.getByText(/^Criado por Luís Costa/)).toBeVisible();
  await expect(page.getByText(/^v\d+\.\d+\.\d+$/)).toBeVisible();
  expect(errors).toEqual([]);
});

test('a setup saved in the browser replaces the defaults', async ({ page }) => {
  await page.addInitScript(() => {
    const setup = { app: 'bingo-da-comunidade', version: 1, settings: { title: 'Bingo de Natal', showCredit: false, prizes: [] } };
    localStorage.setItem('bingo-da-comunidade:setup', JSON.stringify(setup));
  });
  await page.goto('/?lite');
  await expect(page.getByRole('heading', { level: 2, name: 'Bingo de Natal' })).toBeVisible();
  await expect(page.getByText(/^Criado por Luís Costa/)).toBeHidden();
  await expect(page.getByRole('button', { name: 'Ver prémios' })).toBeHidden();
});

test('a browser that refuses the offline cache is told so, not left "preparing"', async ({ page }) => {
  // Service workers are blocked for every test but the offline one (see playwright.config.ts).
  await page.goto('/?lite');
  await expect(page.getByRole('status').filter({ hasText: 'Este navegador não guarda o jogo' })).toBeVisible();
});

test('a number is drawn and a card can be checked against it @core', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/?lite');
  const n = await drawOne(page);

  await page.keyboard.press('b');
  const check = page.getByRole('dialog', { name: 'Verificar Bingo' });
  await expect(check).toBeVisible();
  await check.getByLabel('Número do cartão').fill(String(n));
  await check.getByLabel('Número do cartão').press('Enter');
  await expect(check.getByText('O número já saiu.')).toBeVisible();

  // A number that has not come out yet is caught.
  const other = n === 90 ? 89 : n + 1;
  await check.getByLabel('Número do cartão').fill(String(other));
  await check.getByLabel('Número do cartão').press('Enter');
  await expect(check.getByText(`Ainda não saiu o ${other}.`)).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(check).toBeHidden();
  expect(errors).toEqual([]);
});

test('the 3D roaster loads and draws without errors', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/?force3d');
  await drawOne(page);
  await expect(page.locator('canvas').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test.describe('offline', () => {
  test.use({ serviceWorkers: 'allow' });

  test('once ready, it keeps working with no internet', async ({ page, context }) => {
    test.setTimeout(60_000);
    await page.goto('/?lite');
    // "Ready" means the service worker has finished caching the whole app.
    await expect(page.getByText('Pronto para funcionar sem internet')).toBeVisible({ timeout: 40_000 });

    await context.setOffline(true);
    await page.reload();
    await drawOne(page);
  });
});
