// Teste automático: Impostor: modos (parecida, perguntas) e extras (palhaço, cúmplices, surpresa)
// Roda com: npm run test:e2e
import { test, expect, devices } from '@playwright/test';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);


test('Impostor: modos (parecida, perguntas) e extras (palhaço, cúmplices, surpresa)', async ({ browser }) => {
  const S = test.info().outputPath('') + '/';

  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs=[]; p.on('pageerror', e=>errs.push(e.message)); p.on('console', m=>{ if(m.type()==='error') errs.push(m.text()); });
  // Permite "forçar" os próximos números sorteados: window.__fila = [0, 0.9]
  await p.addInitScript(()=>{ const r=Math.random; Math.random=()=> (window.__fila && window.__fila.length) ? window.__fila.shift() : r(); });
  await p.goto('http://localhost:4173/');

  async function preparar(nomes, config) {
    await p.evaluate(([nomes, config])=>{ localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false }));
      localStorage.setItem('jogos-festa:jogadores', JSON.stringify(nomes));
      localStorage.setItem('jogos-festa:impostor:config', JSON.stringify(config)); }, [nomes, config]);
    await p.reload(); await p.click('text=Impostor');
  }
  // Revela todos e devolve {nome: texto da carta}
  async function revelarTodos(nomes, foto) {
    const cartas = {};
    for (const n of nomes) {
      const box = await p.locator('.carta').boundingBox();
      await p.mouse.move(box.x+box.width/2, box.y+box.height/2); await p.mouse.down(); await p.waitForTimeout(450);
      const verso = p.locator('.carta-verso:not(.carta-fantasma)');
      cartas[n] = (await verso.innerText()).replace(/\n+/g,' | ');
      if (foto && foto.quem(cartas[n])) { await p.screenshot({ path: S+foto.arquivo }); foto.quem = ()=>false; }
      await p.mouse.up(); await p.waitForTimeout(450);
      await p.click('text=/Já vi|Todos viram/');
    }
    return cartas;
  }
  async function votarTodos(nomes, escolha) {
    for (const n of nomes) { await p.click('text=votar'); await p.click(`button.opcao:has-text("${escolha(n)}")`); await p.click('text=Confirmar voto'); }
  }

  // ---------- 1. Palavra parecida + Perguntas ----------
  const J5 = ['Ana','Bia','Caio','Duda','Edu'];
  await preparar(J5, { modo:'parecida', rodadas:'perguntas', categoriaId:'animais' });
  await p.screenshot({ path: S+'m1-config.png', fullPage: true });
  ok(await p.locator('text=Dica para o impostor').count()===0, 'parecida: esconde a opção de dica');
  await p.click('text=Sortear e começar');
  let cartas = await revelarTodos(J5);
  const palavras = Object.values(cartas).map(t=>t.split(' | ')[1]);
  const contagem = palavras.reduce((m,w)=>(m[w]=(m[w]||0)+1,m),{});
  const impP = J5.find((n,i)=>contagem[palavras[i]]===1);
  ok(Object.values(cartas).every(t=>!t.includes('IMPOSTOR')), 'parecida: ninguém vê "Você é o impostor"');
  ok(Object.keys(contagem).length===2 && !!impP, `parecida: só 1 palavra diferente (${impP}: ${palavras[J5.indexOf(impP)]})`);
  ok(await p.locator('span.sutil:text-is("responde")').isVisible(), 'perguntas: mostra quem pergunta e quem responde');
  await p.screenshot({ path: S+'m2-perguntas.png' });
  await p.click('text=Pular para a votação');
  await votarTodos(J5, n => n===impP ? J5.find(x=>x!==impP) : impP);
  await p.click('text=é o impostor?');
  await p.waitForSelector('text=Última chance', { timeout: 4000 });
  ok(await p.locator('text=agora que sabe que era o impostor').isVisible(), 'parecida: texto da última chance adaptado');
  await p.click('text=Errou'); await p.waitForTimeout(500);
  ok(await p.locator('text=A do impostor era').isVisible(), 'parecida: resultado mostra a palavra do impostor');
  await p.screenshot({ path: S+'m3-parecida-final.png', fullPage: true });

  // ---------- 2. Palhaço ----------
  const J6 = ['Ana','Bia','Caio','Duda','Edu','Fer'];
  await preparar(J6, { palhaco:true });
  await p.click('text=Sortear e começar');
  cartas = await revelarTodos(J6, { quem: t=>t.includes('PALHAÇO'), arquivo: 'm4-palhaco.png' });
  const palhaco = J6.find(n=>cartas[n].includes('PALHAÇO'));
  ok(!!palhaco, 'palhaço sorteado: '+palhaco);
  await p.click('text=Pular para a votação');
  await votarTodos(J6, n => n===palhaco ? J6.find(x=>x!==palhaco) : palhaco);
  await p.click('text=é o impostor?'); await p.waitForTimeout(2300);
  ok(await p.locator(`text=${palhaco} era o palhaço e venceu`).isVisible(), 'palhaço votado vence');
  ok(await p.locator(`.aviso:has-text("${palhaco} +3")`).isVisible(), 'palhaço ganha +3');

  // ---------- 3. Cúmplices ----------
  const J7 = ['Ana','Bia','Caio','Duda','Edu','Fer','Gabi'];
  await preparar(J7, { cumplices:true, numImpostores:2 });
  await p.click('text=Sortear e começar');
  cartas = await revelarTodos(J7, { quem: t=>t.includes('parceiro'), arquivo: 'm5-cumplices.png' });
  const imps = J7.filter(n=>cartas[n].includes('IMPOSTOR'));
  ok(imps.length===2 && cartas[imps[0]].includes(imps[1]) && cartas[imps[1]].includes(imps[0]), `cúmplices: ${imps.join(' e ')} veem um ao outro`);
  await p.click('[aria-label="Pausar"]'); await p.click('text=Sair da partida'); await p.click('text=Sim, sair');

  // ---------- 4. Cúmplices e palhaço bloqueados quando não dá ----------
  await preparar(['Ana','Bia','Caio'], {});
  await p.locator('button.mais-opcoes').waitFor({ timeout: 5000 });
  ok((await p.locator('button.mais-opcoes').getAttribute('aria-expanded')) === 'false', 'extras ficam em "Mais opções", recolhido');
  await p.click('button.mais-opcoes');
  ok(await p.locator('button.ajuste:has-text("Palhaço")').isDisabled(), 'palhaço bloqueado com 3 jogadores');
  ok(await p.locator('text=Precisa de 5 jogadores ou mais').first().isVisible(), 'mostra o motivo do bloqueio');

  // ---------- 5. Rodada surpresa "ninguém" (forçada) ----------
  await preparar(J5, { surpresa:true });
  await p.evaluate(()=>{ window.__fila=[0, 0.1]; }); // 0 = acontece; 0.1 = "nenhum"
  await p.click('text=Sortear e começar');
  cartas = await revelarTodos(J5);
  ok(Object.values(cartas).every(t=>!t.includes('IMPOSTOR')), 'surpresa "ninguém": todos receberam a palavra');
  await p.click('text=Pular para a votação');
  await p.click('text=votar');
  ok(await p.locator('button.opcao:has-text("Ninguém é impostor")').isVisible(), 'votação tem "Ninguém é impostor"');
  await p.screenshot({ path: S+'m6-votar-ninguem.png' });
  await p.click('button.opcao:has-text("Ninguém é impostor")'); await p.click('text=Confirmar voto');
  await votarTodos(J5.slice(1), () => 'Ninguém é impostor');
  await p.click('text=Não tem impostor mesmo?'); await p.waitForTimeout(2300);
  ok(await p.locator('text=Acertaram: não tinha impostor').isVisible(), 'surpresa "ninguém": grupo acerta e vence');
  ok(await p.locator('.selo:has-text("Rodada surpresa")').isVisible(), 'selo "Rodada surpresa"');
  await p.screenshot({ path: S+'m7-surpresa-final.png', fullPage: true });

  // ---------- 6. Logo depois de uma surpresa, nunca outra (mesmo forçando) ----------
  await p.evaluate(()=>{ window.__fila=[0, 0.1]; }); // tenta forçar outra surpresa...
  await p.click('text=Jogar de novo');
  // ...mas o intervalo mínimo impede
  cartas = await revelarTodos(J5);
  ok(Object.values(cartas).filter(t=>t.includes('IMPOSTOR')).length===1, 'partida seguinte é normal (1 impostor)');
  await p.click('[aria-label="Pausar"]'); await p.click('text=Sair da partida'); await p.click('text=Sim, sair');

  // ---------- 7. Rodada surpresa "todos" (forçada) ----------
  await preparar(J5, { surpresa:true });
  await p.evaluate(()=>{ window.__fila=[0, 0.9]; });
  await p.click('text=Sortear e começar');
  cartas = await revelarTodos(J5);
  ok(Object.values(cartas).every(t=>t.includes('IMPOSTOR')), 'surpresa "todos": todo mundo é impostor');

  expect(errs, 'erros na página').toEqual([]);

});
