// Teste automático: celular + TV juntos (o painel da TV aberto em outra página)
// O mais importante: nenhum segredo pode aparecer na TV antes de ser revelado no celular.
// Roda com: npm run test:e2e
import { test, expect, devices, type Browser, type Page } from './base';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);
const J = ['Ana', 'Bia', 'Caio', 'Duda', 'Edu'];

async function abrir(browser: Browser, extra: Record<string, unknown> = {}) {
  const contexto = await browser.newContext({ ...devices['Pixel 5'] });
  const cel = await contexto.newPage();
  const errs: string[] = [];
  await cel.goto('http://localhost:4173/');
  await cel.evaluate((dados) => {
    localStorage.clear();
    for (const [k, v] of Object.entries(dados)) localStorage.setItem('jogos-festa:' + k, JSON.stringify(v));
  }, { ajustes: { dicasPrimeiraVez: false }, jogadores: J, ...extra });
  await cel.reload();
  const tv = await contexto.newPage();
  await tv.setViewportSize({ width: 1280, height: 720 });
  // Guarda TUDO o que já passou pela tela da TV
  await tv.addInitScript(() => {
    const visto: string[] = [];
    (window as unknown as { visto: string[] }).visto = visto;
    document.addEventListener('DOMContentLoaded', () => new MutationObserver(() => visto.push(document.getElementById('root')!.innerText)).observe(document.getElementById('root')!, { subtree: true, childList: true, characterData: true }));
  });
  await tv.goto('http://localhost:4173/?tv');
  for (const p of [cel, tv]) p.on('pageerror', (e) => errs.push(e.message));
  return { cel, tv, errs, visto: () => tv.evaluate(() => (window as unknown as { visto: string[] }).visto.join('\n')) };
}

async function verCarta(p: Page) {
  const box = (await p.locator('.carta').boundingBox())!;
  await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await p.mouse.down(); await p.waitForTimeout(450);
  const texto = await p.locator('.carta-verso:not(.carta-fantasma)').innerText();
  await p.mouse.up(); await p.waitForTimeout(450);
  return texto;
}

test('Celular + TV: Impostor sem vazar nenhum segredo', async ({ browser }) => {
  const { cel, tv, errs, visto } = await abrir(browser);
  await expect(tv.locator('text=Escolham a brincadeira no celular')).toBeVisible();
  await cel.click('text=Impostor');
  await expect(tv.locator('.tv-pessoa')).toHaveCount(J.length);
  await cel.click('text=Sortear e começar');

  let impostor = ''; const cartas: Record<string, string> = {};
  for (const n of J) {
    await expect(tv.locator('.tv-pessoa')).toHaveText([new RegExp(n)]); // a TV diz com quem está o celular
    cartas[n] = await verCarta(cel);
    if (cartas[n].includes('IMPOSTOR')) impostor = n;
    await cel.click('text=/Já vi|Todos viram/');
  }
  await expect(tv.locator('text=É a vez de')).toBeVisible();
  for (let i = 0; i < J.length; i++) await cel.locator('.botao.verde').click();
  await cel.click('text=Ir para a votação');
  const outro = J.find((n) => n !== impostor)!;
  for (const n of J) { await cel.click('text=votar'); await cel.click(`button.opcao:has-text("${n === impostor ? outro : impostor}")`); await cel.click('text=Confirmar voto'); }
  await expect(tv.locator('text=🗳️ Os votos')).toBeVisible();
  await cel.click('text=é o impostor?');
  await expect(tv.locator('text=🥁 ???')).toBeVisible();
  await expect(tv.locator('text=Pegaram o impostor')).toBeVisible();
  const antes = await visto();
  await cel.click('text=Errou');
  await expect(tv.locator('text=O grupo venceu!')).toBeVisible();

  const palavra = await tv.locator('.tv-itens li:has-text("A palavra") .tv-detalhe').innerText();
  ok(Object.entries(cartas).every(([n, c]) => n === impostor || c.toUpperCase().includes(palavra.toUpperCase())), 'no fim, a TV mostra a palavra das cartas: ' + palavra);
  ok(!antes.toUpperCase().includes(palavra.toUpperCase()), 'antes do fim, a palavra NUNCA apareceu na TV');
  ok(!/VOCÊ É|IMPOSTORES?\n.*\n?✋/i.test(antes), 'nenhum papel apareceu na TV');
  await expect(tv.locator('.tv-placar li')).toHaveCount(J.length);

  // O app recarrega: a TV se reconecta sozinha e volta para a espera
  await cel.reload();
  await expect(tv.locator('text=Escolham a brincadeira no celular')).toBeVisible();
  expect(errs, 'erros nas páginas').toEqual([]);
});

test('Celular + TV: Palavras proibidas mostra o tempo, nunca a carta', async ({ browser }) => {
  const { cel, tv, errs, visto } = await abrir(browser, { 'proibidas:config': { jeito: 'mao', modo: 'livre', tempo: 10, rodadas: 1, pularCusta: false } });
  await cel.click('.cartao-mini:has-text("Palavras proibidas")');
  await cel.locator('button:has-text("Começar")').first().click();
  await expect(tv.locator('text=O celular está com')).toBeVisible();
  await cel.click('text=vamos lá');
  await cel.waitForSelector('.palavra-alvo', { timeout: 5000 });
  await expect(tv.locator('.tv-tempo')).toBeVisible();
  const palavra = await cel.locator('.palavra-alvo').innerText();
  const proibidas = await cel.locator('.lista-proibidas span').allInnerTexts();
  await tv.waitForTimeout(1200);
  const durante = (await visto()).toUpperCase();
  ok(durante.length > 0 && !durante.includes(palavra.toUpperCase()), 'a palavra não apareceu na TV: ' + palavra);
  ok(proibidas.length === 4 && proibidas.every((x) => !new RegExp(`(^|\\n)${x.trim().toUpperCase()}(\\n|$)`).test(durante)), 'as proibidas não apareceram na TV');
  await cel.waitForSelector('text=Tempo!', { timeout: 14000 });
  await expect(tv.locator(`.tv-itens li:has-text("${palavra}")`)).toHaveCount(1, { timeout: 3000 }); // no resumo, pode
  await expect(tv.locator('.tv-tempo')).toHaveCount(0);
  expect(errs, 'erros nas páginas').toEqual([]);
});
