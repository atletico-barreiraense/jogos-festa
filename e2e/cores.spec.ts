// Teste automático: Ordem das cores (com o painel da TV aberto em outra página)
// Roda com: npm run test:e2e
import { test, expect, devices, type Browser, type Page } from './base';

const J = ['Ana', 'Bia'];

async function abrir(browser: Browser, config: Record<string, unknown>) {
  const contexto = await browser.newContext({ ...devices['Pixel 5'] });
  const cel = await contexto.newPage(), errs: string[] = [];
  await cel.goto('http://localhost:4173/');
  await cel.evaluate((dados) => {
    localStorage.clear();
    for (const [k, v] of Object.entries(dados)) localStorage.setItem('jogos-festa:' + k, JSON.stringify(v));
  }, { ajustes: { dicasPrimeiraVez: false }, jogadores: J, 'cores:config': config });
  await cel.reload();
  const tv = await contexto.newPage();
  await tv.setViewportSize({ width: 1280, height: 720 });
  await tv.goto('http://localhost:4173/?tv');
  for (const p of [cel, tv]) p.on('pageerror', (e) => errs.push(e.message));
  await cel.click('.cartao-mini:has-text("Ordem das cores")');
  return { cel, tv, errs };
}

const mesa = (p: Page) => p.evaluate(() => JSON.parse(localStorage.getItem('jogos-festa:cores:partida')!).estado.mesa as { ordem: string[]; resposta: string[] });
const garrafa = (p: Page, cor: string) => p.locator(`.garrafa-botao[data-cor="${cor}"]`);
const naTv = (tv: Page) => tv.locator('.fileira').first().locator('> span').evaluateAll((l) => l.map((x) => (x as HTMLElement).dataset.cor));

/** Põe a garrafa certa no primeiro lugar errado (uma troca). */
async function trocarUma(p: Page) {
  const { ordem, resposta } = await mesa(p);
  const i = ordem.findIndex((c, n) => c !== resposta[n]);
  await garrafa(p, resposta[i]).click();
  await expect(garrafa(p, resposta[i])).toHaveAttribute('aria-pressed', 'true');
  await garrafa(p, ordem[i]).click();
}

test('Cada um na sua vez: a TV mostra a resposta e as trocas ao vivo; o celular, só quantas', async ({ browser }) => {
  const { cel, tv, errs } = await abrir(browser, { modo: 'cada', quantas: 6, tempo: 0, respostaNaTv: true });
  await cel.click('button:has-text("🌈 Começar")');
  await expect(tv.locator('text=De costas para a TV!')).toBeVisible();
  await expect(tv.locator('.comparacao')).toHaveCount(0); // a resposta só aparece depois do botão
  await cel.click('button:has-text("Começar!")');
  await expect(tv.locator('.fileira.caixa .misteriosa')).toHaveCount(0);
  await expect(tv.locator('.fileira.caixa .cor-garrafa')).toHaveCount(6);

  // Arrastar troca duas de lugar, e a TV acompanha
  const antes = (await mesa(cel)).ordem;
  await cel.waitForTimeout(500);
  const de = (await garrafa(cel, antes[0]).boundingBox())!, para = (await garrafa(cel, antes[3]).boundingBox())!;
  await cel.mouse.move(de.x + de.width / 2, de.y + de.height / 2);
  await cel.mouse.down();
  await cel.mouse.move(para.x + para.width / 2, para.y + para.height / 2, { steps: 6 });
  await cel.mouse.up();
  const depois = [...antes]; [depois[0], depois[3]] = [depois[3], depois[0]];
  await expect.poll(async () => (await mesa(cel)).ordem).toEqual(depois);
  await expect.poll(() => naTv(tv)).toEqual(depois);
  await expect(cel.locator('.garrafa-botao.escolhida')).toHaveCount(0);

  // O celular não mostra o que está certo: nem marca, nem número, antes de conferir
  await expect(cel.locator('text=✅')).toHaveCount(0);
  await expect(cel.locator('.resultado-conferida')).not.toContainText('certas');
  const m = await mesa(cel);
  const certas = m.ordem.filter((c, i) => c === m.resposta[i]).length;
  await expect(tv.locator('.marcas-fileira >> text=✅')).toHaveCount(certas);
  if (certas < 6) {
    await cel.click('button:has-text("✋ Conferir")');
    await expect(cel.locator('.resultado-conferida')).toContainText(certas === 0 ? 'Nenhuma certa' : certas === 1 ? '1 certa' : `${certas} certas`);
    await expect(cel.locator('button:has-text("Troque alguma para conferir")')).toBeDisabled();
    await expect(tv.locator('text=Conferiu 1×')).toBeVisible();
  }

  // Fecha e abre o app no meio: continua com a mesma ordem
  await cel.reload();
  await cel.click('.cartao-mini:has-text("Ordem das cores")');
  await cel.click('button:has-text("▶️ Continuar")');
  expect((await mesa(cel)).ordem).toEqual(m.ordem);

  for (let vez = 0; vez < 2; vez++) {
    for (let i = 0; i < 6; i++) {
      const x = await mesa(cel);
      if (x.ordem.join() === x.resposta.join()) break;
      await trocarUma(cel);
      await expect.poll(async () => (await mesa(cel)).ordem.join()).not.toBe(x.ordem.join());
    }
    await cel.click('button:has-text("✋ Conferir")');
    await expect(cel.locator('h1')).toContainText('completou!');
    await expect(cel.locator('.marcas-fileira >> text=✅')).toHaveCount(6);
    await expect(tv.locator('h1')).toContainText('completou!');
    if (vez === 0) { await cel.click('button:has-text("Próxima pessoa")'); await cel.click('button:has-text("Começar!")'); }
  }
  // Quem conferiu uma vez só vence de quem conferiu duas
  await cel.click('button:has-text("Ver quem venceu")');
  await expect(cel.locator('h1')).toContainText('venceu!');
  await expect(cel.locator('.lista li').first()).toContainText('✋ 1×');
  await expect(tv.locator('text=Venceu a partida')).toBeVisible();
  expect(errs, 'sem erros na página').toEqual([]);
});

test('Em roda: uma troca por vez, e a TV nunca mostra a resposta; sem TV para a resposta, a caixa fica fechada', async ({ browser }) => {
  const { cel, tv, errs } = await abrir(browser, { modo: 'roda', quantas: 4, tempo: 180, respostaNaTv: true });
  await cel.click('button:has-text("🌈 Começar")');
  let vez = '';
  for (let i = 0; i < 4; i++) {
    const agora = await cel.locator('.vez-na-roda .gigante').innerText();
    expect(agora, 'a vez passa a cada troca').not.toBe(vez);
    vez = agora;
    await expect(tv.locator('.fileira.caixa .misteriosa')).toHaveCount(4);
    await expect(tv.locator('text=✅')).toHaveCount(0);
    const trocas = await cel.locator('.ultimas-trocas p').count();
    await trocarUma(cel);
    await expect.poll(async () => (await cel.locator('h1').count()) || (await cel.locator('.ultimas-trocas p').count()) > trocas).toBeTruthy();
    if (await cel.locator('h1:has-text("venceu!")').count()) break;
  }
  await expect(cel.locator('h1')).toContainText(`${vez} venceu!`);
  await expect(tv.locator('.fileira.caixa .misteriosa')).toHaveCount(0);

  // "Resposta na TV" desligada: a caixa continua fechada para todos
  await cel.click('button:has-text("Voltar para a configuração")');
  await cel.click('.escolha:has-text("Cada um na sua vez")');
  await cel.click('[role="switch"]:has-text("Resposta na TV")');
  await cel.click('button:has-text("🌈 Começar")');
  await cel.click('button:has-text("Começar!")');
  await expect(tv.locator('.fileira.caixa .misteriosa')).toHaveCount(4);
  await expect(tv.locator('text=✅')).toHaveCount(0);
  await expect(tv.locator('.tv-tempo')).toBeVisible();
  expect(errs, 'sem erros na página').toEqual([]);
});

test('O tempo acaba: vale quantas garrafas ficaram no lugar', async ({ browser }) => {
  const { cel, errs } = await abrir(browser, { modo: 'cada', quantas: 4, tempo: 2, respostaNaTv: true });
  await cel.click('button:has-text("🌈 Começar")');
  await cel.click('button:has-text("Começar!")');
  await expect(cel.locator('h1')).toContainText('O tempo acabou!', { timeout: 8000 });
  await expect(cel.locator('text=/de 4 no lugar certo/')).toBeVisible();
  expect(errs, 'sem erros na página').toEqual([]);
});
