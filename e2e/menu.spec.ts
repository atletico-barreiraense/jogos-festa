// Teste automático: tela inicial (filtros, favoritas e "jogar de novo")
// Roda com: npm run test:e2e
import { test, expect, devices, type Locator } from '@playwright/test';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);
const aparece = (l: Locator, ms = 5000) => l.waitFor({ timeout: ms }).then(() => true, () => false);

test('Tela inicial: filtros, favoritas e jogar de novo', async ({ browser }) => {
  const S = test.info().outputPath('') + '/';
  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs: string[] = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:4173/');
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false })); localStorage.setItem('jogos-festa:jogadores', JSON.stringify(['Ana', 'Bia', 'Caio', 'Duda'])); });
  await p.reload();
  await aparece(p.locator('.cartao-mini').first());
  const todas = await p.locator('.cartao-mini').count();
  ok(todas >= 14, `todas as brincadeiras aparecem (${todas})`);
  ok(await p.locator('.recentes').count() === 0, 'sem "jogar de novo" antes de jogar');

  // Filtros
  await p.click('.filtros .opcao:has-text("Em times")');
  await p.waitForTimeout(700);
  const emTimes = await p.locator('.cartao-mini strong').allInnerTexts();
  ok(emTimes.length > 2 && emTimes.length < todas, 'o filtro mostra só algumas: ' + emTimes.join(', '));
  ok(emTimes.includes('Mímica') && !emTimes.includes('Impostor'), 'Mímica é em times; Impostor não');
  await p.click('.filtros .opcao:has-text("Segredo")');
  await p.waitForTimeout(700);
  const segredo = await p.locator('.cartao-mini strong').allInnerTexts();
  ok(segredo.includes('Impostor') && segredo.includes('Cidade dorme'), 'segredo e blefe: Impostor e Cidade dorme');

  // Favoritas
  await p.click('.filtros .opcao:has-text("Favoritas")');
  ok(await aparece(p.locator('text=Nenhuma favorita ainda')), 'favoritas vazias: explica como favoritar');
  await p.click('.filtros .opcao:has-text("Todas")');
  await p.waitForTimeout(500);
  await p.click('button[aria-label="Favoritar Quiz"]');
  await p.waitForTimeout(600);
  ok((await p.locator('.cartao-mini strong').first().innerText()) === 'Quiz', 'a favorita vai para a frente');
  await p.click('.filtros .opcao:has-text("Favoritas")');
  await p.waitForTimeout(600);
  ok((await p.locator('.cartao-mini strong').allInnerTexts()).join() === 'Quiz', 'filtro de favoritas mostra só a favorita');
  await p.reload();
  ok(await aparece(p.locator('.filtros .opcao.ativa:has-text("Favoritas")')), 'lembra o filtro escolhido');
  ok((await p.locator('.cartao-mini strong').allInnerTexts()).join() === 'Quiz', 'favorita continua depois de reabrir');
  await p.click('.filtros .opcao:has-text("Todas")');

  // Jogar de novo
  await p.click('.cartao-mini:has-text("Stop relâmpago")');
  await aparece(p.locator('.rodape-fixo'));
  await p.click('[aria-label="Voltar"]');
  await p.click('.cartao-mini:has-text("Mímica")');
  await aparece(p.locator('.rodape-fixo'));
  await p.click('[aria-label="Voltar"]');
  ok(await aparece(p.locator('.recentes')), 'aparece "jogar de novo"');
  ok((await p.locator('.recente').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim()).join(' | ').startsWith('🎭 Mímica'), 'a mais recente na frente');
  await p.screenshot({ path: S + 'menu1.png' });
  await p.click('.recente:has-text("Stop relâmpago")');
  ok(await aparece(p.locator('text=Stop relâmpago').first()), '"jogar de novo" abre a brincadeira');
  expect(errs, 'erros na página').toEqual([]);
});
