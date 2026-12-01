// Teste automático: Stop relâmpago
// Roda com: npm run test:e2e
import { test, expect, devices, type Page, type Locator } from '@playwright/test';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);
const aparece = (l: Locator, ms = 5000) => l.waitFor({ timeout: ms }).then(() => true, () => false);
const daVez = async (p: Page) => (await p.locator('.nome-avatar .gigante').innerText()).trim();
const categoria = async (p: Page) => (await p.locator('.stop-categoria').innerText()).trim();

async function valendo(p: Page) {
  await aparece(p.locator('.letra-stop.revelada'), 6000);
  await p.click('button:has-text("Valendo")');
  await aparece(p.locator('.stop-categoria'));
}

test('Stop relâmpago: valeu, trocar, não valeu, tempo e o último que sobra', async ({ browser }) => {
  const S = test.info().outputPath('') + '/';
  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs: string[] = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:4173/');
  const J = ['Ana', 'Bia', 'Caio'];
  await p.evaluate((J) => {
    localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false }));
    localStorage.setItem('jogos-festa:jogadores', JSON.stringify(J));
    localStorage.setItem('jogos-festa:stop:config', JSON.stringify({ tempo: 3, vidas: 1, acelerar: false, dificeis: false }));
  }, J);
  await p.reload();
  await p.click('.cartao-mini:has-text("Stop relâmpago")');
  await p.click('button:has-text("Começar")');

  // Letra 1
  await valendo(p);
  const letra = (await p.locator('.stop-desafio .letra-stop').innerText()).trim();
  ok(/^[ABCDEFGLMNPRSTV]$/.test(letra), 'letra comum: ' + letra);
  const primeiro = await daVez(p);
  const cat1 = await categoria(p);
  await p.screenshot({ path: S + 'stop1-jogo.png' });
  await p.click('button:has-text("Valeu!")');
  const segundo = await daVez(p);
  ok(segundo === J[(J.indexOf(primeiro) + 1) % 3], `valeu: a vez passa para o próximo (${primeiro} → ${segundo})`);
  ok((await categoria(p)) !== cat1, 'outra categoria, mesma letra');
  ok((await p.locator('.stop-desafio .letra-stop').innerText()).trim() === letra, 'a letra continua a mesma');
  const cat2 = await categoria(p);
  await p.click('button:has-text("Trocar")');
  ok((await categoria(p)) !== cat2 && (await daVez(p)) === segundo, 'trocar categoria: mesma pessoa, sem perder vida');
  await p.click('button:has-text("Não valeu")');
  ok(await aparece(p.locator(`text=${segundo} saiu do jogo!`)), 'não valeu: perdeu a única vida e saiu');
  await p.screenshot({ path: S + 'stop2-explosao.png' });
  await p.click('button:has-text("Próxima letra")');

  // Letra 2: o tempo acaba
  await valendo(p);
  const terceiro = await daVez(p);
  ok(terceiro === J[(J.indexOf(segundo) + 1) % 3], 'a letra nova começa pelo próximo depois de quem saiu');
  ok(!(await p.locator('.vidas-roda').innerText()).includes(segundo), 'quem saiu não aparece mais na roda');
  ok(await aparece(p.locator('text=Acabou o tempo!'), 6000), 'o tempo acaba: perde a vida');
  await p.click('button:has-text("Ver quem venceu")');
  const sobrou = J.find((j) => j !== segundo && j !== terceiro)!;
  ok(await aparece(p.locator(`text=${sobrou} venceu!`)), 'o último que sobra vence');
  await p.screenshot({ path: S + 'stop3-fim.png' });
  const placar = await p.evaluate(() => JSON.parse(localStorage.getItem('jogos-festa:stop:placar') ?? '{}'));
  ok(placar[sobrou] === 1, 'vitória no placar do perfil');
  expect(errs, 'erros na página').toEqual([]);
});
