import { carregar, salvar } from '../../lib/storage';
import { renomearPlacar } from './logic';
import type { PlacarPensando } from './types';

// Quando um jogador muda de nome, o placar do Pensando igual acompanha.
export function renomearNoPensando(antigo: string, novo: string) {
  salvar('pensando:placar', renomearPlacar(carregar<PlacarPensando>('pensando:placar', {}), antigo, novo));
}
