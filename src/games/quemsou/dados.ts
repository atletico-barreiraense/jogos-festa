// Acesso direto aos dados salvos do Quem sou eu? (fora das telas).
import { carregar, salvar } from '../../lib/storage';
import { renomearPlacar } from '../impostor/logic';
import type { PlacarQuemSou } from './types';

/** Quando um jogador muda de nome, as vitórias vão junto. */
export function renomearNoQuemSou(antigo: string, novo: string) {
  salvar('quemsou:placar', renomearPlacar(carregar<PlacarQuemSou>('quemsou:placar', {}), antigo, novo));
}
