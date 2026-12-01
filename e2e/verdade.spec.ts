// Teste automático: Verdade ou desafio
// Roda com: npm run test:e2e
import { test, expect, devices } from '@playwright/test';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);


test('Verdade ou desafio', async ({ browser }) => {
  const S = test.info().outputPath('') + '/';

  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs=[]; p.on('pageerror', e=>errs.push(e.message)); p.on('console', m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.addInitScript(()=>{ const r=Math.random; Math.random=()=> (window.__fila && window.__fila.length) ? window.__fila.shift() : r(); });
  await p.goto('http://localhost:4173/');
  const J = ['Ana','Bia','Caio'];
  await p.evaluate((J)=>{ localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false })); localStorage.setItem('jogos-festa:jogadores', JSON.stringify(J));
    localStorage.setItem('jogos-festa:verdade:config', JSON.stringify({ nivel:'familia', rodadas:10 })); }, J);
  await p.reload();
  ok(await p.locator('.cartao-mini:has-text("Verdade ou desafio")').isVisible(), 'aparece no menu');
  await p.click('.cartao-mini:has-text("Verdade ou desafio")');
  await p.screenshot({ path: S+'d1-config.png', fullPage: true });
  await p.evaluate(()=>{ window.__fila=[0]; }); // garrafa: Ana
  await p.locator('button:has-text("Começar")').first().click();
  ok(await p.locator('.roda-jogador').count()===3, 'roda com os 3 jogadores');
  await p.screenshot({ path: S+'d2-roda.png' });

  async function turno(esperado, tipo, cumpriu, proximoIndice = 0) {
    await p.click('text=Girar a garrafa');
    await p.waitForTimeout(400);
    if (esperado === 'Ana' && tipo === 'verdade' && !turno.fotografou) { await p.screenshot({ path: S+'d3-girando.png' }); }
    await p.waitForSelector('text=Verdade ou desafio?', { timeout: 5000 });
    const quem = (await p.locator('.gigante').innerText()).trim();
    const forcado = await p.locator('text=agora é desafio').count() > 0;
    if (tipo) {
      if (tipo === 'verdade') await p.click('.escolha-verdade'); else await p.click('.escolha-desafio');
      await p.waitForSelector('.carta-vd', { timeout: 3000 });
      if (!turno.fotografou) { await p.screenshot({ path: S+'d4-carta.png' }); turno.fotografou = true; }
      const texto = await p.locator('.carta-vd-texto').innerText();
      if (texto.includes('{alguem}')) ok(false, 'carta com {alguem} sem trocar');
      await p.evaluate((i)=>{ window.__fila=[i]; }, proximoIndice);
      await p.click(cumpriu ? 'button:has-text("Cumpriu")' : 'button:has-text("Arregou")');
    }
    return { quem, forcado };
  }
  // A garrafa para em quem foi sorteado
  const transformAntes = await p.locator('.garrafa').getAttribute('style');
  let r = await turno('Ana', 'verdade', true);      // Ana: verdade 1  -> próxima: Bia
  ok(r.quem === 'Ana', 'garrafa parou na Ana (sorteada)');
  r = await turno('Bia', 'desafio', false);          // Bia arrega     -> próxima: Ana
  ok(r.quem === 'Bia', 'garrafa nunca repete: agora Bia');
  r = await turno('Ana', 'verdade', true);           // Ana: verdade 2 -> próxima: Bia
  r = await turno('Bia', 'desafio', true);           // -> próxima: Ana
  // Ana já escolheu 2 verdades: agora é desafio obrigatório
  await p.click('text=Girar a garrafa');
  await p.waitForSelector('text=Verdade ou desafio?', { timeout: 5000 });
  ok(await p.locator('text=agora é desafio').isVisible() && await p.locator('.escolha-verdade').isDisabled(), 'Ana fez 2 verdades seguidas: desafio obrigatório');
  await p.screenshot({ path: S+'d5-obrigado.png' });
  await p.click('.escolha-desafio');
  await p.waitForSelector('.carta-vd.desafio');
  ok(true, 'carta de desafio');
  // encerra pelo menu
  await p.click('[aria-label="Pausar"]'); await p.click('text=Encerrar e ver o resultado');
  ok(await p.locator('h1:has-text("Ana")').isVisible(), 'mais corajosa: Ana (2 pontos)');
  ok(await p.locator('h2:has-text("Bia")').isVisible(), 'galinha da noite: Bia (arregou)');
  await p.screenshot({ path: S+'d6-fim.png', fullPage: true });
  expect(errs, 'erros na página').toEqual([]);

});
