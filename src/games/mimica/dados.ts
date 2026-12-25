// Acesso direto aos dados salvos da Mímica e dos times (fora das telas).
import { carregar, salvar } from '../../lib/storage';
import { renomearPlacar } from '../impostor/logic';
import type { Time } from '../../lib/times';
import type { PlacarMimica } from './types';

/** Quando um jogador muda de nome, as vitórias e o lugar no time vão junto. */
export function renomearNaMimica(antigo: string, novo: string) {
  salvar('mimica:placar', renomearPlacar(carregar<PlacarMimica>('mimica:placar', {}), antigo, novo));
  salvar(
    'times',
    carregar<Time[]>('times', []).filter((t) => Array.isArray(t?.jogadores)).map((t) => ({ ...t, jogadores: t.jogadores.map((j) => (j === antigo ? novo : j)) })),
  );
}
