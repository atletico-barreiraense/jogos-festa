// Teste automático: Impostor: eliminação com 2+ impostores
// Roda com: npm run test:e2e
import { test, expect, devices } from '@playwright/test';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);
const J = ['Ana','Bia','Caio','Duda','Edu','Fer','Gabi'];

test('Impostor: eliminação com 2+ impostores', async ({ browser }) => {
  const S = test.info().outputPath('') + '/';

  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs=[]; p.on('pageerror', e=>errs.push(e.message)); p.on('console', m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.goto('http://localhost:4173/');

  async function novaPartida() {
    await p.evaluate((J)=>{ localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false })); localStorage.setItem('jogos-festa:jogadores', JSON.stringify(J));
      localStorage.setItem('jogos-festa:impostor:config', JSON.stringify({ numImpostores: 2 })); }, J);
    await p.reload(); await p.click('text=Impostor');
    await p.click('text=Sortear e começar');
    const imps = [];
    for (const n of J) {
      const box = await p.locator('.carta').boundingBox();
      await p.mouse.move(box.x+box.width/2, box.y+box.height/2); await p.mouse.down(); await p.waitForTimeout(420);
      if ((await p.locator('.carta-verso:not(.carta-fantasma)').innerText()).includes('IMPOSTOR')) imps.push(n);
      await p.mouse.up(); await p.waitForTimeout(420); await p.click('text=/Já vi|Todos viram/');
    }
    return imps;
  }
  // Uma votação inteira: todos que estão no jogo votam em "alvo" (o próprio alvo vota em outro)
  async function votacao(noJogo, alvo) {
    await p.click('text=Pular para a votação');
    for (const n of noJogo) {
      await p.click('text=votar');
      const outro = noJogo.find(x => x !== alvo && x !== n);
      await p.click(`button.opcao:has-text("${n === alvo ? outro : alvo}")`);
      await p.click('text=Confirmar voto');
    }
    await p.click('text=é o impostor?');
    await p.waitForTimeout(2300);
  }

  // ---------- A) Grupo pega os dois ----------
  let imps = await novaPartida();
  ok(imps.length === 2, 'sorteou 2 impostores: ' + imps.join(', '));
  let noJogo = [...J];
  await votacao(noJogo, imps[0]);
  await p.click('text=Errou');
  ok(await p.locator(`h1:has-text("${imps[0]} era impostor")`).isVisible(), 'pegar o 1º impostor NÃO acaba o jogo');
  ok(await p.locator('text=impostor ainda está').isVisible(), 'mostra que ainda resta 1 impostor');
  await p.screenshot({ path: S+'e1-eliminacao.png', fullPage: true });
  await p.click('text=Próxima rodada');
  noJogo = J.filter(n => n !== imps[0]);
  ok(await p.locator('text=vez 1 de 6').isVisible(), 'nova rodada só com os 6 que continuam');
  await p.click('text=Pular para a votação');
  await p.click('text=votar');
  const opcoes = await p.locator('button.opcao').allInnerTexts();
  ok(!opcoes.some(t => t.includes(imps[0])), 'quem saiu não aparece na votação');
  await p.goBack(); await p.waitForTimeout(200); await p.click('text=Continuar');
  // termina essa votação
  for (let i = 0; i < noJogo.length; i++) {
    const n = noJogo[i];
    if (i > 0) await p.click('text=votar');
    const outro = noJogo.find(x => x !== imps[1] && x !== n);
    await p.click(`button.opcao:has-text("${n === imps[1] ? outro : imps[1]}")`);
    await p.click('text=Confirmar voto');
  }
  await p.click('text=é o impostor?'); await p.waitForTimeout(2300);
  await p.click('text=Errou'); await p.waitForTimeout(600);
  ok(await p.locator('text=O grupo venceu').isVisible(), 'eliminando os dois, o grupo vence');
  const aviso = await p.locator('.aviso').first().innerText();
  const inocente = J.find(n => !imps.includes(n));
  ok(aviso.includes(`${inocente} +2`), `quem acertou as 2 votações ganha +2 (${aviso})`);
  ok(await p.locator('text=Eliminados, em ordem').isVisible(), 'resultado lista os eliminados');
  await p.screenshot({ path: S+'e2-final.png', fullPage: true });

  // ---------- B) Impostores dominam ----------
  imps = await novaPartida();
  noJogo = [...J];
  const inocentes = J.filter(n => !imps.includes(n));
  for (let r = 0; r < 3; r++) {
    const alvo = inocentes[r];
    await votacao(noJogo, alvo);
    noJogo = noJogo.filter(n => n !== alvo);
    if (r < 2) {
      ok(await p.locator(`h1:has-text("${alvo} era inocente")`).isVisible(), `${r+1}ª votação: ${alvo} era inocente, jogo continua`);
      await p.click('text=Próxima rodada');
    }
  }
  ok(await p.locator('text=Os impostores dominaram').isVisible(), '2 impostores x 2 inocentes: impostores dominam');
  const pontos = await p.locator('.aviso:has-text("Pontos nesta partida")').innerText();
  ok(imps.every(i => pontos.includes(`${i} +2`)), `cada impostor +2 (${pontos})`);

  // ---------- C) Impostor pego adivinha ----------
  imps = await novaPartida();
  await votacao([...J], imps[0]);
  console.log('   antes:', (await p.locator('h1').allInnerTexts()).join(' / '));
  await p.click('button:has-text("Acertou")'); await p.waitForTimeout(600);
  console.log('   depois:', (await p.locator('h1').allInnerTexts()).join(' / '));
  await p.screenshot({ path: S+'e3-adivinhou.png' });
  ok(await p.locator(`text=${imps[0]} adivinhou a palavra`).isVisible(), 'impostor pego que adivinha: impostores vencem na hora');

  expect(errs, 'erros na página').toEqual([]);

});
