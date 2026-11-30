import type { ComponentType } from 'react';

// O que toda brincadeira recebe do app quando começa.
export type PropsDoJogo = {
  jogadores: string[];   // nomes cadastrados
  aoSair: () => void;    // chamar para voltar ao menu
};

// A "ficha" de cada brincadeira que aparece no menu.
export type FichaDoJogo = {
  id: string;
  nome: string;
  icone: string;          // um emoji
  descricao: string;
  minJogadores: number;
  Componente: ComponentType<PropsDoJogo>;
  /** Chamado quando um jogador muda de nome, para o jogo atualizar placar/histórico. */
  aoRenomearJogador?: (antigo: string, novo: string) => void;
};
