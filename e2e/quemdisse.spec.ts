// Teste automático: Quem disse?
// Roda com: npm run test:e2e
import { test, expect, devices, type Page, type Locator } from '@playwright/test';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);
const aparece = (l: Locator, ms = 5000) => l.waitFor({ timeout: ms }).then(() => true, () => false);

const J = ['Ana', 'Bia', 'Caio'];

/** Joga a parte de escrever: cada um responde "Resposta de <nome>". */
async function responderTodos(p: Page) {
  for (let i = 0; i < J.length - 1; i++) {
    const botao = p.locator('button:has-text(", responder")');
    await botao.waitFor();
    const quem = (await botao.innerText()).replace(/.*Sou (\w+), responder.*/s, '$1');
    await botao.click();
    const pronto = p.locator('button:has-text("Pronto, passar")');
    ok(await pronto.isDisabled(), 'sem resposta, não dá para passar');
    await p.fill('input[aria-label="Sua resposta"]', `Resposta de ${quem}`);
    await pronto.click();
  }
}

test('Quem disse?: perguntas, respostas secretas, detetive, revelação, pontos e vitória', async ({ browser }) => {
  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs: string[] = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:4173/');
  await p.evaluate((J) => {
    localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false }));
    localStorage.setItem('jogos-festa:jogadores', JSON.stringify(J));
  }, J);
  await p.reload();
  await p.click('.cartao-mini:has-text("Quem disse?")');
  ok(await aparece(p.locator('button:has-text("Uma vez cada (3)")')), 'opção "uma vez cada" mostra o número de rodadas');
  await p.click('.rodape-fixo button:has-text("Começar")');

  const detetives: string[] = [];
  let escritores: string[] = [];
  for (let rodada = 0; rodada < 3; rodada++) {
    // Começo da rodada: detetive e pergunta
    const det = p.locator('.detetive-da-vez strong');
    await det.waitFor();
    detetives.push((await det.innerText()).trim());
    escritores = J.filter((n) => n !== detetives[rodada]);
    ok((await p.locator('text=Rodada').first().innerText()).includes(`Rodada ${rodada + 1} de 3`), `rodada ${rodada + 1} de 3`);

    if (rodada === 0) {
      const antes = await p.locator('.pergunta-quemdisse p').innerText();
      await p.click('button:has-text("Outra")'); await p.waitForTimeout(300);
      ok((await p.locator('.pergunta-quemdisse p').innerText()) !== antes, '"Outra" troca a pergunta');
      await p.click('button:has-text("Escrever")');
      await p.fill('input[aria-label="Pergunta da turma"]', 'Qual é o seu sonho de viagem');
      await p.click('button:has-text("Usar esta pergunta")');
    } else {
      await p.click('button:has-text("Usar esta pergunta")');
    }

    await responderTodos(p);
    if (rodada === 0) ok(!(await p.locator('text=Resposta de').count()), 'as respostas não aparecem antes do detetive');

    // Detetive: na 1ª rodada erra tudo (troca), depois acerta
    const errar = rodada === 0;
    await p.click('button:has-text(", investigar")');
    if (rodada === 0) ok(await aparece(p.locator('text=Qual é o seu sonho de viagem?')), 'a pergunta da turma ganha "?" e aparece');
    const autores: string[] = [];
    for (let i = 0; i < escritores.length; i++) {
      const frase = p.locator('.tela .item-frase');
      await frase.waitFor();
      const autor = (await frase.innerText()).replace(/.*Resposta de (\w+).*/s, '$1');
      autores.push(autor);
      const escolha = errar ? escritores.find((n) => n !== autor)! : autor;
      if (rodada === 1 && i === 1) {
        // Testa "mudar a anterior": volta e escolhe de novo a mesma
        await p.click('button:has-text("Mudar a anterior")'); await p.waitForTimeout(200);
        await p.click('button:has-text("Próxima resposta")'); await p.waitForTimeout(200);
      }
      await p.locator('.grade-jogadores .opcao', { hasText: escolha }).click();
      await p.click(i < escritores.length - 1 ? 'button:has-text("Próxima resposta")' : 'button:has-text("Revelar")');
      await p.waitForTimeout(250);
    }
    ok(new Set(autores).size === escritores.length && !autores.includes(detetives[rodada]), 'detetive vê as respostas dos outros, cada uma uma vez');

    // Revelação
    for (let i = 0; i < escritores.length; i++) { await p.click('button:has-text("Revelar (")'); await p.waitForTimeout(250); }
    const certas = await p.locator('.revelacao-resposta.certa').count();
    const erradas = await p.locator('.revelacao-resposta.errada').count();
    ok(errar ? erradas === 2 && certas === 0 : certas === 2 && erradas === 0, `revelação marca certo/errado (rodada ${rodada + 1}: ${certas} certas, ${erradas} erradas)`);
    ok(await aparece(p.locator(`text=acertou ${errar ? 0 : 2} de 2`)), 'resumo de acertos do detetive');
    await p.click(rodada < 2 ? 'button:has-text("Próxima rodada")' : 'button:has-text("Ver o resultado")');
  }
  ok(new Set(detetives).size === 3, 'cada pessoa foi detetive uma vez: ' + detetives.join(', '));

  // Pontos: 1º detetive errou tudo (0) e foi adivinhado depois (0); os outros dois fizeram 3 cada → empate
  const venceram = [detetives[1], detetives[2]];
  ok(await aparece(p.locator('h1:has-text("venceram!")')), 'empate: os dois venceram');
  for (const v of venceram) ok((await p.locator('h1').innerText()).includes(v), `${v} está entre os vencedores`);
  ok(await aparece(p.locator('text=Melhor detetive')), 'mostra o melhor detetive');
  ok(await aparece(p.locator('text=Cara de paisagem')), 'mostra a cara de paisagem');

  await p.click('button:has-text("Voltar para a configuração")');
  ok(await aparece(p.locator('.lista:has-text("🏆")')), 'vitórias aparecem na configuração');
  const placar = await p.evaluate(() => JSON.parse(localStorage.getItem('jogos-festa:quemdisse:placar') || '{}'));
  ok(placar[venceram[0]] === 1 && placar[venceram[1]] === 1 && !placar[detetives[0]], 'placar salvo: ' + JSON.stringify(placar));

  expect(errs, 'sem erros na página').toEqual([]);
});
