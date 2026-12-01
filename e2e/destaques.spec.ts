// Teste automático: Destaques do grupo
// Roda com: npm run test:e2e
import { test, expect, devices, type Locator } from '@playwright/test';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);
const aparece = (l: Locator, ms = 5000) => l.waitFor({ timeout: ms }).then(() => true, () => false);

test('Destaques do grupo: partidas, quem mais venceu e líderes, por perfil', async ({ browser }) => {
  const S = test.info().outputPath('') + '/';
  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs: string[] = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:4173/');
  await p.evaluate(() => {
    localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false }));
    localStorage.setItem('jogos-festa:jogadores', JSON.stringify(['Ana', 'Bia', 'Caio']));
  });
  await p.reload();

  // Sem nada jogado: mensagem de vazio
  await p.click('.botao-destaques');
  ok(await aparece(p.locator('text=Ainda não tem destaques')), 'perfil sem partidas: aviso de vazio');
  await p.click('[aria-label="Voltar"]');

  // Abrir brincadeiras conta como partida
  for (const jogo of ['Quiz', 'Quiz', 'Stop relâmpago']) {
    await p.click(`.cartao-mini:has-text("${jogo}")`);
    await p.locator('[aria-label="Voltar"]').first().waitFor();
    await p.click('[aria-label="Voltar"]');
  }
  const jogadas = await p.evaluate(() => JSON.parse(localStorage.getItem('jogos-festa:menu:jogadas') || 'null'));
  ok(jogadas?.porJogo?.quiz === 2 && jogadas?.porJogo?.stop === 1, 'conta as brincadeiras abertas: ' + JSON.stringify(jogadas));

  // Vitórias guardadas em formatos diferentes
  await p.evaluate(() => {
    localStorage.setItem('jogos-festa:quiz:placar', JSON.stringify({ Ana: 3, Bia: 1 }));
    localStorage.setItem('jogos-festa:stop:placar', JSON.stringify({ Bia: 1, Caio: 1 }));
    localStorage.setItem('jogos-festa:cidade:placar', JSON.stringify({ Caio: { vitorias: 2, partidas: 3 } }));
    localStorage.setItem('jogos-festa:impostor:historico', JSON.stringify([{ ganhos: { Bia: 2 } }]));
  });
  await p.click('.botao-destaques');
  ok(await aparece(p.locator('text=Mais jogadas')), 'mostra as mais jogadas');
  ok((await p.locator('.lista li').first().innerText()).includes('Quiz'), 'Quiz é a mais jogada');
  ok(await aparece(p.locator('text=3 brincadeiras abertas')), 'total de brincadeiras abertas');
  const ranking = await p.locator('section:has-text("Quem mais venceu") .lista li').allInnerTexts();
  ok(ranking[0]?.includes('Ana') && ranking[0]?.includes('3'), 'Ana em 1º com 3 (empate com a Bia e o Caio, ordem alfabética): ' + ranking.join(' / '));
  ok(ranking.length === 3, 'os três aparecem no ranking');
  ok(ranking.every((r) => r.includes('🥇')), 'empatados levam a mesma medalha');
  const lideres = await p.locator('.lideres li').allInnerTexts();
  ok(lideres.some((l) => l.includes('Stop') && l.includes('Bia e Caio')), 'empate no Stop: Bia e Caio: ' + lideres.join(' / '));
  ok(lideres.some((l) => l.includes('Cidade dorme') && l.includes('Caio') && l.includes('2 vitórias')), 'Cidade dorme: Caio, 2 vitórias');
  await p.screenshot({ path: S + 'destaques.png', fullPage: true });

  // Outro perfil: destaques separados
  await p.click('[aria-label="Voltar"]');
  await p.click('.faixa-perfil');
  await p.click('button:has-text("Novo")');
  await p.fill('#nome-perfil', 'Família');
  await p.click('button:has-text("Criar")');
  await p.evaluate(() => {
    const perfis = JSON.parse(localStorage.getItem('jogos-festa:perfis') || '[]');
    const id = perfis[perfis.length - 1].id;
    localStorage.setItem(`jogos-festa:perfil:${id}:jogadores`, JSON.stringify(['Vó', 'Tio']));
  });
  await p.reload();
  await p.click('.botao-destaques');
  ok(await aparece(p.locator('text=Ainda não tem destaques')), 'perfil novo começa sem destaques');
  ok(await p.locator('text=Família').first().isVisible(), 'a tela diz de qual perfil são os destaques');

  expect(errs, 'sem erros na página').toEqual([]);
});
