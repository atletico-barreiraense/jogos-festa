// ============================================================
// Configuração do Capacitor: "embrulha" o app web num app Android.
// - appId: identidade única do app no Android (não mude depois de publicar!)
// - webDir: a pasta com o app pronto (gerada pelo "npm run build")
// ============================================================
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.jogosdefesta.app',
  appName: 'Jogos de Festa',
  webDir: 'dist',
  android: {
    // Cor de fundo enquanto o app abre (evita um "flash" branco)
    backgroundColor: '#120a2e',
  },
};

export default config;
