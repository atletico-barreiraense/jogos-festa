// Os "formatos" dos dados do Quem sou eu?

export type ConfigQuemSou = {
  categorias: string[];  // ids das categorias escolhidas (pode ter várias)
  tempo: number;         // segundos por vez
  rodadas: number;       // quantas vezes cada um joga
  modo: 'cada' | 'times'; // cada um por si, ou em times (só o time dá as dicas)
};

import type { Carta } from '../../lib/baralho';
import type { JogadaTesta } from '../../components/NaTesta';
export type { Carta };

// O que aconteceu com cada carta numa vez
export type Jogada = JogadaTesta<Carta>;

// Total de acertos de cada jogador na partida
export type Totais = Record<string, number>;

// Placar: quantas partidas cada um venceu
export type PlacarQuemSou = Record<string, number>;
