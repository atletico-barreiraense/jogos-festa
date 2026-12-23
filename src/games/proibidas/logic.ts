// ============================================================
// Regras do Palavras proibidas (sem nada de tela).
// ============================================================
import dados from '../../data/proibidas/cartas.json';
import { embaralhar } from '../../lib/sorteio';
import type { CartaProibida, ConfigProibidas, JogadaProibida } from './types';

export const CARTAS: CartaProibida[] = dados.cartas;

export const CONFIG_PADRAO_PROIBIDAS: ConfigProibidas = { tempo: 60, rodadas: 3, pularCusta: false };

/** Embaralha as cartas (as usadas há pouco vão para o fim). */
export function montarBaralhoProibidas(usadas: string[] = [], cartas: CartaProibida[] = CARTAS): CartaProibida[] {
  const novas = embaralhar(cartas.filter((c) => !usadas.includes(c.palavra)));
  const repetidas = embaralhar(cartas.filter((c) => usadas.includes(c.palavra)));
  return [...novas, ...repetidas];
}

/** Quanto vale cada resultado. */
export function pontosDa(jogada: JogadaProibida, config: ConfigProibidas): number {
  switch (jogada.resultado) {
    case 'acertou': return 1;
    case 'proibida': return -1;
    case 'pulou': return config.pularCusta ? -1 : 0;
    case 'tempo': return 0;
  }
}

/** Pontos de uma vez inteira (pode ser negativo, se falar muitas proibidas!). */
export function pontosDaVez(jogadas: JogadaProibida[], config: ConfigProibidas): number {
  return jogadas.reduce((soma, j) => soma + pontosDa(j, config), 0);
}
