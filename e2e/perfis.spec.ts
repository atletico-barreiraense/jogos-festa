// Teste automático: Perfis de grupo (Amigos, Família…)
// Roda com: npm run test:e2e
import { test, expect, devices, type Locator } from './base';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);
const aparece = (l: Locator) => l.waitFor({ timeout: 5000 }).then(() => true, () => false);

test('Perfis: criar, trocar, separar jogadores e placares, editar e apagar', async ({ browser }) => {
  const S = test.info().outputPath('') + '/';
  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs: string[] = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:4173/');
  // Quem já usava o app: jogadores e placar antigos
  await p.evaluate(() => {
    localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false }));
    localStorage.setItem('jogos-festa:jogadores', JSON.stringify(['Ana', 'Bia', 'Caio']));
    localStorage.setItem('jogos-festa:impostor:placar', JSON.stringify({ Ana: 3 }));
  });
  await p.reload();
  ok(await aparece(p.locator('.faixa-perfil:has-text("Meu grupo")')), 'dados antigos viram o perfil "Meu grupo"');
  ok(await p.locator('text=3 jogadores').isVisible(), 'jogadores antigos continuam');

  // Criar "Família"
  await p.click('.faixa-perfil');
  ok(await aparece(p.locator('.janela:has-text("Perfis")')), 'abre a janela de perfis');
  await p.screenshot({ path: S + 'perfis1-janela.png' });
  await p.click('.janela button:has-text("Novo")');
  await p.fill('#nome-perfil', 'meu grupo');
  await p.click('.janela button:has-text("Criar")');
  ok(await p.locator('text=Já existe um perfil').isVisible(), 'não aceita nome repetido');
  await p.fill('#nome-perfil', 'Família');
  await p.click('.janela .grade button[aria-label="Ícone 🏠"]');
  await p.click('.janela button:has-text("Criar")');
  ok(await aparece(p.locator('text=Perfil 🏠 Família')), 'perfil novo abre direto o cadastro de jogadores');
  ok(await p.locator('.lista li').count() === 0, 'perfil novo começa sem jogadores');
  for (const n of ['Vovó', 'Vovô', 'Tia Lu']) { await p.fill('input.campo', n); await p.keyboard.press('Enter'); }
  await p.screenshot({ path: S + 'perfis2-cadastro.png' });
  await p.click('button:has-text("Pronto")');
  ok(await aparece(p.locator('.faixa-perfil:has-text("Família")')), 'tela inicial mostra o perfil Família');

  // Os dados ficam separados
  const dados = await p.evaluate(() => {
    const perfis = JSON.parse(localStorage.getItem('jogos-festa:perfis') ?? '[]');
    const familia = perfis.find((x: { nome: string }) => x.nome === 'Família');
    return {
      principal: localStorage.getItem('jogos-festa:jogadores'),
      familia: localStorage.getItem(`jogos-festa:perfil:${familia?.id}:jogadores`),
      ativo: localStorage.getItem('jogos-festa:perfil-ativo'),
      id: familia?.id,
    };
  });
  ok(dados.principal === JSON.stringify(['Ana', 'Bia', 'Caio']), 'jogadores do Meu grupo não mudaram');
  ok(dados.familia?.includes('Vovó') && !dados.familia.includes('Ana'), 'Família tem os próprios jogadores');
  ok(dados.ativo === JSON.stringify(dados.id), 'lembra o perfil em uso');

  // Placar do Impostor é de cada perfil
  await p.click('.cartao-mini:has-text("Impostor")');
  await p.click('text=Placar, histórico');
  ok(await aparece(p.locator('.lista li:has-text("Vovó")')), 'placar da Família mostra os familiares');
  ok(await p.locator('.lista li:has-text("Ana")').count() === 0, 'placar da Família não mostra os amigos');
  await p.click('[aria-label="Voltar"]'); await p.click('[aria-label="Voltar"]');

  // Ao reabrir o app, continua na Família
  // (o "voltar" mexe no histórico do navegador: espera ele terminar, senão cancela o reload)
  await p.locator('.grade-jogos').waitFor(); await p.waitForTimeout(400);
  await p.reload();
  ok(await aparece(p.locator('.faixa-perfil:has-text("Família")')), 'reabrindo o app, continua no perfil Família');

  // Trocar de volta
  await p.click('.faixa-perfil');
  await p.click('.lista-perfis .opcao:has-text("Meu grupo")');
  ok(await aparece(p.locator('.faixa-perfil:has-text("Meu grupo")')), 'troca para Meu grupo');
  await p.click('.faixa-jogadores');
  ok(await aparece(p.locator('.lista li:has-text("Ana")')), 'Meu grupo tem os jogadores de antes');
  await p.click('[aria-label="Voltar"]');
  await p.click('.cartao-mini:has-text("Impostor")');
  await p.click('text=Placar, histórico');
  ok(await aparece(p.locator('.lista li:has-text("Ana")')) && await p.locator('.lista li:has-text("3")').count() > 0, 'placar antigo continua no Meu grupo');
  await p.click('[aria-label="Voltar"]'); await p.click('[aria-label="Voltar"]');

  // Voltar do celular fecha a janela
  await p.click('.faixa-perfil');
  await aparece(p.locator('.lista-perfis'));
  await p.goBack(); await p.waitForTimeout(400);
  ok(await p.locator('.lista-perfis').count() === 0, 'voltar do celular fecha a janela de perfis');

  // Editar e apagar a Família
  await p.click('.faixa-perfil');
  await p.click('.lista-perfis .opcao:has-text("Família")');
  await aparece(p.locator('.faixa-perfil:has-text("Família")'));
  await p.click('.faixa-perfil');
  await p.click('.janela button:has-text("Editar")');
  await p.fill('#nome-perfil', 'Família Silva');
  await p.click('.janela button:has-text("Salvar")');
  ok(await aparece(p.locator('.lista-perfis .opcao:has-text("Família Silva")')), 'renomeia o perfil');
  await p.click('.janela button:has-text("Editar")');
  await p.click('.janela button:has-text("Apagar perfil")');
  await p.screenshot({ path: S + 'perfis3-apagar.png' });
  await p.click('.janela button:has-text("Sim, apagar")');
  ok(await aparece(p.locator('.faixa-perfil:has-text("Meu grupo")')), 'apagando o perfil em uso, volta para outro');
  const sobra = await p.evaluate((id) => Object.keys(localStorage).filter((k) => k.includes(`perfil:${id}:`)), dados.id);
  ok(sobra.length === 0, 'os dados do perfil apagado somem: ' + sobra.join(', '));
  ok(await p.locator('text=3 jogadores').isVisible(), 'Meu grupo continua com os jogadores');

  // O último perfil não pode ser apagado
  await p.click('.faixa-perfil');
  await p.click('.janela button:has-text("Editar")');
  ok(await p.locator('.janela button:has-text("Apagar perfil")').count() === 0, 'último perfil não tem botão de apagar');
  expect(errs, 'erros na página').toEqual([]);
});
