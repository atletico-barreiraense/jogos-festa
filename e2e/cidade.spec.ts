// Teste automático: Cidade dorme
// Roda com: npm run test:e2e
import { test, expect, devices, type Page, type Locator } from './base';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);
const aparece = (l: Locator, ms = 5000) => l.waitFor({ timeout: ms }).then(() => true, () => false);
/** O nome escrito num botão de pessoa (pula a linha do emoji do avatar). */
const nomeDaOpcao = (texto: string) => texto.split('\n').map((x) => x.trim()).filter((x) => /\p{L}/u.test(x))[0].replace(/ \(você\)$/, '');

/**
 * Joga uma noite inteira. Cada pessoa vê o papel (guardado em "papeis") e escolhe.
 * "escolha" decide em quem tocar (recebe o papel e os nomes possíveis).
 */
const passos: Record<string, number> = {}; // quantas pessoas aparecem na grade de cada papel

async function jogarNoite(p: Page, papeis: Record<string, string>, escolha: (papel: string, opcoes: string[]) => string) {
  for (let i = 0; i < 20; i++) {
    const botao = p.locator('button:has-text("ver meu papel")');
    const passar = await aparece(botao, 4000);
    if (!passar) break;
    const texto = (await botao.innerText()).replace(/^Sou /, '').replace(/, ver meu papel$/, '').trim();
    await botao.click();
    await aparece(p.locator('.papel-nome'));
    const papel = (await p.locator('.papel-nome').innerText()).trim();
    papeis[texto] = papel;
    const opcoes = await p.locator('.grade-jogadores .opcao:not([disabled])').allInnerTexts();
    const nomes = opcoes.map(nomeDaOpcao);
    const alvo = escolha(papel, nomes);
    await p.click(`.grade-jogadores .opcao:not([disabled]):has-text("${alvo}")`);
    // Todo papel tem os MESMOS passos (ninguém se entrega pelo número de toques)
    passos[papel] = (await p.locator('.grade-jogadores .opcao').count());
    await p.click('button:has-text("Confirmar")');
    ok(await aparece(p.locator('.selo-visao')), `${papel}: tela de resultado depois de confirmar`);
    if (papel === 'Vidente') ok(/lobisomem/i.test(await p.locator('.selo-visao').innerText()), 'vidente vê se é lobisomem');
    await p.click('button:has-text("Entendi")');
  }
}

test('Cidade dorme: a cidade vence (votação aberta) e os lobisomens vencem (votação secreta)', async ({ browser }) => {
  const S = test.info().outputPath('') + '/';
  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs: string[] = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:4173/');

  // ---------- Partida 1: 6 pessoas, configuração padrão, a cidade descobre o lobisomem ----------
  const J6 = ['Ana', 'Bia', 'Caio', 'Duda', 'Edu', 'Fer'];
  await p.evaluate((J) => { localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false })); localStorage.setItem('jogos-festa:jogadores', JSON.stringify(J)); }, J6);
  await p.reload();
  await p.click('.cartao-mini:has-text("Cidade dorme")');
  ok(await aparece(p.locator('.resumo-papeis:has-text("🐺 1")')), 'configuração: 1 lobisomem para 6 pessoas');
  await p.screenshot({ path: S + 'cidade1-config.png', fullPage: true });
  await p.click('button:has-text("Começar a noite")');
  ok(await aparece(p.locator('button:has-text("ver meu papel")')), 'a noite começa passando o celular');
  ok(await p.evaluate(() => document.documentElement.classList.contains('modo-noite')), 'de noite o fundo escurece');

  const papeis: Record<string, string> = {};
  await jogarNoite(p, papeis, (_, opcoes) => opcoes[0]);
  await p.screenshot({ path: S + 'cidade2-amanhecer.png' });
  ok(Object.keys(papeis).length === 6, 'todos passaram pela noite: ' + JSON.stringify(papeis));
  const lobo = Object.keys(papeis).find((n) => papeis[n] === 'Lobisomem')!;
  ok(Object.values(papeis).filter((x) => x === 'Lobisomem').length === 1, 'exatamente 1 lobisomem');
  ok(Object.values(papeis).includes('Vidente') && Object.values(papeis).includes('Anjo da guarda'), 'tem vidente e anjo');
  ok(new Set(Object.values(passos)).size === 1, 'todos os papéis veem a grade do mesmo tamanho: ' + JSON.stringify(passos));
  ok(await aparece(p.locator('text=Amanheceu')), 'amanhece depois da noite');
  ok(!(await p.evaluate(() => document.documentElement.classList.contains('modo-noite'))), 'de dia o fundo clareia');

  await p.click('button:has-text("Começar a conversa")');
  ok(await aparece(p.locator('.cronometro')), 'conversa com cronômetro');
  await p.click('button:has-text("Ir para a votação")');
  await p.click(`.grade-jogadores .opcao:has-text("${lobo}")`);
  await p.click('button:has-text("Confirmar")');
  ok(await aparece(p.locator(`text=${lobo} saiu da cidade!`)), 'o mais votado sai (depois do suspense)');
  ok(await p.locator('.selo:has-text("Lobisomem")').isVisible(), 'mostra o papel de quem saiu');
  await p.click('button:has-text("Ver quem venceu")');
  ok(await aparece(p.locator('text=A cidade venceu!')), 'sem lobisomens, a cidade vence');
  await p.screenshot({ path: S + 'cidade3-fim.png', fullPage: true });
  const placar1 = await p.evaluate(() => JSON.parse(localStorage.getItem('jogos-festa:cidade:placar') ?? '{}'));
  ok(placar1[lobo]?.vitorias === 0 && placar1[lobo]?.partidas === 1, 'placar: lobisomem perdeu');
  ok(J6.filter((n) => n !== lobo).every((n) => placar1[n]?.vitorias === 1), 'placar: toda a cidade ganhou');

  // ---------- Partida 2: 5 pessoas, sem vidente/anjo, votação secreta: os lobisomens vencem ----------
  const J5 = ['Ana', 'Bia', 'Caio', 'Duda', 'Edu'];
  await p.evaluate((J) => {
    localStorage.setItem('jogos-festa:jogadores', JSON.stringify(J));
    localStorage.setItem('jogos-festa:cidade:config', JSON.stringify({ vidente: false, anjo: false, votacao: 'secreta', tempoConversa: 0, revelarPapel: false }));
  }, J5);
  await p.reload();
  await p.click('.cartao-mini:has-text("Cidade dorme")');
  ok(await aparece(p.locator('.lista li:has-text("Bia")')), 'configuração mostra as vitórias');
  await p.click('button:has-text("Começar a noite")');
  const papeis2: Record<string, string> = {};
  await jogarNoite(p, papeis2, (_, opcoes) => opcoes[0]);
  const lobo2 = Object.keys(papeis2).find((n) => papeis2[n] === 'Lobisomem')!;
  ok(await aparece(p.locator('text=não acordou!')), 'sem anjo, o atacado sai da cidade');
  await p.click('button:has-text("Começar a conversa")');
  ok(await p.locator('.cronometro').count() === 0, 'tempo livre: sem cronômetro');
  await p.click('button:has-text("Ir para a votação")');
  // Votação secreta: todo mundo vota em alguém que não é o lobisomem
  let alvoVoto = '';
  for (let i = 0; i < 6; i++) {
    const votar = p.locator('button:has-text(", votar")');
    if (!(await aparece(votar, 3000))) break;
    await votar.click();
    const opcoes = (await p.locator('.grade-jogadores .opcao').allInnerTexts()).map(nomeDaOpcao).filter((o) => !o.includes('Ninguém'));
    alvoVoto ||= opcoes.find((o) => o !== lobo2)!;
    // O próprio alvo não pode votar em si: vota em outra pessoa, sem mudar o alvo dos demais (senão dá empate)
    const voto = opcoes.includes(alvoVoto) ? alvoVoto : opcoes.find((o) => o !== lobo2)!;
    await p.click(`.grade-jogadores .opcao:has-text("${voto}")`);
    await p.click('button:has-text("Confirmar voto")');
  }
  ok(await aparece(p.locator('text=saiu da cidade!')), 'votação secreta tira o mais votado');
  ok(await p.locator('text=O papel só será revelado no fim').isVisible(), 'sem revelar o papel de quem sai');
  ok(await p.locator('.cartao:has-text("Votos")').isVisible(), 'votação secreta mostra a contagem');
  await p.click('button:has-text("Anoitecer")');
  await jogarNoite(p, papeis2, (_, opcoes) => opcoes[0]);
  ok(await aparece(p.locator('button:has-text("Ver quem venceu")')), 'lobisomem em número igual: fim de jogo');
  await p.click('button:has-text("Ver quem venceu")');
  ok(await aparece(p.locator('text=Os lobisomens venceram!')), 'os lobisomens vencem');
  ok(await p.locator(`.lista li:has-text("${lobo2}"):has-text("Lobisomem")`).isVisible(), 'no fim, revela o papel de todos');
  const placar2 = await p.evaluate(() => JSON.parse(localStorage.getItem('jogos-festa:cidade:placar') ?? '{}'));
  ok(placar2[lobo2]?.partidas === 2, 'placar soma as partidas');
  expect(errs, 'erros na página').toEqual([]);
});

/** Abre o jogo já com uma partida no meio (assim o teste escolhe quem é quem). */
async function comPartida(p: Page, partida: Record<string, unknown>, config: Record<string, unknown>, fase: Record<string, unknown> = { nome: 'noite' }) {
  await p.evaluate(({ partida, config, fase }) => {
    const s = (k: string, v: unknown) => localStorage.setItem('jogos-festa:' + k, JSON.stringify(v));
    const guardada = JSON.parse(localStorage.getItem('jogos-festa:cidade:partida')!);
    s('cidade:config', config);
    s('cidade:partida', { ...guardada, config, quando: Date.now(), jogadores: partida.jogadores, estado: { fase, partida } });
  }, { partida, config, fase });
  await p.reload();
  await p.click('.cartao-mini:has-text("Cidade dorme")');
  await p.click('button:has-text("▶️ Continuar")');
}

test('Cidade maluca: papéis novos com os mesmos passos, par, pavio, fantasmas, surpresas e a história', async ({ browser }) => {
  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs: string[] = []; p.on('pageerror', (e) => errs.push(e.message));
  const J = ['Ana', 'Bia', 'Caio', 'Duda', 'Edu', 'Fer', 'Gil', 'Hugo', 'Iara'];
  await p.goto('http://localhost:4173/');
  await p.evaluate((J) => { localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false })); localStorage.setItem('jogos-festa:jogadores', JSON.stringify(J)); }, J);
  await p.reload();
  await p.click('.cartao-mini:has-text("Cidade dorme")');
  await p.click('.escolha:has-text("Cidade maluca")');
  for (const icone of ['🧨', '💘', '🎭', '🃏']) await expect(p.locator('.resumo-papeis')).toContainText(`${icone} 1`);
  await expect(p.locator('[role="switch"]:has-text("Fantasmas")')).toHaveAttribute('aria-checked', 'true');
  await p.click('button:has-text("Começar a noite")');
  await expect(p.locator('button:has-text("ver meu papel")')).toBeVisible();
  const config = await p.evaluate(() => JSON.parse(localStorage.getItem('jogos-festa:cidade:config')!));

  // Um papel para cada pessoa. Dia 2, com Iara já fora (fantasma).
  const papeis = { Ana: 'lobisomem', Bia: 'vidente', Caio: 'anjo', Duda: 'pavio', Edu: 'cupido', Fer: 'cumplice', Gil: 'coringa', Hugo: 'aldeia', Iara: 'aldeia' };
  const inicio = {
    jogadores: J, papeis, vivos: J.slice(0, 8), dia: 2, ultimoProtegido: null, visoes: [], buscas: [], par: null, marca: null, acontecimento: null, acontecimentosUsados: [], historia: [],
    saidas: [{ nome: 'Iara', papel: 'aldeia', como: 'ataque', dia: 1 }],
  };
  await comPartida(p, inicio, config);
  const vistos: Record<string, string> = {};
  const alvo: Record<string, string> = { Lobisomem: 'Hugo', Vidente: 'Ana', 'Anjo da guarda': 'Hugo', 'Pavio curto': 'Ana', Cupido: 'Hugo', 'Cúmplice': 'Ana', Coringa: 'Bia', Aldeia: 'Fer', Fantasma: 'Ana' };
  for (const k of Object.keys(passos)) delete passos[k];
  await jogarNoite(p, vistos, (papel) => alvo[papel]);
  expect(Object.values(vistos).sort()).toEqual(Object.keys(alvo).sort());
  // Vivos veem 7 pessoas (todos menos a própria); o fantasma vê os 8 vivos
  expect(new Set(Object.entries(passos).filter(([k]) => k !== 'Fantasma').map(([, n]) => n))).toEqual(new Set([7]));

  await expect(p.locator('h1')).toContainText('O anjo salvou!');
  await expect(p.locator('.sussurro-nomes')).toContainText('Ana');
  await p.click('button:has-text("Começar a conversa")');
  await expect(p.locator('text=O além sussurrou')).toBeVisible();

  // Força o acontecimento "Ordem da prefeitura" e vota para tirar Hugo: o par (Edu) vai junto
  const meio = await p.evaluate(() => JSON.parse(localStorage.getItem('jogos-festa:cidade:partida')!).estado.partida);
  expect(meio.par).toEqual(['Edu', 'Hugo']);
  await comPartida(p, { ...meio, acontecimento: 'decisao' }, config, { nome: 'votacao' });
  await expect(p.locator('.grade-jogadores .opcao')).toHaveCount(8);
  await expect(p.locator('text=Ninguém sai hoje')).toHaveCount(0);
  await p.click('.grade-jogadores .opcao:has-text("Hugo")');
  await p.click('button:has-text("Confirmar")');
  await expect(p.locator('.gigante')).toContainText('Hugo saiu da cidade!');
  await expect(p.locator('.foi-junto')).toContainText('Edu foi junto!');
  await p.click('button:has-text("Anoitecer")');

  // Noite 3: atacam o Pavio curto, que leva junto o único lobisomem. A cidade vence.
  await jogarNoite(p, {}, (papel) => ({ ...alvo, Lobisomem: 'Duda', 'Anjo da guarda': 'Bia' }[papel] ?? 'Ana'));
  await expect(p.locator('.gigante')).toContainText('Duda não acordou!');
  await expect(p.locator('.foi-junto')).toContainText('Ana foi junto!');
  await p.click('button:has-text("Ver quem venceu")');
  await expect(p.locator('h1')).toContainText('A cidade venceu!');
  await expect(p.locator('.lista li:has-text("Fer")')).not.toContainText('🏆'); // o Cúmplice perdeu
  await p.click('.historia-cidade summary');
  await expect(p.locator('.historia-cidade')).toContainText('A matilha atacou Hugo, mas o anjo salvou');
  await expect(p.locator('.historia-cidade')).toContainText('Ana foi junto: estava na mira do Pavio curto');

  // Votar no Coringa dá a vitória ao Coringa
  await p.click('button:has-text("Jogar de novo")');
  await expect(p.locator('button:has-text("ver meu papel")')).toBeVisible();
  await comPartida(p, inicio, { ...config, revelarPapel: false }, { nome: 'votacao' });
  await p.click('.grade-jogadores .opcao:has-text("Gil")');
  await p.click('button:has-text("Confirmar")');
  await expect(p.locator('text=Era tudo o que o Coringa queria')).toBeVisible();
  await p.click('button:has-text("Ver quem venceu")');
  await expect(p.locator('h1')).toContainText('O Coringa venceu!');
  await expect(p.locator('.lista li:has-text("🏆")')).toHaveCount(1);
  expect(errs, 'erros na página').toEqual([]);
});
