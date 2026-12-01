// Tipos do Enigma de emojis.

export type Enigma = { id: string; categoria: string; emojis: string; resposta: string; dica: string };

export type ConfigEmojis = {
  modo: 'juntos' | 'times';
  rodadas: number;        // quantos enigmas na partida
  tempo: number;          // segundos por enigma (0 = livre)
  categorias: string[];
};

export type Jogada = { enigma: Enigma; pontos: number; indiceTime: number };

export type PlacarEmojis = { recordes: Record<string, number> };
