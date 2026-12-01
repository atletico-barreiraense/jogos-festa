// Teste automático: Telefone sem fio desenhado
// Roda com: npm run test:e2e
import { test, expect, devices, type Page, type Locator } from '@playwright/test';

const ok = (condicao: unknown, mensagem: string) => expect.soft(Boolean(condicao), mensagem).toBe(true);
const aparece = (l: Locator, ms = 5000) => l.waitFor({ timeout: ms }).then(() => true, () => false);

/** Desenha um rabisco no quadro, como um dedo arrastando. */
async function rabiscar(p: Page, deslocamento = 0) {
  const box = (await p.locator('.quadro-tela').boundingBox())!;
  await p.mouse.move(box.x + box.width * 0.2, box.y + box.height * (0.3 + deslocamento));
  await p.mouse.down();
  for (let i = 1; i <= 12; i++) {
    await p.mouse.move(box.x + box.width * (0.2 + i * 0.05), box.y + box.height * (0.3 + deslocamento + Math.sin(i / 2) * 0.1));
  }
  await p.mouse.up();
}

/** Quantos pixels do quadro não são brancos (para saber se o desenho apareceu). */
const pixelsPintados = (p: Page) => p.locator('.quadro-tela').evaluate((c: HTMLCanvasElement) => {
  const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
  let n = 0;
  for (let i = 0; i < d.length; i += 4) if (d[i] < 200 || d[i + 1] < 200 || d[i + 2] < 200) n++;
  return n;
});

test('Telefone sem fio: escrever, desenhar, adivinhar e revelar a corrente', async ({ browser }) => {
  const S = test.info().outputPath('') + '/';
  const p = await browser.newPage({ ...devices['Pixel 5'] });
  const errs: string[] = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:4173/');
  const J = ['Ana', 'Bia', 'Caio', 'Duda'];
  await p.evaluate((J) => {
    localStorage.clear(); localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false }));
    localStorage.setItem('jogos-festa:jogadores', JSON.stringify(J));
    localStorage.setItem('jogos-festa:telefone:config', JSON.stringify({ rodadas: 1, tempoDesenho: 0 }));
  }, J);
  await p.reload();
  await p.click('.cartao-mini:has-text("Telefone sem fio")');
  ok(await aparece(p.locator('text=cada corrente tem 4 passos (2 desenhos)')), 'configuração explica o tamanho da corrente');
  await p.click('button:has-text("Começar")');

  // 1. Quem começa: sorteia uma frase
  await p.click('button:has-text(", começar")');
  await p.click('button:has-text("Sortear uma frase")');
  const frase = await p.locator('input.campo').inputValue();
  ok(frase.length > 5, 'sortear preenche uma frase: ' + frase);
  await p.click('button:has-text("Pronto, passar")');

  // 2. Desenhar a frase
  ok(await aparece(p.locator('.cartao:has-text("Sua vez de DESENHAR")')), 'passe o celular avisa que é para desenhar');
  await p.click('button:has-text(", começar")');
  ok((await p.locator('.frase-desenhar strong').innerText()).trim() === frase, 'quem desenha vê só a frase');
  ok(await p.locator('button:has-text("Pronto, passar")').isDisabled(), 'sem desenho, não dá para passar');
  await rabiscar(p);
  const depoisDe1 = await pixelsPintados(p);
  ok(depoisDe1 > 200, `o traço aparece no quadro (${depoisDe1} pixels)`);
  await p.click('.tinta[aria-label="Cor #e11d48"]');
  await rabiscar(p, 0.3);
  const depoisDe2 = await pixelsPintados(p);
  await p.click('button[aria-label="Desfazer"]');
  const depoisDesfazer = await pixelsPintados(p);
  ok(depoisDe2 > depoisDe1 && Math.abs(depoisDesfazer - depoisDe1) < depoisDe1 * 0.2, `desfazer apaga o último traço (${depoisDe1} → ${depoisDe2} → ${depoisDesfazer})`);
  await p.screenshot({ path: S + 'tel1-desenho.png' });
  await p.click('button:has-text("Pronto, passar")');

  // 3. Adivinhar o desenho
  ok(await aparece(p.locator('.cartao:has-text("ADIVINHAR")')), 'passe o celular avisa que é para adivinhar');
  await p.click('button:has-text(", começar")');
  ok(await p.locator('img.desenho-img').getAttribute('src').then((s) => s?.startsWith('data:image/jpeg')), 'quem adivinha vê o desenho');
  ok(!(await p.locator(`text=${frase}`).count()), 'quem adivinha NÃO vê a frase');
  await p.fill('input.campo', 'um gato voador');
  await p.screenshot({ path: S + 'tel2-palpite.png' });
  await p.click('button:has-text("Enviar palpite")');

  // 4. Desenhar o palpite
  await p.click('button:has-text(", começar")');
  ok((await p.locator('.frase-desenhar strong').innerText()).trim() === 'um gato voador', 'o próximo desenha o palpite');
  await rabiscar(p, 0.1);
  await p.click('button:has-text("Pronto, passar")');

  // Revelação
  ok(await aparece(p.locator('text=A corrente')), 'depois de todos, vem a revelação');
  ok(await p.locator('.item-corrente').count() === 1, 'a revelação começa só com o primeiro passo');
  for (let i = 0; i < 3; i++) await p.click('button:has-text("Ver o próximo")');
  ok(await p.locator('.item-corrente').count() === 4, 'mostra os 4 passos');
  ok(await p.locator('.item-corrente img.desenho-img').count() === 2, 'com os 2 desenhos');
  ok(await p.locator(`.item-frase:has-text("${frase}")`).isVisible(), 'mostra a frase do começo');
  ok(await p.locator('text=Começou como').isVisible(), 'resumo de como começou');
  await p.screenshot({ path: S + 'tel3-revelacao.png', fullPage: true });
  await p.click('button:has-text("Terminar")');
  ok(await aparece(p.locator('text=virou “um gato voador”')), 'fim mostra como a frase terminou');
  expect(errs, 'erros na página').toEqual([]);

  // ---------- O tempo de desenhar acaba: o desenho vai do jeito que estiver ----------
  await p.evaluate(() => localStorage.setItem('jogos-festa:telefone:config', JSON.stringify({ rodadas: 1, tempoDesenho: 3 })));
  await p.reload();
  await p.click('.cartao-mini:has-text("Telefone sem fio")');
  await p.click('button:has-text("Começar")');
  await p.click('button:has-text(", começar")');
  await p.fill('input.campo', 'uma pizza no espaço');
  await p.click('button:has-text("Pronto, passar")');
  await p.click('button:has-text(", começar")');
  ok(await aparece(p.locator('.tempo-desenho')), 'mostra o cronômetro do desenho');
  ok(await aparece(p.locator('.cartao:has-text("ADIVINHAR")'), 8000), 'quando o tempo acaba, passa sozinho para o próximo');
  expect(errs, 'erros na página').toEqual([]);
});
