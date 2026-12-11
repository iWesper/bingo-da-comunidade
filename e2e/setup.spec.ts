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

const panel = (page: Page) => page.locator('[data-panel]');
const stageTitle = (page: Page) => page.locator('[data-stage-frame] h2').first();
const toast = (page: Page) => panel(page).getByRole('status').filter({ hasText: /./ }).last();

async function openPanel(page: Page) {
  await page.getByRole('button', { name: 'Personalizar' }).click();
  await expect(panel(page)).toBeVisible();
}

/** Goes to one of the panel's pages from its first page. */
async function row(page: Page, id: 'event' | 'theme' | 'format' | 'prizes' | 'file') {
  await panel(page).locator(`[data-row="${id}"]`).click();
}

async function back(page: Page) {
  await panel(page).getByRole('button', { name: /^Voltar/ }).click();
}

test('the start card plays straight away, and points to Personalizar until it’s been opened @core', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/?lite');
  await expect(page.getByRole('button', { name: 'Começar jogo' })).toBeFocused();
  const hint = page.getByText('Isto é um exemplo. Muda o título, o tema e os prémios em Personalizar.');
  await expect(hint).toBeVisible();

  await openPanel(page);
  await expect(panel(page).getByRole('heading', { name: 'Personalizar' })).toBeFocused();
  await row(page, 'event');
  await expect(panel(page).getByRole('heading', { name: 'O evento' })).toBeFocused();
  await panel(page).getByLabel('Que título aparece em grande?').fill('Bingo de Natal');
  // The stage behind the panel is the preview: it changes as you type.
  await expect(stageTitle(page)).toHaveText('Bingo de Natal');

  // Esc closes the panel and hands focus back to the button that opened it.
  await page.keyboard.press('Escape');
  await expect(panel(page)).toBeHidden();
  await expect(page.getByRole('button', { name: 'Personalizar' })).toBeFocused();
  await expect(page.getByRole('heading', { level: 2, name: 'Bingo de Natal' })).toBeVisible();
  await expect(hint).toBeHidden();

  // Kept as it was typed, with no Save: a reload still has it.
  await page.reload();
  await expect(page.getByRole('heading', { level: 2, name: 'Bingo de Natal' })).toBeVisible();
  await expect(hint).toBeHidden();
  expect(errors).toEqual([]);
});

test('the theme and the cards show on the stage as they’re picked', async ({ page }) => {
  await page.goto('/?lite');
  await openPanel(page);
  await row(page, 'theme');
  await panel(page).getByRole('radio', { name: /^Castanhas/ }).check();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'castanhas');
  // The title still showed the theme's own words, so it follows the new theme.
  await expect(page.getByRole('heading', { level: 1, name: /Magusto/ })).toBeVisible();
  await back(page);

  await row(page, 'format');
  await panel(page).getByLabel(/^75 bolas/).check();
  // The board beside the panel switches to B-I-N-G-O rows.
  await expect(page.locator('[data-stage-frame]').getByText('75', { exact: true })).toBeVisible();
  await panel(page).getByLabel(/^Outro/).check();
  await panel(page).getByLabel('Último número').fill('5');
  await expect(panel(page).getByText('Escolhe um número de 10 a 99.')).toBeVisible();
  await panel(page).getByLabel('Último número').fill('40');
  await expect(panel(page).getByText('Escolhe um número de 10 a 99.')).toBeHidden();
  await back(page);
  await expect(panel(page).locator('[data-row="format"]')).toContainText('De 1 a 40');
  await panel(page).getByRole('button', { name: 'Feito' }).click();

  await page.getByRole('button', { name: 'Começar jogo' }).click();
  await page.keyboard.press('Space');
  await expect(page.locator('[aria-live="polite"]')).toHaveText(/^Saiu o número \d+$/, { timeout: 15_000 });
  await expect(page.locator('[data-stage-frame] header')).toContainText(' / 40');
});

test('prizes: edit, reorder, delete with undo, and a missing name stops Começar @core', async ({ page }) => {
  await page.goto('/?lite');
  await openPanel(page);
  await row(page, 'prizes');
  const rows = panel(page).locator('[data-prize-row]');
  await expect(rows).toHaveCount(2);

  // One prize's page: the stage shows that prize as it's typed.
  await rows.nth(0).locator('[data-open]').click();
  await expect(panel(page).getByRole('heading', { name: 'Prémio · Jogo 1' })).toBeFocused();
  await panel(page).getByLabel('Nome do prémio').fill('Cabaz de Natal');
  await expect(page.locator('[data-stage-frame]').getByText('Cabaz de Natal')).toBeVisible();
  await panel(page).getByLabel('É o prémio').selectOption('line');
  await panel(page).locator('[data-photo-input]').setInputFiles({ name: 'cabaz.png', mimeType: 'image/png', buffer: PNG });
  await expect(panel(page).getByRole('img', { name: 'Cabaz de Natal' })).toBeVisible();
  await back(page);
  await expect(rows.nth(0)).toContainText('Prémio da linha · Jogo 1');

  // The arrows move a prize, and focus goes with it.
  await rows.nth(0).getByRole('button', { name: 'Descer' }).click();
  await expect(rows.nth(1)).toContainText('Cabaz de Natal');
  await expect(rows.nth(1).getByRole('button', { name: 'Subir' })).toBeFocused();

  // Dragging works too.
  await rows.nth(1).dragTo(rows.nth(0));
  await expect(rows.nth(0)).toContainText('Cabaz de Natal');

  // Delete, then undo.
  await rows.nth(1).locator('[data-open]').click();
  await panel(page).getByRole('button', { name: 'Apagar este prémio' }).click();
  await expect(rows).toHaveCount(1);
  await expect(toast(page)).toContainText('apagado');
  await toast(page).getByRole('button', { name: 'Desfazer' }).click();
  await expect(rows).toHaveCount(2);

  // A new prize left without a name: the first page says so, and Começar goes to it.
  await panel(page).getByRole('button', { name: /Adicionar prémio/ }).click();
  await expect(panel(page).getByLabel('Nome do prémio')).toHaveValue('');
  await back(page);
  await back(page);
  await expect(panel(page).locator('[data-row="prizes"]')).toContainText('Falta o nome a 1 prémio');
  await panel(page).getByRole('button', { name: 'Feito' }).click();
  await page.getByRole('button', { name: 'Começar jogo' }).click();
  await expect(panel(page)).toBeVisible();
  const name = panel(page).getByLabel('Nome do prémio');
  await expect(name).toBeFocused();
  await expect(name).toHaveAttribute('aria-invalid', 'true');
  await name.fill('Presépio');
  await expect(name).not.toHaveAttribute('aria-invalid');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Começar jogo' }).click();
  await expect(panel(page)).toBeHidden();
  await expect(page.getByRole('button', { name: 'Pausa', exact: true })).toBeVisible();
});

test('Repor o exemplo puts the example back, and can be undone', async ({ page }) => {
  await page.goto('/?lite');
  await openPanel(page);
  await row(page, 'event');
  await panel(page).getByLabel('Que título aparece em grande?').fill('Festa da Paróquia');
  await back(page);
  await panel(page).getByRole('button', { name: 'Repor o exemplo' }).click();
  await expect(stageTitle(page)).toHaveText('Bingo');
  await expect(toast(page)).toContainText('O exemplo foi reposto.');
  await toast(page).getByRole('button', { name: 'Desfazer' }).click();
  await expect(stageTitle(page)).toHaveText('Festa da Paróquia');
});

test('a setup saved to a file opens on another computer, and opening can be undone', async ({ page, browser }) => {
  await page.goto('/?lite');
  await openPanel(page);
  await row(page, 'event');
  await panel(page).getByLabel('Que título aparece em grande?').fill('Arraial de São João');
  await back(page);
  await row(page, 'prizes');
  await panel(page).locator('[data-open]').first().click();
  await panel(page).locator('[data-photo-input]').setInputFiles({ name: 'cabaz.png', mimeType: 'image/png', buffer: PNG });
  await expect(panel(page).getByRole('img')).toBeVisible();
  await back(page);
  await back(page);
  await row(page, 'file');
  const downloading = page.waitForEvent('download');
  await panel(page).getByRole('button', { name: 'Guardar num ficheiro' }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toBe('bingo-arraial-de-sao-joao.json');
  const file = JSON.parse(await readFile((await download.path())!, 'utf8'));
  expect(file).toMatchObject({ app: 'bingo-da-comunidade', version: 1, settings: { title: 'Arraial de São João' } });
  expect(file.settings.prizes[0].image).toMatch(/^data:image\/jpeg;base64,/);

  // Another computer: a fresh browser opens the file.
  const other = await browser.newContext({ locale: 'pt-PT', serviceWorkers: 'block' });
  const page2 = await other.newPage();
  await page2.goto('/?lite');
  await openPanel(page2);
  await row(page2, 'file');
  const input = panel(page2).locator('[data-setup-file]');
  await input.setInputFiles({ name: 'notes.json', mimeType: 'application/json', buffer: Buffer.from('{"hello":1}') });
  await expect(panel(page2).getByRole('alert')).toHaveText('Este ficheiro não é uma preparação do Bingo da Comunidade.');
  await input.setInputFiles({ name: 'setup.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(file)) });
  await expect(toast(page2)).toContainText('Ficheiro aberto.');
  await expect(stageTitle(page2)).toHaveText('Arraial de São João');
  await toast(page2).getByRole('button', { name: 'Desfazer' }).click();
  await expect(stageTitle(page2)).toHaveText('Bingo');
  await input.setInputFiles({ name: 'setup.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(file)) });
  await panel(page2).getByRole('button', { name: 'Feito' }).click();
  await page2.getByRole('button', { name: 'Ver prémios' }).click();
  await expect(page2.locator('dialog[open] img')).toHaveAttribute('src', file.settings.prizes[0].image);
  await other.close();
});

test('Ajuda shows the address to copy, never opens a mail app, and Esc closes it first', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/?lite');
  await openPanel(page);
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
  await panel(page).getByRole('button', { name: 'Ajuda' }).click();
  await expect(panel(page).getByText('hello@luiscosta.dev')).toBeVisible();
  await panel(page).getByRole('button', { name: 'Copiar' }).click();
  await expect(panel(page).getByText('Copiado.')).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('hello@luiscosta.dev');
  await page.keyboard.press('Escape');
  await expect(panel(page).getByText('hello@luiscosta.dev')).toBeHidden();
  await expect(panel(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(panel(page)).toBeHidden();
});

test('the panel speaks the language picked in it', async ({ page }) => {
  await page.goto('/?lite');
  await openPanel(page);
  await panel(page).getByLabel('Língua do jogo').selectOption('es');
  await expect(panel(page)).toHaveAttribute('lang', 'es');
  await expect(panel(page).getByRole('heading', { name: 'Personalizar' })).toBeVisible();
  await expect(panel(page).getByRole('button', { name: 'Listo' })).toBeVisible();
  await panel(page).getByRole('button', { name: 'Listo' }).click();
  await expect(page.getByRole('button', { name: 'Empezar el juego' })).toBeVisible();
});

test('mid-game, new cards are asked about first; the rest changes at once', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('bingo-da-comunidade:welcomed', '1'));
  await page.goto('/?lite');
  await page.getByRole('button', { name: 'Começar jogo' }).click();
  await page.keyboard.press('Space');
  await expect(page.locator('[aria-live="polite"]')).toHaveText(/^Saiu o número \d+$/, { timeout: 15_000 });
  await page.getByRole('button', { name: 'Pausa', exact: true }).click();
  await page.getByRole('button', { name: 'Personalizar' }).click();
  await expect(panel(page).getByText(/Há um jogo a meio/)).toBeVisible();

  await row(page, 'event');
  await panel(page).getByLabel('Que título aparece em grande?').fill('Bingo de Natal');
  await expect(page.getByRole('heading', { level: 1, name: /Bingo de Natal/ })).toBeVisible();
  await back(page);

  await row(page, 'format');
  await panel(page).getByLabel(/^75 bolas/).check();
  const ask = page.getByRole('dialog', { name: 'Começar um jogo novo?' });
  await expect(ask).toBeVisible();
  await ask.getByRole('button', { name: /Cancelar/ }).click();
  await expect(panel(page).getByLabel(/^90 bolas/)).toBeChecked();
  await expect(page.locator('[data-stage-frame] header')).toContainText('1 / 90');

  await panel(page).getByLabel(/^75 bolas/).check();
  await page.getByRole('dialog', { name: 'Começar um jogo novo?' }).getByRole('button', { name: /Mudar e começar de novo/ }).click();
  await expect(panel(page).getByLabel(/^75 bolas/)).toBeChecked();
  await expect(panel(page).getByText(/Há um jogo a meio/)).toBeHidden();
  await panel(page).getByRole('button', { name: 'Feito' }).click();
  await expect(page.getByRole('button', { name: 'Começar jogo' })).toBeVisible();
});

test('Testar som e imagem shows the whole stage until a key is pressed', async ({ page }) => {
  await page.goto('/?lite');
  await openPanel(page);
  await panel(page).getByRole('button', { name: 'Testar som e imagem' }).click();
  await expect(panel(page)).toBeHidden();
  await expect(page.getByText('Carrega numa tecla ou toca no ecrã para voltar.')).toBeVisible();
  await page.keyboard.press('Shift');
  await expect(panel(page)).toBeVisible();
  await expect(panel(page).getByRole('button', { name: 'Testar som e imagem' })).toBeFocused();
});

test('on a phone the panel fills the screen, and the stage is a tap away', async ({ browser }) => {
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'pt-PT', serviceWorkers: 'block' });
  const page = await phone.newPage();
  await page.goto('/?lite');
  await openPanel(page);
  const box = await panel(page).boundingBox();
  expect(box!.width).toBeGreaterThanOrEqual(389);
  await panel(page).getByRole('button', { name: 'Ver o palco' }).click();
  await expect(panel(page)).toBeHidden();
  await page.getByRole('button', { name: 'Voltar a personalizar' }).click();
  await expect(panel(page)).toBeVisible();
  await expect(panel(page).getByRole('heading', { name: 'Personalizar' })).toBeFocused();
  await phone.close();
});
