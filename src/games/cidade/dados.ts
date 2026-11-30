import { carregar, salvar } from '../../lib/storage';
import { renomearPlacar } from './logic';
import type { PlacarCidade } from './types';

// Quando um jogador muda de nome, o placar do Cidade dorme acompanha.
export function renomearNaCidade(antigo: string, novo: string) {
  salvar('cidade:placar', renomearPlacar(carregar<PlacarCidade>('cidade:placar', {}), antigo, novo));
}
