// Teste automático: Voz ao contrário (com um microfone de mentira) e a dica de instalar no iPhone
// Roda com: npm run test:e2e
import { test, expect, devices, type Page, type Browser } from './base';
import { falar } from '../src/games/aocontrario/falaDeMentira';
import { inverter } from '../src/games/aocontrario/nota';

const J = ['Ana', 'Bia', 'Caio'];
const FRASE = falar('a-i-o-e-u-a');
const FALAS = {
  frase: FRASE,
  boa: inverter(falar('a-i-o-e-u-a', { voz: 1.08 })), // imita direitinho o som ao contrário
  ruim: falar('oooooo'),
  mudo: { taxa: 16000, amostras: new Float32Array(16000) },
};

/** Abre o app com um microfone que "fala" o que estiver em window.fala. */
async function abrir(browser: Browser, { microfone = true, rodadas = 2 } = {}) {
  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs: string[] = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript(({ falas, microfone }) => {
    const w = window as unknown as { fala: string; abertos: number };
    w.fala = 'frase'; w.abertos = 0;
    navigator.mediaDevices.getUserMedia = async () => {
      if (!microfone) throw new DOMException('não', 'NotAllowedError');
      const som = new AudioContext();
      await som.resume();
      const { taxa, amostras } = falas[w.fala as keyof typeof falas];
      const caixa = som.createBuffer(1, amostras.length, taxa);
      caixa.getChannelData(0).set(amostras);
      const fonte = som.createBufferSource(); fonte.buffer = caixa;
      const saida = som.createMediaStreamDestination(); fonte.connect(saida);
      fonte.start(som.currentTime + 0.25);
      w.abertos++;
      const faixa = saida.stream.getTracks()[0], parar = faixa.stop.bind(faixa);
      faixa.stop = () => { if (faixa.readyState === 'live') w.abertos--; parar(); void som.close(); };
      return saida.stream;
    };
  }, { falas: Object.fromEntries(Object.entries(FALAS).map(([k, a]) => [k, { taxa: a.taxa, amostras: Array.from(a.amostras) }])), microfone });
  await p.goto('http://localhost:4173/');
  await p.evaluate(({ J, rodadas }) => {
    localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false }));
    localStorage.setItem('jogos-festa:jogadores', JSON.stringify(J));
    localStorage.setItem('jogos-festa:aocontrario:config', JSON.stringify({ rodadas }));
  }, { J, rodadas });
  await p.reload();
  await p.click('.cartao-mini:has-text("Voz ao contrário")');
  await p.click('.rodape-fixo button:has-text("Começar")');
  return { p, errs };
}

async function gravar(p: Page, fala: keyof typeof FALAS) {
  await p.evaluate((f) => { (window as unknown as { fala: string }).fala = f; }, fala);
  await p.locator('.gravador-botao').click();
  await expect(p.locator('.gravador-botao.gravando')).toBeVisible();
  await p.waitForTimeout(FALAS[fala].amostras.length / FALAS[fala].taxa * 1000 + 450);
  await p.locator('.gravador-botao.gravando').click();
}
const microfonesAbertos = (p: Page) => p.evaluate(() => (window as unknown as { abertos: number }).abertos);

/** O mestre grava; devolve quem é e a frase. */
async function vezDoMestre(p: Page) {
  const botao = p.locator('button:has-text(", gravar a frase")');
  await botao.waitFor();
  const mestre = (await botao.innerText()).replace(/.*Sou (\w+), gravar.*/s, '$1');
  await botao.click();
  const frase = (await p.locator('.tema-pensando p').innerText()).trim();
  await gravar(p, 'frase');
  await p.click('button:has-text("Usar esta")');
  return { mestre, frase };
}

test('Voz ao contrário: grava, imita, desvira, dá a nota e soma os pontos', async ({ browser }) => {
  const { p, errs } = await abrir(browser);
  const total: Record<string, number> = {};
  const mestres: string[] = [];

  for (let rodada = 0; rodada < 2; rodada++) {
    const { mestre, frase } = await vezDoMestre(p);
    mestres.push(mestre);
    await expect(p.locator('h2:has-text("Que frase é essa?")')).toBeVisible();
    await expect(p.locator('#root'), 'a frase é segredo').not.toContainText(frase);
    expect(await microfonesAbertos(p), 'o microfone fecha depois de gravar').toBe(0);
    await p.click('button:has-text("▶️ Ouvir")');
    await expect(p.locator('.onda.tocando')).toBeVisible();
    await expect(p.locator('.onda.tocando')).toHaveCount(0, { timeout: 8000 });
    await p.click('button:has-text("Começar as imitações")');

    // A primeira pessoa imita bem; a segunda, mal
    const quem: string[] = [];
    for (const fala of ['boa', 'ruim'] as const) {
      const botao = p.locator('button:has-text(", imitar")');
      await botao.waitFor();
      quem.push((await botao.innerText()).replace(/.*Sou (\w+), imitar.*/s, '$1'));
      await botao.click();
      if (rodada === 0 && fala === 'boa') { // falou baixo demais: avisa e deixa tentar de novo sem gastar tentativa
        await gravar(p, 'mudo');
        await expect(p.locator('.aviso-microfone')).toContainText('Não ouvi nada');
      }
      if (rodada === 0 && fala === 'boa') { // sem trapaça: gravando, a frase para de tocar e não dá para tocar de novo
        await p.evaluate(() => { (window as unknown as { fala: string }).fala = 'boa'; });
        await p.click('button:has-text("▶️ Ouvir")');
        await expect(p.locator('.onda.tocando')).toBeVisible();
        await p.locator('.gravador-botao').click();
        await expect(p.locator('.onda.tocando')).toHaveCount(0);
        await expect(p.locator('.gravador-botao.gravando')).toBeVisible();
        await expect(p.locator('.botoes-ouvir button:disabled')).toHaveCount(2);
        await p.waitForTimeout(1200);
        await p.locator('.gravador-botao.gravando').click();
        await expect(p.locator('.botoes-ouvir button:disabled'), 'depois de gravar, volta a tocar').toHaveCount(0);
        await p.click('button:has-text("Gravar de novo (mais 2)")');
      }
      await gravar(p, fala);
      await expect(p.locator(`button:has-text("Gravar de novo (mais ${rodada === 0 && fala === 'boa' ? 1 : 2})")`)).toBeVisible();
      await p.click('button:has-text("✅ Pronto")');
    }
    expect([...quem, mestre].sort(), 'todos participam, e quem grava não imita').toEqual([...J].sort());

    const notas: number[] = [];
    for (let i = 0; i < 2; i++) {
      await expect(p.locator('h2')).toContainText(`${quem[i]}, desvirando`);
      await expect(p.locator('.nota-circulo'), 'a nota só vem depois de ouvir').toHaveCount(0);
      await p.click('button:has-text("Desvirar e ouvir")');
      const seguir = p.locator(i === 0 ? 'button:has-text("Próxima imitação")' : 'button:has-text("Que frase era?")');
      await expect(seguir).toBeEnabled({ timeout: 15000 });
      notas.push(Number(await p.locator('.nota-circulo').innerText()));
      await seguir.click();
    }
    expect(notas[0], 'imitar bem dá nota alta').toBeGreaterThan(60);
    expect(notas[1], 'imitar mal dá nota baixa').toBeLessThan(35);

    await expect(p.locator('#root')).not.toContainText(frase);
    await expect(p.locator('button:has-text("Mostrar a frase")')).toBeDisabled();
    await p.locator('.grade-jogadores .opcao', { hasText: rodada === 0 ? quem[1] : 'Ninguém' }).click();
    await p.click('button:has-text("Mostrar a frase")');
    await expect(p.locator('.tema-pensando p')).toContainText(frase);

    const ganhos = { [quem[0]]: notas[0], [quem[1]]: notas[1] + (rodada === 0 ? 20 : 0), [mestre]: Math.round((notas[0] + notas[1]) / 2) };
    for (const n of J) {
      total[n] = (total[n] ?? 0) + ganhos[n];
      await expect(p.locator('.lista li', { hasText: n }).locator('.pontos')).toHaveText(String(total[n]));
    }
    await p.click(rodada === 0 ? 'button:has-text("Próxima rodada")' : 'button:has-text("Ver o resultado")');
  }

  expect(new Set(mestres).size, 'o mestre muda').toBe(2);
  const maior = Math.max(...Object.values(total)), venceram = J.filter((n) => total[n] === maior);
  await expect(p.locator('h1')).toContainText(venceram[0]);
  await expect(p.locator('.destaques-quemdisse')).toContainText('Melhor imitação');
  await expect(p.locator('button:has-text("🔊 Ouvir de novo")')).toBeEnabled();
  const salvo = await p.evaluate(() => ({ ...localStorage }));
  expect(JSON.parse(salvo['jogos-festa:aocontrario:placar'])).toEqual(Object.fromEntries(venceram.map((n) => [n, 1])));
  for (const [k, v] of Object.entries(salvo)) if (k.includes('aocontrario')) expect(v.length, `${k}: nenhum som é salvo`).toBeLessThan(5000);
  expect(errs, 'sem erros na página').toEqual([]);
});

test('Voz ao contrário: sem permissão avisa; inventar frase; pular a vez; continuar volta para quem grava', async ({ browser }) => {
  const negado = await abrir(browser, { microfone: false });
  await negado.p.click('button:has-text(", gravar a frase")');
  await negado.p.locator('.gravador-botao').click();
  await expect(negado.p.locator('.aviso-microfone')).toContainText('sem permissão');
  await expect(negado.p.locator('.gravador-botao.parado')).toBeVisible();
  expect(negado.errs).toEqual([]);

  const { p, errs } = await abrir(browser);
  await p.click('button:has-text(", gravar a frase")');
  await p.click('button:has-text("Inventar")');
  await expect(p.locator('.gravador-botao')).toHaveCount(0);
  await p.fill('input[aria-label="Sua frase"]', 'Frase da turma');
  await gravar(p, 'frase');
  await p.click('button:has-text("Usar esta")');
  await p.click('button:has-text("Começar as imitações")');

  // Fechou o app no meio: os sons não são salvos, então a rodada recomeça
  await p.reload();
  await p.click('.cartao-mini:has-text("Voz ao contrário")');
  await p.click('button:has-text("▶️ Continuar")');
  await vezDoMestre(p);
  await p.click('button:has-text("Começar as imitações")');

  // Ninguém quis imitar: vai direto para o palpite, sem travar
  for (let i = 0; i < 2; i++) { await p.click('button:has-text(", imitar")'); await p.click('button:has-text("Não quero imitar")'); }
  await p.click('.opcao:has-text("Ninguém")');
  await p.click('button:has-text("Mostrar a frase")');
  await expect(p.locator('.lista .pontos').first()).toHaveText('0');

  // Sair da tela no meio da gravação fecha o microfone
  await p.click('button:has-text("Próxima rodada")');
  await p.click('button:has-text(", gravar a frase")');
  await p.locator('.gravador-botao').click();
  await expect(p.locator('.gravador-botao.gravando')).toBeVisible();
  await p.click('[aria-label="Pausar"]');
  await p.click('.janela button:has-text("Sair da partida")');
  await p.click('.janela button:has-text("Sim")');
  await expect.poll(() => microfonesAbertos(p)).toBe(0);
  expect(errs).toEqual([]);
});

test('iPhone: ensina a instalar; no Android não aparece', async ({ browser }) => {
  const iphone = await browser.newContext({ userAgent: devices['iPhone 13'].userAgent, viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true });
  const p = await iphone.newPage();
  await p.goto('http://localhost:4173/');
  await p.click('button:has-text("Instalar no iPhone")');
  await expect(p.locator('.janela')).toContainText('Adicionar à Tela de Início');
  await p.click('.janela button:has-text("Entendi!")');
  await expect(p.locator('.janela')).toHaveCount(0);

  const android = await browser.newPage({ ...devices['Pixel 5'] });
  await android.goto('http://localhost:4173/');
  await expect(android.locator('.cartao-mini').first()).toBeVisible();
  await expect(android.locator('button:has-text("Instalar no iPhone")')).toHaveCount(0);
});
