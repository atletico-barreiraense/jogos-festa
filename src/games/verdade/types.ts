// Os "formatos" dos dados do Verdade ou desafio.

export type Nivel = 'familia' | 'amigos' | 'ousado';
export type Tipo = 'verdade' | 'desafio';

export type ConfigVerdade = {
  nivel: Nivel;      // cada nível inclui os anteriores
  rodadas: number;   // quantas cartas na partida
};

export type Carta = { tipo: Tipo; texto: string; segundos: number | null };

// Placar da partida: pontos (cumpriu) e galinhas (arregou) de cada um
export type PlacarVerdade = Record<string, { pontos: number; galinhas: number }>;
