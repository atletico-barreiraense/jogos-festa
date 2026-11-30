// Os "formatos" dos dados do Palavras proibidas.

// Uma carta: a palavra e as 4 palavras que não podem ser ditas
export type CartaProibida = { palavra: string; proibidas: string[] };

export type ConfigProibidas = {
  tempo: number;        // segundos por vez
  rodadas: number;      // quantas vezes cada TIME joga
  pularCusta: boolean;  // pular tira 1 ponto?
};

export type Resultado = 'acertou' | 'pulou' | 'proibida' | 'tempo';

// O que aconteceu com cada carta numa vez
export type JogadaProibida = { carta: CartaProibida; resultado: Resultado };

// Placar: quantas partidas cada JOGADOR venceu (com o time)
export type PlacarProibidas = Record<string, number>;
