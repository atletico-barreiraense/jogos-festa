import { describe, expect, it } from 'vitest';
import type { Time } from '../../lib/times';
import { CONFIG_PADRAO_MIMICA, quemJoga, timesVencedores, totalDeVezes } from './logic';

const times: Time[] = [
  { nome: 'Laranja', emoji: '🔶', cor: '', jogadores: ['Ana', 'Bia', 'Caio'] },
  { nome: 'Azul', emoji: '🔷', cor: '', jogadores: ['Duda', 'Edu'] },
];

describe('Mímica', () => {
  it('os times se alternam e quem faz a mímica vai mudando dentro do time', () => {
    const ordem = [0, 1, 2, 3, 4, 5].map((v) => quemJoga(times, v));
    expect(ordem.map((o) => o.indiceTime)).toEqual([0, 1, 0, 1, 0, 1]);
    expect(ordem.map((o) => o.ator)).toEqual(['Ana', 'Duda', 'Bia', 'Edu', 'Caio', 'Duda']);
  });

  it('cada time joga o número de rodadas escolhido', () => {
    expect(totalDeVezes(times, { ...CONFIG_PADRAO_MIMICA, rodadas: 3 })).toBe(6);
  });

  it('time com mais pontos vence; empate: os dois', () => {
    expect(timesVencedores([5, 3])).toEqual([0]);
    expect(timesVencedores([4, 4, 1])).toEqual([0, 1]);
    expect(timesVencedores([0, 0])).toEqual([]);
  });
});
