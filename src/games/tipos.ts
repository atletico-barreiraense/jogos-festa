import type { ComponentType, LazyExoticComponent } from 'react';

// O que toda brincadeira recebe do app quando começa.
export type PropsDoJogo = {
  jogadores: string[];   // nomes cadastrados
  aoSair: () => void;    // chamar para voltar ao menu
};

/** Grupos para os filtros da tela inicial. */
export type GrupoDoJogo = 'rapida' | 'times' | 'segredo' | 'raciocinio' | 'rir';

// A "ficha" de cada brincadeira que aparece no menu.
export type FichaDoJogo = {
  id: string;
  nome: string;
  icone: string;          // um emoji
  descricao: string;
  minJogadores: number;
  /** Uma etiqueta curta para o menu (ex.: "👥 times", "📱 sensor"). */
  etiqueta?: string;
  /** Cor de destaque do jogo no menu (o quadradinho do ícone). */
  cor?: string;
  /**
   * 📺 Numa tela grande, todo mundo vê tudo. Esta brincadeira funciona assim?
   *   tv = sim · costas = sim, com quem adivinha de costas para a tela · celular = tem segredo, melhor no celular
   */
  tela: 'tv' | 'costas' | 'celular';
  /** Em quais filtros da tela inicial ela aparece. */
  grupos?: GrupoDoJogo[];
  /** Como jogar, em 3 passos curtos (aparece na primeira vez que a brincadeira é aberta). */
  comoJogar?: [string, string, string];
  Componente: ComponentType<PropsDoJogo> | LazyExoticComponent<ComponentType<PropsDoJogo>>;
  /** Chamado quando um jogador muda de nome, para o jogo atualizar placar/histórico. */
  aoRenomearJogador?: (antigo: string, novo: string) => void;
};
