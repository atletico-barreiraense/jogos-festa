// Teste automático: continuar uma partida que parou no meio, e "fora hoje"
// Roda com: npm run test:e2e
import { test, expect, devices, type Browser, type Page } from './base';

async function abrir(browser: Browser, extras: Record<string, unknown> = {}) {
  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs: string[] = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:4173/');
  await p.locator('.boas-vindas').waitFor(); // o app já abriu (senão ele ainda salva a lista vazia por cima)
  await p.evaluate((extras) => {
    localStorage.clear();
    const s = (k: string, v: unknown) => localStorage.setItem('jogos-festa:' + k, JSON.stringify(v));
    s('ajustes', { dicasPrimeiraVez: false, som: false });
    s('jogadores', ['Ana', 'Bia', 'Caio', 'Duda', 'Edu', 'Fabi']);
    for (const [k, v] of Object.entries(extras)) s(k, v);
  }, extras);
  await p.reload();
  return { p, errs };
}
const ler = (p: Page, chave: string) => p.evaluate((k) => JSON.parse(localStorage.getItem('jogos-festa:' + k) ?? 'null'), chave);
const cartao = (nome: string) => `.cartao-mini[aria-label="${nome}"]`;

const JOGOS: [string, string][] = [
  ['quiz', 'Quiz'], ['cidade', 'Cidade dorme'], ['emojis', 'Enigma de emojis'], ['termometro', 'Termômetro'], ['quemdisse', 'Quem disse?'],
  ['aocontrario', 'Voz ao contrário'], ['cores', 'Ordem das cores'], ['pensando', 'Pensando igual'], ['telefone', 'Telefone sem fio'], ['maisoumenos', 'Mais ou menos'], ['mimica', 'Mímica'],
  ['proibidas', 'Palavras proibidas'], ['quemsou', 'Quem sou eu?'], ['verdade', 'Verdade ou desafio'], ['provavel', 'Quem é mais provável'], ['impostor', 'Impostor'],
];

for (const metade of [0, 1]) {
  test(`Todas as brincadeiras longas continuam depois de fechar o app (${metade + 1})`, async ({ browser }) => {
    const { p, errs } = await abrir(browser);
    for (const [id, nome] of JOGOS.filter((_, i) => i % 2 === metade)) {
      await test.step(nome, async () => {
        await p.locator('.cartao-mini').first().waitFor();
        await p.locator(`.cartao-mini[aria-label^="${nome}"]`).click();
        await p.locator('.rodape-fixo button, .tela button.verde').last().click();
        await expect.poll(async () => (await ler(p, `${id}:partida`))?.estado?.fase?.nome, `${nome}: guardou`).toBeTruthy();
        const antes = await ler(p, `${id}:partida`);
        await p.reload();
        await expect(p.locator(`.cartao-mini[aria-label^="${nome}"] .etiqueta.parada`)).toBeVisible();
        await p.locator(`.cartao-mini[aria-label^="${nome}"]`).click();
        await expect(p.locator('h2:has-text("Continuar a partida?")')).toBeVisible();
        await p.click('button:has-text("▶️ Continuar")');
        await expect(p.locator('[aria-label="Pausar"]').first(), `${nome}: voltou para a partida`).toBeVisible();
        const depois = await ler(p, `${id}:partida`);
        expect(depois.estado.fase, `${nome}: mesma etapa`).toEqual(antes.estado.fase);
        // Sair da partida de verdade esquece ela
        await p.locator('[aria-label="Pausar"]').first().click();
        await p.click('.janela button:has-text("Sair da partida")');
        await p.click('.janela button:has-text("Sim")');
        await expect.poll(() => ler(p, `${id}:partida`), `${nome}: esqueceu`).toBeNull();
        await p.reload();
        await expect(p.locator('.etiqueta.parada')).toHaveCount(0);
      });
    }
    expect(errs, 'sem erros na página').toEqual([]);
  });
}

test('Quiz: continua com os pontos, a configuração e quem estava jogando', async ({ browser }) => {
  const { p, errs } = await abrir(browser, { 'quiz:config': { modo: 'individual', trilha: 10, tempo: 0 } });
  await p.click(cartao('Quiz'));
  await p.locator('.rodape-fixo button, .tela button.verde').last().click();
  await expect(p.locator('.faixa-time:has-text("Vez de Ana")')).toBeVisible();
  // Anda 4 casas "na mão" e finge que outro perfil mudou a configuração
  await p.evaluate(() => {
    const k = 'jogos-festa:quiz:partida'; const x = JSON.parse(localStorage.getItem(k)!);
    x.estado.posicoes[1] = 4; x.estado.vez = 1; localStorage.setItem(k, JSON.stringify(x));
    localStorage.setItem('jogos-festa:quiz:config', JSON.stringify({ modo: 'individual', trilha: 20, tempo: 0 }));
  });
  await p.reload();

  // Alguém muda de nome e outra pessoa fica fora hoje: a partida acompanha
  await p.click('.faixa-jogadores');
  await p.click('.lista li:has-text("Bia") .nome');
  await p.fill('.janela input', 'Bibi');
  await p.click('.janela button:has-text("Salvar")');
  await p.click('[aria-label="Fabi joga hoje"]');
  await p.click('[aria-label="Voltar"]');
  await p.click(cartao('Quiz'));
  await expect(p.locator('.partida-elenco')).toContainText('Bibi');
  await expect(p.locator('.partida-elenco')).toContainText('Fabi');
  await p.click('button:has-text("▶️ Continuar")');
  await expect(p.locator('.faixa-time:has-text("Vez de Bibi")')).toBeVisible();
  await expect(p.locator('.pista')).toHaveCount(6);
  await expect(p.locator('[aria-label*="Bibi"][aria-label*="casa 4 de 10"]')).toHaveCount(1);
  // Ao sair para a configuração, vale o grupo de hoje (sem a Fabi)
  await p.click('[aria-label="Pausar"]');
  await p.click('.janela button:has-text("Sair da partida")');
  await p.click('.janela button:has-text("Sim")');
  await p.locator('.rodape-fixo button, .tela button.verde').last().click();
  await expect(p.locator('.pista')).toHaveCount(5);

  // Começar outra: esquece a que parou
  await p.reload();
  await p.click(cartao('Quiz'));
  await p.click('button:has-text("Começar outra")');
  await expect.poll(() => ler(p, 'quiz:partida')).toBeNull();
  expect(errs, 'sem erros na página').toEqual([]);
});

test('Fora hoje: fica no grupo, não joga e volta sozinho', async ({ browser }) => {
  const { p, errs } = await abrir(browser, { jogadores: ['Ana', 'Bia', 'Caio', 'Duda'], 'quiz:placar': { Duda: 5 } });
  await p.click('.faixa-jogadores');
  await p.click('[aria-label="Duda joga hoje"]');
  await expect(p.locator('text=Hoje jogam 3 de 4')).toBeVisible();
  await expect(p.locator('.janela')).toHaveCount(0); // não abriu a edição
  await p.click('[aria-label="Voltar"]');
  await expect(p.locator('.faixa-jogadores')).toContainText('1 fora hoje');

  // Não entra na brincadeira, e continua fora ao reabrir o app
  await p.reload();
  await p.click(cartao('Impostor'));
  await p.locator('.rodape-fixo button, .tela button.verde').last().click();
  await expect(p.locator('text=Jogador 1 de 3')).toBeVisible();
  // Mas os pontos continuam nos Destaques
  await p.reload();
  await p.click('.botao-destaques');
  await expect(p.locator('main')).toContainText('Duda');
  await p.click('[aria-label="Voltar"]');

  // Falta gente: vai para os jogadores, e chamar de volta libera
  await p.click('.faixa-jogadores');
  await p.click('[aria-label="Caio joga hoje"]');
  await p.click('[aria-label="Voltar"]');
  await p.click(cartao('Pensando igual'));
  await expect(p.locator('button:has-text("Jogar Pensando igual")')).toBeDisabled();
  await p.click('button:has-text("Todo mundo joga")');
  await expect(p.locator('button:has-text("Jogar Pensando igual")')).toBeEnabled();

  // 12 horas depois, todo mundo volta sozinho
  await p.click('[aria-label="Duda joga hoje"]');
  await expect(p.locator('[aria-label="Duda joga hoje"]')).toHaveAttribute('aria-pressed', 'false');
  await p.evaluate(() => {
    const k = 'jogos-festa:ausentes'; const a = JSON.parse(localStorage.getItem(k)!);
    localStorage.setItem(k, JSON.stringify({ ...a, quando: a.quando - 13 * 3600e3 }));
  });
  await p.reload();
  await expect(p.locator('.faixa-jogadores')).toBeVisible();
  await expect(p.locator('.faixa-jogadores')).not.toContainText('fora hoje');
  expect(errs, 'sem erros na página').toEqual([]);
});
