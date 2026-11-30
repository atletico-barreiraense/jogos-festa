// Teste automático: abertura do app (vidro líquido)
// Roda com: npm run test:e2e
import { test, expect, devices } from '@playwright/test';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);

test('Abertura: aparece, sai sozinha, pode ser pulada e respeita "reduzir movimento"', async ({ browser }) => {
  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs: string[] = []; p.on('pageerror', (e) => errs.push(e.message));

  // Sai sozinha, pousando o vidro na logo da tela inicial
  await p.goto('http://localhost:4173/');
  ok(await p.locator('#abertura .ab-titulo').isVisible(), 'abertura aparece ao abrir o app');
  await p.locator('#abertura').waitFor({ state: 'detached', timeout: 7000 });
  const t = await p.evaluate(() => performance.now());
  ok(t > 1500, `a abertura fica tempo suficiente para ser vista (${Math.round(t)} ms)`);
  ok(await p.locator('.logo-app').isVisible(), 'logo do topo visível depois da abertura');
  ok(await p.locator('.logo-app').evaluate((e) => (e as HTMLElement).style.visibility !== 'hidden'), 'logo do topo não fica escondida');
  // O html não pode ter cor de fundo: senão o fundo do body cobre as manchas de cor do app
  ok(await p.evaluate(() => getComputedStyle(document.documentElement).backgroundColor === 'rgba(0, 0, 0, 0)'), 'as manchas de cor do fundo ficam visíveis');

  // Tocar pula a abertura
  await p.reload();
  await p.waitForFunction(() => !!document.querySelector('#root .tela'));
  const inicio = await p.evaluate(() => performance.now());
  await p.mouse.click(200, 400);
  await p.locator('#abertura').waitFor({ state: 'detached', timeout: 3000 });
  const fim = await p.evaluate(() => performance.now());
  ok(fim - inicio < 1200, `tocar pula a abertura (${Math.round(fim - inicio)} ms)`);

  // "Reduzir movimento": some rápido
  const r = await browser.newPage({ ...devices['Pixel 5'], reducedMotion: 'reduce' });
  await r.goto('http://localhost:4173/');
  await r.locator('#abertura').waitFor({ state: 'detached', timeout: 3000 });
  ok(await r.evaluate(() => performance.now()) < 1500, 'com "reduzir movimento" a abertura é curtinha');
  expect(errs, 'erros na página').toEqual([]);
});
