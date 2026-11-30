// ============================================================
// Testes no navegador (Playwright): abrem o app de verdade num
// navegador e jogam as brincadeiras como uma pessoa jogaria.
// Rodar: npm run test:e2e   (os testes rápidos continuam em: npm test)
// ============================================================
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  timeout: 180_000,          // alguns testes esperam cronômetros de verdade
  fullyParallel: true,       // vários testes ao mesmo tempo
  workers: process.env.CI ? 2 : 4,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    ...devices['Pixel 5'],   // celular Android
    baseURL: 'http://localhost:4173',
    trace: 'off',
  },
  // Gera o app e liga um servidor antes dos testes
  webServer: {
    command: 'npm run build && npx vite preview --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
