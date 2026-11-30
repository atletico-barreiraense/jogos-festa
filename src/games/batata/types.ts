// Os "formatos" dos dados da Batata quente.

// 🤲 passar de mão em mão  |  📱 celular parado na mesa
export type ModoBatata = 'mao' | 'mesa';

// Quanto tempo (secreto) a bomba pode durar
export type DuracaoBatata = 'curta' | 'media' | 'longa';

export type ConfigBatata = {
  modo: ModoBatata;
  duracao: DuracaoBatata;
  vidas: number;   // 1, 2 ou 3
};

// Vidas de cada jogador: nome -> vidas restantes (0 = saiu)
export type Vidas = Record<string, number>;

// Por que a batata "explodiu" na mão de alguém
export type MotivoExplosao = 'tempo' | 'jogou';

// Placar: quantas partidas cada um venceu
export type PlacarBatata = Record<string, number>;
