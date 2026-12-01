// Teste automático: Enigma de emojis
// Roda com: npm run test:e2e
import { test, expect, devices, type Locator } from '@playwright/test';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);
const aparece = (l: Locator, ms = 5000) => l.waitFor({ timeout: ms }).then(() => true, () => false);

test('Enigma de emojis: pontos com e sem dica, letras, recorde, times e tempo', async ({ browser }) => {
  const S = test.info().outputPath('') + '/';
  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs: string[] = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:4173/');
  await p.evaluate(() => {
    localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false }));
    localStorage.setItem('jogos-festa:jogadores', JSON.stringify(['Ana', 'Bia', 'Caio', 'Duda']));
    localStorage.setItem('jogos-festa:emojis:config', JSON.stringify({ modo: 'juntos', rodadas: 2, tempo: 0, categorias: ['filme', 'ditado', 'lugar', 'comida', 'personagem'] }));
  });
  await p.reload();
  await p.click('.cartao-mini:has-text("Enigma de emojis")');
  await p.click('button:has-text("Começar")');

  // Enigma 1: sem dica, acertam: +3
  ok(await aparece(p.locator('.enigma-emojis span').first()), 'os emojis aparecem');
  await p.waitForTimeout(800);
  await p.screenshot({ path: S + 'em1-enigma.png' });
  await p.click('button:has-text("Ver resposta (valendo 3)")');
  ok(await aparece(p.locator('.resposta-enigma')), 'mostra a resposta');
  await p.click('button:has-text("Acertamos!")');
  ok(await aparece(p.locator('text=+3 pontos')), 'sem dica: +3');
  await p.click('button:has-text("Próximo enigma")');

  // Enigma 2: as duas dicas, acertam: +1
  await p.click('button:has-text("Pedir uma dica")');
  ok(await aparece(p.locator('.dica-enigma')), 'a primeira dica é uma frase');
  ok(await p.locator('button:has-text("valendo 2")').isVisible(), 'com uma dica, vale 2');
  await p.click('button:has-text("Mostrar as letras")');
  ok(await aparece(p.locator('.dica-letras')), 'a segunda dica mostra as letras');
  const primeiras = (await p.locator('.palavra-letras i:not(.oculta)').allInnerTexts()).filter((l) => /\p{L}/u.test(l)).join('');
  await p.screenshot({ path: S + 'em2-dicas.png' });
  await p.click('button:has-text("Ver resposta (valendo 1)")');
  const resposta = (await p.locator('.resposta-enigma').innerText()).trim();
  const iniciais = resposta.split(/[\s-]+/).filter(Boolean).map((w) => w.match(/\p{L}|\p{N}/u)?.[0]?.toUpperCase() ?? '').join('');
  ok(primeiras === iniciais, `as letras batem com a resposta (${primeiras} = ${iniciais}: ${resposta})`);
  await p.click('button:has-text("Acertamos!")');
  ok(await aparece(p.locator('text=+1 ponto')), 'com as duas dicas: +1');
  await p.click('button:has-text("Ver resultado")');
  ok(await aparece(p.locator('text=4 de 6 pontos')), 'fim: total de pontos');
  ok(await p.locator('text=Novo recorde do perfil').isVisible(), 'novo recorde');
  await p.screenshot({ path: S + 'em3-fim.png' });
  const placar = await p.evaluate(() => JSON.parse(localStorage.getItem('jogos-festa:emojis:placar') ?? '{}'));
  ok(placar.recordes?.['2'] === 4, 'recorde salvo no perfil');
  const usadas = await p.evaluate(() => JSON.parse(localStorage.getItem('jogos-festa:emojis:usadas') ?? '[]'));
  ok(usadas.length === 2 && usadas[0] !== usadas[1], 'enigmas diferentes, guardados para não repetir');

  // ---------- Times: Laranja acerta, Azul erra ----------
  await p.click('button:has-text("Voltar para a configuração")');
  await p.click('.escolha:has-text("Times")');
  await p.click('button:has-text("Começar")');
  ok(await aparece(p.locator('.faixa-time:has-text("Laranja")')), 'vez do primeiro time');
  await p.click('button:has-text("Ver resposta")'); await p.click('button:has-text("Acertamos!")');
  await p.click('button:has-text("Próximo enigma")');
  ok(await aparece(p.locator('.faixa-time:has-text("Azul")')), 'depois, o outro time');
  await p.click('button:has-text("Ver resposta")'); await p.click('button:has-text("Errou")');
  ok(await aparece(p.locator('text=Dessa vez não')), 'errou: sem pontos');
  await p.click('button:has-text("Ver resultado")');
  ok(await aparece(p.locator('text=Time 🔶 Laranja venceu!')), 'o time com mais pontos vence');

  // ---------- Tempo acabando ----------
  await p.evaluate(() => localStorage.setItem('jogos-festa:emojis:config', JSON.stringify({ modo: 'juntos', rodadas: 2, tempo: 2, categorias: ['comida'] })));
  await p.reload();
  await p.click('.cartao-mini:has-text("Enigma de emojis")');
  await p.click('button:has-text("Começar")');
  ok(await aparece(p.locator('text=Comidas')), 'só a categoria escolhida');
  ok(await aparece(p.locator('text=Acabou o tempo!'), 6000), 'acabou o tempo: mostra a resposta, sem pontos');
  expect(errs, 'erros na página').toEqual([]);
});
