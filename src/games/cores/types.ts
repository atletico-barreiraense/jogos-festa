// Os "formatos" dos dados do Ordem das cores.

export type IdCor = 'vermelho' | 'amarelo' | 'verde' | 'azul' | 'branco' | 'preto' | 'rosa' | 'laranja' | 'roxo' | 'celeste';

/** cada = cada um na sua vez, com uma ordem só sua · roda = a mesma ordem para todos, uma troca por vez */
export type ModoCores = 'cada' | 'roda';

export type ConfigCores = {
  modo: ModoCores;
  quantas: number;        // garrafas
  tempo: number;          // segundos por pessoa (0 = livre). Só no modo "cada"
  respostaNaTv: boolean;  // a turma vê a resposta na TV. Só no modo "cada"
};

/** O que está acontecendo na mesa. */
export type Mesa = {
  resposta: IdCor[];      // a ordem escondida
  ordem: IdCor[];         // a ordem de quem está jogando
  conferidas: number;     // quantas vezes conferiu
  ultima: { certas: number; ordem: IdCor[] } | null; // a última conferida
  segundos: number;       // tempo gasto
};

export type ResultadoCores = { quem: string; acertou: boolean; certas: number; conferidas: number; segundos: number };

/** Modo em roda: uma troca e quantas ficaram certas. */
export type Jogada = { quem: string; cores: [IdCor, IdCor]; certas: number };

export type PlacarCores = Record<string, number>; // vitórias por pessoa
