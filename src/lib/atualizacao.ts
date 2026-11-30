// ============================================================
// Atualização do app (PWA).
// O app fica guardado no celular para funcionar offline. Quando
// publicamos uma versão nova, ela é baixada em segundo plano e o app
// mostra um aviso "Nova versão disponível" na tela inicial. Tocando
// em "Atualizar", a página recarrega já na versão nova.
// (Nunca recarrega sozinho: isso poderia apagar uma partida no meio!)
// ============================================================
import { useEffect, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';

let disponivel = false;
const ouvintes = new Set<(d: boolean) => void>();
let aplicar: ((recarregar?: boolean) => Promise<void>) | null = null;

const MEIA_HORA = 30 * 60 * 1000;

/** Chamado uma vez, ao abrir o app. */
export function iniciarAtualizacao() {
  if (!('serviceWorker' in navigator)) return;
  aplicar = registerSW({
    immediate: true,
    onNeedRefresh() {
      disponivel = true;
      ouvintes.forEach((f) => f(true));
    },
    onRegisteredSW(_url, registro) {
      if (!registro) return;
      const procurar = () => { if (navigator.onLine) void registro.update(); };
      // Procura versão nova de tempos em tempos e sempre que o app volta para a tela
      setInterval(procurar, MEIA_HORA);
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') procurar(); });
    },
  });
}

/** Recarrega o app já na versão nova. */
export function atualizarAgora() {
  void aplicar?.(true);
}

/** Use numa tela: const temVersaoNova = useVersaoNova(); */
export function useVersaoNova(): boolean {
  const [valor, setValor] = useState(disponivel);
  useEffect(() => {
    ouvintes.add(setValor);
    return () => { ouvintes.delete(setValor); };
  }, []);
  return valor;
}

/** Versão e data deste app, para mostrar nos Ajustes. */
export const VERSAO = __VERSAO__;
export const COMMIT = __COMMIT__;
export const DATA_BUILD = __DATA_BUILD__;
