// Acesso direto aos dados salvos do Stop relâmpago (fora das telas).
import { carregar, salvar } from '../../lib/storage';
import { renomearPlacar } from '../impostor/logic';

/** Quando um jogador muda de nome, as vitórias vão junto. */
export function renomearNoStop(antigo: string, novo: string) {
  salvar('stop:placar', renomearPlacar(carregar<Record<string, number>>('stop:placar', {}), antigo, novo));
}
