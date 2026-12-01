// Teste automático: Backup: copiar, restaurar e apagar
// Roda com: npm run test:e2e
import { test, expect, devices } from '@playwright/test';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);


test('Backup: copiar, restaurar e apagar', async ({ browser }) => {
  const S = test.info().outputPath('') + '/';

  const opcoes = { ...devices['Pixel 5'], permissions: ['clipboard-read', 'clipboard-write'] };
  // Aparelho 1 (ex.: o site), com dados
  const ctx1 = await browser.newContext(opcoes); const a = await ctx1.newPage();
  const erros=[]; a.on('pageerror', e=>erros.push(e.message));
  await a.goto('http://localhost:4173/');
  await a.evaluate(()=>{ localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false }));
    localStorage.setItem('jogos-festa:jogadores', JSON.stringify([{nome:'Ana',emoji:'🦊',cor:'#ef476f'},{nome:'Bia',emoji:'🐼',cor:'#118ab2'},{nome:'Caio',emoji:'🐸',cor:'#06d6a0'}]));
    localStorage.setItem('jogos-festa:impostor:placar', JSON.stringify({Ana:5,Bia:2}));
    localStorage.setItem('jogos-festa:categorias-personalizadas', JSON.stringify([{id:'minha-x',nome:'Família',icone:'⭐',palavras:[{palavra:'Vovó'},{palavra:'Tio'},{palavra:'Prima'},{palavra:'Sítio'},{palavra:'Rex'}]}])); });
  await a.reload(); await a.click('[aria-label="Ajustes"]');
  await a.screenshot({ path: S+'bk1-ajustes.png', fullPage: true });
  await a.click('text=Copiar backup');
  await a.waitForSelector('text=Backup copiado!', { timeout: 3000 }).catch(()=>{});
  ok(await a.locator('text=Backup copiado!').isVisible(), 'aparelho 1: backup copiado');
  const backup = await a.evaluate(()=>navigator.clipboard.readText());
  ok(backup.includes('jogos-de-festa-backup') && backup.includes('Família'), `o texto do backup tem tudo (${backup.length} letras)`);

  // Aparelho 2 (ex.: o app), vazio
  const ctx2 = await browser.newContext(opcoes); const c = await ctx2.newPage();
  c.on('pageerror', e=>erros.push(e.message));
  await c.goto('http://localhost:4173/');
  ok(await c.locator('text=Primeiro, cadastre quem vai jogar').isVisible(), 'aparelho 2 começa vazio');
  await c.click('[aria-label="Ajustes"]'); await c.click('text=Restaurar backup');
  await c.fill('[aria-label="Texto do backup"]', 'texto qualquer'); await c.click('text=Conferir backup');
  ok(await c.locator('text=não é um backup').isVisible(), 'texto errado: avisa que não é backup');
  await c.fill('[aria-label="Texto do backup"]', backup); await c.click('text=Conferir backup');
  ok(await c.locator('text=Backup com 3 jogadores').isVisible(), 'confirmação mostra "Backup com 3 jogadores"');
  await c.screenshot({ path: S+'bk2-confirmar.png' });
  await c.click('text=Sim, restaurar'); await c.waitForLoadState('load'); await c.waitForTimeout(1000);
  ok(await c.locator('text=3 jogadores').isVisible(), 'aparelho 2: jogadores restaurados');
  await c.click('.cartao-mini:has-text("Impostor")');
  await c.waitForSelector('button.opcao:has-text("Família")', { timeout: 4000 }).catch(()=>{});
  ok(await c.locator('button.opcao:has-text("Família")').isVisible(), 'aparelho 2: categoria personalizada restaurada');
  await c.click('text=Placar, histórico e destaques');
  ok((await c.locator('ol.lista').innerText()).includes('5 pts'), 'aparelho 2: placar restaurado (Ana 5)');

  // Apagar tudo
  await c.goto('http://localhost:4173/'); await c.click('[aria-label="Ajustes"]');
  await c.click('text=Apagar todos os dados'); await c.click('text=Sim, apagar tudo');
  await c.waitForLoadState('load'); await c.waitForTimeout(1000);
  ok(await c.locator('text=Primeiro, cadastre quem vai jogar').isVisible(), 'apagar tudo: app volta a ficar vazio');
  expect(erros, 'erros na página').toEqual([]);

});
