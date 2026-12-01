// Os "formatos" dos dados do Pensando igual.

export type ConfigPensando = { rodadas: number };

export type Resposta = { autor: string; texto: string };

/** Respostas que contam como iguais. */
export type Grupo = { textos: string[]; autores: string[] };

/** Os números de cada pessoa na partida. */
export type Ficha = { pontos: number; combinou: number; sozinho: number };

export type PlacarPensando = Record<string, number>; // vitórias por pessoa
