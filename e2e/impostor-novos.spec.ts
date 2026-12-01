// Teste automático: Impostor: rodadas de mímica e relâmpago, e a testemunha
// Roda com: npm run test:e2e
import { test, expect, devices, type Page } from '@playwright/test';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);
const J5 = ['Ana', 'Bia', 'Caio', 'Duda', 'Edu'];

async function preparar(p: Page, config: object) {
  await p.evaluate(([nomes, config]) => {
    localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false }));
    localStorage.setItem('jogos-festa:jogadores', JSON.stringify(nomes));
    localStorage.setItem('jogos-festa:impostor:config', JSON.stringify(config));
    localStorage.setItem('jogos-festa:impostor:mais-opcoes', 'true');
  }, [J5, config] as const);
  await p.reload(); await p.click('.cartao-mini:has-text("Impostor")');
}

/** Revela a carta de todos e devolve { nome: texto da carta } (e a altura de cada carta virada). */
async function revelarTodos(p: Page) {
  const cartas: Record<string, string> = {};
  const alturas: number[] = [];
  for (const n of J5) {
    const box = (await p.locator('.carta').boundingBox())!;
    await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await p.mouse.down(); await p.waitForTimeout(450);
    cartas[n] = (await p.locator('.carta-verso:not(.carta-fantasma)').innerText()).replace(/\n+/g, ' | ');
    alturas.push(await p.locator('.carta').evaluate((e) => (e as HTMLElement).offsetHeight));
    await p.mouse.up(); await p.waitForTimeout(450);
    await p.click('text=/Já vi|Todos viram/');
  }
  return { cartas, alturas };
}

async function votarTodos(p: Page, escolha: (n: string) => string) {
  for (const n of J5) { await p.click('text=votar'); await p.click(`button.opcao:has-text("${escolha(n)}")`); await p.click('text=Confirmar voto'); }
}

test('Impostor: mímica, relâmpago e testemunha', async ({ browser }) => {
  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs: string[] = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:4173/');

  // ---------- 1. Mímica ----------
  await preparar(p, { rodadas: 'mimica', tempoFala: 15 });
  ok(await p.locator('button.opcao:has-text("15s")').count() === 1 && await p.locator('button.opcao:has-text("90s")').count() === 0, 'mímica: tempos de 10, 15 e 20 s');
  ok(await p.locator('text=Tempo por mímica').isVisible(), 'mímica: rótulo do tempo');
  await p.click('text=Sortear e começar');
  let { cartas } = await revelarTodos(p);
  ok(Object.values(cartas).filter((t) => t.includes('Faça mímica dela')).length >= 4, 'mímica: as cartas pedem mímica');
  ok(await p.locator('text=sem falar').first().isVisible(), 'mímica: a vez pede mímica sem falar');
  ok(await p.locator('.gigante:has-text("🤸")').isVisible(), 'mímica: ícone 🤸 na vez');
  ok(await p.locator('.cronometro').isVisible(), 'mímica: cronômetro de 15 s');

  // ---------- 2. Relâmpago ----------
  await preparar(p, { rodadas: 'relampago' });
  ok(await p.locator('text=/Tempo por/').count() === 0, 'relâmpago: sem escolha de tempo');
  await p.click('text=Sortear e começar');
  await revelarTodos(p);
  ok(await p.locator('text=Prontos, valendo').isVisible(), 'relâmpago: espera todos estarem prontos');
  await p.click('text=Prontos, valendo');
  ok(await p.locator('text=vez 1 de 5').isVisible(), 'relâmpago: começa na vez 1');
  await p.waitForTimeout(6300);
  ok(await p.locator('text=vez 2 de 5').isVisible(), 'relâmpago: a vez passa sozinha depois de 5 s');
  for (let i = 0; i < 4; i++) { await p.click('text=/Próximo:|Terminar a volta/'); await p.waitForTimeout(200); }
  ok(await p.locator('text=Acabou a volta').isVisible(), 'relâmpago: uma volta só');
  ok(await p.locator('text=Mais uma rodada').count() === 0, 'relâmpago: vai direto para a votação');

  // ---------- 3. Testemunha: o impostor aponta certo e rouba a vitória ----------
  await preparar(p, { testemunha: true });
  await p.click('text=Sortear e começar');
  let r = await revelarTodos(p);
  let impostor = J5.find((n) => r.cartas[n].includes('IMPOSTOR'))!;
  let testemunha = J5.find((n) => r.cartas[n].includes('TESTEMUNHA'))!;
  ok(impostor && testemunha && impostor !== testemunha, `testemunha sorteada (${testemunha}) e impostor (${impostor})`);
  ok(r.cartas[testemunha].includes(impostor), 'a testemunha vê o nome do impostor');
  ok(new Set(r.alturas).size === 1, 'todas as cartas têm a mesma altura: ' + r.alturas.join(','));
  await p.click('text=Pular para a votação');
  await votarTodos(p, (n) => (n === impostor ? J5.find((x) => x !== impostor)! : impostor));
  await p.click('text=é o impostor?');
  await p.waitForSelector('text=Última chance', { timeout: 4000 });
  await p.click('text=Errou');
  ok(await p.locator('text=Última cartada').isVisible(), 'impostor pego que erra a palavra tem a última cartada');
  await p.click(`.grade-jogadores button.opcao:has-text("${testemunha}")`);
  await p.click(`text=É ${testemunha}!`); await p.waitForTimeout(500);
  ok(await p.locator(`text=${impostor} descobriu a testemunha`).isVisible(), 'apontou certo: impostor rouba a vitória');
  ok(await p.locator(`.aviso:has-text("${impostor} +2")`).isVisible(), 'impostor ganha +2');
  ok(await p.locator(`text=Testemunha: ${testemunha}`).isVisible(), 'resultado mostra quem era a testemunha');

  // ---------- 4. Testemunha: o impostor erra; o grupo vence e a testemunha ganha +1 ----------
  await p.click('text=Jogar de novo');
  r = await revelarTodos(p);
  impostor = J5.find((n) => r.cartas[n].includes('IMPOSTOR'))!;
  testemunha = J5.find((n) => r.cartas[n].includes('TESTEMUNHA'))!;
  await p.click('text=Pular para a votação');
  await votarTodos(p, (n) => (n === impostor ? J5.find((x) => x !== impostor)! : impostor));
  await p.click('text=é o impostor?');
  await p.waitForSelector('text=Última chance', { timeout: 4000 });
  await p.click('text=Errou');
  const errada = J5.find((x) => x !== impostor && x !== testemunha)!;
  await p.click(`.grade-jogadores button.opcao:has-text("${errada}")`);
  await p.click(`text=É ${errada}!`); await p.waitForTimeout(500);
  ok(await p.locator('text=O grupo venceu').isVisible(), 'apontou errado: o grupo vence');
  ok(await p.locator(`.aviso:has-text("${testemunha} +2")`).isVisible(), 'testemunha: +1 do voto e +1 de bônus');
  ok(await p.locator(`text=o impostor apontou ${errada}`).isVisible(), 'resultado mostra quem o impostor apontou');

  expect(errs, 'sem erros na página').toEqual([]);
});
