// Teste automático: "Não sei o que jogar" (sorteio) e tamanho do texto
// Roda com: npm run test:e2e
import { test, expect, devices } from './base';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);
// Brincadeiras que dá para jogar com 2 pessoas
const PARA_DOIS = ['Quem sou eu?', 'Palavras proibidas', 'Verdade ou desafio', 'Termômetro', 'Quiz', 'Mais ou menos', 'Stop relâmpago', 'Enigma de emojis', 'Voz ao contrário', 'Ordem das cores'];

test('Sorteio de brincadeira e tamanho do texto', async ({ browser }) => {
  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs: string[] = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:4173/');
  await p.evaluate(() => {
    localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false }));
    localStorage.setItem('jogos-festa:jogadores', JSON.stringify(['Ana', 'Bia']));
  });
  await p.reload();

  // ---------- Sorteio ----------
  await p.click('.botao-sortear');
  const jogar = p.locator('.janela button', { hasText: 'Jogar' });
  ok(await jogar.isDisabled(), 'enquanto gira, não dá para jogar');
  await expect(jogar).toBeEnabled({ timeout: 8000 });
  const primeira = (await p.locator('.roleta-jogo strong').innerText()).trim();
  ok(PARA_DOIS.includes(primeira), `com 2 jogadores, só sai brincadeira para 2: ${primeira}`);
  ok((await jogar.innerText()).includes(primeira), 'o botão diz qual brincadeira vai abrir');
  const vistas = new Set([primeira]);
  for (let i = 0; i < 4; i++) {
    await p.click('.janela button:has-text("Girar de novo")');
    await expect(jogar).toBeEnabled({ timeout: 8000 });
    const nome = (await p.locator('.roleta-jogo strong').innerText()).trim();
    ok(PARA_DOIS.includes(nome), `girar de novo também respeita os jogadores: ${nome}`);
    vistas.add(nome);
  }
  ok(vistas.size >= 2, 'girando várias vezes, saem brincadeiras diferentes: ' + [...vistas].join(', '));
  const escolhida = (await p.locator('.roleta-jogo strong').innerText()).trim();
  await jogar.click();
  ok(await p.locator('.topo h2, h2').first().innerText().then((t) => t.includes(escolhida.replace('?', ''))), `abre a brincadeira sorteada (${escolhida})`);
  await p.click('[aria-label="Voltar"]');

  // A última jogada não sai de novo
  for (let i = 0; i < 5; i++) {
    await p.click('.botao-sortear');
    await expect(jogar).toBeEnabled({ timeout: 8000 });
    ok((await p.locator('.roleta-jogo strong').innerText()).trim() !== escolhida, 'a última brincadeira jogada fica de fora');
    await p.mouse.click(6, 6); await p.waitForTimeout(300);
  }

  // ---------- Tamanho do texto ----------
  const tamanhos = () => p.evaluate(() => [parseFloat(getComputedStyle(document.documentElement).fontSize), parseFloat(getComputedStyle(document.body).fontSize)]);
  ok((await tamanhos()).join() === '16,18', 'normal: 16px / 18px');
  await p.click('[aria-label="Ajustes"]');
  await p.click('[aria-label="Texto Enorme"]');
  const [raiz, corpo] = await tamanhos();
  ok(raiz === 20 && Math.abs(corpo - 22.5) < 0.01, `enorme: texto 25% maior (${raiz}px / ${corpo}px)`);
  await p.reload(); await p.waitForTimeout(500);
  ok((await tamanhos())[0] === 20, 'o tamanho continua depois de fechar e abrir o app');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'texto enorme: a tela não rola para o lado');
  await p.click('[aria-label="Ajustes"]');
  await p.click('[aria-label="Texto Grande"]');
  ok((await tamanhos())[0] === 17.92, 'grande: 12% maior');

  expect(errs, 'sem erros na página').toEqual([]);
});
