// Teste automático: Quem sou eu?
// Roda com: npm run test:e2e
import { test, expect, devices } from '@playwright/test';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);
const sensor = (p, x, y, z, vezes=4) => p.evaluate(async ([x,y,z,vezes])=>{ for(let i=0;i<vezes;i++){ window.dispatchEvent(new DeviceMotionEvent('devicemotion',{accelerationIncludingGravity:{x,y,z}})); await new Promise(r=>setTimeout(r,20)); } }, [x,y,z,vezes]);

test('Quem sou eu?', async ({ browser }) => {
  const S = test.info().outputPath('') + '/';

  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs=[]; p.on('pageerror', e=>errs.push(e.message)); p.on('console', m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.goto('http://localhost:4173/');
  const J = ['Ana','Bia'];
  await p.evaluate((J)=>{ localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false })); localStorage.setItem('jogos-festa:jogadores', JSON.stringify(J));
    localStorage.setItem('jogos-festa:quemsou:config', JSON.stringify({ categorias:['animais'], tempo:10, rodadas:1 })); }, J);
  await p.reload();
  ok(await p.locator('.cartao-mini:has-text("Quem sou eu?")').isVisible(), 'Quem sou eu? aparece no menu (2 jogadores bastam)');
  await p.click('.cartao-mini:has-text("Quem sou eu?")');
  await p.screenshot({ path: S+'q1-config.png', fullPage: true });
  // sem categoria, não começa
  await p.click('button.opcao:has-text("Animais")');
  ok(await p.locator('button:has-text("Começar")').first().isDisabled(), 'sem categoria escolhida: não deixa começar');
  await p.click('button.opcao:has-text("Animais")');
  await p.click('button.opcao:has-text("Famosos")'); await p.click('button.opcao:has-text("Famosos")'); // liga e desliga
  await p.locator('button:has-text("Começar")').first().click();
  ok(await p.locator('.gigante:has-text("Ana")').isVisible(), 'vez da Ana');
  await p.screenshot({ path: S+'q2-vez.png' });
  await p.click('text=vamos lá');
  ok(await p.locator('.testa-contagem').isVisible(), 'contagem 3-2-1');
  await p.waitForSelector('.testa-palavra', { timeout: 5000 });
  // celular deitado (lado direito para cima) na testa
  await sensor(p, 9.8, 0, 0.3, 6); await p.waitForTimeout(400);
  const transf = await p.locator('.testa-conteudo').getAttribute('style');
  ok(transf.includes('rotate(90deg)'), 'celular deitado: palavra gira 90° para ficar em pé');
  await p.screenshot({ path: S+'q3-testa.png' });
  const palavra1 = await p.locator('.testa-palavra').innerText();
  // abaixa a cabeça e fica um tempão abaixado: conta UMA vez
  await sensor(p, 9.8, 0, -8, 15); await p.waitForTimeout(150);
  ok(await p.locator('.tela-testa.testa-acertou').count()===1, 'abaixar a cabeça: tela verde "Acertou"');
  await p.screenshot({ path: S+'q4-acertou.png' });
  await sensor(p, 9.8, 0, -8.5, 15); await p.waitForTimeout(800);
  await sensor(p, 9.8, 0, 0.5, 5); await p.waitForTimeout(200);
  // levanta a cabeça: pulou
  await sensor(p, 9.8, 0, 8, 5); await p.waitForTimeout(150);
  ok(await p.locator('.tela-testa.testa-passou').count()===1, 'levantar a cabeça: tela laranja "Pulou"');
  await p.waitForTimeout(800);
  await sensor(p, 9.8, 0, 0.5, 5);
  // botão Acertou também funciona
  await p.click('.testa-botoes button:has-text("Acertou")'); await p.waitForTimeout(800);
  // espera o tempo acabar
  await p.waitForSelector('text=Tempo!', { timeout: 12000 });
  const resumo = await p.locator('.lista').innerText();
  const acertos = (resumo.match(/✅/g)||[]).length, pulos = (resumo.match(/⏭️/g)||[]).length;
  ok(acertos===2 && pulos===1, `resumo: 2 acertos e 1 pulo, sem contar o movimento longo duas vezes (${acertos}/${pulos})`);
  ok(resumo.includes(palavra1) && resumo.includes('⏰'), 'resumo mostra as palavras e a que estava na tela no fim (⏰)');
  ok(await p.locator('text=2 acertos').isVisible(), 'total de acertos da vez');
  await p.screenshot({ path: S+'q5-resumo.png', fullPage: true });
  await p.click('text=Próximo: Bia');
  await p.click('text=vamos lá');
  await p.waitForSelector('.testa-palavra', { timeout: 5000 });
  // pausa (botão voltar) congela o tempo
  await p.goBack(); await p.waitForTimeout(3000);
  ok(await p.locator('.janela >> text=Pausa').isVisible(), 'voltar do celular no meio da vez abre a pausa');
  await p.click('text=Continuar');
  await p.click('.testa-botoes button:has-text("Acertou")'); await p.waitForTimeout(800);
  const t0 = Date.now();
  await p.waitForSelector('text=Tempo!', { timeout: 15000 });
  ok(Date.now() - t0 > 4000, 'pausa congelou o tempo da vez');
  await p.click('text=Ver resultado');
  ok(await p.locator('h1:has-text("Ana venceu")').isVisible(), 'Ana (2) venceu Bia (1)');
  await p.screenshot({ path: S+'q6-fim.png', fullPage: true });
  ok(JSON.parse(await p.evaluate(()=>localStorage.getItem('jogos-festa:quemsou:placar'))).Ana === 1, 'vitória salva no placar');
  expect(errs, 'erros na página').toEqual([]);

});
