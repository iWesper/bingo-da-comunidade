import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';

/** A tiny PNG, as a phone photo would arrive from the file picker. */
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAQAAAADCAIAAAA7ljmRAAAAEElEQVR4nGM4UaEBRww4OQBQxhDhqjivfwAAAABJRU5ErkJggg==',
  'base64',
);

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  return errors;
}

const setupDialog = (page: Page) => page.getByRole('dialog', { name: 'Preparar o bingo' });

test('a first visit is guided through the setup, and the game plays as set up @core', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/?lite');
  const setup = setupDialog(page);
  await expect(setup).toBeVisible();
  await expect(setup.getByRole('heading', { name: 'O evento' })).toBeFocused();

  await setup.getByLabel('Título', { exact: true }).fill('Bingo de Natal');
  await setup.getByLabel(/^Frase pequena/).fill('');
  await setup.getByRole('button', { name: /Seguinte/ }).click();

  await expect(setup.getByRole('heading', { name: 'O tema' })).toBeFocused();
  await expect(setup.getByRole('radio', { name: /^Globo/ })).toBeChecked();
  await setup.getByRole('radio', { name: /^Castanhas/ }).check();
  await setup.getByRole('button', { name: /Seguinte/ }).click();

  await expect(setup.getByRole('heading', { name: 'Os cartões' })).toBeFocused();
  await setup.getByLabel(/^Outro/).check();
  await setup.getByLabel('Último número').fill('5');
  await setup.getByRole('button', { name: /Seguinte/ }).click();
  await expect(setup.getByText('Escolhe um número de 10 a 99.')).toBeVisible();
  await expect(setup.getByLabel('Último número')).toBeFocused();
  await setup.getByLabel(/^75 bolas/).check();
  await setup.getByRole('button', { name: /Seguinte/ }).click();

  await expect(setup.getByRole('heading', { name: 'Prémios' })).toBeFocused();
  const names = setup.getByLabel('Nome do prémio');
  await names.nth(0).fill('Cabaz de Natal');
  await setup.getByLabel('É o prémio').nth(0).selectOption('line');
  await expect(setup.getByRole('heading', { name: 'Prémio da linha · Jogo 1' })).toBeVisible();
  await names.nth(1).fill('Presépio');
  await setup.locator('[data-photo-input]').nth(1).setInputFiles({ name: 'presepio.png', mimeType: 'image/png', buffer: PNG });
  await expect(setup.getByRole('img', { name: 'Presépio' })).toBeVisible();
  await setup.getByRole('button', { name: /Seguinte/ }).click();

  await expect(setup.getByRole('heading', { name: 'Está pronto' })).toBeFocused();
  await expect(setup.getByText('75 bolas (B, I, N, G, O)')).toBeVisible();
  await expect(setup.getByText('Castanhas', { exact: true })).toBeVisible();
  await expect(setup.getByText('2 prémios')).toBeVisible();
  await setup.getByRole('button', { name: 'Experimentar' }).click();

  await expect(setup).toBeHidden();
  await expect(page.getByRole('heading', { level: 2, name: 'Bingo de Natal' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'castanhas');
  await page.getByRole('button', { name: 'Ver prémios' }).click();
  await expect(page.getByText('Prémio da linha · Jogo 1')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByText('Prémio · Jogo 1')).toBeVisible();
  // The prize's name is right beside it, so the photo itself is decorative (alt="").
  await expect(page.locator('dialog[open] img')).toHaveAttribute('src', /^data:image\/jpeg;base64,/);
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: 'Começar jogo' }).click();
  await page.keyboard.press('Space');
  await expect(page.locator('[aria-live="polite"]')).toHaveText(/^Saiu o [BINGO] \d+$/, { timeout: 15_000 });

  // It's saved: a reload keeps the setup and doesn't open the guide again.
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: /Bingo de Natal/ })).toBeVisible();
  await expect(setupDialog(page)).toBeHidden();
  expect(errors).toEqual([]);
});

test('Jogar já skips the setup and plays with the defaults', async ({ page }) => {
  await page.goto('/?lite');
  await setupDialog(page).getByRole('button', { name: 'Jogar já' }).click();
  await expect(setupDialog(page)).toBeHidden();
  await expect(page.getByRole('button', { name: 'Começar jogo' })).toBeFocused();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Começar jogo' })).toBeVisible();
  await expect(setupDialog(page)).toBeHidden();
});

test('the setup speaks the language picked in it, before saving', async ({ page }) => {
  await page.goto('/?lite');
  await setupDialog(page).getByLabel('Língua do jogo').selectOption('es');
  await expect(page.getByRole('dialog', { name: 'Preparar el bingo' })).toBeVisible();
  await expect(page.getByRole('dialog', { name: 'Preparar el bingo' })).toHaveAttribute('lang', 'es');
});

test('a setup saved to a file opens the same on another computer', async ({ page, browser }) => {
  await page.goto('/?lite');
  let setup = setupDialog(page);
  await setup.getByLabel('Título', { exact: true }).fill('Arraial de São João');
  for (let step = 0; step < 3; step++) await setup.getByRole('button', { name: /Seguinte/ }).click();
  await setup.locator('[data-photo-input]').first().setInputFiles({ name: 'cabaz.png', mimeType: 'image/png', buffer: PNG });
  await expect(setup.getByRole('img').first()).toBeVisible();
  await setup.getByRole('button', { name: /Seguinte/ }).click();
  const downloading = page.waitForEvent('download');
  await setup.getByRole('button', { name: 'Guardar num ficheiro' }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toBe('bingo-arraial-de-sao-joao.json');
  const file = JSON.parse(await readFile((await download.path())!, 'utf8'));
  expect(file).toMatchObject({ app: 'bingo-da-comunidade', version: 1, settings: { title: 'Arraial de São João' } });
  expect(file.settings.prizes[0].image).toMatch(/^data:image\/jpeg;base64,/);

  // Another computer: a fresh browser opens the file from the guided setup.
  const other = await browser.newContext({ locale: 'pt-PT', serviceWorkers: 'block' });
  const page2 = await other.newPage();
  await page2.goto('/?lite');
  setup = setupDialog(page2);
  await setup.locator('[data-setup-file]').setInputFiles({ name: 'setup.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(file)) });
  await expect(setup.getByText('Ficheiro aberto. Revê e guarda.')).toBeVisible();
  await expect(setup.getByRole('heading', { name: 'Está pronto' })).toBeVisible();
  await expect(setup.getByText('Arraial de São João')).toBeVisible();
  await setup.getByRole('button', { name: 'Experimentar' }).click();
  await expect(page2.getByRole('heading', { level: 2, name: 'Arraial de São João' })).toBeVisible();
  await page2.getByRole('button', { name: 'Ver prémios' }).click();
  await expect(page2.locator('dialog[open] img')).toHaveAttribute('src', file.settings.prizes[0].image);
  await other.close();
});

test('a file that is not a setup is refused with a clear message', async ({ page }) => {
  await page.goto('/?lite');
  const setup = setupDialog(page);
  await setup.locator('[data-setup-file]').setInputFiles({ name: 'notes.json', mimeType: 'application/json', buffer: Buffer.from('{"hello":1}') });
  await expect(setup.getByRole('alert')).toHaveText('Este ficheiro não é uma preparação do Bingo da Comunidade.');
  await setup.locator('[data-setup-file]').setInputFiles({
    name: 'future.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ app: 'bingo-da-comunidade', version: 99, settings: {} })),
  });
  await expect(setup.getByRole('alert')).toContainText('versão mais recente');
});

test('the setup can be changed later, cancelled, and reset to the defaults', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('bingo-da-comunidade:welcomed', '1'));
  await page.goto('/?lite');
  await page.getByRole('button', { name: 'Preparar' }).click();
  let setup = setupDialog(page);
  await expect(setup.getByRole('heading', { name: 'O evento' })).toBeFocused();
  await setup.getByLabel('Título', { exact: true }).fill('Festa da Paróquia');
  await page.keyboard.press('Escape');
  await expect(setup).toBeHidden();
  await expect(page.getByRole('heading', { level: 2, name: 'Bingo', exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Preparar' }).click();
  setup = setupDialog(page);
  await expect(setup.getByRole('button', { name: 'Repor tudo' })).toBeDisabled();
  await setup.getByLabel('Título', { exact: true }).fill('Festa da Paróquia');
  await setup.getByRole('button', { name: 'Guardar', exact: true }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Festa da Paróquia' })).toBeVisible();

  await page.getByRole('button', { name: 'Preparar' }).click();
  await setupDialog(page).getByRole('button', { name: 'Repor tudo' }).click();
  await page.getByRole('dialog', { name: 'Repor tudo?' }).getByRole('button', { name: /Repor tudo/ }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Bingo', exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { level: 2, name: 'Bingo', exact: true })).toBeVisible();
  await expect(setupDialog(page)).toBeHidden();
});

test('changing the theme follows the theme’s words, with no reload', async ({ page }) => {
  const errors = watchErrors(page);
  await page.addInitScript(() => localStorage.setItem('bingo-da-comunidade:welcomed', '1'));
  await page.goto('/?lite');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'globo');
  await expect(page.getByRole('heading', { level: 2, name: 'Bingo', exact: true })).toBeVisible();
  await page.evaluate(() => ((window as unknown as { stayed: boolean }).stayed = true));

  await page.getByRole('button', { name: 'Preparar' }).click();
  const setup = setupDialog(page);
  await setup.getByRole('radio', { name: /^Castanhas/ }).check();
  // The title still shows the theme's own words, so it follows the new theme.
  await expect(setup.getByLabel('Título', { exact: true })).toHaveValue('Magusto');
  await setup.getByRole('button', { name: 'Guardar', exact: true }).click();

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'castanhas');
  await expect(page.getByRole('heading', { level: 2, name: 'Magusto' })).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { stayed?: boolean }).stayed)).toBe(true);

  // A title of your own stays when the theme changes.
  await page.getByRole('button', { name: 'Preparar' }).click();
  await setup.getByLabel('Título', { exact: true }).fill('Festa da Paróquia');
  await setup.getByRole('radio', { name: /^Globo/ }).check();
  await expect(setup.getByLabel('Título', { exact: true })).toHaveValue('Festa da Paróquia');
  await setup.getByRole('button', { name: 'Guardar', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'globo');
  await expect(page.getByRole('heading', { level: 2, name: 'Festa da Paróquia' })).toBeVisible();
  expect(errors).toEqual([]);
});

// Before any click or key press, Chrome can close a dialog on Esc without a cancel event.
// Waits for the close event and a frame, as the page hears of it a moment later.
const browserCloses = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((done) => {
        const dialog = document.querySelector<HTMLDialogElement>('dialog[open]')!;
        dialog.addEventListener('close', () => requestAnimationFrame(() => done()), { once: true });
        dialog.close();
      }),
  );

test('a guide the browser closes by itself opens again', async ({ page }) => {
  await page.goto('/?lite');
  await expect(setupDialog(page)).toBeVisible();
  await browserCloses(page);
  await expect(setupDialog(page)).toBeVisible();
  await setupDialog(page).getByRole('button', { name: 'Jogar já' }).click();
  await expect(page.getByRole('button', { name: 'Começar jogo' })).toBeFocused();
});

test('a setup or dialog the browser closes by itself hands the game back', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('bingo-da-comunidade:welcomed', '1'));
  await page.goto('/?lite');
  await page.getByRole('button', { name: 'Preparar' }).click();
  await expect(setupDialog(page)).toBeVisible();
  await browserCloses(page);
  await expect(setupDialog(page)).toBeHidden();
  await expect(page.getByRole('button', { name: 'Começar jogo' })).toBeVisible();
  // And it opens again as usual.
  await page.getByRole('button', { name: 'Preparar' }).click();
  await expect(setupDialog(page)).toBeVisible();
  await page.keyboard.press('Escape');

  // The game's own dialogs too: the shortcuts, closed by the browser, open again with H.
  await page.getByRole('button', { name: 'Começar jogo' }).click();
  const shortcuts = page.getByRole('dialog', { name: 'Atalhos de teclado' });
  await page.keyboard.press('h');
  await expect(shortcuts).toBeVisible();
  await browserCloses(page);
  await expect(shortcuts).toBeHidden();
  await page.keyboard.press('h');
  await expect(shortcuts).toBeVisible();
});
