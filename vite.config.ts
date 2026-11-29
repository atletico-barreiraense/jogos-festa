import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Configuração do Vite: o plugin do React entende os arquivos .tsx.
// "base: './'" usa caminhos relativos, o que ajuda quando o app virar
// PWA ou for empacotado como app Android com o Capacitor.
export default defineConfig({
  plugins: [react()],
  base: './',
});
