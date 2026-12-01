// Teste automático: Pensando igual
// Roda com: npm run test:e2e
import { test, expect, devices, type Page, type Locator } from '@playwright/test';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);
const aparece = (l: Locator, ms = 5000) => l.waitFor({ timeout: ms }).then(() => true, () => false);

const J = ['Ana', 'Bia', 'Caio'];

/** Cada um escreve a resposta da lista (na ordem em que o celular passa). Devolve quem escreveu o quê. */
async function escrever(p: Page, respostas: string[]) {
  const quem: string[] = [];
  for (const texto of respostas) {
    const botao = p.locator('button:has-text(", responder")');
    await botao.waitFor();
    quem.push((await botao.innerText()).replace(/.*Sou (\w+), responder.*/s, '$1'));
    await botao.click();
    ok(await p.locator('button:has-text("Pronto, passar")').isDisabled(), 'sem resposta, não dá para passar');
    await p.fill('input[aria-label="Sua resposta"]', texto);
    await p.click('button:has-text("Pronto, passar")');
  }
  return quem;
}

test('Pensando igual: tema, respostas secretas, agrupar, juntar, pontos e vitória', async ({ browser }) => {
  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs: string[] = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:4173/');
  await p.evaluate((J) => {
    localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false }));
    localStorage.setItem('jogos-festa:jogadores', JSON.stringify(J));
    localStorage.setItem('jogos-festa:pensando:config', JSON.stringify({ rodadas: 2 }));
  }, J);
  await p.reload();
  await p.click('.cartao-mini:has-text("Pensando igual")');
  await p.click('.rodape-fixo button:has-text("Começar")');

  // Rodada 1: troca o tema, e "Banana" = "as bananas" sozinho
  ok(await aparece(p.locator('text=Rodada 1 de 2')), 'rodada 1 de 2');
  const tema1 = await p.locator('.tema-pensando p').innerText();
  await p.click('button:has-text("Outro tema")'); await p.waitForTimeout(300);
  ok((await p.locator('.tema-pensando p').innerText()) !== tema1, '"Outro tema" troca o tema');
  await p.click('button:has-text("Começar a escrever")');
  const r1 = await escrever(p, ['Banana', 'as bananas', 'Limão']);
  ok(new Set(r1).size === 3, 'todos escrevem uma vez: ' + r1.join(', '));
  ok(await aparece(p.locator('.grupo-pensando').first()), 'revelação aparece');
  ok((await p.locator('.grupo-pensando').count()) === 2, 'banana e "as bananas" ficam juntas (2 grupos)');
  ok((await p.locator('.grupo-pensando').first().locator('.grupo-numero').innerText()) === '2', 'grupo maior primeiro, com 2');
  await p.click('button:has-text("Contar os pontos")');
  ok(await aparece(p.locator('.grupo-pensando.vencedor')), 'grupo maior marcado como vencedor');
  ok(await aparece(p.locator('text=para quem pensou igual à maioria')), 'aviso dos pontos');
  await p.click('button:has-text("Próxima rodada")');

  // Rodada 2: Mexerica e Tangerina, a turma junta
  await p.click('button:has-text("Começar a escrever")');
  const r2 = await escrever(p, ['Mexerica', 'Tangerina', 'Pera']);
  await p.locator('.grupo-pensando').first().waitFor();
  ok((await p.locator('.grupo-pensando').count()) === 3, 'três respostas diferentes = 3 grupos');
  await p.locator('.grupo-pensando', { hasText: 'Mexerica' }).click();
  ok(await aparece(p.locator('.grupo-pensando.selecionado')), 'tocar seleciona a resposta');
  await p.locator('.grupo-pensando', { hasText: 'Tangerina' }).click(); await p.waitForTimeout(300);
  ok((await p.locator('.grupo-pensando').count()) === 2, 'juntar deixa 2 grupos');
  await p.click('button:has-text("Desfazer a última junção")'); await p.waitForTimeout(300);
  ok((await p.locator('.grupo-pensando').count()) === 3, 'desfazer volta para 3 grupos');
  await p.locator('.grupo-pensando', { hasText: 'Tangerina' }).click();
  await p.locator('.grupo-pensando', { hasText: 'Mexerica' }).click(); await p.waitForTimeout(300);
  ok(await aparece(p.locator('.grupo-pensando:has-text("=")')), 'grupo juntado mostra as duas respostas');
  await p.click('button:has-text("Contar os pontos")');
  await p.click('button:has-text("Ver o resultado")');

  // Pontos: rodada 1 → os dois primeiros (banana); rodada 2 → os dois primeiros (mexerica/tangerina)
  const pontos: Record<string, number> = { Ana: 0, Bia: 0, Caio: 0 };
  for (const n of [r1[0], r1[1], r2[0], r2[1]]) pontos[n] += 1;
  const maior = Math.max(...Object.values(pontos));
  const vencedores = J.filter((n) => pontos[n] === maior);
  ok(await aparece(p.locator(`h1:has-text("${vencedores.length > 1 ? 'venceram' : 'venceu'}")`)), 'fim mostra quem venceu');
  for (const v of vencedores) ok((await p.locator('h1').innerText()).includes(v), `${v} venceu (${JSON.stringify(pontos)})`);
  ok(await aparece(p.locator('text=Mente coletiva')), 'mostra a mente coletiva');
  ok(await aparece(p.locator('text=Do contra')), 'mostra o do contra');

  await p.click('button:has-text("Voltar para a configuração")');
  const placar = await p.evaluate(() => JSON.parse(localStorage.getItem('jogos-festa:pensando:placar') || '{}'));
  ok(vencedores.every((v) => placar[v] === 1), 'placar salvo: ' + JSON.stringify(placar));
  expect(errs, 'sem erros na página').toEqual([]);
});
