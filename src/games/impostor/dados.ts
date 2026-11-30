// Acesso direto aos dados salvos do Impostor (fora das telas).
import { carregar, salvar } from '../../lib/storage';
import { renomearPlacar, renomearRegistro } from './logic';
import type { Placar, RegistroPartida } from './types';

/** Quando um jogador muda de nome, os pontos e o histórico dele vão junto. */
export function renomearNoImpostor(antigo: string, novo: string) {
  salvar('impostor:placar', renomearPlacar(carregar<Placar>('impostor:placar', {}), antigo, novo));
  salvar(
    'impostor:historico',
    carregar<RegistroPartida[]>('impostor:historico', []).map((r) => renomearRegistro(r, antigo, novo)),
  );
}
