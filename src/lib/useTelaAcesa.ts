import { useEffect } from 'react';

// Impede a tela do celular de apagar sozinha enquanto "ativo" for true.
// Usa a Wake Lock API; se o navegador não tiver, simplesmente não faz nada.
type Trava = { release: () => Promise<void> };

export function useTelaAcesa(ativo: boolean) {
  useEffect(() => {
    if (!ativo || !('wakeLock' in navigator)) return;
    let trava: Trava | null = null;
    let cancelado = false;

    const pedir = async () => {
      try {
        const t = await (navigator as Navigator & { wakeLock: { request: (tipo: 'screen') => Promise<Trava> } }).wakeLock.request('screen');
        if (cancelado) void t.release();
        else trava = t;
      } catch {
        /* sem permissão ou bateria fraca: tudo bem */
      }
    };

    // Ao sair e voltar para o app, o navegador solta a trava: pedimos de novo.
    const aoVoltarParaApp = () => document.visibilityState === 'visible' && pedir();

    void pedir();
    document.addEventListener('visibilitychange', aoVoltarParaApp);
    return () => {
      cancelado = true;
      document.removeEventListener('visibilitychange', aoVoltarParaApp);
      void trava?.release();
    };
  }, [ativo]);
}
