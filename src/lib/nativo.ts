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

type Insets = { topo: number; base: number; esquerda: number; direita: number };

interface PluginTatil {
  tocar(opcoes: { passos: PassoTatil[] }): Promise<void>;
  telaAcesa(opcoes: { ligar: boolean }): Promise<void>;
  obterInsets(): Promise<Insets>;
  telaCheia(opcoes: { ligar: boolean }): Promise<void>;
}

export const Tatil = registerPlugin<PluginTatil>('Tatil');

/**
 * No app, o jogo é desenhado também por baixo das barras do sistema (hora/bateria
 * e navegação). O Android informa a altura delas, e guardamos em variáveis do CSS
 * (--inset-topo, --inset-base…) para nada importante ficar escondido atrás delas.
 */
function definirInsets(topo: number, base: number, esquerda: number, direita: number) {
  const raiz = document.documentElement.style;
  raiz.setProperty('--inset-topo', `${topo}px`);
  raiz.setProperty('--inset-base', `${base}px`);
  raiz.setProperty('--inset-esq', `${esquerda}px`);
  raiz.setProperty('--inset-dir', `${direita}px`);
}

/** Chamado uma vez, ao abrir o app. */
export function iniciarNativo() {
  if (!ehAppNativo) return;
  // O Android chama esta função sempre que as barras mudam
  (window as unknown as { __definirInsets: typeof definirInsets }).__definirInsets = definirInsets;
  // E já pedimos os valores atuais
  void Tatil.obterInsets()
    .then((i) => definirInsets(i.topo, i.base, i.esquerda, i.direita))
    .catch(() => {});
}
