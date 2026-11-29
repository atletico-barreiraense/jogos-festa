import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// Configuração do Vite: o plugin do React entende os arquivos .tsx.
// "base: './'" usa caminhos relativos, o que ajuda quando o app for
// empacotado como app Android com o Capacitor.
export default defineConfig({
  base: './',
  plugins: [
    react(),

    // PWA: deixa o app instalável e funcionando sem internet.
    VitePWA({
      // Quando sair uma versão nova, o app se atualiza sozinho.
      registerType: 'autoUpdate',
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
        theme_color: '#7b2ff7',
        background_color: '#7b2ff7',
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
        globIgnores: ['**/*hebrew*'],
      },
    }),
  ],
});
