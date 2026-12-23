// Teste automático: Palavras proibidas
// Roda com: npm run test:e2e
import { test, expect, devices, type Page } from './base';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);


test('Palavras proibidas: na mão, em times', async ({ browser }) => {
  const S = test.info().outputPath('') + '/';

  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs=[]; p.on('pageerror', e=>errs.push(e.message)); p.on('console', m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.goto('http://localhost:4173/');
  const J = ['Ana','Bia','Caio','Duda'];
  const timesMimica = [{nome:'Laranja',emoji:'🔶',cor:'#ff8c42',jogadores:['Ana','Caio']},{nome:'Azul',emoji:'🔷',cor:'#118ab2',jogadores:['Bia','Duda']}];
  await p.evaluate(([J,T])=>{ localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false })); localStorage.setItem('jogos-festa:jogadores', JSON.stringify(J));
    localStorage.setItem('jogos-festa:times', JSON.stringify(T));
    localStorage.setItem('jogos-festa:proibidas:config', JSON.stringify({ jeito:'mao', modo:'times', tempo:10, rodadas:1, pularCusta:false })); }, [J, timesMimica]);
  await p.reload();
  ok(await p.locator('.cartao-mini:has-text("Palavras proibidas")').isVisible(), 'Palavras proibidas aparece no menu');
  await p.click('.cartao-mini:has-text("Palavras proibidas")');
  const t0 = await p.locator('.cartao-time >> nth=0').innerText();
  ok(t0.includes('Ana') && t0.includes('Caio'), 'usa os mesmos times da Mímica');
  await p.screenshot({ path: S+'p1-config.png', fullPage: true });
  await p.locator('button:has-text("Começar")').first().click();
  ok(await p.locator('text=Vez do Time 🔶 Laranja').isVisible() && await p.locator('.gigante:has-text("Ana")').isVisible(), 'vez do Time Laranja: Ana explica');
  const fiscal = await p.locator('strong.fiscal').innerText();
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

// Finge o sensor de movimento do celular
const sensor = (p: Page, z: number, vezes = 5) => p.evaluate(async ([z, vezes]) => {
  for (let i = 0; i < vezes; i++) {
    window.dispatchEvent(new DeviceMotionEvent('devicemotion', { accelerationIncludingGravity: { x: 9.8, y: 0, z } }));
    await new Promise((r) => setTimeout(r, 20));
  }
}, [z, vezes] as const);

async function preparar(p: Page, jogadores: string[], config: object) {
  await p.goto('http://localhost:4173/');
  await p.evaluate(([J, C]) => {
    localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false }));
    localStorage.setItem('jogos-festa:jogadores', JSON.stringify(J)); localStorage.setItem('jogos-festa:proibidas:config', JSON.stringify(C));
  }, [jogadores, config] as const);
  await p.reload();
  await p.click('.cartao-mini:has-text("Palavras proibidas")');
}

test('Palavras proibidas: celular na testa, cada um por si, e corrigir no fim', async ({ browser }) => {
  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs: string[] = []; p.on('pageerror', (e) => errs.push(e.message));
  await preparar(p, ['Ana', 'Bia'], { tempo: 10 }); // sem dizer o jeito: vale o padrão
  await expect(p.locator('.escolha.ativa:has-text("Na testa")'), 'começa com o celular na testa').toBeVisible();
  await expect(p.locator('.escolha.ativa:has-text("Cada um por si")'), 'começa sem times').toBeVisible();
  ok(await p.locator('.escolha:has-text("Em times")').isDisabled(), 'com 2 pessoas, times ficam bloqueados');
  await p.click('.rodape-fixo button');
  await expect(p.locator('.gigante')).toHaveText('Ana');
  ok(await p.locator('text=Fiscal').count() === 0, 'na testa não tem fiscal');
  await p.click('text=vamos lá');
  await p.locator('.testa-proibidas').waitFor({ timeout: 6000 });
  ok(await p.locator('.testa-proibidas span').count() === 4, 'os amigos veem a palavra e as 4 proibidas');
  const primeira = await p.locator('.testa-palavra').innerText();
  await sensor(p, 0.3);
  await sensor(p, -8); await expect(p.locator('.testa-acertou')).toBeVisible();
  await expect(p.locator('.testa-proibidas')).toBeVisible();
  await sensor(p, 0.3);
  await sensor(p, 8); await expect(p.locator('.testa-passou')).toBeVisible();
  await expect(p.locator('.testa-proibidas')).toBeVisible();
  await p.click('.testa-botoes button:has-text("Falou!")');
  await expect(p.locator('.testa-proibida.tela-testa')).toBeVisible();
  await p.waitForSelector('text=Tempo!', { timeout: 14000 });
  const faixa = p.locator('.faixa-time');
  await expect(faixa).toContainText('Ana: +0 pontos'); // 1 acerto − 1 proibida
  // Corrige: a proibida vira acerto, e a soma acompanha
  await p.locator('.corrigivel button').nth(2).click();
  await expect(faixa).toContainText('Ana: +2 pontos');
  await p.locator('.corrigivel button').nth(0).click();
  await expect(faixa).toContainText('Ana: +1 ponto');
  ok((await p.locator('.corrigivel').first().innerText()).includes(primeira), 'a lista mostra as palavras da vez');
  await p.click('text=Próximo: Bia');
  await p.click('text=vamos lá');
  await p.waitForSelector('text=Tempo!', { timeout: 18000 });
  await p.click('text=Ver resultado');
  await expect(p.locator('h1:has-text("Ana venceu!")')).toBeVisible();
  ok(JSON.parse(await p.evaluate(() => localStorage.getItem('jogos-festa:proibidas:placar') ?? '{}')).Ana === 1, 'vitória salva');
  expect(errs, 'erros na página').toEqual([]);
});

test('Palavras proibidas: na mão, arrastar a carta', async ({ browser }) => {
  const p = await browser.newPage({ ...devices['Pixel 5'] });
  await preparar(p, ['Ana', 'Bia', 'Caio'], { jeito: 'mao', tempo: 60 });
  await p.click('.rodape-fixo button');
  await p.click('text=vamos lá');
  const arrastar = async (dx: number) => {
    await p.waitForTimeout(700); // espera a carta nova terminar de entrar
    const c = (await p.locator('.arrastavel').boundingBox())!;
    const x = c.x + c.width / 2, y = c.y + 40;
    await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + dx, y, { steps: 6 }); await p.mouse.up();
  };
  const pontos = p.locator('.faixa-time');
  await p.locator('.palavra-alvo').waitFor({ timeout: 6000 });
  const carta1 = await p.locator('.palavra-alvo').innerText();
  await arrastar(30); await p.waitForTimeout(600);
  ok(await p.locator('.palavra-alvo').innerText() === carta1, 'arrastar só um pouquinho não conta');
  await arrastar(140); await expect(pontos).toContainText('1 ponto');
  await expect(p.locator('.palavra-alvo')).toBeVisible();
  const carta2 = await p.locator('.palavra-alvo').innerText();
  ok(carta2 !== carta1, 'direita: acertou e veio outra carta');
  await arrastar(-140); await p.waitForTimeout(700);
  ok(await p.locator('.palavra-alvo').innerText() !== carta2, 'esquerda: pulou para outra carta');
  await expect(pontos).toContainText('1 ponto');
});
