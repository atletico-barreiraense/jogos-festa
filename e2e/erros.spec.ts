// Teste automático: Tela de erro e dados corrompidos
// Roda com: npm run test:e2e
import { test, expect, devices } from '@playwright/test';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);


test('Tela de erro e dados corrompidos', async ({ browser }) => {
  const S = test.info().outputPath('') + '/';

  // sem service worker, para simular a falha de download de verdade
  const ctx = await browser.newContext({ ...devices['Pixel 5'], serviceWorkers: 'block' });
  const p = await ctx.newPage();
  const erros=[]; p.on('pageerror', e=>erros.push(e.message));
  // o arquivo da Batata quente "não chega"
  await p.route(/BatataGame-.*\.js$/, r => r.abort());
  await p.goto('http://localhost:4173/');
  await p.evaluate(()=>{ localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false })); localStorage.setItem('jogos-festa:jogadores', JSON.stringify(['Ana','Bia','Caio']));
    // dado corrompido: o placar do Impostor virou "null"
    localStorage.setItem('jogos-festa:impostor:placar', 'null'); });
  await p.reload(); await p.waitForTimeout(800);
  await p.click('.cartao-mini:has-text("Batata quente")');
  await p.waitForSelector('text=Ops! Algo deu errado', { timeout: 5000 }).catch(()=>{});
  ok(await p.locator('text=Ops! Algo deu errado').isVisible(), 'brincadeira que não carregou: tela de "Ops!" (e não tela branca)');
  ok(await p.locator('text=Confira a internet').isVisible(), 'mensagem explica que é a internet');
  await p.screenshot({ path: S+'erro-ops.png' });
  await p.click('text=Voltar ao início');
  ok(await p.locator('.grade-jogos').isVisible(), '"Voltar ao início" funciona');
  // as outras brincadeiras continuam abrindo
  await p.click('.cartao-mini:has-text("Impostor")');
  await p.waitForSelector('text=Placar, histórico e destaques', { timeout: 5000 });
  await p.click('text=Placar, histórico e destaques');
  ok(await p.locator('.abas').isVisible(), 'placar corrompido (null) não quebra mais a tela');
  expect(erros, 'erros na página').toEqual([]);

});
