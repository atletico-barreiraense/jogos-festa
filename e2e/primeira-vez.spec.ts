// Teste automático: "Primeira vez?" (como jogar em 3 passos)
// Roda com: npm run test:e2e
import { test, expect, devices, type Page, type Locator } from './base';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);
const aparece = (l: Locator, ms = 5000) => l.waitFor({ timeout: ms }).then(() => true, () => false);

async function abrir(p: Page, nome: string) {
  await p.goto('http://localhost:4173/');
  await aparece(p.locator('.cartao-mini').first(), 8000);
  await p.click(`.cartao-mini:has-text("${nome}")`);
  await aparece(p.locator('.rodape-fixo'));
}
const janela = (p: Page) => p.locator('.janela:has-text("Primeira vez?")');

test('Primeira vez: como jogar em 3 passos, só uma vez por brincadeira', async ({ browser }) => {
  const S = test.info().outputPath('') + '/';
  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs: string[] = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:4173/');
  await p.locator('.boas-vindas').waitFor(); // o app já abriu (senão ele ainda salva a lista vazia por cima)
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('jogos-festa:jogadores', JSON.stringify(['Ana', 'Bia', 'Caio', 'Duda'])); });

  await abrir(p, 'Impostor');
  ok(await aparece(janela(p)), 'na primeira vez, aparece "Primeira vez?"');
  ok(await p.locator('.passos-primeira-vez li').count() === 3, 'em 3 passos');
  await p.waitForTimeout(600);
  await p.screenshot({ path: S + 'pv1.png' });
  await p.click('button:has-text("Entendi, vamos jogar!")');
  ok(await janela(p).count() === 0, '"Entendi" fecha');

  await abrir(p, 'Impostor');
  await p.waitForTimeout(800);
  ok(await janela(p).count() === 0, 'na segunda vez, não aparece mais');

  await abrir(p, 'Quiz');
  ok(await aparece(janela(p)), 'outra brincadeira: aparece de novo (cada uma tem a sua)');
  ok(await p.locator('.passos-primeira-vez:has-text("roleta")').isVisible(), 'com os passos daquela brincadeira');
  await p.click('button:has-text("Não mostrar dicas como esta")');
  ok(await janela(p).count() === 0, 'desligar as dicas fecha a janela');

  await abrir(p, 'Stop relâmpago');
  await p.waitForTimeout(800);
  ok(await janela(p).count() === 0, 'com as dicas desligadas, não aparece em nenhuma');

  // Ligar de novo nos Ajustes mostra todas outra vez
  await p.goto('http://localhost:4173/');
  await aparece(p.locator('.cartao-mini').first(), 8000);
  await p.click('[aria-label="Ajustes"]');
  const interruptor = p.locator('button.ajuste:has-text("Dicas de primeira vez")');
  ok((await interruptor.getAttribute('aria-checked')) === 'false', 'Ajustes mostram as dicas desligadas');
  await interruptor.click();
  await abrir(p, 'Impostor');
  ok(await aparece(janela(p)), 'ligando de novo, as dicas voltam a aparecer');
  expect(errs, 'erros na página').toEqual([]);
});
