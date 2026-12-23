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

// These tests play the game itself: no first-visit hint (see setup.spec.ts).
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('bingo-da-comunidade:welcomed', '1'));
});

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

test('the credit links to who made the game, in a new tab', async ({ page }) => {
  await page.goto('/?lite');
  const link = page.getByRole('link', { name: 'Luís Costa' });
  await expect(link).toHaveAttribute('href', 'https://luiscosta.dev');
  await expect(link).toHaveAttribute('target', '_blank');
  // The game's focus still starts on the safe choice, not on the link.
  await expect(page.getByRole('button', { name: 'Começar jogo' })).toBeFocused();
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

/** Saves a setup in the browser before the page loads, as the setup screen will. */
async function useSetup(page: Page, settings: object) {
  await page.addInitScript((s) => {
    localStorage.setItem('bingo-da-comunidade:setup', JSON.stringify({ app: 'bingo-da-comunidade', version: 1, settings: s }));
  }, settings);
}

test('75-ball calls each number with its column letter @core', async ({ page }) => {
  const errors = watchErrors(page);
  await useSetup(page, { format: '75' });
  await page.goto('/?lite');
  await page.getByRole('button', { name: 'Começar jogo' }).click();
  await page.keyboard.press('Space');
  const live = page.locator('[aria-live="polite"]');
  await expect(live).toHaveText(/^Saiu o [BINGO] \d+$/, { timeout: 15_000 });
  const [, letter, num] = (await live.textContent())!.match(/^Saiu o ([BINGO]) (\d+)$/)!;
  expect('BINGO'[Math.floor((Number(num) - 1) / 15)]).toBe(letter);
  await expect(page.getByText('1 / 75')).toBeVisible();

  await page.keyboard.press('v');
  const board = page.getByRole('dialog', { name: 'Painel de números' });
  await expect(board.getByRole('listitem').filter({ hasText: /^\d+$/ })).toHaveCount(75);
  await expect(board.getByRole('listitem', { name: `${letter} ${num}, saiu` })).toBeVisible();
  expect(errors).toEqual([]);
});

test('a custom range plays to the last number', async ({ page }) => {
  // Ten full reveals, one after the other.
  test.setTimeout(120_000);
  const errors = watchErrors(page);
  await useSetup(page, { format: 'custom', customMax: 10 });
  await page.goto('/?lite');
  await page.getByRole('button', { name: 'Começar jogo' }).click();
  const seen = new Set<number>();
  const live = page.locator('[aria-live="polite"]');
  for (let i = 1; i <= 10; i++) {
    await page.keyboard.press('Space');
    await expect(page.getByText(`${i} / 10`)).toBeVisible();
    await expect(live).toHaveText(/^Saiu o número \d+$/, { timeout: 15_000 });
    seen.add(Number((await live.textContent())!.match(/\d+/)![0]));
  }
  expect([...seen].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  await expect(page.getByText('saíram todos os 10!')).toBeVisible();

  await page.keyboard.press('b');
  const check = page.getByRole('dialog', { name: 'Verificar Bingo' });
  await check.getByLabel('Número do cartão').fill('11');
  await check.getByLabel('Número do cartão').press('Enter');
  await expect(check.getByText('Escreve um número de 1 a 10.')).toBeVisible();
  expect(errors).toEqual([]);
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

for (const theme of ['globo', 'castanhas']) {
  test(`the ${theme} 3D scene loads and draws without errors`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.addInitScript((id) => localStorage.setItem('bingo-da-comunidade:setup', JSON.stringify({ app: 'bingo-da-comunidade', version: 1, settings: { theme: id } })), theme);
    await page.goto('/?force3d');
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    await drawOne(page);
    await expect(page.locator('canvas').first()).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('the whole game can be run with the mouse alone', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/?lite');
  await page.getByRole('button', { name: 'Começar jogo' }).click();
  await page.getByRole('button', { name: 'Tirar', exact: true }).click();
  await expect(page.getByText('1 / 90')).toBeVisible();
  // the same button skips the reveal while it plays
  await page.getByRole('button', { name: 'Saltar', exact: true }).click();
  await expect(page.locator('[aria-live="polite"]')).toHaveText(/^Saiu o número \d+$/);

  await page.getByRole('button', { name: 'Painel', exact: true }).click();
  const board = page.getByRole('dialog', { name: 'Painel de números' });
  await board.getByRole('button', { name: /^Fechar/ }).click();
  await expect(board).toBeHidden();

  await page.getByRole('button', { name: 'Pausa', exact: true }).click();
  await page.getByRole('button', { name: 'Anular último' }).click();
  await page.getByRole('dialog', { name: /^Anular o/ }).getByRole('button', { name: /^Anular/ }).click();
  await page.getByRole('button', { name: /^Retomar/ }).click();
  await expect(page.getByText('0 / 90')).toBeVisible();
  expect(errors).toEqual([]);
});

test('the board opens and closes without a keyboard @core', async ({ page }) => {
  await page.goto('/?lite');
  await drawOne(page);
  await page.getByRole('button', { name: 'Pausa', exact: true }).click();
  // the pause card doesn't scroll: its last control has to fit on the screen
  await expect(page.getByRole('checkbox', { name: /^Modo leve/ })).toBeInViewport({ ratio: 1 });
  await page.getByRole('button', { name: 'Painel', exact: true }).last().click();
  const board = page.getByRole('dialog', { name: 'Painel de números' });
  await expect(board).toBeVisible();
  // a phone has no Esc key: the board has to close from the screen
  await board.getByRole('button', { name: /^Fechar/ }).click();
  await expect(board).toBeHidden();
});

test('the globo 3D scene draws nothing while nothing moves', async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto('/?force3d&fps');
  await drawOne(page);
  // the meter counts the 3D frames of the last second
  await expect(page.getByText(/3D 0\/s/)).toBeVisible({ timeout: 20_000 });
  // and it wakes up for the next number
  await page.keyboard.press('Space');
  await expect(page.getByText(/3D [1-9]\d*\/s/)).toBeVisible({ timeout: 10_000 });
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

    // Every theme's 3D scene is in the cache too, not only the default 2D.
    for (const theme of ['globo', 'castanhas']) {
      await page.evaluate((id) => {
        localStorage.removeItem('bingo-da-comunidade:v1');
        localStorage.setItem('bingo-da-comunidade:setup', JSON.stringify({ app: 'bingo-da-comunidade', version: 1, settings: { theme: id } }));
      }, theme);
      await page.goto('/?force3d');
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      await drawOne(page);
      await expect(page.locator('canvas').first()).toBeVisible();
    }
  });
});

test.describe('in an English browser', () => {
  test.use({ locale: 'en-GB' });

  test('the game speaks English', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/?lite');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByText(/^Made by Luís Costa/)).toBeVisible();
    await page.getByRole('button', { name: 'Start game' }).click();
    await page.keyboard.press('Space');
    await expect(page.locator('[aria-live="polite"]')).toHaveText(/^Drawn: number \d+$/, { timeout: 15_000 });
    expect(errors).toEqual([]);
  });

  test('a language chosen in the setup wins over the browser’s', async ({ page }) => {
    await useSetup(page, { language: 'pt-BR' });
    await page.goto('/?lite');
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
    await expect(page.getByRole('button', { name: 'Começar o jogo' })).toBeVisible();
  });
});
