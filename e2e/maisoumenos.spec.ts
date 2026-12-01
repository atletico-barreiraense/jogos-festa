// Teste automático: Mais ou menos
// Roda com: npm run test:e2e
import { test, expect, devices, type Page, type Locator } from '@playwright/test';
import { readFileSync } from 'node:fs';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);
const aparece = (l: Locator, ms = 5000) => l.waitFor({ timeout: ms }).then(() => true, () => false);
type Tipo = { pergunta: string; menorVence?: boolean; itens: { nome: string; valor: number }[] };
const TIPOS: Tipo[] = JSON.parse(readFileSync(new URL('../src/data/maisoumenos/dados.json', import.meta.url), 'utf8')).tipos;

/** Toca na resposta certa (ou na errada), olhando os números nos dados do app. */
async function responder(p: Page, certo: boolean) {
  const pergunta = (await p.locator('.duelo-pergunta').innerText()).replace(/^\S+\s/, '').trim();
  const tipo = TIPOS.find((t) => t.pergunta === pergunta)!;
  const nomes = (await p.locator('.duelo-nome').allInnerTexts()).map((n) => n.trim());
  const [a, b] = nomes.map((n) => tipo.itens.find((i) => i.nome === n)!);
  const aVence = tipo.menorVence ? a.valor < b.valor : a.valor > b.valor;
  const alvo = (aVence === certo) ? a : b;
  await p.locator('.duelo-cartao', { has: p.locator(`.duelo-nome:text-is("${alvo.nome}")`) }).click();
  return pergunta;
}

test('Mais ou menos: sequência, erro, vez de cada um, recorde e tempo', async ({ browser }) => {
  const S = test.info().outputPath('') + '/';
  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs: string[] = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:4173/');
  await p.evaluate(() => {
    localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false }));
    localStorage.setItem('jogos-festa:jogadores', JSON.stringify(['Ana', 'Bia']));
    localStorage.setItem('jogos-festa:maisoumenos:config', JSON.stringify({ rodadas: 1, tempo: 0, tipos: ['altura', 'ano', 'peso', 'area', 'rio', 'velocidade'] }));
  });
  await p.reload();
  await p.click('.cartao-mini:has-text("Mais ou menos")');
  await p.click('button:has-text("Começar")');

  // Ana: 3 acertos e depois erra
  await p.click('button:has-text("Sou Ana, começar")');
  for (let i = 1; i <= 3; i++) {
    await aparece(p.locator('.duelo-cartao'));
    await responder(p, true);
    ok(await aparece(p.locator('text=Acertou!')), `acerto ${i}`);
    ok(await p.locator('.duelo-valor').count() === 2, 'mostra os números dos dois');
    if (i === 1) await p.screenshot({ path: S + 'mm1-acerto.png' });
    ok((await p.locator('.sequencia').innerText()).includes(String(i)), `sequência ${i}`);
    await p.click('button:has-text("Próxima")');
  }
  await responder(p, false);
  ok(await aparece(p.locator('text=Errou!')), 'errou: a vez acaba');
  ok(await p.locator('.duelo-cartao.certa').count() === 1 && await p.locator('.duelo-cartao.errada').count() === 1, 'mostra a certa (verde) e a escolhida (vermelha)');
  ok(await p.locator('text=sequência de 3 acertos').isVisible(), 'mostra a sequência da vez');
  await p.screenshot({ path: S + 'mm2-erro.png' });
  await p.click('button:has-text("Passar para Bia")');

  // Bia: erra logo de cara
  await p.click('button:has-text("Sou Bia, começar")');
  await responder(p, false);
  await p.click('button:has-text("Ver resultado")');
  ok(await aparece(p.locator('text=Ana venceu!')), 'quem acertou mais vence');
  ok(await p.locator('text=Novo recorde do perfil: 3 seguidas (Ana)').isVisible(), 'novo recorde do perfil');
  await p.screenshot({ path: S + 'mm3-fim.png' });
  const placar = await p.evaluate(() => JSON.parse(localStorage.getItem('jogos-festa:maisoumenos:placar') ?? '{}'));
  ok(placar.vitorias?.Ana === 1 && placar.recorde?.sequencia === 3, 'placar e recorde salvos: ' + JSON.stringify(placar));

  // ---------- Só alguns tipos, e com tempo: acabou o tempo = errou ----------
  await p.evaluate(() => localStorage.setItem('jogos-festa:maisoumenos:config', JSON.stringify({ rodadas: 1, tempo: 2, tipos: ['ano', 'area'] })));
  await p.reload();
  await p.click('.cartao-mini:has-text("Mais ou menos")');
  ok(await aparece(p.locator('text=Recorde: 3 seguidas (Ana)')), 'configuração mostra o recorde');
  await p.click('button:has-text("Começar")');
  await p.click('button:has-text("Sou Ana, começar")');
  const pergunta = await p.locator('.duelo-pergunta').innerText();
  ok(/aconteceu primeiro|país é maior/.test(pergunta), 'só os tipos escolhidos: ' + pergunta);
  ok(await aparece(p.locator('text=Acabou o tempo!'), 6000), 'acabou o tempo: conta como erro');
  expect(errs, 'erros na página').toEqual([]);
});
