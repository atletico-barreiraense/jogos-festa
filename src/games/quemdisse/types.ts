// Os "formatos" dos dados do Quem disse?

export type Tema = 'leves' | 'imaginacao' | 'turma';

export type ConfigQuemDisse = {
  rodadas: number;   // 0 = cada pessoa é detetive uma vez
  temas: Tema[];
};

export type Pergunta = { tema: Tema | 'propria' | 'natal'; texto: string };

export type Resposta = { autor: string; texto: string };

/** Uma rodada: a pergunta, o detetive e as respostas (já embaralhadas). */
export type Rodada = {
  pergunta: Pergunta;
  detetive: string;
  respostas: Resposta[];
  palpites: string[];  // palpite do detetive para cada resposta (mesma ordem)
};

/** Os números de cada pessoa na partida. */
export type Ficha = { pontos: number; acertos: number; enganou: number };

export type PlacarQuemDisse = Record<string, number>; // vitórias por pessoa
