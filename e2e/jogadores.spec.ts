// Teste automático: Jogadores: lista antiga, avatares, editar, organizar e histórico
// Roda com: npm run test:e2e
import { test, expect, devices } from '@playwright/test';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);


test('Jogadores: lista antiga, avatares, editar, organizar e histórico', async ({ browser }) => {
  const S = test.info().outputPath('') + '/';

  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs=[]; p.on('pageerror', e=>errs.push(e.message)); p.on('console', m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.goto('http://localhost:4173/');
  // Simula o celular com dados da versão antiga
  await p.evaluate(()=>{localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false }));
    localStorage.setItem('jogos-festa:jogadores', JSON.stringify(['Ana','Bia','Caio','Duda']));
    localStorage.setItem('jogos-festa:impostor:placar', JSON.stringify({Ana:3,Bia:1}));});
  await p.reload(); await p.waitForTimeout(400);
  ok(await p.locator('text=Jogadores (4)').isVisible(), 'lista antiga convertida (4 jogadores)');
  await p.click('text=Jogadores (4)');
  ok(await p.locator('.lista .avatar').count()===4, 'cada jogador ganhou avatar');
  // adicionar
  await p.fill('input', 'Edu'); await p.keyboard.press('Enter');
  await p.screenshot({ path: S+'j1-lista.png' });
  // editar Ana -> Aninha, emoji 🚀
  await p.click('.lista li:has-text("Ana")');
  await p.screenshot({ path: S+'j2-editar.png' });
  await p.fill('.janela input', 'Aninha');
  await p.click('.janela .grade button:text-is("🚀")');
  await p.click('text=Salvar');
  ok(await p.locator('.lista li:has-text("Aninha")').count()===1, 'renomear Ana → Aninha');
  // nome repetido
  await p.click('.lista li:has-text("Bia")'); await p.fill('.janela input', 'caio');
  ok(await p.locator('.janela button:has-text("Salvar")').isDisabled(), 'não deixa salvar nome repetido');
  await p.click('.sobreposicao', { position: { x: 5, y: 5 } });
  // reordenar: Edu para cima
  await p.click('text=Organizar');
  await p.click('[aria-label="Subir Edu"]');
  const ordem = await p.locator('.lista .nome').allInnerTexts();
  ok(ordem.join(',')==='Aninha,Bia,Caio,Edu,Duda', 'reordenar: '+ordem.join(','));
  await p.screenshot({ path: S+'j3-organizar.png' });
  await p.click('text=Pronto'); await p.click('text=Pronto');
  // placar migrou com o nome
  await p.click('text=Impostor'); await p.screenshot({ path: S+'k1-config.png' }); await p.click('text=Placar, histórico e destaques');
  const placarTxt = (await p.locator('ol.lista').innerText()).replace(/\n/g,' ');
  ok(/Aninha\s+3 pts/.test(placarTxt), 'pontos foram junto com o nome novo: '+placarTxt);
  await p.click('text=Destaques');
  ok(await p.locator('text=Os destaques aparecem').isVisible(), 'destaques vazios antes de jogar');
  await p.click('[aria-label="Voltar"]');

  // Jogar uma partida
  const J = await p.evaluate(()=>JSON.parse(localStorage.getItem('jogos-festa:jogadores')).map(j=>j.nome));
  await p.click('text=Sortear e começar');
  let imp;
  for (const n of J) {
    const box = await p.locator('.carta').boundingBox();
    await p.mouse.move(box.x+box.width/2, box.y+box.height/2); await p.mouse.down(); await p.waitForTimeout(450);
    if ((await p.locator('.carta-verso:not(.carta-fantasma)').innerText()).includes('IMPOSTOR')) imp=n;
    if (n===J[0]) await p.screenshot({ path: S+'j4-revelar.png' });
    await p.mouse.up(); await p.waitForTimeout(450);
    await p.click('text=/Já vi|Todos viram/');
  }
  await p.screenshot({ path: S+'j5-falas.png' });
  await p.click('text=Pular para a votação');
  const outro = J.find(n=>n!==imp);
  for (const n of J) {
    await p.click('text=votar');
    if (n===J[0]) await p.screenshot({ path: S+'j6-votar.png' });
    await p.click(`button.opcao:has-text("${n===imp?outro:imp}")`); await p.click('text=Confirmar voto');
  }
  await p.click('text=é o impostor?');
  await p.waitForSelector('text=Última chance', { timeout: 4000 });
  await p.click('text=Errou'); await p.waitForTimeout(600);
  await p.screenshot({ path: S+'k2-final.png', fullPage: true });
  await p.click('text=Ver histórico e destaques');
  ok(await p.locator('.abas').isVisible(), 'botão do fim da partida abre o placar');
  await p.click('text=Histórico');
  ok(await p.locator('text=Grupo venceu').isVisible(), 'partida aparece no histórico');
  await p.screenshot({ path: S+'j7-historico.png' });
  await p.click('text=Destaques');
  ok(await p.locator('text=Melhor detetive').isVisible(), 'destaque "Melhor detetive" aparece');
  await p.screenshot({ path: S+'j8-destaques.png' });
  expect(errs, 'erros na página').toEqual([]);

});
