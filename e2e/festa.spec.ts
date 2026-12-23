// Teste automático: Modo festa
// Roda com: npm run test:e2e
import { test, expect, devices, type Locator } from './base';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);
const aparece = (l: Locator, ms = 5000) => l.waitFor({ timeout: ms }).then(() => true, () => false);

test('Modo festa: escolher, jogar, marcar quem ganhou, pular e pódio da noite', async ({ browser }) => {
  const S = test.info().outputPath('') + '/';
  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs: string[] = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:4173/');
  await p.evaluate(() => {
    localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false }));
    localStorage.setItem('jogos-festa:jogadores', JSON.stringify(['Ana', 'Bia', 'Caio']));
  });
  await p.reload();

  // ---------- Escolher ----------
  await p.click('.botao-festa');
  const comecar = p.locator('.rodape-fixo button:has-text("Começar a festa")');
  ok(await comecar.isDisabled(), 'precisa de pelo menos 3 brincadeiras');
  ok(await p.locator('.escolha-festa[aria-label="Cidade dorme"]').count() === 0, 'com 3 jogadores, Cidade dorme (5+) não aparece');
  await p.click('button:has-text("Sortear 4")');
  ok(await p.locator('.escolha-festa.ativa').count() === 4, 'sortear escolhe 4');
  while (await p.locator('.escolha-festa.ativa').count() > 0) await p.locator('.escolha-festa.ativa').first().click(); // desmarca todas
  for (const nome of ['Quiz', 'Stop relâmpago', 'Termômetro']) await p.click(`.escolha-festa[aria-label="${nome}"]`);
  ok((await p.locator('.escolha-festa[aria-label="Quiz"] .ordem-festa').innerText()) === '1', 'mostra a ordem escolhida');
  await p.screenshot({ path: S + 'f1-escolher.png' });
  await comecar.click();

  // ---------- 1ª: Quiz ----------
  ok(await aparece(p.locator('text=Brincadeira 1 de 3')), 'brincadeira 1 de 3');
  await p.click('button:has-text("Jogar Quiz")');
  ok(await aparece(p.locator('h2:has-text("Quiz")')), 'abre o Quiz');
  await p.click('[aria-label="Voltar"]'); // saiu da brincadeira
  ok(await aparece(p.locator('text=Quem ganhou essa?')), 'saiu da brincadeira: pergunta quem ganhou');
  const confirmar = p.locator('button:has-text("Confirmar")');
  ok(await confirmar.isDisabled(), 'sem ninguém marcado, não confirma');
  await p.click('.grade-jogadores button:has-text("Bia")');
  await p.click('.grade-jogadores button:has-text("Ana")');
  ok((await p.locator('.grade-jogadores button:has-text("Bia")').innerText()).includes('+3'), 'Bia em 1º: +3');
  ok((await p.locator('.grade-jogadores button:has-text("Ana")').innerText()).includes('+2'), 'Ana em 2º: +2');
  await p.screenshot({ path: S + 'f2-quem-ganhou.png' });
  await confirmar.click();

  // ---------- 2ª: pular ----------
  ok(await aparece(p.locator('text=Brincadeira 2 de 3')), 'segue para a 2ª');
  const placar = await p.locator('section:has-text("Placar da noite") .lista li').allInnerTexts();
  ok(placar[0]?.includes('Bia') && placar[0]?.includes('3'), 'placar da noite: Bia na frente com 3');
  await p.screenshot({ path: S + 'f3-proxima.png' });
  await p.click('button:has-text("Pular esta brincadeira")');

  // ---------- 3ª: Termômetro, Ana ganha ----------
  ok(await aparece(p.locator('text=Brincadeira 3 de 3')), 'pulou para a 3ª');
  await p.click('button:has-text("Jogar Termômetro")');
  await p.click('[aria-label="Voltar"]');
  await p.click('.grade-jogadores button:has-text("Ana")');
  await confirmar.click();

  // ---------- Fim ----------
  ok(await aparece(p.locator('h1:has-text("Ana venceu a noite!")')), 'Ana venceu a noite (2 + 3 = 5)');
  ok(await p.locator('text=2 brincadeiras jogadas').isVisible(), 'conta só as brincadeiras jogadas');
  await p.screenshot({ path: S + 'f4-fim.png' });
  const noites = await p.evaluate(() => JSON.parse(localStorage.getItem('jogos-festa:festa:noites') || '[]'));
  ok(noites.length === 1 && noites[0].vencedores.join() === 'Ana' && noites[0].pontos.Ana === 5, 'noite guardada: ' + JSON.stringify(noites));

  // ---------- Destaques mostram a noite ----------
  await p.click('button:has-text("Voltar ao início")');
  await p.click('.botao-destaques');
  ok(await aparece(p.locator('text=Noites de festa')), 'Destaques: noites de festa');
  ok((await p.locator('section:has-text("Noites de festa") li').first().innerText()).includes('Ana'), 'Ana venceu 1 noite');
  await p.click('[aria-label="Voltar"]');

  // ---------- Encerrar antes do fim ----------
  await p.click('.botao-festa');
  await p.click('button:has-text("Sortear 4")');
  await comecar.click();
  await p.click('button:has-text("Encerrar a festa")');
  ok(await aparece(p.locator('text=Encerrar a festa?')), 'pede confirmação para encerrar');
  await p.click('button:has-text("Sim, encerrar")');
  ok(await aparece(p.locator('h1:has-text("Fim da festa!")')), 'sem pontos: fim sem vencedor');
  const depois = await p.evaluate(() => JSON.parse(localStorage.getItem('jogos-festa:festa:noites') || '[]'));
  ok(depois.length === 1, 'festa sem pontos não é guardada');

  // Com 1 jogador, o botão do modo festa não aparece
  await p.evaluate(() => localStorage.setItem('jogos-festa:jogadores', JSON.stringify(['Ana'])));
  await p.reload();
  ok(await p.locator('.botao-festa').count() === 0, 'modo festa só com 2 ou mais jogadores');

  expect(errs, 'sem erros na página').toEqual([]);
});

test('Modo festa: o app fecha no meio e a festa continua de onde parou', async ({ browser }) => {
  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs: string[] = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:4173/');
  await p.evaluate(() => {
    localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false }));
    localStorage.setItem('jogos-festa:jogadores', JSON.stringify(['Ana', 'Bia', 'Caio']));
  });
  await p.reload();
  const cartao = p.locator('.festa-pendente');

  // Só escolhendo, ainda não é uma festa para continuar
  await p.click('.botao-festa');
  for (const nome of ['Quiz', 'Stop relâmpago', 'Impostor']) await p.click(`.escolha-festa[aria-label="${nome}"]`);
  await p.reload();
  await expect(p.locator('.botao-festa')).toBeVisible();
  await expect(cartao).toHaveCount(0);

  // Joga a 1ª e fecha o app no meio da 2ª
  await p.click('.botao-festa');
  for (const nome of ['Quiz', 'Stop relâmpago', 'Impostor']) await p.click(`.escolha-festa[aria-label="${nome}"]`);
  await p.click('.rodape-fixo button');
  await p.click('button:has-text("Jogar Quiz")');
  await p.click('[aria-label="Voltar"]');
  await p.click('.grade-jogadores button:has-text("Bia")');
  await p.click('.grade-jogadores button:has-text("Ana")');
  await p.click('button:has-text("Confirmar")');
  await p.click('button:has-text("Jogar Stop")');
  await p.locator('.rodape-fixo').waitFor();
  await p.reload();
  await expect(cartao).toContainText('Brincadeira 2 de 3');
  await expect(cartao).toContainText('Bia está na frente');
  await expect(p.locator('.botao-festa')).toHaveCount(0);

  // Continua: o placar está lá, e dá para marcar quem ganhou a que foi interrompida
  await p.click('.festa-pendente button:has-text("Continuar")');
  await expect(p.locator('text=O app fechou no meio desta brincadeira')).toBeVisible();
  await expect(p.locator('section:has-text("Placar da noite") li').first()).toContainText('Bia');
  await p.click('button:has-text("Já terminamos essa")');
  // Fecha também aqui, na hora de marcar
  await p.reload();
  await p.click('.festa-pendente button:has-text("Continuar")');
  await expect(p.locator('text=Quem ganhou essa?')).toBeVisible();
  await p.click('.grade-jogadores button:has-text("Ana")');
  await p.click('button:has-text("Confirmar")');
  await expect(p.locator('text=Brincadeira 3 de 3')).toBeVisible();

  // "Continuar depois", e alguém sai do perfil: falta gente para o Impostor
  await p.click('button:has-text("Continuar depois")');
  await expect(cartao).toContainText('Ana está na frente');
  await p.evaluate(() => localStorage.setItem('jogos-festa:jogadores', JSON.stringify(['Ana', 'Bia'])));
  await p.reload();
  await p.click('.festa-pendente button:has-text("Continuar")');
  await expect(p.locator('text=Falta 1 pessoa')).toBeVisible();
  await expect(p.locator('button:has-text("Jogar Impostor")')).toBeDisabled();
  await p.click('button:has-text("Continuar depois")');

  // Encerrar pela tela inicial: vai para o pódio, guarda a noite uma vez só e não sobra festa pendente
  await p.click('.festa-pendente button:has-text("Encerrar")');
  await expect(p.locator('h1:has-text("Ana venceu a noite!")')).toBeVisible();
  await p.reload();
  await expect(p.locator('.botao-festa')).toBeVisible();
  const noites = await p.evaluate(() => JSON.parse(localStorage.getItem('jogos-festa:festa:noites') || '[]'));
  ok(noites.length === 1 && noites[0].pontos.Ana === 5 && noites[0].pontos.Bia === 3, 'a noite foi guardada uma vez: ' + JSON.stringify(noites));
  expect(errs, 'sem erros na página').toEqual([]);
});
