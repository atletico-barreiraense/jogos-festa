// ============================================================
// Ponte com o app Android (Capacitor).
// No site, nada disto é usado; no app, o jogo ganha acesso à resposta
// tátil do sistema e a "manter a tela acesa".
// O lado Android fica em android/app/src/main/java/.../TatilPlugin.java
// ============================================================
import { Capacitor, registerPlugin } from '@capacitor/core';

/** true quando o jogo está rodando dentro do app Android (e não no navegador). */
export const ehAppNativo = Capacitor.isNativePlatform();

// Efeitos da resposta tátil do Android, do mais leve ao mais forte
export type EfeitoTatil = 'tick' | 'tap' | 'tecla' | 'forte' | 'confirmar' | 'rejeitar';
export type PassoTatil = { efeito: EfeitoTatil; espera?: number }; // espera = ms depois do passo anterior

interface PluginTatil {
  tocar(opcoes: { passos: PassoTatil[] }): Promise<void>;
  telaAcesa(opcoes: { ligar: boolean }): Promise<void>;
}

export const Tatil = registerPlugin<PluginTatil>('Tatil');
