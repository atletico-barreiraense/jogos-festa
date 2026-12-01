// Teste automático: Batata quente
// Roda com: npm run test:e2e
import { test, expect, devices } from '@playwright/test';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);


test('Batata quente', async ({ browser }) => {
  const S = test.info().outputPath('') + '/';

  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs=[]; p.on('pageerror', e=>errs.push(e.message)); p.on('console', m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.addInitScript(()=>{ const r=Math.random; Math.random=()=> (window.__fila && window.__fila.length) ? window.__fila.shift() : r(); });
  await p.goto('http://localhost:4173/');
  const J = ['Ana','Bia','Caio'];
  await p.evaluate((J)=>{ localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false })); localStorage.setItem('jogos-festa:jogadores', JSON.stringify(J));
    localStorage.setItem('jogos-festa:batata:config', JSON.stringify({ modo:'mao', duracao:'curta', vidas:1 })); }, J);
  await p.reload();
  ok(await p.locator('.cartao-mini:has-text("Batata quente")').isVisible(), 'Batata quente aparece no menu');
  await p.screenshot({ path: S+'b0-menu.png' });
  await p.click('.cartao-mini:has-text("Batata quente")');
  await p.screenshot({ path: S+'b1-config.png', fullPage: true });
  await p.evaluate(()=>{ window.__fila=[0]; }); // quem começa: Ana
  await p.click('text=Começar');
  ok(await p.locator('text=Rodada 1').isVisible() && await p.locator('.gigante:has-text("Ana")').isVisible(), 'preparar: Ana começa');
  await p.evaluate(()=>{ window.__fila=[0, 0]; }); // tema = 1º não usado; bomba = mínimo (10 s)
  await p.click('text=Começar rodada');
  const t0 = Date.now();
  await p.waitForTimeout(400);
  await p.screenshot({ path: S+'b2-rodada.png' });
  ok(await p.locator('.gigante:has-text("Ana")').isVisible(), 'rodada: batata com a Ana');
  await p.click('.botao-passar'); await p.waitForTimeout(600);
  ok(await p.locator('.gigante:has-text("Bia")').isVisible(), 'passar: vai para a Bia');
  // pausa por 4 s: a bomba não pode andar
  await p.click('[aria-label="Pausar"]'); await p.waitForTimeout(4000);
  ok(await p.locator('text=A bomba está parada').isVisible(), 'pausa mostra que a bomba parou');
  await p.click('text=Continuar');
  // a bomba de 10 s precisa explodir ~10 s de jogo DEPOIS (total > 14 s de relógio)
  await p.waitForSelector('text=BUM!', { timeout: 15000 });
  const total = (Date.now() - t0) / 1000;
  ok(total >= 13.5, `pausa congelou a bomba (explodiu após ${total.toFixed(1)} s de relógio, 10 s de jogo)`);
  ok(await p.locator('.gigante:has-text("Bia")').isVisible(), 'explodiu em quem estava na vez (Bia)');
  await p.screenshot({ path: S+'b3-explosao.png' });
  ok(await p.locator('text=perdeu a última vida').isVisible(), 'com 1 vida: Bia sai do jogo');
  await p.click('text=Próxima rodada');
  // rodada 2: celular jogado (queda livre simulada)
  await p.evaluate(()=>{ window.__fila=[0, 0.99]; }); // bomba longa dentro da faixa curta
  await p.click('text=Começar rodada'); await p.waitForTimeout(500);
  const naVez = (await p.locator('.gigante').innerText()).trim();
  await p.evaluate(async ()=>{
    for (let i=0;i<12;i++){ window.dispatchEvent(new DeviceMotionEvent('devicemotion', { accelerationIncludingGravity: { x:0.2, y:0.3, z:0.4 } })); await new Promise(r=>setTimeout(r,25)); }
  });
  await p.waitForSelector('text=Celular não se joga', { timeout: 3000 }).catch(()=>{});
  ok(await p.locator('text=Celular não se joga').isVisible(), `celular jogado: explode na hora em quem jogou (${naVez})`);
  await p.screenshot({ path: S+'b4-jogou.png' });
  await p.click('text=Ver quem venceu');
  ok(await p.locator('h1:has-text("venceu")').isVisible(), 'sobrou 1: tela do vencedor');
  await p.screenshot({ path: S+'b5-fim.png', fullPage: true });
  const placar = await p.evaluate(()=>localStorage.getItem('jogos-festa:batata:placar'));
  ok(Object.values(JSON.parse(placar)).reduce((a,b)=>a+b,0) === 1, 'vitória salva no placar: ' + placar);

  // Modo mesa: sensor desligado
  await p.click('text=Mudar configurações');
  await p.click('.escolha:has-text("Na mesa")');
  await p.click('text=Começar'); await p.evaluate(()=>{ window.__fila=[0, 0.99]; }); await p.click('text=Começar rodada'); await p.waitForTimeout(400);
  await p.evaluate(async ()=>{ for (let i=0;i<12;i++){ window.dispatchEvent(new DeviceMotionEvent('devicemotion', { accelerationIncludingGravity: { x:0.2, y:0.3, z:0.4 } })); await new Promise(r=>setTimeout(r,25)); } });
  await p.waitForTimeout(500);
  ok(await p.locator('text=Celular não se joga').count()===0, 'modo Na mesa: detector de celular jogado desligado');
  // passar o celular normalmente (gravidade ~9,8) não dispara
  await p.click('[aria-label="Pausar"]'); await p.click('text=Sair da partida'); await p.click('text=Sim, sair');
  await p.click('.escolha:has-text("Mão em mão")'); await p.click('text=Começar'); await p.evaluate(()=>{ window.__fila=[0, 0.99]; }); await p.click('text=Começar rodada'); await p.waitForTimeout(400);
  await p.evaluate(async ()=>{ for (let i=0;i<30;i++){ window.dispatchEvent(new DeviceMotionEvent('devicemotion', { accelerationIncludingGravity: { x:3+Math.random()*4, y:6, z:5 } })); await new Promise(r=>setTimeout(r,25)); } });
  await p.waitForTimeout(400);
  ok(await p.locator('text=Celular não se joga').count()===0, 'passar na mão (balançando) NÃO dispara o detector');
  expect(errs, 'erros na página').toEqual([]);

});
