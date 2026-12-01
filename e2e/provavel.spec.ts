// Teste automático: Quem é mais provável…
// Roda com: npm run test:e2e
import { test, expect, devices } from '@playwright/test';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);


test('Quem é mais provável…', async ({ browser }) => {
  const S = test.info().outputPath('') + '/';

  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs=[]; p.on('pageerror', e=>errs.push(e.message)); p.on('console', m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.goto('http://localhost:4173/');
  const J = ['Ana','Bia','Caio'];
  await p.evaluate((J)=>{ localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false })); localStorage.setItem('jogos-festa:jogadores', JSON.stringify(J));
    localStorage.setItem('jogos-festa:provavel:config', JSON.stringify({ modo:'apontar', apimentado:false, quantidade:3 })); }, J);
  await p.reload();
  ok(await p.locator('.cartao-mini:has-text("Quem é mais provável")').isVisible(), 'aparece no menu');
  await p.click('.cartao-mini:has-text("Quem é mais provável")');
  await p.screenshot({ path: S+'v1-config.png', fullPage: true });
  await p.locator('button:has-text("Começar")').first().click();
  ok(await p.locator('text=Pergunta 1 de 3').isVisible(), 'pergunta 1 de 3');
  const pergunta1 = (await p.locator('.papel p >> nth=1').innerText()).replace(/\?$/, '');
  await p.screenshot({ path: S+'v2-pergunta.png' });
  // 1) aponta: Ana
  await p.click('text=3, 2, 1… Apontem!');
  ok(await p.locator('.testa-contagem').isVisible(), 'contagem 3-2-1');
  await p.waitForSelector('text=AGORA!', { timeout: 4000 });
  ok(true, '"AGORA!" para todo mundo apontar');
  await p.screenshot({ path: S+'v3-agora.png' });
  await p.waitForSelector('text=Quem recebeu mais dedos', { timeout: 4000 });
  await p.click('.grade-jogadores button:has-text("Ana")');
  await p.screenshot({ path: S+'v4-escolher.png' });
  await p.click('text=Confirmar');
  ok(await p.locator('text=O título vai para').isVisible() && await p.locator('strong:has-text("Ana")').isVisible(), 'título para Ana');
  await p.click('text=Próxima pergunta');
  // 2) empate: Ana e Bia
  await p.click('text=3, 2, 1… Apontem!');
  await p.waitForSelector('text=Quem recebeu mais dedos', { timeout: 6000 });
  await p.click('.grade-jogadores button:has-text("Ana")'); await p.click('.grade-jogadores button:has-text("Bia")');
  await p.click('text=Confirmar');
  ok(await p.locator('.tela strong:has-text("Ana")').isVisible() && await p.locator('.tela strong:has-text("Bia")').isVisible(), 'empate: título para as duas');
  await p.click('text=Próxima pergunta');
  // 3) ninguém
  await p.click('text=3, 2, 1… Apontem!');
  await p.waitForSelector('text=Quem recebeu mais dedos', { timeout: 6000 });
  await p.click('text=Ninguém / pular');
  ok(await p.locator('text=Ninguém levou essa').isVisible(), 'ninguém levou');
  await p.click('text=Ver o mais provável da noite');
  ok(await p.locator('h1:has-text("Ana")').isVisible(), 'o mais provável da noite: Ana (2 títulos)');
  ok(await p.locator(`text=…${pergunta1}`).isVisible(), 'mostra os títulos de cada um');
  await p.screenshot({ path: S+'v5-fim.png', fullPage: true });

  // Voto secreto
  await p.click('text=Mudar configurações');
  await p.click('.escolha:has-text("Voto secreto")');
  await p.locator('button:has-text("Começar")').first().click();
  await p.click('text=Começar votação secreta');
  const votos = { Ana: 'Caio', Bia: 'Caio', Caio: 'Caio' }; // Caio vota nele mesmo
  for (const n of J) {
    ok(await p.locator('.gigante:has-text("'+n+'")').isVisible(), `passe o celular para ${n}`);
    await p.click(`text=Sou ${n}, votar`);
    await p.click(`.grade-jogadores button:has-text("${votos[n]}")`);
    await p.click('text=Confirmar voto');
  }
  ok(await p.locator('text=???').isVisible(), 'suspense antes da revelação');
  await p.waitForSelector('text=O título vai para', { timeout: 4000 });
  ok(await p.locator('text=3 votos').isVisible(), 'revelação: Caio com 3 votos (votou em si mesmo)');
  await p.screenshot({ path: S+'v6-secreto.png' });
  expect(errs, 'erros na página').toEqual([]);

});
