// Acesso direto aos dados salvos do Mais ou menos (fora das telas).
import { carregar, salvar } from '../../lib/storage';
import { renomearPlacar } from '../impostor/logic';
import type { PlacarMaisOuMenos } from './types';

/** Quando um jogador muda de nome, as vitórias e o recorde vão junto. */
export function renomearNoMaisOuMenos(antigo: string, novo: string) {
  const placar = carregar<PlacarMaisOuMenos>('maisoumenos:placar', { vitorias: {} });
  salvar('maisoumenos:placar', {
    ...placar,
    vitorias: renomearPlacar(placar.vitorias, antigo, novo),
    recorde: placar.recorde?.nome === antigo ? { ...placar.recorde, nome: novo } : placar.recorde,
  });
}
