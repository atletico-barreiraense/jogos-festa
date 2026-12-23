// ============================================================
// Botão "voltar" do celular (Android) e do navegador.
//
// Como funciona: quando alguma tela quer cuidar do "voltar", colocamos
// uma entrada extra no histórico do navegador. Ao apertar voltar, o
// navegador remove essa entrada (evento "popstate"); aí chamamos a
// função da tela e colocamos a entrada de volta.
// Na tela inicial ninguém cuida do voltar, então ele sai do app normalmente.
// ============================================================
import { useEffect, useRef } from 'react';

const pilha: Array<() => void> = []; // a última função registrada é a da tela atual
let armado = false;        // existe a entrada extra no histórico?
let ignorarProximo = false; // o próximo "popstate" fomos nós que causamos

function armar() {
  if (!armado) {
    history.pushState({ jogosFesta: true }, '');
    armado = true;
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    armado = false;
    if (ignorarProximo) {
      ignorarProximo = false;
      if (pilha.length > 0) armar();
      return;
    }
    const tratar = pilha[pilha.length - 1];
    if (tratar) {
      armar();
      tratar();
    }
  });
}

/** Volta por outro caminho (tecla Esc). Na tela inicial, ninguém cuida do voltar e nada acontece. */
export function voltarAgora() {
  if (armado && pilha.length > 0) history.back();
}

/**
 * Faz o botão voltar chamar "aoVoltar" enquanto a tela estiver aberta.
 * Passe null para não tratar o voltar.
 */
export function useVoltar(aoVoltar: (() => void) | null) {
  const ref = useRef(aoVoltar);
  ref.current = aoVoltar;
  const ativo = aoVoltar !== null;

  useEffect(() => {
    if (!ativo) return;
    const tratar = () => ref.current?.();
    pilha.push(tratar);
    armar();
    return () => {
      pilha.splice(pilha.indexOf(tratar), 1);
      // Se nenhuma tela cuida mais do voltar, tira a entrada extra
      // (espera um instante: talvez a próxima tela registre logo em seguida).
      setTimeout(() => {
        if (pilha.length === 0 && armado) {
          armado = false;
          ignorarProximo = true;
          history.back();
        }
      }, 50);
    };
  }, [ativo]);
}
