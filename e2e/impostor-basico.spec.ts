// Teste automático: Impostor: partida, carta de segurar, pausa e botão voltar
// Roda com: npm run test:e2e
import { test, expect, devices } from '@playwright/test';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);
const J=['Ana','Bia','Caio','Duda','Edu'];

test('Impostor: partida, carta de segurar, pausa e botão voltar', async ({ browser }) => {
  const S = test.info().outputPath('') + '/';

  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs=[]; p.on('pageerror', e=>errs.push(e.message)); p.on('console', m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.goto('http://localhost:4173/');
  await p.evaluate((J)=>{localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false }));localStorage.setItem('jogos-festa:jogadores', JSON.stringify(J))}, J);
  await p.reload();
  await p.screenshot({ path: S+'1-inicio.png' });

  // Voltar do celular nas telas simples
  await p.click('[aria-label="Ajustes"]'); await p.screenshot({ path: S+'2-ajustes.png' });
  await p.goBack(); await p.waitForTimeout(150);
  ok(await p.locator('.grade-jogos').isVisible(), 'voltar do celular: Ajustes → Início');

  await p.click('text=Impostor');
  await p.click('[aria-label="Como jogar"]'); await p.screenshot({ path: S+'3-regras.png' });
  await p.click('text=Entendi!');
  await p.goBack(); await p.waitForTimeout(150);
  ok(await p.locator('.grade-jogos').isVisible(), 'voltar do celular: Config → Início');
  await p.click('text=Impostor');

  await p.click('text=Sortear e começar');
  // Revelar segurando
  let imp;
  for (const n of J) {
    const carta = p.locator('.carta');
    const box = await carta.boundingBox();
    await p.mouse.move(box.x+box.width/2, box.y+box.height/2);
    await p.mouse.down(); await p.waitForTimeout(500);
    if (n==='Ana') await p.screenshot({ path: S+'4-segurando.png' });
    const virada = await p.locator('.carta.virada').count();
    const txt = await p.locator('.carta-verso:not(.carta-fantasma)').innerText();
    if (txt.includes('IMPOSTOR')) imp = n;
    await p.mouse.up(); await p.waitForTimeout(500);
    if (n==='Ana') { ok(virada===1, 'segurar mostra o papel'); ok(await p.locator('.carta.virada').count()===0, 'soltar esconde o papel'); await p.screenshot({ path: S+'5-solto.png' }); }
    await p.click('text=/Já vi|Todos viram/');
  }
  ok(!!imp, 'impostor sorteado: '+imp);

  // Falas + pausa pelo botão voltar
  await p.goBack(); await p.waitForTimeout(200);
  ok(await p.locator('.janela >> text=Pausa').isVisible(), 'voltar do celular no meio da partida abre a Pausa');
  await p.screenshot({ path: S+'6-pausa.png' });
  await p.goBack(); await p.waitForTimeout(200);
  ok(await p.locator('.janela').count()===0, 'voltar de novo fecha a Pausa');
  for (let i=0;i<J.length;i++) await p.locator('.botao.verde').click();
  await p.click('text=Ir para a votação');
  const outro = J.find(n=>n!==imp);
  for (const n of J) { await p.click('text=votar'); await p.click(`button.opcao:has-text("${n===imp?outro:imp}")`); await p.click('text=Confirmar voto'); }
  await p.screenshot({ path: S+'7-votos.png' });
  await p.click('text=é o impostor?');
  await p.waitForTimeout(400); await p.screenshot({ path: S+'8-suspense.png' });
  await p.waitForSelector('text=Última chance', { timeout: 4000 });
  ok(true, 'suspense → última chance');
  await p.click('text=Errou');
  await p.waitForTimeout(700);
  ok(await p.locator('.confete').count()===1, 'confete quando o grupo vence');
  await p.screenshot({ path: S+'9-final.png' });

  // Jogar de novo vai direto para o sorteio
  await p.click('text=Jogar de novo');
  ok(await p.locator('.carta').isVisible(), '"Jogar de novo" sorteia direto');
  // Sair pela pausa
  await p.click('[aria-label="Pausar"]'); await p.click('text=Sair da partida'); await p.screenshot({ path: S+'10-confirmar.png' }); await p.click('text=Sim, sair');
  ok(await p.locator('text=Sortear e começar').isVisible(), 'sair pela pausa volta à configuração');

  // Modo tocar
  await p.evaluate(()=>localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false, som: true,vibracao:true,revelar:'tocar'})));
  await p.reload(); await p.click('text=Impostor'); await p.click('text=Sortear e começar');
  await p.click('.carta'); await p.waitForTimeout(500);
  ok(await p.locator('.carta.virada').count()===1, 'modo tocar: toque vira a carta');
  await p.click('text=Esconder'); await p.waitForTimeout(500);
  ok(await p.locator('.carta.virada').count()===0 && await p.locator('text=Já vi').isVisible(), 'modo tocar: esconder e passar');
  expect(errs, 'erros na página').toEqual([]);

});
