// Acesso direto aos dados salvos do Palavras proibidas (fora das telas).
import { carregar, salvar } from '../../lib/storage';
import { renomearPlacar } from '../impostor/logic';
import type { PlacarProibidas } from './types';

/** Quando um jogador muda de nome, as vitórias vão junto (os times já são tratados pela Mímica). */
export function renomearNasProibidas(antigo: string, novo: string) {
  salvar('proibidas:placar', renomearPlacar(carregar<PlacarProibidas>('proibidas:placar', {}), antigo, novo));
}
