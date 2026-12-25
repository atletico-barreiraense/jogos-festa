import { defineConfig } from 'vitest/config'; // igual ao do Vite, mas também aceita a seção "test"
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

// Versão do app (ex.: "0.6.0"): vem do campo "version" do package.json.
// A cada atualização publicada, aumente esse número e anote no CHANGELOG.md.
function versao(): string {
  if (process.env.VERSAO_APP) return process.env.VERSAO_APP;
  return JSON.parse(readFileSync('package.json', 'utf-8')).version;
}

// Código curto do commit do Git (ajuda a saber exatamente qual código está no celular).
function commit(): string {
  try {
    return execSync('git rev-parse --short HEAD').toString().trim();
  } catch {
    return 'dev';
  }
}

// 🔒 Regras de segurança do SITE: o navegador só roda código do próprio jogo e não fala com outros endereços.
// Só entram com SITE=1 (usado ao publicar no GitHub Pages): o app Android coloca um código próprio na página.
const REGRAS_DO_SITE = [
  "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:",
  "font-src 'self' data:", "connect-src 'self'", "worker-src 'self'", "manifest-src 'self'",
  "object-src 'none'", "base-uri 'none'", "form-action 'none'",
].join('; ');
const seguranca = {
  name: 'seguranca-do-site',
  apply: 'build' as const,
  transformIndexHtml: () => (process.env.SITE === '1'
    ? [
      { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: REGRAS_DO_SITE }, injectTo: 'head-prepend' as const },
      { tag: 'meta', attrs: { name: 'referrer', content: 'no-referrer' }, injectTo: 'head-prepend' as const },
    ]
    : []),
};

// Configuração do Vite: o plugin do React entende os arquivos .tsx.
// "base: './'" usa caminhos relativos, o que ajuda quando o app for
// empacotado como app Android com o Capacitor.
export default defineConfig({
  base: './',
  // Testes rápidos (Vitest) ficam em src/. Os testes de navegador (e2e/) rodam com o Playwright.
  test: {
    include: ['src/**/*.test.ts'],
  },
  define: {
    __VERSAO__: JSON.stringify(versao()),
    __DA_PLAY_STORE__: JSON.stringify(process.env.LOJA === 'play'),
    __COMMIT__: JSON.stringify(commit()),
    __DATA_BUILD__: JSON.stringify(new Date().toISOString()),
  },
  plugins: [
    react(),
    seguranca,

    // PWA: deixa o app instalável e funcionando sem internet.
    VitePWA({
      // Versão nova: o app avisa e a pessoa escolhe a hora de atualizar
      // (ver src/lib/atualizacao.ts). Assim nunca recarrega no meio de uma partida.
      registerType: 'prompt',
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],

      // O "manifesto": a carteira de identidade do app para o celular
      // (nome, ícone, cor, se abre em tela cheia...).
      manifest: {
        name: 'Jogos de Festa',
        short_name: 'Jogos de Festa',
        description: 'Brincadeiras para jogar com um celular só, passando de mão em mão.',
        lang: 'pt-BR',
        start_url: './',
        scope: './',
        display: 'standalone',      // abre sem a barra do navegador
        orientation: 'portrait',    // celular em pé
        theme_color: '#120a2e',
        background_color: '#120a2e',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          // "maskable": versão com margem, para o Android recortar em círculo, gota etc.
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },

      // O "service worker" guarda os arquivos do app no celular
      // para ele abrir mesmo sem internet.
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,json,woff2}'],
        // A fonte traz letras hebraicas que não usamos: não precisa guardar.
        globIgnores: ['**/*hebrew*', '**/*cyrillic*', '**/*vietnamese*', '**/*greek*', '**/*italic*'],
      },
    }),
  ],
});
