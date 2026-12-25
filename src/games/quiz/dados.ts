// Acesso direto aos dados salvos do Quiz (fora das telas).
import { carregar, salvar } from '../../lib/storage';
import { renomearPlacar } from '../impostor/logic';

/** Quando um jogador muda de nome, as vitórias vão junto. */
export function renomearNoQuiz(antigo: string, novo: string) {
  salvar('quiz:placar', renomearPlacar(carregar<Record<string, number>>('quiz:placar', {}), antigo, novo));
}
