// Os "formatos" dos dados do Voz ao contrário.
import type { Audio } from '../../lib/microfone';

export type ConfigAoContrario = { rodadas: number };

/** Uma imitação: "gravado" é o que a pessoa falou; "desvirado" é o mesmo som ao contrário. */
export type Imitacao = { autor: string; desvirado: Audio };

/** Os sons da rodada. Ficam só na memória (nunca são salvos). */
export type SonsDaRodada = { original: Audio; aoContrario: Audio; imitacoes: Imitacao[] };

/** O que vale lembrar até o fim da partida (sem os sons: isto é salvo para continuar depois). */
export type Marcas = {
  melhor: { autor: string; nota: number; frase: string } | null;
  dificil: { frase: string; media: number } | null;
};

export type PlacarAoContrario = Record<string, number>; // vitórias por pessoa
