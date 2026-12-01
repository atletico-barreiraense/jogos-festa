// Teste automático: Quiz em times
// Roda com: npm run test:e2e
import { test, expect, devices, type Page, type Locator } from '@playwright/test';
import { readFileSync } from 'node:fs';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);
const aparece = (l: Locator, ms = 5000) => l.waitFor({ timeout: ms }).then(() => true, () => false);
const BANCO: { pergunta: string; certa: string }[] = JSON.parse(readFileSync(new URL('../src/data/quiz/perguntas.json', import.meta.url), 'utf8')).perguntas;

/** Gira a roleta e escolhe a dificuldade. */
async function girarEEscolher(p: Page, nivel: 'Fácil' | 'Médio' | 'Difícil') {
  await p.click('button:has-text("Girar a roleta")');
  await aparece(p.locator('.roleta-item.parou'), 8000);
  await p.click(`.nivel:has-text("${nivel}")`);
  await aparece(p.locator('.pergunta-texto'));
}

/** A resposta certa da pergunta na tela (procurada no banco de perguntas). */
async function respostaCerta(p: Page) {
  const texto = (await p.locator('.pergunta-texto').innerText()).trim();
  return BANCO.find((q) => q.pergunta === texto)!.certa;
}
const botaoCom = (p: Page, resposta: string) => p.locator('.alternativa', { has: p.locator(`span:text-is("${resposta}")`) });

async function acertar(p: Page) { await botaoCom(p, await respostaCerta(p)).click(); }
async function errar(p: Page) {
  const certa = await respostaCerta(p);
  const textos = await p.locator('.alternativa span:not(.letra)').allInnerTexts();
  await botaoCom(p, textos.find((t) => t.trim() !== certa)!.trim()).click();
}
const casa = (p: Page, nome: string) => p.locator(`.pista[aria-label^="${nome}:"]`).getAttribute('aria-label');

test('Quiz: roleta, dificuldade, acerto, roubada e chegada', async ({ browser }) => {
  const S = test.info().outputPath('') + '/';
  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs: string[] = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:4173/');
  await p.evaluate(() => {
    localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false }));
    localStorage.setItem('jogos-festa:jogadores', JSON.stringify(['Ana', 'Bia', 'Caio', 'Duda']));
    localStorage.setItem('jogos-festa:quiz:config', JSON.stringify({ modo: 'times', trilha: 10, tempo: 0, categorias: ['cinema', 'musica'] }));
  });
  await p.reload();
  await p.click('.cartao-mini:has-text("Quiz")');
  ok(await aparece(p.locator('.cartao-time').first()), 'modo times com o editor de times');
  await p.screenshot({ path: S + 'quiz1-config.png', fullPage: true });
  await p.click('button:has-text("Começar")');

  // Vez 1 (Laranja): difícil e acerta: +3
  ok(await aparece(p.locator('.faixa-time:has-text("Laranja")')), 'começa pelo primeiro time');
  ok(await p.locator('.roleta-item').count() === 2, 'a roleta só tem as categorias escolhidas');
  await girarEEscolher(p, 'Difícil');
  await p.screenshot({ path: S + 'quiz2-pergunta.png' });
  await acertar(p);
  ok(await aparece(p.locator('text=Acertou! +3')), 'acertou no difícil: +3');
  ok(await p.locator('.alternativa.certa').count() === 1, 'a certa fica verde');
  ok(await p.locator('text=Você sabia?').isVisible(), 'mostra a curiosidade');
  await p.waitForTimeout(400);
  ok((await casa(p, 'Laranja'))?.includes('casa 3 de 10'), 'Laranja anda 3 casas');
  await p.screenshot({ path: S + 'quiz3-acerto.png' });
  await p.click('button:has-text("Continuar")');

  // Vez 2 (Azul): médio e erra; Laranja rouba e acerta: +1
  ok(await aparece(p.locator('.faixa-time:has-text("Azul")')), 'a vez passa para o próximo time');
  await girarEEscolher(p, 'Médio');
  await errar(p);
  ok(await aparece(p.locator('text=pode roubar')), 'errou: o próximo pode roubar');
  ok(await p.locator('.alternativa.certa').count() === 0, 'a resposta certa NÃO aparece antes da roubada');
  await p.click('button:has-text("Roubar!")');
  ok(await p.locator('.alternativa.errada[disabled]').count() === 1, 'na roubada, a alternativa errada fica bloqueada');
  await acertar(p);
  ok(await aparece(p.locator('text=Roubou! +1')), 'roubou: +1');
  await p.waitForTimeout(400);
  ok((await casa(p, 'Laranja'))?.includes('casa 4 de 10') && (await casa(p, 'Azul'))?.includes('casa 0 de 10'), 'Laranja 4, Azul 0');
  await p.click('button:has-text("Continuar")');

  // Vez 3 (Laranja): difícil, acerta: 7
  await girarEEscolher(p, 'Difícil'); await acertar(p); await p.click('button:has-text("Continuar")');
  // Vez 4 (Azul): fácil, erra e ninguém rouba
  await girarEEscolher(p, 'Fácil'); await errar(p);
  await p.click('button:has-text("Pular")');
  ok(await aparece(p.locator('text=Ninguém acertou')), 'pular a roubada: ninguém acertou');
  ok(await p.locator('.alternativa.certa').count() === 1, 'depois, mostra a certa');
  await p.click('button:has-text("Continuar")');
  // Vez 5 (Laranja): difícil, acerta: 10 = chegada
  await girarEEscolher(p, 'Difícil'); await acertar(p); await p.click('button:has-text("Continuar")');
  ok(await aparece(p.locator('text=Time 🔶 Laranja venceu!')), 'quem chega primeiro vence');
  await p.screenshot({ path: S + 'quiz4-fim.png' });
  const placar = await p.evaluate(() => JSON.parse(localStorage.getItem('jogos-festa:quiz:placar') ?? '{}'));
  ok(Object.values(placar).reduce((a: number, b) => a + (b as number), 0) === 2, 'vitória para as 2 pessoas do time: ' + JSON.stringify(placar));
  const usadas = await p.evaluate(() => JSON.parse(localStorage.getItem('jogos-festa:quiz:usadas') ?? '[]'));
  ok(usadas.length === 5 && new Set(usadas).size === 5, '5 perguntas diferentes, guardadas para não repetir');

  // ---------- Cada um por si ----------
  await p.click('button:has-text("Voltar para a configuração")');
  await p.click('.escolha:has-text("Cada um por si")');
  await p.click('button:has-text("Começar")');
  ok(await aparece(p.locator('.faixa-time:has-text("Vez de Ana")')), 'cada um por si: vez de cada pessoa');
  ok(await p.locator('.pista').count() === 4, 'uma pista para cada pessoa');
  expect(errs, 'erros na página').toEqual([]);
});
