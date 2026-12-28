// Teste automático: Sem internet: todas as brincadeiras abrem
// Roda com: npm run test:e2e
import { test, expect, devices } from './base';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);


test('Sem internet: todas as brincadeiras abrem', async ({ browser }) => {
  const S = test.info().outputPath('') + '/';

  const ctx = await browser.newContext({ ...devices['Pixel 5'] });
  const p = await ctx.newPage();
  await p.goto('http://localhost:4173/');
  await p.evaluate(async()=>{ await navigator.serviceWorker.ready; localStorage.setItem('jogos-festa:jogadores', JSON.stringify(['Ana','Bia','Caio','Duda','Edu'])); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false })); });
  await p.reload(); await p.waitForTimeout(1500);
  await ctx.setOffline(true);
  await p.reload(); await p.waitForTimeout(800);
  for (const jogo of ['Impostor','Batata quente','Quem sou eu?','Mímica','Palavras proibidas','Quem é mais provável','Verdade ou desafio','Cidade dorme','Telefone sem fio','Termômetro','Quiz','Mais ou menos','Stop relâmpago','Enigma de emojis','Quem disse?','Pensando igual','Voz ao contrário','Ordem das cores']) {
    await p.click(`.cartao-mini:has-text("${jogo}")`);
    const abriu = await p.waitForSelector('.rodape-fixo', { timeout: 4000 }).then(()=>true).catch(()=>false);
    ok(abriu, `sem internet: ${jogo} abre`);
    await p.click('[aria-label="Voltar"]'); await p.waitForTimeout(300);
  }

});
