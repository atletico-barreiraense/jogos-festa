// Os "formatos" dos dados da Mímica.
import type { Carta } from '../../lib/baralho';
export type { Carta };

export type ConfigMimica = {
  categorias: string[];  // ids das categorias escolhidas
  tempo: number;         // segundos por vez
  rodadas: number;       // quantas vezes cada TIME joga
};

// O que aconteceu com cada carta numa vez
export type Jogada = { carta: Carta; acertou: boolean; tempo?: boolean };

// Pontos de cada time (pela posição do time: 0, 1, 2…)
export type PontosTimes = number[];

// Placar: quantas partidas cada JOGADOR venceu (com o time)
export type PlacarMimica = Record<string, number>;
