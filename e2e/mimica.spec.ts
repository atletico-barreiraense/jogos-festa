// Teste automático: Mímica e times
// Roda com: npm run test:e2e
import { test, expect, devices } from '@playwright/test';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);


test('Mímica e times', async ({ browser }) => {
  const S = test.info().outputPath('') + '/';

  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs=[]; p.on('pageerror', e=>errs.push(e.message)); p.on('console', m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.goto('http://localhost:4173/');
  const J = ['Ana','Bia','Caio','Duda'];
  await p.evaluate((J)=>{ localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false })); localStorage.setItem('jogos-festa:jogadores', JSON.stringify(J));
    localStorage.setItem('jogos-festa:mimica:config', JSON.stringify({ categorias:['animais'], tempo:10, rodadas:1 })); }, J);
  await p.reload();
  ok(await p.locator('.cartao-mini:has-text("Mímica")').isVisible(), 'Mímica aparece no menu');
  await p.click('.cartao-mini:has-text("Mímica")');
  await p.locator('.cartao-time').first().waitFor({ timeout: 5000 }); // espera a brincadeira carregar
  const times0 = await p.locator('.cartao-time').allInnerTexts();
  ok(times0.length===2 && times0.every(t => (t.match(/Ana|Bia|Caio|Duda/g)||[]).length===2), 'times montados sozinhos: 2 times de 2');
  await p.screenshot({ path: S+'m1-config.png', fullPage: true });
  // trocar alguém de time: um time fica com 1 -> aviso e não deixa começar
  await p.click('.chip-jogador >> nth=0');
  ok(await p.locator('text=Cada time precisa de pelo menos 2').isVisible(), 'time com 1 pessoa: aviso');
  ok(await p.locator('button:has-text("Começar")').first().isDisabled(), 'time com 1 pessoa: não deixa começar');
  await p.click('text=Sortear times de novo');
  ok(!(await p.locator('text=Cada time precisa').isVisible()), 'sortear de novo: times válidos');
  const timeLaranja = (await p.locator('.cartao-time >> nth=0').innerText()).match(/Ana|Bia|Caio|Duda/g);
  await p.locator('button:has-text("Começar")').first().click();
  ok(await p.locator('text=Vez do Time 🔶 Laranja').isVisible(), 'vez do Time Laranja');
  const ator = (await p.locator('.gigante').innerText()).trim();
  ok(timeLaranja.includes(ator), `quem faz a mímica é do Time Laranja (${ator})`);
  await p.screenshot({ path: S+'m2-vez.png' });
  await p.click('text=vamos lá');
  ok(await p.locator('.testa-contagem').isVisible(), 'contagem 3-2-1');
  await p.waitForSelector('text=Acertaram!', { timeout: 5000 }); await p.waitForTimeout(300);
  await p.screenshot({ path: S+'m3-atuando.png' });
  await p.click('text=Acertaram!'); await p.waitForTimeout(80);
  ok(await p.locator('.piscar-verde').count()===1, 'acertou: tela pisca verde');
  await p.waitForTimeout(600);
  await p.click('text=Acertaram!'); await p.waitForTimeout(700);
  await p.click('button:has-text("Pular")'); await p.waitForTimeout(700);
  ok(await p.locator('text=2 pontos').isVisible(), 'contador de pontos da vez');
  await p.waitForSelector('text=Tempo!', { timeout: 12000 });
  ok(await p.locator('text=+2 pontos').isVisible(), 'resumo: Time Laranja +2 pontos');
  await p.screenshot({ path: S+'m4-resumo.png', fullPage: true });
  await p.click('text=Próximo: Time Azul');
  ok(await p.locator('text=Vez do Time 🔷 Azul').isVisible(), 'depois é a vez do Time Azul');
  await p.click('text=vamos lá');
  await p.waitForSelector('text=Acertaram!', { timeout: 5000 }); await p.waitForTimeout(300);
  await p.click('text=Acertaram!'); await p.waitForTimeout(700);
  await p.waitForSelector('text=Tempo!', { timeout: 12000 });
  await p.click('text=Ver resultado');
  ok(await p.locator('h1:has-text("Laranja venceu")').isVisible(), 'Time Laranja (2) venceu o Azul (1)');
  await p.screenshot({ path: S+'m5-fim.png', fullPage: true });
  const placar = JSON.parse(await p.evaluate(()=>localStorage.getItem('jogos-festa:mimica:placar')));
  ok(timeLaranja.every(j => placar[j]===1) && Object.keys(placar).length===2, 'vitória para cada jogador do time vencedor');
  // os times ficam salvos para a próxima vez
  await p.click('text=Mudar times e configurações');
  const times1 = (await p.locator('.cartao-time >> nth=0').innerText()).match(/Ana|Bia|Caio|Duda/g);
  ok(JSON.stringify(times1)===JSON.stringify(timeLaranja), 'os times ficam salvos para a próxima partida');
  expect(errs, 'erros na página').toEqual([]);

});
