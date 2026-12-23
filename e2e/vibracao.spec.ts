// Teste automático: Vibrações e ajustes
// Roda com: npm run test:e2e
import { test, expect, devices } from './base';
import { readFileSync } from 'node:fs';

// Versão atual do app (do package.json), para conferir nos Ajustes
const VERSAO = JSON.parse(readFileSync('package.json', 'utf-8')).version;

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);


test('Vibrações e ajustes', async ({ browser }) => {
  const S = test.info().outputPath('') + '/';

  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs=[]; p.on('pageerror', e=>errs.push(e.message));
  // Registra toda vibração pedida
  await p.addInitScript(()=>{ window.__vib=[]; navigator.vibrate = (x)=>{ window.__vib.push(JSON.stringify(x)); return true; }; });
  await p.goto('http://localhost:4173/');
  const J = ['Ana','Bia','Caio','Duda'];
  await p.evaluate((J)=>{ localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false })); localStorage.setItem('jogos-festa:jogadores', JSON.stringify(J));
    localStorage.setItem('jogos-festa:impostor:config', JSON.stringify({ tempoFala: 30 }));
    localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false, som: true, vibracao:true, revelar:'segurar', forcaVibracao:'suave' })); }, J);
  await p.reload();
  const pegar = async (rotulo) => { const v = await p.evaluate(()=>{ const v=window.__vib; window.__vib=[]; return v; }); console.log(`   ${rotulo}: ${v.length ? v.join('  ') : '(nada)'}`); return v; };

  await p.click('text=Impostor'); await pegar('abrir o jogo');
  await p.click('text=Sortear e começar'); await p.waitForTimeout(300);
  let v = await pegar('sortear (vez do 1º)'); ok(v.includes('[60,90,60]'), 'vibra "passe o celular" na vez de cada um');
  let imp;
  for (const n of J) {
    const box = await p.locator('.carta').boundingBox();
    await p.mouse.move(box.x+box.width/2, box.y+box.height/2); await p.mouse.down(); await p.waitForTimeout(350);
    if ((await p.locator('.carta-verso:not(.carta-fantasma)').innerText()).includes('IMPOSTOR')) imp = n;
    await p.mouse.up(); await p.waitForTimeout(350); await p.click('text=/Já vi|Todos viram/'); await p.waitForTimeout(200);
  }
  v = await pegar('revelar os 4 papéis'); ok(v.filter(x=>x==='50').length===4, 'toque na carta vibra (igual para todos os papéis)');
  await p.waitForTimeout(32000);
  v = await pegar('cronômetro (últimos 5 s + fim)'); ok(v.filter(x=>x==='40').length>=4 && v.includes('[300,100,300]'), 'tique nos últimos segundos e alarme no fim');
  for (let i=0;i<J.length;i++) await p.locator('.botao.verde').click();
  v = await pegar('passar as vezes até o fim da rodada'); ok(v.includes('[70,70,70,70,70]'), 'alerta no fim da rodada');
  await p.click('text=Ir para a votação'); await p.waitForTimeout(200);
  for (const n of J) {
    await p.click('text=votar');
    await p.click(`button.opcao:has-text("${n===imp ? J.find(x=>x!==imp) : imp}")`);
    await p.click('text=Confirmar voto'); await p.waitForTimeout(150);
  }
  v = await pegar('votação (4 votos)'); ok(v.filter(x=>x==='[50,70,90]').length===4 && v.filter(x=>x==='35').length===4, 'escolher (leve) e confirmar o voto');
  await p.click('text=é o impostor?'); await p.waitForTimeout(300);
  v = await pegar('suspense'); ok(v.length===1 && JSON.parse(v[0]).length > 20, 'rufar de tambor no suspense');
  await p.waitForTimeout(1800);
  v = await pegar('revelação'); ok(v.includes('[90,60,90,60,200]'), '"pegou" quando era impostor');
  await p.click('button:has-text("Errou")'); await p.waitForTimeout(1000);
  v = await pegar('tela final'); ok(v.includes('[80,50,80,50,80,50,250]'), 'vitória do grupo');

  // Força "forte": pulsos com o dobro da duração
  await p.evaluate(()=>localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false, som: true,vibracao:true,revelar:'segurar',forcaVibracao:'forte'})));
  await p.reload(); await p.click('text=Impostor'); await p.click('text=Sortear e começar'); await p.waitForTimeout(300);
  v = await pegar('forte (padrão)'); ok(v.includes('[120,90,120]'), 'força "Forte" dobra os pulsos');
  await p.goto('http://localhost:4173/');
  await p.click('[aria-label="Ajustes"]'); await p.waitForTimeout(600);
  await p.screenshot({ path: S + 'ajustes-forca.png', fullPage: true });
  await pegar('abrir ajustes');
  await p.click('text=Testar vibração'); await p.waitForTimeout(1800);
  v = await pegar('botão Testar vibração'); ok(v.length===1 && await p.locator('.aviso:has-text("aceitou")').isVisible(), 'botão "Testar vibração" vibra e mostra o diagnóstico');
  ok(await p.locator(`text=Versão ${VERSAO}`).isVisible(), `Ajustes mostram "Versão ${VERSAO}"`);

  // Desligando a vibração nos Ajustes, nada vibra
  await p.evaluate(()=>localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false, som: true,vibracao:false,revelar:'segurar'})));
  await p.reload(); await p.click('text=Impostor');
  await p.click('text=Começar outra'); // a partida de cima parou no meio
  await p.click('text=Sortear e começar'); await p.waitForTimeout(300);
  v = await pegar('com vibração desligada'); ok(v.length===0, 'vibração desligada: nada vibra');
  expect(errs, 'erros na página').toEqual([]);

});
