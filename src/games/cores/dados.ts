import { carregar, salvar } from '../../lib/storage';
import { renomearPlacar } from './logic';
import type { PlacarCores } from './types';

// Quando um jogador muda de nome, o placar do Ordem das cores acompanha.
export function renomearNoCores(antigo: string, novo: string) {
  salvar('cores:placar', renomearPlacar(carregar<PlacarCores>('cores:placar', {}), antigo, novo));
}
