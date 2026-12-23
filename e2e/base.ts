// ============================================================
// Base de todos os testes no navegador. Use: import { test, expect } from './base';
// 1. Fecha as janelas no fim de cada teste. Sem isso, elas continuavam abertas, com
//    animações e cronômetros rodando, e deixavam os testes seguintes lentos (e falhando).
// 2. Ao abrir uma página, espera o app aparecer. Sem isso, um teste rápido demais gravava os
//    jogadores antes de o app terminar de abrir, e o app salvava a lista vazia por cima.
// 3. Antes de recarregar, espera um instante: ao sair de uma tela, o app limpa o histórico
//    50 ms depois (src/lib/voltar.ts), e isso cancelaria a página que está recarregando.
// ============================================================
import { test as original, type BrowserContext, type Page } from '@playwright/test';

export * from '@playwright/test';

const preparadas = new WeakSet<Page>();

function esperarOApp(p: Page): Page {
  if (preparadas.has(p)) return p;
  preparadas.add(p);
  const abrir = p.goto.bind(p), recarregar = p.reload.bind(p);
  p.reload = async (...args) => { await p.waitForTimeout(150); return recarregar(...args); };
  p.goto = async (...args) => {
    if (p.url() !== 'about:blank') await p.waitForTimeout(150);
    const resposta = await abrir(...args);
    await p.locator('#root > *').first().waitFor({ timeout: 10_000 }).catch(() => {});
    // Mais dois quadros: é quando o app grava os dados iniciais
    await p.evaluate(() => new Promise<void>((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok())))).catch(() => {});
    return resposta;
  };
  return p;
}

export const test = original.extend<{ cuidarDasJanelas: void }>({
  cuidarDasJanelas: [async ({ browser }, use) => {
    const novaPagina = browser.newPage, novoContexto = browser.newContext;
    browser.newPage = async (opcoes) => esperarOApp(await novaPagina.call(browser, opcoes));
    browser.newContext = async (opcoes) => {
      const contexto: BrowserContext = await novoContexto.call(browser, opcoes);
      const nova = contexto.newPage.bind(contexto);
      contexto.newPage = async () => esperarOApp(await nova());
      return contexto;
    };
    await use();
    browser.newPage = novaPagina;
    browser.newContext = novoContexto;
    await Promise.all(browser.contexts().map((c) => c.close()));
  }, { auto: true }],
});
