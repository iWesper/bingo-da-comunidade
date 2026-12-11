import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/**
 * Automated WCAG 2.2 AA checks (axe-core) on every screen an organiser or the hall sees.
 * They catch missing labels, broken ARIA and low contrast; they don't replace trying it
 * with a keyboard and a screen reader.
 */
async function expectAccessible(page: Page, include?: string) {
  let axe = new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']);
  if (include) axe = axe.include(include);
  const { violations } = await axe.analyze();
  // each problem with where it is and why, so a failure says what to fix
  expect(violations.flatMap((v) => v.nodes.map((n) => `${v.id} at ${n.target.join(' ')}: ${n.any[0]?.message ?? v.help}`))).toEqual([]);
}

/** Contrast is measured on what's on screen: let fades finish first. */
async function settled(page: Page) {
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getComputedTiming().iterations === Infinity),
  );
  await page.waitForTimeout(400);
}

const panel = (page: Page) => page.locator('[data-panel]');

test('every page of Personalizar', async ({ page }) => {
  await page.goto('/?lite');
  await expectAccessible(page);
  await page.getByRole('button', { name: 'Personalizar' }).click();
  await settled(page);
  await expectAccessible(page, '[data-panel]');
  for (const id of ['event', 'theme', 'format', 'prizes', 'file']) {
    await panel(page).locator(`[data-row="${id}"]`).click();
    await settled(page);
    await expectAccessible(page, '[data-panel]');
    if (id === 'prizes') {
      await panel(page).locator('[data-open]').first().click();
      await panel(page).getByLabel('Nome do prémio').fill('');
      await panel(page).getByLabel('É o prémio').focus();
      await expect(panel(page).getByText('Escreve o nome do prémio.')).toBeVisible();
      await expectAccessible(page, '[data-panel]');
      await panel(page).getByRole('button', { name: /^Voltar/ }).click();
    }
    await panel(page).getByRole('button', { name: /^Voltar/ }).click();
  }
  await panel(page).getByRole('button', { name: 'Ajuda' }).click();
  await expectAccessible(page, '[data-panel]');
});

for (const theme of ['globo', 'castanhas']) {
  test(`the start card, the stage and the pause screen in ${theme}`, async ({ page }) => {
    await page.addInitScript((id) => {
      localStorage.setItem('bingo-da-comunidade:welcomed', '1');
      localStorage.setItem('bingo-da-comunidade:setup', JSON.stringify({ app: 'bingo-da-comunidade', version: 1, settings: { theme: id } }));
    }, theme);
    await page.goto('/?lite');
    await expect(page.getByRole('button', { name: 'Começar jogo' })).toBeVisible();
    await expectAccessible(page);

    await page.getByRole('button', { name: 'Começar jogo' }).click();
    await page.keyboard.press('Space');
    await expect(page.locator('[aria-live="polite"]')).toHaveText(/^Saiu o número \d+$/, { timeout: 15_000 });
    await expectAccessible(page);

    await page.getByRole('button', { name: 'Pausa', exact: true }).click();
    await expect(page.getByRole('button', { name: /Retomar/ })).toBeVisible();
    await settled(page);
    await expectAccessible(page);
  });
}
