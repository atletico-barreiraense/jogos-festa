// Teste automático: Impostor: todas as cartas com a mesma altura
// Roda com: npm run test:e2e
import { test, expect, devices } from '@playwright/test';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);


test('Impostor: todas as cartas com a mesma altura', async ({ browser }) => {
  const S = test.info().outputPath('') + '/';

  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs=[]; p.on('pageerror', e=>errs.push(e.message));
  await p.goto('http://localhost:4173/');
  async function alturas(nomes, config, rotulo) {
    await p.evaluate(([nomes, config])=>{ localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false }));
      localStorage.setItem('jogos-festa:jogadores', JSON.stringify(nomes));
      localStorage.setItem('jogos-festa:impostor:config', JSON.stringify(config)); }, [nomes, config]);
    await p.reload(); await p.click('text=Impostor'); await p.click('text=Sortear e começar');
    const hs = []; const papeis = [];
    for (const n of nomes) {
      await p.waitForTimeout(350);
      hs.push(await p.locator('.carta').evaluate((e) => (e as HTMLElement).offsetHeight));   // carta VIRADA PARA BAIXO (altura real, sem a animação de entrada)
      const box = await p.locator('.carta').boundingBox();
      await p.mouse.move(box.x+box.width/2, box.y+box.height/2); await p.mouse.down(); await p.waitForTimeout(450);
      const t = await p.locator('.carta-verso:not(.carta-fantasma)').innerText();
      papeis.push(t.includes('IMPOSTOR') ? 'imp' : t.includes('PALHAÇO') ? 'palhaço' : 'normal');
      await p.mouse.up(); await p.waitForTimeout(450); await p.click('text=/Já vi|Todos viram/');
    }
    const iguais = hs.every(h => h === hs[0]);
    ok(iguais, `${rotulo}: todas as cartas com a mesma altura (${[...new Set(hs)].join('/')}px) — papéis: ${papeis.join(',')}`);
  }
  const J13 = ['Ana','Bia','Caio','Duda','Edu','Fer','Gabi','Hugo','Iara','João','Kika','Leo','Maria Eduarda'];
  await alturas(J13, { cumplices: true, numImpostores: 4, dica: 'palavra' }, 'cúmplices (4 impostores)');
  await alturas(J13.slice(0, 7), { cumplices: true, numImpostores: 2, palhaco: true, dica: 'categoria' }, 'cúmplices + palhaço');
  await alturas(J13.slice(0, 6), { modo: 'parecida', categoriaId: 'comida' }, 'palavra parecida');
  await alturas(['Ana','Bia','Caio'], {}, 'clássico simples');
  expect(errs, 'erros na página').toEqual([]);

});
