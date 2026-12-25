// Teste automático: telas grandes (DeX, monitor, tablet e TV), teclado e controle
// Roda com: npm run test:e2e
import { test, expect, devices, type Browser, type Page } from './base';

const BASE = 'http://localhost:4173/';
const J = ['Ana', 'Bia', 'Caio', 'Duda'];

async function abrir(browser: Browser, opcoes: object, extra: Record<string, unknown> = {}): Promise<{ p: Page; erros: string[] }> {
  const p = await browser.newPage(opcoes);
  const erros: string[] = [];
  p.on('pageerror', (e) => erros.push(e.message));
  await p.goto(BASE);
  await p.locator('.boas-vindas').waitFor();
  await p.evaluate(([nomes, extra]) => {
    localStorage.clear();
    const s = (k: string, v: unknown) => localStorage.setItem('jogos-festa:' + k, JSON.stringify(v));
    s('ajustes', { dicasPrimeiraVez: false, som: false }); s('jogadores', nomes); s('menu:natal-dispensado', 2026);
    for (const [k, v] of Object.entries(extra)) s(k, v);
  }, [J, extra] as const);
  await p.reload();
  await expect(p.locator('#abertura')).toHaveCount(0, { timeout: 10_000 });
  return { p, erros };
}
// TV, monitor e DeX usam mouse, teclado ou controle (o padrão dos testes é um celular, com toque)
const SEM_TOQUE = { isMobile: false, hasTouch: false };
const DEX = { ...SEM_TOQUE, viewport: { width: 1920, height: 1080 } };
/** Quantas brincadeiras cabem na primeira linha. */
const porLinha = (p: Page) => p.locator('.cartao-mini').evaluateAll((l) => l.filter((e) => Math.abs(e.getBoundingClientRect().top - l[0].getBoundingClientRect().top) < 2).length);
const escolhido = (p: Page) => p.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.textContent ?? '');

test('Telona: o app usa a tela toda, e no celular nada muda', async ({ browser }) => {
  for (const [nome, viewport, minimo] of [['DeX', DEX.viewport, 5], ['TV', { width: 960, height: 540 }, 4], ['monitor em pé', { width: 800, height: 1280 }, 3]] as const) {
    const { p, erros } = await abrir(browser, { ...SEM_TOQUE, viewport });
    expect(await porLinha(p), `${nome}: brincadeiras por linha`).toBeGreaterThanOrEqual(minimo);
    await expect(p.locator('.etiqueta.boa-na-tv')).toHaveCount(8);
    // Nada passa da largura da tela
    expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${nome}: sem rolagem para o lado`).toBeLessThanOrEqual(0);
    // Configuração em duas colunas
    await p.click('.cartao-mini[aria-label="Quiz"]');
    await p.locator('.rodape-fixo').waitFor();
    await p.waitForTimeout(700);
    const colunas = await p.locator('.tela > .cartao').evaluateAll((l) => new Set(l.map((e) => (e as HTMLElement).offsetLeft)).size);
    expect(colunas, `${nome}: duas colunas`).toBe(2);
    expect(erros).toEqual([]);
    await p.close();
  }
  // Celular, em pé e deitado: continua como sempre
  for (const viewport of [{ width: 393, height: 727 }, { width: 851, height: 393 }]) {
    const { p } = await abrir(browser, { ...devices['Pixel 5'], viewport });
    expect(await porLinha(p)).toBe(2);
    await expect(p.locator('.etiqueta.boa-na-tv')).toHaveCount(0);
    await expect(p.locator('text=Um celular só, passando de mão em mão')).toBeVisible();
    expect(await p.locator('.app').evaluate((e) => (e as HTMLElement).offsetWidth)).toBeLessThanOrEqual(480);
    await p.click('.cartao-mini[aria-label="Impostor"]');
    await p.locator('.rodape-fixo').waitFor();
    await expect(p.locator('text=Melhor no celular')).toHaveCount(0);
    await p.close();
  }
});

test('Telona: dobrável aberto e tablet são grandes, mas não são TV nem DeX', async ({ browser }) => {
  for (const viewport of [{ width: 884, height: 1000 }, { width: 1000, height: 884 }, { width: 800, height: 1280 }]) {
    const { p, erros } = await abrir(browser, { viewport, isMobile: true, hasTouch: true });
    expect(await porLinha(p), 'usa a tela toda').toBeGreaterThanOrEqual(3);
    await expect(p.locator('.etiqueta.boa-na-tv')).toHaveCount(0);
    await expect(p.locator('text=Um celular só, passando de mão em mão')).toBeVisible();
    // Brincadeira com segredo: sem aviso de TV
    await p.click('.cartao-mini[aria-label="Impostor"]');
    await p.locator('.rodape-fixo').waitFor(); await p.waitForTimeout(300);
    await expect(p.locator('text=Melhor no celular')).toHaveCount(0);
    await p.click('[aria-label="Voltar"]');
    // Quem sou eu?: continua com o aparelho na testa
    await p.click('.cartao-mini[aria-label="Quem sou eu?"]');
    await p.locator('.rodape-fixo').waitFor();
    await expect(p.locator('text=/fica de costas para a tela/')).toHaveCount(0);
    await p.screenshot({ path: test.info().outputPath(`dobravel-${viewport.width}.png`) });
    expect(erros).toEqual([]);
    await p.close();
  }
});

test('Telona: setas, Enter e Esc jogam sem tocar na tela', async ({ browser }) => {
  const { p, erros } = await abrir(browser, DEX);
  const tecla = async (k: string) => { await p.keyboard.press(k); await p.waitForTimeout(150); };

  await tecla('ArrowDown'); expect(await escolhido(p)).toBe('Impostor');
  expect(await p.evaluate(() => getComputedStyle(document.activeElement!).outlineWidth)).toBe('4px');
  await tecla('ArrowRight'); expect(await escolhido(p)).toBe('Batata quente');
  await tecla('ArrowLeft'); expect(await escolhido(p)).toBe('Impostor');

  // Impostor tem segredo: avisa. O Enter volta para o início (é a opção principal)
  await tecla('Enter');
  await expect(p.locator('h2:has-text("Melhor no celular")')).toBeVisible();
  await p.waitForTimeout(300);
  await tecla('Enter');
  await expect(p.locator('.grade-jogos')).toBeVisible();
  await expect(p.locator('.sobreposicao')).toHaveCount(0);

  // Quem sou eu? do começo ao fim da vez, só no teclado
  await p.locator('.cartao-mini[aria-label="Quem sou eu?"]').focus();
  await tecla('Enter');
  await p.locator('.rodape-fixo').waitFor(); await p.waitForTimeout(300);
  await expect(p.locator('text=/fica de costas para a tela/')).toBeVisible();
  expect(await escolhido(p)).toContain('Começar');
  await tecla('Enter');
  await expect(p.locator('text=É a vez de')).toBeVisible();
  await p.waitForTimeout(300);
  await tecla('Enter');
  await expect(p.locator('text=de costas para a tela!')).toBeVisible();
  await p.locator('.testa-carta').waitFor({ timeout: 8000 });
  await tecla('ArrowRight'); await expect(p.locator('text=✅ Acertou!')).toBeVisible();
  await p.locator('.testa-carta').waitFor();
  await tecla('ArrowLeft'); await expect(p.locator('text=⏭️ Pulou')).toBeVisible();
  await p.locator('.testa-carta').waitFor();
  // Esc pausa; Esc de novo continua
  await tecla('Escape'); await expect(p.locator('h2:has-text("Pausa")')).toBeVisible();
  await tecla('Escape'); await expect(p.locator('h2:has-text("Pausa")')).toHaveCount(0);

  // Nos Ajustes, Esc volta ao início; e na tela inicial ele não faz nada
  await p.goto(BASE); await expect(p.locator('#abertura')).toHaveCount(0, { timeout: 10_000 });
  await p.click('[aria-label="Ajustes"]'); await p.locator('h2:has-text("Ajustes")').waitFor();
  await tecla('Escape'); await expect(p.locator('.grade-jogos')).toBeVisible();
  await tecla('Escape'); await expect(p.locator('.grade-jogos')).toBeVisible();
  expect(erros).toEqual([]);
});

test('Telona: a carta do Impostor só aparece com o Enter apertado, e o aviso surge ao ligar na TV', async ({ browser }) => {
  const { p, erros } = await abrir(browser, { ...SEM_TOQUE, viewport: { width: 393, height: 727 } });
  await p.click('.cartao-mini[aria-label="Impostor"]');
  await p.click('text=Sortear e começar');
  await p.locator('.carta').waitFor();
  // O celular foi ligado na TV no meio da partida
  await p.setViewportSize(DEX.viewport);
  await expect(p.locator('h2:has-text("Melhor no celular")')).toBeVisible();
  await p.click('text=Jogar assim mesmo');
  await expect(p.locator('.sobreposicao')).toHaveCount(0);
  await expect(p.locator('text=Jogador 1 de 4')).toBeVisible(); // a partida continua a mesma

  await p.locator('.carta').focus();
  await p.keyboard.down('Enter'); await expect(p.locator('.carta')).toHaveClass(/virada/);
  await p.keyboard.up('Enter'); await expect(p.locator('.carta')).not.toHaveClass(/virada/);
  expect(erros).toEqual([]);
});

test('Telona: o ponteiro do Termômetro anda com as setas', async ({ browser }) => {
  const { p, erros } = await abrir(browser, DEX);
  await p.click('.cartao-mini[aria-label="Termômetro"]');
  await p.click('text=Jogar assim mesmo');
  await p.waitForTimeout(400);
  await p.locator('.rodape-fixo button').last().click();
  await p.click('button:has-text("ver o alvo")');
  // Quem deu a dica passa adiante; quem adivinha mexe no ponteiro
  for (let i = 0; i < 4 && await p.locator('.medidor.editavel svg').count() === 0; i++) {
    const campo = p.locator('.tela input'); if (await campo.count()) await campo.first().fill('dica');
    await p.locator('.tela .botao:not(:disabled)').last().click(); await p.waitForTimeout(500);
  }
  const medidor = p.locator('.medidor.editavel svg');
  await medidor.focus();
  await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight');
  await expect(medidor).toHaveAttribute('aria-valuenow', '54');
  await p.keyboard.press('ArrowLeft');
  await expect(medidor).toHaveAttribute('aria-valuenow', '52');
  expect(erros).toEqual([]);
});
