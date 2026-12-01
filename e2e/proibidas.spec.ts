// Teste automático: Palavras proibidas
// Roda com: npm run test:e2e
import { test, expect, devices } from '@playwright/test';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);


test('Palavras proibidas', async ({ browser }) => {
  const S = test.info().outputPath('') + '/';

  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs=[]; p.on('pageerror', e=>errs.push(e.message)); p.on('console', m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.goto('http://localhost:4173/');
  const J = ['Ana','Bia','Caio','Duda'];
  const timesMimica = [{nome:'Laranja',emoji:'🔶',cor:'#ff8c42',jogadores:['Ana','Caio']},{nome:'Azul',emoji:'🔷',cor:'#118ab2',jogadores:['Bia','Duda']}];
  await p.evaluate(([J,T])=>{ localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false })); localStorage.setItem('jogos-festa:jogadores', JSON.stringify(J));
    localStorage.setItem('jogos-festa:times', JSON.stringify(T));
    localStorage.setItem('jogos-festa:proibidas:config', JSON.stringify({ tempo:10, rodadas:1, pularCusta:false })); }, [J, timesMimica]);
  await p.reload();
  ok(await p.locator('.cartao-mini:has-text("Palavras proibidas")').isVisible(), 'Palavras proibidas aparece no menu');
  await p.click('.cartao-mini:has-text("Palavras proibidas")');
  const t0 = await p.locator('.cartao-time >> nth=0').innerText();
  ok(t0.includes('Ana') && t0.includes('Caio'), 'usa os mesmos times da Mímica');
  await p.screenshot({ path: S+'p1-config.png', fullPage: true });
  await p.locator('button:has-text("Começar")').first().click();
  ok(await p.locator('text=Vez do Time 🔶 Laranja').isVisible() && await p.locator('.gigante:has-text("Ana")').isVisible(), 'vez do Time Laranja: Ana explica');
  const fiscal = await p.locator('.cartao.nome-avatar strong').innerText();
  ok(['Bia','Duda'].includes(fiscal), `fiscal é do outro time (${fiscal})`);
  await p.screenshot({ path: S+'p2-vez.png' });
  await p.click('text=vamos lá');
  await p.waitForSelector('.palavra-alvo', { timeout: 5000 }); await p.waitForTimeout(300);
  ok(await p.locator('.lista-proibidas span').count()===4, 'carta mostra a palavra e 4 proibidas');
  await p.screenshot({ path: S+'p3-carta.png' });
  await p.click('text=Acertaram!'); await p.waitForTimeout(650);
  await p.click('text=Acertaram!'); await p.waitForTimeout(650);
  await p.click('text=Falou proibida!'); await p.waitForTimeout(100);
  ok(await p.locator('.piscar-vermelho').count()===1 && await p.locator('text=🚨 Proibida!').isVisible(), 'falou proibida: tela vermelha');
  await p.waitForTimeout(1000);
  await p.click('button:has-text("Pular")'); await p.waitForTimeout(650);
  ok(await p.locator('text=1 ponto').first().isVisible(), '2 acertos − 1 proibida + pulo grátis = 1 ponto');
  await p.waitForSelector('text=Tempo!', { timeout: 12000 });
  ok(await p.locator('text=+1 ponto').isVisible(), 'resumo: Time Laranja +1 ponto');
  await p.screenshot({ path: S+'p4-resumo.png', fullPage: true });
  await p.click('text=Próximo: Time Azul');
  await p.click('text=vamos lá'); await p.waitForSelector('.palavra-alvo', { timeout: 5000 }); await p.waitForTimeout(300);
  await p.click('text=Acertaram!'); await p.waitForTimeout(650);
  await p.click('text=Acertaram!'); await p.waitForTimeout(650);
  await p.waitForSelector('text=Tempo!', { timeout: 12000 });
  await p.click('text=Ver resultado');
  ok(await p.locator('h1:has-text("Azul venceu")').isVisible(), 'Time Azul (2) venceu o Laranja (1)');
  // pular custa 1 ponto
  await p.click('text=Mudar times e configurações');
  await p.click('button.ajuste:has-text("Pular custa")');
  await p.locator('button:has-text("Começar")').first().click();
  await p.click('text=vamos lá'); await p.waitForSelector('.palavra-alvo', { timeout: 5000 }); await p.waitForTimeout(300);
  ok(await p.locator('button:has-text("Pular (−1)")').isVisible(), 'com a regra ligada, o botão mostra "Pular (−1)"');
  await p.click('button:has-text("Pular")'); await p.waitForTimeout(650);
  ok(await p.locator('text=-1 ponto').first().isVisible(), 'pular tirou 1 ponto');
  expect(errs, 'erros na página').toEqual([]);

});
