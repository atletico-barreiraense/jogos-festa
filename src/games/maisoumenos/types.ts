// Tipos do Mais ou menos.

export type Item = { nome: string; emoji: string; valor: number; texto?: string };

/** Um tipo de pergunta ("Qual é mais alto?") com os itens que podem ser comparados. */
export type Tipo = {
  id: string;
  nome: string;
  icone: string;
  pergunta: string;
  unidade: string;
  menorVence?: boolean;      // "o que aconteceu primeiro?": o menor número ganha
  razaoMinima?: number;      // só compara se um for pelo menos X vezes o outro (diferença clara)
  diferencaMinima?: number;  // para anos: pelo menos X anos de diferença
  itens: Item[];
};

export type Dupla = { tipo: string; a: Item; b: Item };

export type ConfigMaisOuMenos = {
  rodadas: number;   // quantas vezes cada pessoa joga
  tempo: number;     // segundos para responder (0 = livre)
  tipos: string[];   // tipos de pergunta que valem
};

export type ResultadoPessoa = { acertos: number; melhorSequencia: number };

export type PlacarMaisOuMenos = { vitorias: Record<string, number>; recorde?: { nome: string; sequencia: number } };
