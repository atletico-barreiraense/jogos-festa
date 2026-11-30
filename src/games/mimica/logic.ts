// ============================================================
// Regras da Mímica (sem nada de tela).
// ============================================================
import type { Time } from '../../lib/times';
import type { ConfigMimica, PontosTimes } from './types';

export const CONFIG_PADRAO_MIMICA: ConfigMimica = {
  categorias: ['animais', 'profissoes', 'esportes', 'objetos'],
  tempo: 60,
  rodadas: 3,
};

/**
 * De quem é a vez número "vez" (0, 1, 2…):
 * os times se alternam e, dentro de cada time, quem faz a mímica vai mudando.
 */
export function quemJoga(times: Time[], vez: number): { indiceTime: number; ator: string } {
  const indiceTime = vez % times.length;
  const vezDoTime = Math.floor(vez / times.length); // quantas vezes esse time já jogou
  const time = times[indiceTime];
  return { indiceTime, ator: time.jogadores[vezDoTime % time.jogadores.length] };
}

/** Total de vezes na partida: cada time joga "rodadas" vezes. */
export function totalDeVezes(times: Time[], config: ConfigMimica): number {
  return times.length * config.rodadas;
}

/** Índices dos times com mais pontos (empatados vencem juntos; ninguém vence com zero). */
export function timesVencedores(pontos: PontosTimes): number[] {
  const maior = Math.max(0, ...pontos);
  if (maior === 0) return [];
  return pontos.map((p, i) => (p === maior ? i : -1)).filter((i) => i >= 0);
}
