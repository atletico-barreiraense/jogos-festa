import { carregar, salvar } from '../../lib/storage';
import { renomearPlacar } from './logic';
import type { PlacarAoContrario } from './types';

// Quando um jogador muda de nome, o placar do Voz ao contrário acompanha.
export function renomearNoAoContrario(antigo: string, novo: string) {
  salvar('aocontrario:placar', renomearPlacar(carregar<PlacarAoContrario>('aocontrario:placar', {}), antigo, novo));
}
