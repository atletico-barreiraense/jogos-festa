// ============================================================
// Duas perguntas diferentes sobre a tela:
//  - useTelona():          é GRANDE? (tablet, dobrável aberto, monitor, DeX, TV) -> muda só o desenho das telas
//  - useTelaDeTodos():     a turma inteira VÊ? (monitor, DeX, TV) -> avisa dos segredos, ninguém passa o aparelho
// Um dobrável aberto ou um tablet é grande, mas vai de mão em mão como qualquer celular.
// A medida da telona está também no global.css, na parte "Telas grandes".
// ============================================================
import { useSyncExternalStore } from 'react';
import { ehAppNativo } from './nativo';
import { useSegundaTela } from './segundaTela';

export const CONSULTA_TELONA = '(min-width: 700px) and (min-height: 480px)';
/** Usa-se com o dedo: está na mão de alguém (TV, DeX e computador usam mouse, teclado ou controle). */
const CONSULTA_NA_MAO = '(pointer: coarse)';

function useConsulta(texto: string): boolean {
  const consulta = () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(texto) : null);
  return useSyncExternalStore(
    (avisar) => {
      const c = consulta();
      c?.addEventListener('change', avisar);
      return () => c?.removeEventListener('change', avisar);
    },
    () => consulta()?.matches ?? false,
    () => false,
  );
}

/** true enquanto o app está numa tela grande (muda sozinho se a janela mudar de tamanho). */
export const useTelona = (): boolean => useConsulta(CONSULTA_TELONA);

/** 📺 true quando o jogo está numa tela que todo mundo vê. No app Android, quem sabe é o próprio Android. */
export function useTelaDeTodos(): boolean {
  const grande = useTelona();
  const naMao = useConsulta(CONSULTA_NA_MAO);
  const { appNaTv } = useSegundaTela();
  return grande && (ehAppNativo ? appNaTv : !naMao);
}
