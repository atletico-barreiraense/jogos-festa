import { carregar, salvar } from '../../lib/storage';
import { renomearPlacar } from './logic';
import type { PlacarQuemDisse } from './types';

// Quando um jogador muda de nome, o placar do Quem disse? acompanha.
export function renomearNoQuemDisse(antigo: string, novo: string) {
  salvar('quemdisse:placar', renomearPlacar(carregar<PlacarQuemDisse>('quemdisse:placar', {}), antigo, novo));
}
