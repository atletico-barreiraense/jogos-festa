// Os "formatos" dos dados do jogo do Impostor.
import type { Categoria, Palavra } from '../../data/palavras';

export type TipoDica = 'nenhuma' | 'categoria' | 'palavra';

// O que é escolhido na tela de configuração.
export type Config = {
  numImpostores: number;
  categoriaId: string;   // id de uma categoria ou 'aleatoria'
  dica: TipoDica;
  tempoFala: number;     // segundos por fala; 0 = sem cronômetro
};

// Tudo o que foi sorteado para uma partida.
export type Partida = {
  jogadores: string[];
  impostores: string[];
  categoria: Categoria;
  palavra: Palavra;
  ordemFala: string[];   // quem fala primeiro, segundo...
};

// Votos: quem votou -> em quem votou.
export type Votos = Record<string, string>;

// Resultado final da votação.
export type Resultado = {
  votos: Votos;
  acusado: string | null;   // null = empate sem decisão
};

// Placar acumulado: nome -> pontos.
export type Placar = Record<string, number>;

// O que foi decidido no fim da partida.
export type Decisao = {
  impostorAcertou: boolean;  // impostor pego adivinhou a palavra?
  ganhos: Placar;            // pontos ganhos nesta partida
};
