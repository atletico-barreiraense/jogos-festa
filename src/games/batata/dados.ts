// Acesso direto aos dados salvos da Batata quente (fora das telas).
import { carregar, salvar } from '../../lib/storage';
import { renomearPlacar } from '../impostor/logic';
import type { PlacarBatata } from './types';

/** Quando um jogador muda de nome, as vitórias vão junto. */
export function renomearNaBatata(antigo: string, novo: string) {
  salvar('batata:placar', renomearPlacar(carregar<PlacarBatata>('batata:placar', {}), antigo, novo));
}
