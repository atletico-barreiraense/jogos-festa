// Teste automático: Impostor: rodadas de mímica e relâmpago, e a testemunha
// Roda com: npm run test:e2e
import { test, expect, devices, type Page } from './base';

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
  ok(await p.locator('text=Tempo por mímica').waitFor({ timeout: 5000 }).then(() => true, () => false), 'mímica: rótulo do tempo');
  ok(await p.locator('button.opcao:has-text("15s")').count() === 1 && await p.locator('button.opcao:has-text("90s")').count() === 0, 'mímica: tempos de 10, 15 e 20 s');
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

/** Desenha um traço no quadro, como um dedo. */
async function riscar(p: Page, y: number) {
  const box = (await p.locator('.quadro-tela').boundingBox())!;
  await p.mouse.move(box.x + box.width * 0.2, box.y + box.height * y);
  await p.mouse.down();
  for (let i = 1; i <= 10; i++) await p.mouse.move(box.x + box.width * (0.2 + i * 0.06), box.y + box.height * y);
  await p.mouse.up();
}

test('Impostor: pergunta diferente e rodada desenhada', async ({ browser }) => {
  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs: string[] = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:4173/');

  // ---------- 1. Pergunta diferente ----------
  await preparar(p, { modo: 'pergunta' });
  ok(await p.locator('.rotulo:text-is("Rodadas")').count() === 0, 'pergunta: sem escolha de rodadas');
  ok(await p.locator('.rotulo:text-is("Categoria")').count() === 0, 'pergunta: sem escolha de categoria');
  await p.click('text=Sortear e começar');
  const { cartas } = await revelarTodos(p);
  const perguntas = Object.values(cartas).map((t) => t.split(' | ')[1]);
  const contagem = perguntas.reduce<Record<string, number>>((m, w) => ((m[w] = (m[w] || 0) + 1), m), {});
  const impostor = J5.find((_, i) => contagem[perguntas[i]] === 1)!;
  const doGrupo = perguntas.find((q) => contagem[q] > 1)!;
  ok(Object.keys(contagem).length === 2 && !!impostor, `pergunta: só o impostor tem outra pergunta (${impostor})`);
  ok(Object.values(cartas).every((t) => !t.includes('IMPOSTOR')), 'pergunta: ninguém vê "Você é o impostor"');
  ok(Object.values(cartas).every((t) => t.includes('escrever escondido')), 'pergunta: a carta avisa que vai escrever');
  for (let i = 0; i < J5.length; i++) {
    const botao = p.locator('button:has-text(", responder")');
    await botao.waitFor();
    const quem = (await botao.innerText()).replace(/.*Sou (\w+), responder.*/s, '$1');
    await botao.click();
    const minha = (await p.locator('.carta-pergunta').innerText()).trim();
    ok(quem === impostor ? minha !== doGrupo : minha === doGrupo, `${quem} vê a própria pergunta ao responder`);
    await p.fill('input[aria-label="Sua resposta"]', `${quem} respondeu ${i + 1}`);
    await p.click('button:has-text("Pronto, passar")');
  }
  ok(await p.locator('text=A pergunta era').isVisible(), 'mostra a pergunta do grupo');
  ok((await p.locator('.carta-pergunta').innerText()).trim() === doGrupo, 'a pergunta mostrada é a do grupo');
  ok(await p.locator('.resposta-impostor').count() === 5, 'mostra as 5 respostas');
  await p.click('text=Ir para a votação');
  await votarTodos(p, (n) => (n === impostor ? J5.find((x) => x !== impostor)! : impostor));
  await p.click('text=é o impostor?');
  // Todos já viram a pergunta: não há o que adivinhar, o grupo vence direto
  await expect(p.locator('text=O grupo venceu')).toBeVisible();
  ok(await p.locator('text=Última chance').count() === 0, 'pergunta: sem última chance');
  ok(await p.locator('.papel:has-text("A pergunta era")').isVisible(), 'resultado: "A pergunta era"');

  // ---------- 2. Rodada desenhada ----------
  await preparar(p, { rodadas: 'desenho' });
  ok(await p.locator('text=/Tempo por/').count() === 0, 'desenhado: sem escolha de tempo');
  await p.click('text=Sortear e começar');
  const r = await revelarTodos(p);
  ok(Object.values(r.cartas).filter((t) => t.includes('um traço por vez')).length >= 4, 'desenhado: as cartas explicam');
  for (let v = 0; v < 10; v++) {
    ok(await p.locator('text=Volta ' + (Math.floor(v / 5) + 1) + ' de 2').isVisible(), `volta certa na vez ${v + 1}`);
    const pronto = p.locator('button', { hasText: /Pronto, passar|Terminar o desenho/ });
    if (v === 0) ok(await pronto.isDisabled(), 'sem traço, não dá para passar');
    await riscar(p, 0.15 + v * 0.07);
    if (v === 0) {
      await riscar(p, 0.9); // segundo traço não entra
      ok(await p.locator('text=Pronto! Pode passar').isVisible(), 'só um traço por vez');
    }
    await pronto.click(); await p.waitForTimeout(250);
  }
  ok(await p.locator('text=O desenho da turma').isVisible(), 'desenho final aparece');
  ok(await p.locator('.legenda-item').count() === 5, 'legenda com a cor de cada um');
  const pintados = await p.locator('.desenho-img').evaluate(async (img: HTMLImageElement) => {
    await img.decode(); const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
    const ctx = c.getContext('2d')!; ctx.drawImage(img, 0, 0); const d = ctx.getImageData(0, 0, c.width, c.height).data;
    let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 200 || d[i + 1] < 200 || d[i + 2] < 200) n++; return n;
  });
  ok(pintados > 2000, `o desenho tem os traços (${pintados} pixels)`);
  await p.click('text=Ir para a votação');
  ok(await p.locator('text=votar').first().isVisible(), 'vai para a votação');

  expect(errs, 'sem erros na página').toEqual([]);
});

test('Impostor: na Pergunta diferente, o impostor pego vai direto apontar a testemunha', async ({ browser }) => {
  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs: string[] = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('/');
  await preparar(p, { modo: 'pergunta', testemunha: true });
  await p.click('text=Sortear e começar');
  await expect.poll(() => p.evaluate(() => JSON.parse(localStorage.getItem('jogos-festa:impostor:partida') ?? 'null')?.estado?.partida?.testemunha)).toBeTruthy();
  const { impostores, testemunha } = await p.evaluate(() => JSON.parse(localStorage.getItem('jogos-festa:impostor:partida')!).estado.partida);
  // Pula para a votação já decidida (o caminho até lá é testado acima)
  await p.evaluate((impostor) => {
    const k = 'jogos-festa:impostor:partida'; const x = JSON.parse(localStorage.getItem(k)!);
    const votos = Object.fromEntries(x.jogadores.filter((n: string) => n !== impostor).map((n: string) => [n, impostor]));
    x.estado.fase = { nome: 'resultado', resultado: { votos, acusado: impostor } };
    localStorage.setItem(k, JSON.stringify(x));
  }, impostores[0]);
  await p.reload();
  await p.click('.cartao-mini[aria-label="Impostor"]');
  await p.click('button:has-text("▶️ Continuar")');
  await p.click('text=é o impostor?');
  await expect(p.locator('h1:has-text("Última cartada")')).toBeVisible();
  await expect(p.locator('main')).not.toContainText('Errou');
  await p.click(`.grade-jogadores .opcao:has-text("${testemunha}")`);
  await p.click('button.verde:has-text("🔍")');
  await expect(p.locator('text=descobriu a testemunha')).toBeVisible();
  expect(errs, 'sem erros na página').toEqual([]);
});
