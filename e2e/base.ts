// ============================================================
// Base de todos os testes no navegador. Use: import { test, expect } from './base';
// Fecha as janelas no fim de cada teste. Sem isso, elas continuavam abertas, com
// animações e cronômetros rodando, e deixavam os testes seguintes lentos (e falhando).
// ============================================================
import { test as original } from '@playwright/test';

export * from '@playwright/test';

export const test = original.extend<{ fecharJanelas: void }>({
  fecharJanelas: [async ({ browser }, use) => {
    await use();
    await Promise.all(browser.contexts().map((c) => c.close()));
  }, { auto: true }],
});
