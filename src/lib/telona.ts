// ============================================================
// 📺 "Telona": tablet, monitor, Samsung DeX ou TV.
// Um celular nunca entra aqui, nem deitado (deitado, ele é baixinho demais).
// A mesma medida está no global.css, na parte "Telas grandes".
// ============================================================
import { useSyncExternalStore } from 'react';

export const CONSULTA_TELONA = '(min-width: 700px) and (min-height: 480px)';

const consulta = () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(CONSULTA_TELONA) : null);

function assinar(avisar: () => void) {
  const c = consulta();
  c?.addEventListener('change', avisar);
  return () => c?.removeEventListener('change', avisar);
}

/** true enquanto o app está numa tela grande (muda sozinho se a janela mudar de tamanho). */
export const useTelona = (): boolean => useSyncExternalStore(assinar, () => consulta()?.matches ?? false, () => false);
