// Tipos do Telefone sem fio desenhado.

/** Cada passo da corrente é uma frase (escrita) ou um desenho. */
export type Passo = { autor: string; tipo: 'frase' | 'desenho'; conteudo: string }; // desenho: imagem (data URL)

export type Corrente = { passos: Passo[] };

export type ConfigTelefone = {
  rodadas: number;        // quantas correntes (cada uma começa com uma pessoa diferente)
  tempoDesenho: number;   // segundos para desenhar (0 = livre)
};
