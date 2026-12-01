// Teste automático: Termômetro
// Roda com: npm run test:e2e
import { test, expect, devices, type Page, type Locator } from '@playwright/test';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);
const aparece = (l: Locator, ms = 5000) => l.waitFor({ timeout: ms }).then(() => true, () => false);

/** Arrasta o ponteiro do medidor até a posição "valor" (0 a 100), como um dedo. */
async function arrastarPara(p: Page, valor: number) {
  await p.waitForTimeout(700); // espera a tela terminar de entrar (a animação mexe na posição)
  const box = (await p.locator('.medidor.editavel svg').boundingBox())!;
  const esc = box.width / 320;
  const cx = box.x + 160 * esc, cy = box.y + 168 * (box.height / 186), r = 138 * esc;
  const ponto = (v: number) => { const a = Math.PI - (v / 100) * Math.PI; return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; };
  const [x0, y0] = ponto(50);
  const [x1, y1] = ponto(valor);
  await p.mouse.move(x0, y0);
  await p.mouse.down();
  for (let i = 1; i <= 6; i++) await p.mouse.move(x0 + ((x1 - x0) * i) / 6, y0 + ((y1 - y0) * i) / 6);
  await p.mouse.up();
}

test('Termômetro: dica, ponteiro, pontos, recorde e times', async ({ browser }) => {
  const S = test.info().outputPath('') + '/';
  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs: string[] = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:4173/');
  await p.evaluate(() => {
    localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false }));
    localStorage.setItem('jogos-festa:jogadores', JSON.stringify(['Ana', 'Bia', 'Caio', 'Duda']));
    localStorage.setItem('jogos-festa:termometro:config', JSON.stringify({ modo: 'juntos', rodadas: 2, tempo: 0 }));
  });
  await p.reload();
  await p.click('.cartao-mini:has-text("Termômetro")');
  ok(await aparece(p.locator('.medidor svg')), 'configuração mostra um medidor de exemplo');
  await p.screenshot({ path: S + 'term1-config.png', fullPage: true });
  await p.click('button:has-text("Começar")');

  // ---------- Dica 1: quem dá a dica vê o alvo; o grupo acerta na mosca ----------
  await p.click('button:has-text(", ver o alvo")');
  ok(await aparece(p.locator('.medidor .faixas')), 'quem dá a dica vê as faixas do alvo');
  const rotulo1 = await p.locator('.medidor-rotulos').innerText();
  await p.click('button:has-text("Trocar")');
  const rotulo2 = await p.locator('.medidor-rotulos').innerText();
  ok(rotulo1 !== rotulo2, 'trocar escala sorteia outra');
  ok(await p.locator('button:has-text("Trocar")').count() === 0, 'só dá para trocar uma vez');
  const alvo1 = Number(await p.locator('.medidor svg').getAttribute('data-alvo'));
  await p.screenshot({ path: S + 'term2-alvo.png' });
  await p.click('button:has-text("Esconder")');

  ok(await aparece(p.locator('.medidor.editavel')), 'o grupo recebe o ponteiro para arrastar');
  ok(await p.locator('.medidor .faixas').count() === 0, 'o grupo NÃO vê o alvo');
  ok(await p.locator('.medidor svg[data-alvo]').count() === 0, 'o alvo não fica escondido na página do grupo');
  await arrastarPara(p, alvo1);
  const ponteiro1 = Number(await p.locator('.medidor svg').getAttribute('aria-valuenow'));
  ok(Math.abs(ponteiro1 - alvo1) <= 2, `ponteiro foi arrastado até o alvo (${ponteiro1} ~ ${alvo1})`);
  await p.screenshot({ path: S + 'term3-palpite.png' });
  await p.click('button:has-text("Confirmar")');
  ok(await aparece(p.locator('text=Na mosca!')), 'na mosca: 4 pontos');
  ok(await p.locator('.pontos-rodada:has-text("+4")').isVisible(), 'mostra +4');
  await p.screenshot({ path: S + 'term4-revelacao.png' });
  await p.click('button:has-text("Próxima dica")');

  // ---------- Dica 2: longe do alvo ----------
  ok(await aparece(p.locator('button:has-text("Sou Bia, ver o alvo")')), 'a vez de dar a dica passa para a próxima pessoa');
  await p.click('button:has-text(", ver o alvo")');
  const alvo2 = Number(await p.locator('.medidor svg').getAttribute('data-alvo'));
  await p.click('button:has-text("Esconder")');
  const longe = alvo2 > 50 ? 0 : 100;
  await arrastarPara(p, longe);
  await p.click('button:has-text("Confirmar")');
  ok(await aparece(p.locator('text=Longe…')), `longe do alvo: 0 pontos (alvo ${alvo2}, palpite ${longe})`);
  await p.click('button:has-text("Ver resultado")');
  ok(await aparece(p.locator('text=4 de 8 pontos')), 'fim mostra o total');
  ok(await p.locator('text=Novo recorde do perfil').isVisible(), 'primeira partida: novo recorde');
  const placar = await p.evaluate(() => JSON.parse(localStorage.getItem('jogos-festa:termometro:placar') ?? '{}'));
  ok(placar.recordes?.['2'] === 4, 'recorde salvo no perfil');

  // ---------- Times ----------
  await p.click('button:has-text("Voltar para a configuração")');
  await p.click('.escolha:has-text("Times")');
  ok(await aparece(p.locator('.cartao-time').first()), 'modo times mostra o editor de times');
  await p.click('button:has-text("Começar")');
  ok(await aparece(p.locator('.faixa-time:has-text("Vez do Time")')), 'mostra de qual time é a vez');
  for (let i = 0; i < 2; i++) {
    await p.click('button:has-text(", ver o alvo")');
    const alvo = Number(await p.locator('.medidor svg').getAttribute('data-alvo'));
    await p.click('button:has-text("Esconder")');
    await arrastarPara(p, alvo);
    await p.click('button:has-text("Confirmar")');
    ok(await aparece(p.locator('text=Na mosca!')), `times: dica ${i + 1} na mosca`);
    await p.click(i === 0 ? 'button:has-text("Próximo: Time")' : 'button:has-text("Ver resultado")');
  }
  ok(await aparece(p.locator('text=Empate')), 'os dois times com 4 pontos: empate');
  expect(errs, 'erros na página').toEqual([]);
});
