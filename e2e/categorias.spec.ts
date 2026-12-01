// Teste automático: Categorias personalizadas
// Roda com: npm run test:e2e
import { test, expect, devices, type Locator } from '@playwright/test';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);
/** Espera até 5 s o elemento aparecer (as brincadeiras carregam aos poucos; o computador de testes pode ser lento). */
const aparece = (l: Locator) => l.waitFor({ timeout: 5000 }).then(() => true, () => false);


test('Categorias personalizadas', async ({ browser }) => {
  const S = test.info().outputPath('') + '/';

  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs=[]; p.on('pageerror', e=>errs.push(e.message)); p.on('console', m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.goto('http://localhost:4173/');
  const J = ['Ana','Bia','Caio','Duda'];
  await p.evaluate((J)=>{ localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false })); localStorage.setItem('jogos-festa:jogadores', JSON.stringify(J)); }, J);
  await p.reload(); await p.click('text=Impostor');
  ok(await aparece(p.locator('button.opcao:has-text("Esportes")')), 'categorias novas aparecem (Esportes)');
  await p.click('text=Minhas categorias');
  await p.click('text=Criar categoria');
  await p.fill('input[placeholder^="Ex.:"]', 'Família');
  await p.click('.grade button:text-is("👨‍👩‍👧")');
  const palavras = [['Vovó Lia','Faz bolo','Vovô Zé'],['Tio Beto','',''],['Prima Duda','','Prima Lu'],['Cachorro Rex','',''],['Sítio','Tem piscina','Chácara']];
  for (const [w, d, par] of palavras) {
    await p.fill('[aria-label="Palavra"]', w);
    if (d) await p.fill('[aria-label="Dica"]', d);
    if (par) await p.fill('[aria-label="Palavra parecida"]', par);
    await p.click('button:text-is("Adicionar")');
    if (w==='Tio Beto') ok(await p.locator('text=Faltam 3 palavras').isVisible(), 'mostra quantas palavras faltam');
  }
  // palavra repetida
  await p.fill('[aria-label="Palavra"]', 'tio beto'); await p.click('button:text-is("Adicionar")');
  ok(await p.locator('text=já está na lista').isVisible(), 'não aceita palavra repetida');
  await p.fill('[aria-label="Palavra"]', '');
  ok(await p.locator('text=Pronta para jogar').isVisible(), 'com 5 palavras: pronta para jogar');
  ok(await p.locator('text=3 pares').isVisible(), 'conta os pares para o modo parecida');
  await p.screenshot({ path: S+'cat1-editor.png', fullPage: true });
  // editar uma palavra tocando nela
  await p.click('.lista li:has-text("Cachorro Rex")');
  await p.fill('[aria-label="Palavra"]', 'Cachorro Thor'); await p.click('button:text-is("Salvar")');
  ok(await p.locator('.lista li:has-text("Cachorro Thor")').count()===1, 'editar palavra tocando nela');
  // voltar pelo botão do celular: fecha o editor, não sai do jogo
  await p.goBack(); await p.waitForTimeout(200);
  ok(await p.locator('text=Minhas categorias').first().isVisible() && await p.locator('.lista li:has-text("Família")').isVisible(), 'voltar do celular fecha o editor');
  await p.screenshot({ path: S+'cat2-lista.png' });
  await p.goBack(); await p.waitForTimeout(200);
  ok(await p.locator('button.opcao:has-text("Família")').isVisible(), 'categoria aparece em "Suas categorias" na configuração');
  await p.click('button.opcao:has-text("Família")');
  await p.screenshot({ path: S+'cat3-config.png', fullPage: true });

  // jogar com ela
  await p.click('text=Sortear e começar');
  const cartas = [];
  for (const n of J) {
    const box = await p.locator('.carta').boundingBox();
    await p.mouse.move(box.x+box.width/2, box.y+box.height/2); await p.mouse.down(); await p.waitForTimeout(400);
    cartas.push((await p.locator('.carta-verso:not(.carta-fantasma)').innerText()).replace(/\n+/g,' | '));
    await p.mouse.up(); await p.waitForTimeout(400); await p.click('text=/Já vi|Todos viram/');
  }
  const nomesFam = ['Vovó Lia','Tio Beto','Prima Duda','Cachorro Thor','Sítio'];
  ok(cartas.some(c => c.includes('Família')) && cartas.filter(c=>!c.includes('IMPOSTOR')).every(c => nomesFam.some(w => c.includes(w))), 'partida usa as palavras da categoria: ' + cartas.find(c=>!c.includes('IMPOSTOR')));
  await p.click('[aria-label="Pausar"]'); await p.click('text=Sair da partida'); await p.click('text=Sim, sair');

  // modo parecida com a categoria personalizada
  await p.click('.escolha:has-text("Palavra parecida")');
  ok(await p.locator('button.opcao:has-text("Família")').isVisible(), 'com 3 pares, aparece no modo parecida');
  await p.click('text=Sortear e começar');
  const palavrasP = [];
  for (const n of J) {
    const box = await p.locator('.carta').boundingBox();
    await p.mouse.move(box.x+box.width/2, box.y+box.height/2); await p.mouse.down(); await p.waitForTimeout(400);
    palavrasP.push((await p.locator('.carta-verso:not(.carta-fantasma)').innerText()).split('\n').filter(Boolean)[1]);
    await p.mouse.up(); await p.waitForTimeout(400); await p.click('text=/Já vi|Todos viram/');
  }
  const pares = [['Vovó Lia','Vovô Zé'],['Prima Duda','Prima Lu'],['Sítio','Chácara']];
  ok(new Set(palavrasP).size===2 && pares.some(par => palavrasP.every(w => par.includes(w))), 'parecida usa os pares escritos: ' + [...new Set(palavrasP)].join(' × '));
  await p.click('[aria-label="Pausar"]'); await p.click('text=Sair da partida'); await p.click('text=Sim, sair');

  // continua salva depois de fechar e abrir
  await p.reload(); await p.click('text=Impostor');
  ok(await aparece(p.locator('button.opcao:has-text("Família")')), 'categoria continua salva depois de reabrir o app');
  // apagar
  await p.click('text=Minhas categorias'); await p.click('.lista li:has-text("Família")');
  await p.click('text=Apagar categoria'); await p.click('text=Sim, apagar');
  await p.click('[aria-label="Voltar"]');
  ok(await p.locator('button.opcao:has-text("Família")').count()===0, 'categoria apagada some da configuração');
  ok(await p.locator('button.opcao.ativa:has-text("Aleatória")').isVisible(), 'apagou a escolhida: volta para Aleatória');
  expect(errs, 'erros na página').toEqual([]);

});
