// Tipos do Termômetro.

export type Escala = { esquerda: string; direita: string };

export type ConfigTermometro = {
  modo: 'juntos' | 'times';
  rodadas: number;       // quantas dicas na partida
  tempo: number;         // segundos para o grupo decidir (0 = livre)
};

/** Uma rodada jogada. Posições vão de 0 (esquerda) a 100 (direita). */
export type Jogada = { escala: Escala; alvo: number; palpite: number; pontos: number; quemDeuDica: string; indiceTime: number };

/** Guardado por perfil: o recorde do modo "todos juntos" para cada número de rodadas. */
export type PlacarTermometro = { recordes: Record<string, number> };
