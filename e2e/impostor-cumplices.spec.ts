// Teste automático: Impostor: cúmplices
// Roda com: npm run test:e2e
import { test, expect, devices } from '@playwright/test';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);


test('Impostor: cúmplices', async ({ browser }) => {
  const S = test.info().outputPath('') + '/';

  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs=[]; p.on('pageerror', e=>errs.push(e.message));
  await p.goto('http://localhost:4173/');
  const J = ['Ana','Bia','Caio','Duda','Edu','Fer','Gabi'];
  await p.evaluate((J)=>{ localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false })); localStorage.setItem('jogos-festa:jogadores', JSON.stringify(J)); }, J);
  await p.reload(); await p.click('text=Impostor');
  ok(await p.locator('.contador span').innerText()==='1', 'começa com 1 impostor');
  await p.locator('button.mais-opcoes').waitFor({ timeout: 5000 });
  ok((await p.locator('button.mais-opcoes').getAttribute('aria-expanded')) === 'false', 'extras ficam em "Mais opções", recolhido');
  await p.click('button.mais-opcoes');
  await p.click('button.ajuste:has-text("Cúmplices")');
  ok(await p.locator('.contador span').innerText()==='2', 'ligar Cúmplices passa para 2 impostores sozinho');
  await p.locator('button.ajuste:has-text("Cúmplices")').screenshot({ path: S+'c1-toggle.png' });
  await p.click('text=Sortear e começar');
  let viu = 0;
  for (const n of J) {
    const box = await p.locator('.carta').boundingBox();
    await p.mouse.move(box.x+box.width/2, box.y+box.height/2); await p.mouse.down(); await p.waitForTimeout(450);
    if (await p.locator('.carta-verso.impostor:not(.carta-fantasma) .quadro-parceiros').count()) { viu++; if (viu===1) await p.screenshot({ path: S+'c2-carta.png' }); }
    await p.mouse.up(); await p.waitForTimeout(450); await p.click('text=/Já vi|Todos viram/');
  }
  ok(viu===2, 'os 2 impostores viram o quadro de parceiros');

  // Caso cheio: 13 jogadores, 4 impostores, dica
  const J13 = ['Ana','Bia','Caio','Duda','Edu','Fer','Gabi','Hugo','Iara','João','Kika','Leo','Malu'];
  await p.evaluate((J)=>{ localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false })); localStorage.setItem('jogos-festa:jogadores', JSON.stringify(J));
    localStorage.setItem('jogos-festa:impostor:config', JSON.stringify({cumplices:true,numImpostores:4,dica:'palavra'})); }, J13);
  await p.reload(); await p.click('text=Impostor'); await p.click('text=Sortear e começar');
  for (const n of J13) {
    const box = await p.locator('.carta').boundingBox();
    await p.mouse.move(box.x+box.width/2, box.y+box.height/2); await p.mouse.down(); await p.waitForTimeout(450);
    if (await p.locator('.carta-verso.impostor:not(.carta-fantasma)').count()) {
      // Medidas de layout (sem as animações de virar/entrar atrapalharem)
      const [hVerso, hCarta] = await p.evaluate(() => [
        (document.querySelector('.carta-verso.impostor:not(.carta-fantasma)') as HTMLElement).offsetHeight,
        (document.querySelector('.carta-miolo') as HTMLElement).offsetHeight,
      ]);
      ok(hVerso <= hCarta + 1, `conteúdo cabe dentro da carta (${hVerso}px de ${hCarta}px)`);
      await p.screenshot({ path: S+'c3-carta-cheia.png', fullPage: true });
      break;
    }
    await p.mouse.up(); await p.waitForTimeout(450); await p.click('text=/Já vi|Todos viram/');
  }
  expect(errs, 'erros na página').toEqual([]);

});
