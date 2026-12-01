// Tipos do Stop relâmpago.

export type Categoria = { icone: string; nome: string };

export type ConfigStop = {
  tempo: number;        // segundos por resposta
  vidas: number;
  acelerar: boolean;    // cada letra nova tira 1 segundo (mínimo 3)
  dificeis: boolean;    // inclui as letras difíceis
};

export type PlacarStop = Record<string, number>; // vitórias por pessoa
