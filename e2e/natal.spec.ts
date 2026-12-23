// Teste automático: pacote de Natal e Ano-Novo (opcional)
// Roda com: npm run test:e2e
import { test, expect, devices, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);
const NATAL = JSON.parse(readFileSync('src/data/natal/natal.json', 'utf8'));
const J = ['Ana', 'Bia', 'Caio', 'Duda'];

async function abrirEm(p: Page, data: string, ajustes = {}) {
  await p.clock.setFixedTime(new Date(data));
  await p.goto('http://localhost:4173/');
  await p.evaluate(([J, ajustes]) => {
    localStorage.clear();
    localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false, ...(ajustes as object) }));
    localStorage.setItem('jogos-festa:jogadores', JSON.stringify(J));
  }, [J, ajustes] as const);
  await p.reload();
  await p.locator('.grade-jogos').waitFor();
}
const natalSalvo = (p: Page) => p.evaluate(() => JSON.parse(localStorage.getItem('jogos-festa:ajustes') || '{}').natal);

test('Natal: o convite é opcional, some se dispensar, e só aparece na época', async ({ browser }) => {
  const p = await browser.newPage({ ...devices['Pixel 5'] });
  await abrirEm(p, '2026-07-10T12:00:00');
  ok(await p.locator('.convite-natal').count() === 0, 'em julho, nada de Natal');

  await abrirEm(p, '2026-12-23T12:00:00');
  await expect(p.locator('.convite-natal')).toBeVisible();
  ok((await natalSalvo(p) ?? 'nao') === 'nao', 'começa desligado');
  await p.click('.cartao-mini:has-text("Quem sou eu?")');
  await p.locator('.rodape-fixo').waitFor();
  ok(await p.locator('.cartao-natal').count() === 0, 'desligado: a brincadeira não mostra nada de Natal');
  await p.click('[aria-label="Voltar"]');
  await p.click('.convite-natal button:has-text("Agora não")');
  await expect(p.locator('.convite-natal')).toHaveCount(0);
  await p.reload(); await p.locator('.grade-jogos').waitFor();
  ok(await p.locator('.convite-natal').count() === 0, 'dispensado: não volta nesta temporada');
  await p.clock.setFixedTime(new Date('2027-12-05T12:00:00'));
  await p.reload();
  await expect(p.locator('.convite-natal')).toBeVisible();

  // Ligar pela tela inicial, mudar e desligar
  await p.click('button:has-text("Ver opções")');
  await p.click('.janela .opcao:has-text("Misturado")');
  await p.click('.janela button:has-text("Pronto")');
  await expect(p.locator('.lembrete-natal')).toContainText('Misturado');
  ok(await natalSalvo(p) === 'misturar', 'a escolha fica salva');
  await p.click('.lembrete-natal');
  await p.click('.janela .opcao:has-text("Desligado")');
  await p.click('.janela button:has-text("Pronto")');
  await expect(p.locator('.lembrete-natal')).toHaveCount(0);
});

test('Natal: no "Só Natal", as brincadeiras usam o conteúdo das festas', async ({ browser }) => {
  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs: string[] = []; p.on('pageerror', (e) => errs.push(e.message));
  await abrirEm(p, '2026-12-23T12:00:00', { natal: 'so' });
  const comecar = async (jogo: string) => {
    await p.goto('http://localhost:4173/');
    await p.click(`.cartao-mini:has-text("${jogo}")`);
    await expect(p.locator('.cartao-natal')).toBeVisible();
    await p.click('.rodape-fixo button');
  };

  await comecar('Pensando igual');
  ok(NATAL.pensando.includes((await p.locator('.tema-pensando p').innerText()).trim()), 'Pensando igual');

  await comecar('Quem disse?');
  ok(NATAL.quemdisse.includes((await p.locator('.pergunta-quemdisse p').innerText()).trim()), 'Quem disse?');

  await comecar('Enigma de emojis');
  const enigma = (await p.locator('.enigma-emojis').first().innerText()).replace(/\s/g, '');
  ok(NATAL.emojis.some((e: { emojis: string }) => e.emojis === enigma), 'Enigma de emojis: ' + enigma);

  await comecar('Quiz');
  await p.click('button:has-text("Girar a roleta")');
  await p.locator('.roleta-item.parou').waitFor({ timeout: 9000 });
  await p.click('.nivel:has-text("Difícil")');
  const pergunta = (await p.locator('.pergunta-texto').innerText()).trim();
  ok(NATAL.quiz.some((q: { pergunta: string }) => q.pergunta === pergunta), 'Quiz: ' + pergunta);

  await comecar('Palavras proibidas');
  await p.click('button:has-text("vamos lá")');
  const alvo = (await p.locator('.palavra-alvo').innerText({ timeout: 9000 })).trim();
  ok(NATAL.proibidas.some((c: { palavra: string }) => c.palavra === alvo), 'Palavras proibidas: ' + alvo);

  await comecar('Quem sou eu?');
  await p.click('button:has-text("vamos lá")');
  await p.locator('.testa-botoes').waitFor({ timeout: 9000 });
  const palavra = (await p.locator('.testa-palavra').innerText()).trim();
  ok(NATAL.palavras.some((w: { palavra: string }) => w.palavra === palavra), 'Quem sou eu?: ' + palavra);

  await comecar('Impostor');
  const caixa = (await p.locator('.carta').boundingBox())!;
  await p.mouse.move(caixa.x + caixa.width / 2, caixa.y + caixa.height / 2); await p.mouse.down(); await p.waitForTimeout(450);
  ok(/Natal e Ano-Novo|IMPOSTOR/.test(await p.locator('.carta-verso:not(.carta-fantasma)').innerText()), 'Impostor: categoria de Natal');
  await p.mouse.up();

  expect(errs, 'sem erros na página').toEqual([]);
});
